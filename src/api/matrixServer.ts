export interface ModelItem {
  id: string;
  object: string;
  owned_by?: string;
}

export interface ConversationItem {
  id: string;
  user_id?: string;
  title: string;
  created_at: string;
  updated_at: string;
}

export interface MessageItem {
  id: string;
  conversation_id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  sequence: number;
  created_at: string;
}

export interface MemoryBlockItem {
  id: string;
  conversation_id: string;
  turn_start: number;
  turn_end: number;
  summary: string;
  importance: number;
  created_at: string;
}

export interface ProjectItem {
  id: string;
  name: string;
  description?: string;
  instructions?: string;
  created_at: string;
}

export interface ArtifactItem {
  id: string;
  conversation_id?: string;
  title: string;
  type: string;
  content: string;
  created_at: string;
}

// Models & Diagnostics
export async function getModels(): Promise<ModelItem[]> {
  const res = await fetch('/api/models');
  const data = await res.json();
  return data.data || [];
}

export async function testConnection(baseUrl?: string, apiKey?: string): Promise<{ ok: boolean; latency: number; error?: string }> {
  const res = await fetch('/api/connection/test', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ baseUrl, apiKey }),
  });
  return await res.json();
}

// Conversations CRUD
export async function getConversations(): Promise<ConversationItem[]> {
  const res = await fetch('/api/conversations');
  const data = await res.json();
  return data.data || [];
}

export async function getConversation(id: string): Promise<{
  id: string;
  title: string;
  messages: MessageItem[];
  memoryBlocks: MemoryBlockItem[];
  state?: any;
}> {
  const res = await fetch(`/api/conversations/${id}`);
  const data = await res.json();
  return data.data;
}

export async function createConversation(title: string = 'New Chat'): Promise<ConversationItem> {
  const res = await fetch('/api/conversations', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title }),
  });
  const data = await res.json();
  return data.data;
}

export async function deleteConversation(id: string): Promise<void> {
  await fetch(`/api/conversations/${id}`, { method: 'DELETE' });
}

export async function updateConversationTitle(id: string, title: string): Promise<void> {
  await fetch(`/api/conversations/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title }),
  });
}

// Memory
export async function getMemory(id: string): Promise<MemoryBlockItem[]> {
  const res = await fetch(`/api/conversations/${id}/memory`);
  const data = await res.json();
  return data.data || [];
}

export async function clearMemory(id: string): Promise<void> {
  await fetch(`/api/conversations/${id}/memory`, { method: 'DELETE' });
}

// Projects
export async function getProjects(): Promise<ProjectItem[]> {
  const res = await fetch('/api/projects');
  const data = await res.json();
  return data.data || [];
}

export async function createProject(name: string, description?: string, instructions?: string): Promise<ProjectItem> {
  const res = await fetch('/api/projects', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, description, instructions }),
  });
  const data = await res.json();
  return data.data;
}

export async function deleteProject(id: string): Promise<void> {
  await fetch(`/api/projects/${id}`, { method: 'DELETE' });
}

// Artifacts
export async function getArtifacts(): Promise<ArtifactItem[]> {
  const res = await fetch('/api/artifacts');
  const data = await res.json();
  return data.data || [];
}

export async function createArtifact(title: string, type: string, content: string, conversationId?: string): Promise<ArtifactItem> {
  const res = await fetch('/api/artifacts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, type, content, conversationId }),
  });
  const data = await res.json();
  return data.data;
}

export async function deleteArtifact(id: string): Promise<void> {
  await fetch(`/api/artifacts/${id}`, { method: 'DELETE' });
}

// Streaming Chat Client
export async function streamChat(options: {
  conversationId?: string;
  message: string;
  model?: string;
  temperature?: number;
  projectInstructions?: string;
  systemPrompt?: string;
  regenerate?: boolean;
  editMessageId?: string;
  signal?: AbortSignal;
  onStart?: (conversationId: string) => void;
  onToken: (token: string) => void;
  onDone?: (conversationId: string) => void;
  onError?: (err: string) => void;
}): Promise<void> {
  const { conversationId, message, model, temperature, projectInstructions, systemPrompt, regenerate, editMessageId, signal, onStart, onToken, onDone, onError } = options;

  try {
    const res = await fetch('/api/chat/stream', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        conversationId,
        message,
        model,
        temperature,
        projectInstructions,
        systemPrompt,
        regenerate,
        editMessageId,
      }),
      signal,
    });

    if (!res.ok) {
      const errorText = await res.text();
      throw new Error(`Chat stream error (${res.status}): ${errorText}`);
    }

    if (!res.body) throw new Error('No readable stream received.');

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith('data:')) continue;
        const dataStr = trimmed.slice(5).trim();
        if (dataStr === '[DONE]') {
          break;
        }

        try {
          const parsed = JSON.parse(dataStr);
          if (parsed.type === 'start' && parsed.conversationId) {
            onStart?.(parsed.conversationId);
          } else if (parsed.type === 'token' && parsed.token) {
            onToken(parsed.token);
          } else if (parsed.type === 'done') {
            onDone?.(parsed.conversationId);
          } else if (parsed.type === 'error') {
            onError?.(parsed.error);
          }
        } catch {
          // Ignore parse errors on partial frames
        }
      }
    }
  } catch (err: any) {
    if (signal?.aborted) return;
    onError?.(err.message || 'Stream generation failed');
  }
}
