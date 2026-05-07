import { createParser } from 'eventsource-parser';

export interface LMStudioConfig {
  baseUrl: string;
  apiKey?: string;
}

export function getConfig(): LMStudioConfig {
  return {
    baseUrl: process.env.LM_STUDIO_URL || 'http://localhost:1234',
    apiKey: process.env.LM_STUDIO_API_KEY || 'lm-studio',
  };
}

export interface ModelInfo {
  id: string;
  object: string;
  owned_by?: string;
}

export async function fetchModels(config: LMStudioConfig = getConfig()): Promise<ModelInfo[]> {
  const url = `${config.baseUrl.replace(/\/+$/, '')}/v1/models`;
  const res = await fetch(url, {
    headers: {
      'Authorization': `Bearer ${config.apiKey || 'lm-studio'}`,
    },
  });

  if (!res.ok) {
    throw new Error(`LM Studio models request failed with status: ${res.status}`);
  }

  const data = await res.json() as { data: ModelInfo[] };
  return data.data || [];
}

export async function testConnection(config: LMStudioConfig = getConfig()): Promise<{ ok: boolean; latency: number; error?: string }> {
  const start = Date.now();
  try {
    const url = `${config.baseUrl.replace(/\/+$/, '')}/v1/models`;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4000);

    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'Authorization': `Bearer ${config.apiKey || 'lm-studio'}`,
      },
    });
    clearTimeout(timeout);

    const latency = Date.now() - start;
    if (res.ok) {
      return { ok: true, latency };
    } else {
      return { ok: false, latency, error: `HTTP ${res.status}: ${res.statusText}` };
    }
  } catch (err: any) {
    const latency = Date.now() - start;
    return { ok: false, latency, error: err.message || 'Connection failed' };
  }
}

export async function* streamCompletion(
  messages: Array<{ role: string; content: string }>,
  model: string,
  temperature: number = 0.7,
  signal?: AbortSignal,
  config: LMStudioConfig = getConfig()
): AsyncGenerator<string, void, unknown> {
  const url = `${config.baseUrl.replace(/\/+$/, '')}/v1/chat/completions`;

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${config.apiKey || 'lm-studio'}`,
    },
    body: JSON.stringify({
      model,
      messages,
      temperature,
      stream: true,
    }),
    signal,
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`LM Studio stream failed (${res.status}): ${errText}`);
  }

  if (!res.body) {
    throw new Error('No response body from LM Studio');
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let done = false;

  // Queue to buffer parsed tokens
  const queue: string[] = [];

  const parser = createParser({
    onEvent: (event: any) => {
      if (event.type === 'event' || event.data !== undefined) {
        if (event.data === '[DONE]') {
          return;
        }
        try {
          const json = JSON.parse(event.data);
          const token = json.choices?.[0]?.delta?.content;
          if (token) {
            queue.push(token);
          }
        } catch {
          // Ignore parse error on malformed partial chunk
        }
      }
    },
  });

  while (!done) {
    const { value, done: readerDone } = await reader.read();
    done = readerDone;
    if (value) {
      parser.feed(decoder.decode(value, { stream: !done }));
      while (queue.length > 0) {
        yield queue.shift()!;
      }
    }
  }
}

export async function compactMessages(
  messagesToCompact: Array<{ role: string; content: string }>,
  model: string,
  config: LMStudioConfig = getConfig()
): Promise<string> {
  const url = `${config.baseUrl.replace(/\/+$/, '')}/v1/chat/completions`;

  const prompt = [
    {
      role: 'system',
      content:
        'Summarize the following conversation segment into a dense, factual memory block. Preserve user name, decisions, preferences, goals, and key facts. Write in third person. Be concise but complete.',
    },
    ...messagesToCompact,
    {
      role: 'user',
      content: 'Please provide the compact memory summary for the turns above.',
    },
  ];

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${config.apiKey || 'lm-studio'}`,
    },
    body: JSON.stringify({
      model,
      messages: prompt,
      temperature: 0.3,
      stream: false,
    }),
  });

  if (!res.ok) {
    throw new Error(`Memory compaction failed (${res.status}): ${await res.text()}`);
  }

  const json = await res.json() as any;
  return json.choices?.[0]?.message?.content || '';
}
