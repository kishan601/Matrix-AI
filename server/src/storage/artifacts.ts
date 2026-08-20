import { sql } from './db.js';

export interface Artifact {
  id: string;
  user_id?: string;
  conversation_id?: string;
  title: string;
  type: string;
  content: string;
  created_at: string;
}

export async function listArtifacts(): Promise<Artifact[]> {
  if (!sql) return [];
  const rows = await sql`
    SELECT id, user_id, conversation_id, title, type, content, created_at
    FROM artifacts
    ORDER BY created_at DESC
  `;
  return rows as Artifact[];
}

export async function getArtifact(id: string): Promise<Artifact | null> {
  if (!sql) return null;
  const rows = await sql`
    SELECT id, user_id, conversation_id, title, type, content, created_at
    FROM artifacts
    WHERE id = ${id}
  `;
  return (rows[0] as Artifact) || null;
}

export async function createArtifact(
  title: string,
  type: string,
  content: string,
  conversationId?: string,
  userId?: string
): Promise<Artifact> {
  if (!sql) throw new Error('Database unavailable');
  const rows = await sql`
    INSERT INTO artifacts (title, type, content, conversation_id, user_id)
    VALUES (${title}, ${type}, ${content}, ${conversationId || null}, ${userId || null})
    RETURNING id, user_id, conversation_id, title, type, content, created_at
  `;
  return rows[0] as Artifact;
}

export async function deleteArtifact(id: string): Promise<boolean> {
  if (!sql) return false;
  await sql`DELETE FROM artifacts WHERE id = ${id}`;
  return true;
}
