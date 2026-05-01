import { sql } from './db.js';

export interface Conversation {
  id: string;
  user_id?: string;
  title: string;
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: string;
  conversation_id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  sequence: number;
  created_at: string;
}

export async function listConversations(): Promise<Conversation[]> {
  if (!sql) return [];
  const rows = await sql`
    SELECT id, user_id, title, created_at, updated_at
    FROM conversations
    ORDER BY updated_at DESC
  `;
  return rows as Conversation[];
}

export async function getConversation(id: string): Promise<Conversation | null> {
  if (!sql) return null;
  const rows = await sql`
    SELECT id, user_id, title, created_at, updated_at
    FROM conversations
    WHERE id = ${id}
  `;
  return (rows[0] as Conversation) || null;
}

export async function createConversation(title: string = 'New Chat', userId?: string): Promise<Conversation> {
  if (!sql) throw new Error('Database unavailable');
  const rows = await sql`
    INSERT INTO conversations (title, user_id)
    VALUES (${title}, ${userId || null})
    RETURNING id, user_id, title, created_at, updated_at
  `;
  return rows[0] as Conversation;
}

export async function updateConversation(id: string, title: string): Promise<Conversation | null> {
  if (!sql) return null;
  const rows = await sql`
    UPDATE conversations
    SET title = ${title}, updated_at = NOW()
    WHERE id = ${id}
    RETURNING id, user_id, title, created_at, updated_at
  `;
  return (rows[0] as Conversation) || null;
}

export async function touchConversation(id: string): Promise<void> {
  if (!sql) return;
  await sql`
    UPDATE conversations
    SET updated_at = NOW()
    WHERE id = ${id}
  `;
}

export async function deleteConversation(id: string): Promise<boolean> {
  if (!sql) return false;
  await sql`DELETE FROM conversations WHERE id = ${id}`;
  return true;
}

export async function getMessages(conversationId: string): Promise<Message[]> {
  if (!sql) return [];
  const rows = await sql`
    SELECT id, conversation_id, role, content, sequence, created_at
    FROM messages
    WHERE conversation_id = ${conversationId}
    ORDER BY sequence ASC, created_at ASC
  `;
  return rows as Message[];
}

export async function addMessage(
  conversationId: string,
  role: 'user' | 'assistant' | 'system',
  content: string,
  sequence?: number
): Promise<Message> {
  if (!sql) throw new Error('Database unavailable');

  // If sequence not provided, calculate next sequence
  let seq = sequence;
  if (seq === undefined) {
    const lastSeq = await sql`
      SELECT COALESCE(MAX(sequence), -1) + 1 AS next_seq
      FROM messages
      WHERE conversation_id = ${conversationId}
    `;
    seq = lastSeq[0].next_seq;
  }

  const rows = await sql`
    INSERT INTO messages (conversation_id, role, content, sequence)
    VALUES (${conversationId}, ${role}, ${content}, ${seq})
    RETURNING id, conversation_id, role, content, sequence, created_at
  `;

  await touchConversation(conversationId);
  return rows[0] as Message;
}

export async function getMessageCount(conversationId: string): Promise<number> {
  if (!sql) return 0;
  const rows = await sql`
    SELECT COUNT(*)::int AS count
    FROM messages
    WHERE conversation_id = ${conversationId}
  `;
  return rows[0]?.count || 0;
}

export async function deleteMessage(messageId: string): Promise<void> {
  if (!sql) return;
  await sql`DELETE FROM messages WHERE id = ${messageId}`;
}

export async function deleteLastAssistantMessage(conversationId: string): Promise<void> {
  if (!sql) return;
  const last = await sql`
    SELECT id FROM messages
    WHERE conversation_id = ${conversationId} AND role = 'assistant'
    ORDER BY sequence DESC, created_at DESC
    LIMIT 1
  `;
  if (last.length > 0) {
    await sql`DELETE FROM messages WHERE id = ${last[0].id}`;
  }
}

export async function updateMessageContent(messageId: string, content: string): Promise<void> {
  if (!sql) return;
  await sql`UPDATE messages SET content = ${content} WHERE id = ${messageId}`;
}

export async function truncateMessagesAfter(conversationId: string, sequence: number): Promise<void> {
  if (!sql) return;
  await sql`DELETE FROM messages WHERE conversation_id = ${conversationId} AND sequence > ${sequence}`;
}
