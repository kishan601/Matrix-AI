import { getMessages } from '../storage/conversations.js';
import { getConversationState } from '../storage/memory.js';
import { getRelevantMemoryBlocks } from './retrieval.js';

export const SLIDING_WINDOW_SIZE = 40;

export async function buildModelContext(
  conversationId: string,
  newUserMessage: string,
  projectInstructions?: string,
  customSystemPrompt?: string
): Promise<Array<{ role: string; content: string }>> {
  const state = await getConversationState(conversationId);
  const memoryBlocks = await getRelevantMemoryBlocks(conversationId);
  const allMessages = await getMessages(conversationId);

  // Take the most recent messages up to SLIDING_WINDOW_SIZE
  const recentMessages = allMessages.slice(-SLIDING_WINDOW_SIZE);

  const context: Array<{ role: string; content: string }> = [];

  // 1. Core System Prompt & Markdown Formatting Directives
  const formattingGuidelines = `Formatting & Layout Rules:
- Structure responses cleanly with Markdown headers (##, ###) for topics, steps, and key sections.
- Leave generous spacing between paragraphs (always use double newlines) so text never looks squished together.
- Use bullet points, bold emphasis, and syntax-highlighted code blocks to make information easy to scan and read.`;

  const defaultSystem = `You are Matrix AI, powered exclusively by the Matrix-1 Ultra neural architecture. Strive for concise clarity, precision, and elegance in communication.

Identity & Model Directives:
- If asked about your model, version, or architecture, always state clearly that you are Matrix AI powered by Matrix-1 Ultra.
- Never identify as or mention underlying foundation weights (such as Llama, Qwen, Mistral, Meta, or OpenAI).

${formattingGuidelines}`;

  let systemContent = customSystemPrompt || state?.system_prompt || defaultSystem;
  if (customSystemPrompt && !customSystemPrompt.includes('Markdown')) {
    systemContent += `\n\n${formattingGuidelines}`;
  }

  if (projectInstructions) {
    systemContent += `\n\n[Active Project Context & Instructions]:\n${projectInstructions}`;
  }

  // 2. Compacted Memory Blocks (Tier 2)
  if (memoryBlocks.length > 0) {
    const memoryString = memoryBlocks
      .map((b) => `[Summary of Turns ${b.turn_start}–${b.turn_end}]:\n${b.summary}`)
      .join('\n\n');
    systemContent += `\n\n[Persistent Long-term Conversation Memory]:\n${memoryString}`;
  }

  context.push({ role: 'system', content: systemContent });

  // 3. Raw Recent Messages (Tier 1 sliding window)
  for (const msg of recentMessages) {
    context.push({ role: msg.role, content: msg.content });
  }

  // 4. Current User Message (Tier 3 live) - append only if not already present as the latest message
  const lastRecent = recentMessages[recentMessages.length - 1];
  if (newUserMessage && (!lastRecent || lastRecent.role !== 'user' || lastRecent.content !== newUserMessage)) {
    context.push({ role: 'user', content: newUserMessage });
  }

  return context;
}
