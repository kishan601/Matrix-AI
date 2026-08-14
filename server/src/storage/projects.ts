import { sql } from './db.js';

export interface Project {
  id: string;
  user_id?: string;
  name: string;
  description?: string;
  instructions?: string;
  created_at: string;
}

export async function listProjects(): Promise<Project[]> {
  if (!sql) return [];
  const rows = await sql`
    SELECT id, user_id, name, description, instructions, created_at
    FROM projects
    ORDER BY created_at DESC
  `;
  return rows as Project[];
}

export async function getProject(id: string): Promise<Project | null> {
  if (!sql) return null;
  const rows = await sql`
    SELECT id, user_id, name, description, instructions, created_at
    FROM projects
    WHERE id = ${id}
  `;
  return (rows[0] as Project) || null;
}

export async function createProject(
  name: string,
  description?: string,
  instructions?: string,
  userId?: string
): Promise<Project> {
  if (!sql) throw new Error('Database unavailable');
  const rows = await sql`
    INSERT INTO projects (name, description, instructions, user_id)
    VALUES (${name}, ${description || null}, ${instructions || null}, ${userId || null})
    RETURNING id, user_id, name, description, instructions, created_at
  `;
  return rows[0] as Project;
}

export async function updateProject(
  id: string,
  data: { name?: string; description?: string; instructions?: string }
): Promise<Project | null> {
  if (!sql) return null;
  const rows = await sql`
    UPDATE projects
    SET 
      name = COALESCE(${data.name || null}, name),
      description = COALESCE(${data.description || null}, description),
      instructions = COALESCE(${data.instructions || null}, instructions)
    WHERE id = ${id}
    RETURNING id, user_id, name, description, instructions, created_at
  `;
  return (rows[0] as Project) || null;
}

export async function deleteProject(id: string): Promise<boolean> {
  if (!sql) return false;
  await sql`DELETE FROM projects WHERE id = ${id}`;
  return true;
}
