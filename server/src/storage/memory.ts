import { sql } from './db.js';

export interface MemoryBlock {
  id: string;
  conversation_id: string;
  turn_start: number;
  turn_end: number;
  summary: string;
  importance: number;
  created_at: string;
}

export interface ConversationState {
  conversation_id: string;
  summary?: string;
  active_model?: string;
  system_prompt?: string;
  updated_at: string;
}

export async function getMemoryBlocks(conversationId: string): Promise<MemoryBlock[]> {
  if (!sql) return [];
  const rows = await sql`
    SELECT id, conversation_id, turn_start, turn_end, summary, importance, created_at
    FROM memory_blocks
    WHERE conversation_id = ${conversationId}
    ORDER BY turn_start ASC
  `;
  return rows as MemoryBlock[];
}

export async function saveMemoryBlock(
  conversationId: string,
  turnStart: number,
  turnEnd: number,
  summary: string,
  importance: number = 1
): Promise<MemoryBlock> {
  if (!sql) throw new Error('Database unavailable');
  const rows = await sql`
    INSERT INTO memory_blocks (conversation_id, turn_start, turn_end, summary, importance)
    VALUES (${conversationId}, ${turnStart}, ${turnEnd}, ${summary}, ${importance})
    RETURNING id, conversation_id, turn_start, turn_end, summary, importance, created_at
  `;
  return rows[0] as MemoryBlock;
}

export async function clearMemoryBlocks(conversationId: string): Promise<void> {
  if (!sql) return;
  await sql`DELETE FROM memory_blocks WHERE conversation_id = ${conversationId}`;
}

export async function getConversationState(conversationId: string): Promise<ConversationState | null> {
  if (!sql) return null;
  const rows = await sql`
    SELECT conversation_id, summary, active_model, system_prompt, updated_at
    FROM conversation_state
    WHERE conversation_id = ${conversationId}
  `;
  return (rows[0] as ConversationState) || null;
}

export async function upsertConversationState(
  conversationId: string,
  data: { summary?: string; active_model?: string; system_prompt?: string }
): Promise<ConversationState> {
  if (!sql) throw new Error('Database unavailable');
  const rows = await sql`
    INSERT INTO conversation_state (conversation_id, summary, active_model, system_prompt, updated_at)
    VALUES (${conversationId}, ${data.summary || null}, ${data.active_model || null}, ${data.system_prompt || null}, NOW())
    ON CONFLICT (conversation_id) DO UPDATE
    SET 
      summary = COALESCE(${data.summary || null}, conversation_state.summary),
      active_model = COALESCE(${data.active_model || null}, conversation_state.active_model),
      system_prompt = COALESCE(${data.system_prompt || null}, conversation_state.system_prompt),
      updated_at = NOW()
    RETURNING conversation_id, summary, active_model, system_prompt, updated_at
  `;
  return rows[0] as ConversationState;
}
