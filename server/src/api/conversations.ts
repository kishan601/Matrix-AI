import { Router } from 'express';
import {
  listConversations,
  getConversation,
  createConversation,
  updateConversation,
  deleteConversation,
  getMessages,
  addMessage,
} from '../storage/conversations.js';
import {
  getMemoryBlocks,
  clearMemoryBlocks,
  getConversationState,
  upsertConversationState,
} from '../storage/memory.js';

export const conversationsRouter = Router();

// List all conversations
conversationsRouter.get('/', async (req, res) => {
  try {
    const list = await listConversations();
    res.json({ ok: true, data: list });
  } catch (err: any) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Create new conversation
conversationsRouter.post('/', async (req, res) => {
  try {
    const { title, userId } = req.body || {};
    const conv = await createConversation(title || 'New Chat', userId);
    res.json({ ok: true, data: conv });
  } catch (err: any) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Get conversation details & messages
conversationsRouter.get('/:id', async (req, res) => {
  try {
    const conv = await getConversation(req.params.id);
    if (!conv) {
      return res.status(404).json({ ok: false, error: 'Conversation not found' });
    }
    const messages = await getMessages(req.params.id);
    const memoryBlocks = await getMemoryBlocks(req.params.id);
    const state = await getConversationState(req.params.id);

    res.json({
      ok: true,
      data: {
        ...conv,
        messages,
        memoryBlocks,
        state,
      },
    });
  } catch (err: any) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Update title
conversationsRouter.patch('/:id', async (req, res) => {
  try {
    const { title } = req.body;
    if (!title) {
      return res.status(400).json({ ok: false, error: 'Title is required' });
    }
    const updated = await updateConversation(req.params.id, title);
    res.json({ ok: true, data: updated });
  } catch (err: any) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Delete conversation
conversationsRouter.delete('/:id', async (req, res) => {
  try {
    await deleteConversation(req.params.id);
    res.json({ ok: true, message: 'Conversation deleted' });
  } catch (err: any) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Add message
conversationsRouter.post('/:id/messages', async (req, res) => {
  try {
    const { role, content, sequence } = req.body;
    if (!role || content === undefined) {
      return res.status(400).json({ ok: false, error: 'role and content required' });
    }
    const msg = await addMessage(req.params.id, role, content, sequence);
    res.json({ ok: true, data: msg });
  } catch (err: any) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Memory blocks
conversationsRouter.get('/:id/memory', async (req, res) => {
  try {
    const blocks = await getMemoryBlocks(req.params.id);
    res.json({ ok: true, data: blocks });
  } catch (err: any) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

conversationsRouter.delete('/:id/memory', async (req, res) => {
  try {
    await clearMemoryBlocks(req.params.id);
    res.json({ ok: true, message: 'Memory blocks cleared' });
  } catch (err: any) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Conversation state
conversationsRouter.get('/:id/state', async (req, res) => {
  try {
    const state = await getConversationState(req.params.id);
    res.json({ ok: true, data: state });
  } catch (err: any) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

conversationsRouter.put('/:id/state', async (req, res) => {
  try {
    const updated = await upsertConversationState(req.params.id, req.body);
    res.json({ ok: true, data: updated });
  } catch (err: any) {
    res.status(500).json({ ok: false, error: err.message });
  }
});
