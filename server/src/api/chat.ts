import { Router } from 'express';
import {
  createConversation,
  getConversation,
  addMessage,
  getMessages,
  deleteLastAssistantMessage,
  updateMessageContent,
  truncateMessagesAfter,
} from '../storage/conversations.js';
import { buildModelContext } from '../context/contextBuilder.js';
import { checkAndTriggerCompaction } from '../context/compaction.js';
import { streamCompletion, fetchModels } from '../ai/lmstudio.js';

export const chatRouter = Router();

chatRouter.post('/stream', async (req, res) => {
  let { conversationId, message, model, temperature, projectInstructions, systemPrompt, regenerate, editMessageId } = req.body || {};

  if (!message || typeof message !== 'string' || message.trim().length === 0) {
    return res.status(400).json({ ok: false, error: 'User message is required.' });
  }

  // Fallback to first loaded model if not provided
  if (!model) {
    try {
      const models = await fetchModels();
      if (models.length > 0) {
        model = models[0].id;
      } else {
        model = 'local-model';
      }
    } catch {
      model = 'local-model';
    }
  }

  // 1. Resolve or create conversation
  let activeConvId = conversationId;
  if (!activeConvId || activeConvId === 'new') {
    const titleSnippet = message.slice(0, 40).trim() + (message.length > 40 ? '...' : '');
    const newConv = await createConversation(titleSnippet || 'New Chat');
    activeConvId = newConv.id;
  } else {
    const existing = await getConversation(activeConvId);
    if (!existing) {
      const newConv = await createConversation('New Chat');
      activeConvId = newConv.id;
    }
  }

  // 2. Handle Message Persistence based on mode (regenerate, edit, or new message)
  if (regenerate) {
    // Retry in-place: remove the last assistant message and do not insert duplicate user prompt
    await deleteLastAssistantMessage(activeConvId);
  } else if (editMessageId) {
    // Edit prompt in-place: update user message and truncate everything after it
    await updateMessageContent(editMessageId, message.trim());
    const existingMsgs = await getMessages(activeConvId);
    const editedMsg = existingMsgs.find((m) => m.id === editMessageId);
    if (editedMsg) {
      await truncateMessagesAfter(activeConvId, editedMsg.sequence);
    }
  } else {
    // Standard new turn: Persist user message to Neon DB
    await addMessage(activeConvId, 'user', message.trim());
  }

  // 3. Assemble bounded 3-tier model context
  const context = await buildModelContext(activeConvId, message.trim(), projectInstructions, systemPrompt);

  // 4. Set SSE Headers
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  // Send metadata event
  res.write(`data: ${JSON.stringify({ type: 'start', conversationId: activeConvId, model })}\n\n`);

  const abortController = new AbortController();
  req.on('close', () => {
    abortController.abort();
  });

  let fullAssistantText = '';

  try {
    const tokenStream = streamCompletion(
      context,
      model,
      typeof temperature === 'number' ? temperature : 0.7,
      abortController.signal
    );

    for await (const token of tokenStream) {
      fullAssistantText += token;
      res.write(`data: ${JSON.stringify({ type: 'token', token })}\n\n`);
    }

    // 5. Persist completed assistant message to Neon DB
    if (fullAssistantText.length > 0) {
      await addMessage(activeConvId, 'assistant', fullAssistantText);
    }

    res.write(`data: ${JSON.stringify({ type: 'done', conversationId: activeConvId })}\n\n`);
    res.write('data: [DONE]\n\n');
    res.end();

    // 6. Asynchronous memory compaction check in background (non-blocking)
    checkAndTriggerCompaction(activeConvId, model).catch((err) => {
      console.warn('⚠️ [Matrix Memory] Background compaction check failed:', err);
    });
  } catch (err: any) {
    if (abortController.signal.aborted) {
      // Client disconnected
      if (fullAssistantText.length > 0) {
        await addMessage(activeConvId, 'assistant', fullAssistantText);
      }
      return;
    }

    console.error('❌ [Matrix Chat] Stream error:', err);
    res.write(`data: ${JSON.stringify({ type: 'error', error: err.message || 'Stream generation failed' })}\n\n`);
    res.end();
  }
});
