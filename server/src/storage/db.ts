import { neon, Pool } from '@neondatabase/serverless';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Resolve directory to load .env from root or server dir
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.warn('⚠️ [Matrix DB] DATABASE_URL is not set in environment. Neon storage will be unavailable.');
}

export const sql = connectionString ? neon(connectionString) : null;
export const pool = connectionString ? new Pool({ connectionString }) : null;

export async function initDatabase() {
  if (!sql) {
    console.warn('⚠️ [Matrix DB] Skipping DB initialization: DATABASE_URL missing.');
    return;
  }

  try {
    console.log('🔄 [Matrix DB] Initializing Neon PostgreSQL tables...');

    // Users table
    await sql`
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name TEXT NOT NULL DEFAULT 'User',
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
    `;

    // Conversations table
    await sql`
      CREATE TABLE IF NOT EXISTS conversations (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID,
        title TEXT NOT NULL DEFAULT 'New Chat',
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
    `;

    // Messages table
    await sql`
      CREATE TABLE IF NOT EXISTS messages (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        conversation_id UUID REFERENCES conversations(id) ON DELETE CASCADE,
        role TEXT NOT NULL,
        content TEXT NOT NULL,
        sequence INT DEFAULT 0,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
    `;

    // Memory blocks table (Tier 2 compacted memory)
    await sql`
      CREATE TABLE IF NOT EXISTS memory_blocks (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        conversation_id UUID REFERENCES conversations(id) ON DELETE CASCADE,
        turn_start INT NOT NULL DEFAULT 0,
        turn_end INT NOT NULL DEFAULT 0,
        summary TEXT NOT NULL,
        importance INT DEFAULT 1,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
    `;

    // Conversation state table (Tier 3 live metadata)
    await sql`
      CREATE TABLE IF NOT EXISTS conversation_state (
        conversation_id UUID PRIMARY KEY REFERENCES conversations(id) ON DELETE CASCADE,
        summary TEXT,
        active_model TEXT,
        system_prompt TEXT,
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
    `;

    // Projects table
    await sql`
      CREATE TABLE IF NOT EXISTS projects (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID,
        name TEXT NOT NULL,
        description TEXT,
        instructions TEXT,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
    `;

    // Artifacts table
    await sql`
      CREATE TABLE IF NOT EXISTS artifacts (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID,
        conversation_id UUID,
        title TEXT NOT NULL,
        type TEXT NOT NULL DEFAULT 'code',
        content TEXT NOT NULL,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
    `;

    console.log('✅ [Matrix DB] Neon PostgreSQL schema is ready and verified.');
  } catch (error) {
    console.error('❌ [Matrix DB] Error initializing database tables:', error);
    throw error;
  }
}
