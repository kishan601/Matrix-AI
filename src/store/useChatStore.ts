import { create } from 'zustand';
import {
  type ConversationItem,
  type MessageItem,
  type MemoryBlockItem,
  getConversations,
  getConversation,
  createConversation,
  deleteConversation,
  updateConversationTitle,
  streamChat,
} from '../api/matrixServer';
import { useSettingsStore } from './useSettingsStore';

/**
 * Per-slot response version tracking.
 * slotKey = String(message array index of the assistant message).
 */
export interface ResponseVersionEntry {
  versions: string[];
  currentIndex: number;
}

export type ResponseVersions = Record<string, ResponseVersionEntry>;

interface ChatState {
  sessions: ConversationItem[];
  activeSessionId: string | null;
  messages: MessageItem[];
  memoryBlocks: MemoryBlockItem[];
  isStreaming: boolean;
  streamingContent: string;
  streamingError: string | null;
  abortController: AbortController | null;
  /** Maps assistant message slot index → version history */
  responseVersions: ResponseVersions;

  loadSessions: () => Promise<void>;
  selectSession: (id: string) => Promise<void>;
  createNewSession: () => Promise<string>;
  deleteSession: (id: string) => Promise<void>;
  renameSession: (id: string, newTitle: string) => Promise<void>;
  sendMessage: (text: string, projectInstructions?: string) => Promise<void>;
  regenerateMessage: (assistantMsgId?: string) => Promise<void>;
  editUserMessage: (messageId: string, newText: string) => Promise<void>;
  /** Navigate back/forward between regenerated versions of an assistant message */
  navigateResponseVersion: (slotKey: string, direction: 'prev' | 'next') => void;
  stopStreaming: () => void;
  clearActiveSession: () => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
  sessions: [],
  activeSessionId: null,
  messages: [],
  memoryBlocks: [],
  isStreaming: false,
  streamingContent: '',
  streamingError: null,
  abortController: null,
  responseVersions: {},

  loadSessions: async () => {
    try {
      const list = await getConversations();
      set({ sessions: list });
    } catch (err) {
      console.error('Failed to load conversations:', err);
    }
  },

  selectSession: async (id: string) => {
    try {
      set({ activeSessionId: id, isStreaming: false, streamingContent: '', streamingError: null, responseVersions: {} });
      const data = await getConversation(id);
      if (data) {
        const initialVersions: ResponseVersions = {};
        (data.messages || []).forEach((m, idx) => {
          if (m.role === 'assistant') {
            initialVersions[String(idx)] = { versions: [m.content], currentIndex: 0 };
          }
        });
        set({
          messages: data.messages || [],
          memoryBlocks: data.memoryBlocks || [],
          responseVersions: initialVersions,
        });
      }
    } catch (err) {
      console.error('Failed to load conversation details:', err);
    }
  },

  createNewSession: async () => {
    try {
      const newConv = await createConversation('New Chat');
      await get().loadSessions();
      set({
        activeSessionId: newConv.id,
        messages: [],
        memoryBlocks: [],
        streamingContent: '',
        streamingError: null,
        responseVersions: {},
      });
      return newConv.id;
    } catch (err) {
      console.error('Failed to create new session:', err);
      return '';
    }
  },

  deleteSession: async (id: string) => {
    const { activeSessionId, sessions } = get();
    // 1. Instant optimistic UI deletion (0ms latency)
    const updated = sessions.filter((s) => s.id !== id);
    set({
      sessions: updated,
      ...(activeSessionId === id
        ? {
            activeSessionId: null,
            messages: [],
            memoryBlocks: [],
            streamingContent: '',
            streamingError: null,
            responseVersions: {},
          }
        : {}),
    });

    // 2. Perform server deletion asynchronously in background
    try {
      await deleteConversation(id);
    } catch (err) {
      console.error('Failed to delete session on server:', err);
    }
  },

  renameSession: async (id: string, newTitle: string) => {
    if (!newTitle.trim()) return;
    const trimmed = newTitle.trim();
    // 1. Optimistic update
    set((state) => ({
      sessions: state.sessions.map((s) => (s.id === id ? { ...s, title: trimmed } : s)),
    }));
    // 2. Persist to server
    try {
      await updateConversationTitle(id, trimmed);
    } catch (err) {
      console.error('Failed to rename session on server:', err);
    }
  },

  sendMessage: async (text: string, projectInstructions?: string) => {
    const { activeSessionId, isStreaming, messages } = get();
    if (isStreaming || !text.trim()) return;

    const controller = new AbortController();
    const settings = useSettingsStore.getState();

    // Optimistic user message insertion
    const tempUserMsg: MessageItem = {
      id: 'temp-' + Date.now(),
      conversation_id: activeSessionId || 'new',
      role: 'user',
      content: text.trim(),
      sequence: messages.length,
      created_at: new Date().toISOString(),
    };

    set({
      messages: [...messages, tempUserMsg],
      isStreaming: true,
      streamingContent: '',
      streamingError: null,
      abortController: controller,
    });

    let currentSessionId = activeSessionId;

    await streamChat({
      conversationId: currentSessionId || undefined,
      message: text.trim(),
      model: settings.modelId || undefined,
      temperature: settings.temperature,
      projectInstructions,
      systemPrompt: settings.systemPrompt || undefined,
      signal: controller.signal,
      onStart: (convId) => {
        currentSessionId = convId;
        set({ activeSessionId: convId });
      },
      onToken: (token) => {
        set((state) => ({ streamingContent: state.streamingContent + token }));
      },
      onDone: async (convId) => {
        const fullContent = get().streamingContent;
        const slotKey = String(get().messages.length);
        const assistantMsg: MessageItem = {
          id: 'temp-ai-' + Date.now(),
          conversation_id: convId,
          role: 'assistant',
          content: fullContent,
          sequence: get().messages.length,
          created_at: new Date().toISOString(),
        };

        set((state) => ({
          messages: [...state.messages, assistantMsg],
          isStreaming: false,
          streamingContent: '',
          abortController: null,
          responseVersions: {
            ...state.responseVersions,
            [slotKey]: { versions: [fullContent], currentIndex: 0 },
          },
        }));

        // Refresh sessions list to show latest titles and update timestamps
        await get().loadSessions();

        // Refresh conversation details to ensure exact DB IDs and memory blocks
        if (convId) {
          try {
            const data = await getConversation(convId);
            if (data) {
              set({
                messages: data.messages || [],
                memoryBlocks: data.memoryBlocks || [],
              });
            }
          } catch {
            // Keep optimistic messages if query fails
          }
        }
      },
      onError: (err) => {
        set({
          isStreaming: false,
          streamingError: err,
          abortController: null,
        });
      },
    });
  },

  regenerateMessage: async (assistantMsgId?: string) => {
    const { activeSessionId, isStreaming, messages } = get();
    if (isStreaming || !activeSessionId || messages.length === 0) return;

    // Find the assistant message index
    const targetIdx = assistantMsgId
      ? messages.findIndex((m) => m.id === assistantMsgId)
      : messages.reduce((last, m, i) => (m.role === 'assistant' ? i : last), -1);

    if (targetIdx === -1) return;

    // Find preceding user prompt
    const userMsg = messages.slice(0, targetIdx).filter((m) => m.role === 'user').slice(-1)[0];
    if (!userMsg) return;

    // The slot key for this regeneration position
    const slotKey = String(targetIdx);
    const currentAssistantMsg = messages[targetIdx];
    const initialContent = currentAssistantMsg ? currentAssistantMsg.content : '';
    const existingEntry = get().responseVersions[slotKey];
    const initialVersions = existingEntry && existingEntry.versions.length > 0
      ? existingEntry.versions
      : (initialContent ? [initialContent] : []);

    // Truncate messages in state to remove that assistant turn and any subsequent turns
    const truncated = messages.slice(0, targetIdx);
    const controller = new AbortController();
    const settings = useSettingsStore.getState();

    set({
      messages: truncated,
      isStreaming: true,
      streamingContent: '',
      streamingError: null,
      abortController: controller,
    });

    await streamChat({
      conversationId: activeSessionId,
      message: userMsg.content,
      model: settings.modelId || undefined,
      temperature: settings.temperature,
      systemPrompt: settings.systemPrompt || undefined,
      regenerate: true,
      signal: controller.signal,
      onToken: (token) => {
        set((state) => ({ streamingContent: state.streamingContent + token }));
      },
      onDone: async (convId) => {
        const fullContent = get().streamingContent;
        const assistantMsg: MessageItem = {
          id: 'temp-ai-' + Date.now(),
          conversation_id: convId,
          role: 'assistant',
          content: fullContent,
          sequence: get().messages.length,
          created_at: new Date().toISOString(),
        };

        // Append new version to history for this regeneration slot
        const newVersions = [...initialVersions, fullContent];
        const newIndex = newVersions.length - 1;

        set((state) => ({
          messages: [...state.messages, assistantMsg],
          isStreaming: false,
          streamingContent: '',
          abortController: null,
          responseVersions: {
            ...state.responseVersions,
            [slotKey]: { versions: newVersions, currentIndex: newIndex },
          },
        }));

        if (convId) {
          try {
            const data = await getConversation(convId);
            if (data) {
              set({
                messages: data.messages || [],
                memoryBlocks: data.memoryBlocks || [],
              });
            }
          } catch {
            // Keep optimistic messages if query fails
          }
        }
      },
      onError: (err) => {
        set({
          isStreaming: false,
          streamingError: err,
          abortController: null,
        });
      },
    });
  },

  /**
   * Navigate between regenerated versions of an assistant message.
   */
  navigateResponseVersion: (slotKey: string, direction: 'prev' | 'next') => {
    const { responseVersions, messages } = get();
    const entry = responseVersions[slotKey];
    if (!entry || entry.versions.length <= 1) return;

    const newIndex = direction === 'prev'
      ? Math.max(0, entry.currentIndex - 1)
      : Math.min(entry.versions.length - 1, entry.currentIndex + 1);

    if (newIndex === entry.currentIndex) return;

    const newContent = entry.versions[newIndex];
    const msgIdx = parseInt(slotKey, 10);

    // Update the message content at this slot index
    const updatedMessages = messages.map((m, i) =>
      i === msgIdx ? { ...m, content: newContent } : m
    );

    set((state) => ({
      messages: updatedMessages,
      responseVersions: {
        ...state.responseVersions,
        [slotKey]: { ...entry, currentIndex: newIndex },
      },
    }));
  },

  editUserMessage: async (messageId: string, newText: string) => {
    const { activeSessionId, isStreaming, messages } = get();
    if (isStreaming || !activeSessionId || !newText.trim()) return;

    const userIdx = messages.findIndex((m) => m.id === messageId);
    if (userIdx === -1) return;

    // Truncate everything after this user message and update its content
    const updatedUser: MessageItem = {
      ...messages[userIdx],
      content: newText.trim(),
    };
    const truncated = [...messages.slice(0, userIdx), updatedUser];

    const controller = new AbortController();
    const settings = useSettingsStore.getState();

    set({
      messages: truncated,
      isStreaming: true,
      streamingContent: '',
      streamingError: null,
      abortController: controller,
    });

    await streamChat({
      conversationId: activeSessionId,
      message: newText.trim(),
      model: settings.modelId || undefined,
      temperature: settings.temperature,
      editMessageId: messageId,
      signal: controller.signal,
      onToken: (token) => {
        set((state) => ({ streamingContent: state.streamingContent + token }));
      },
      onDone: async (convId) => {
        const fullContent = get().streamingContent;
        const slotKey = String(get().messages.length);
        const assistantMsg: MessageItem = {
          id: 'temp-ai-' + Date.now(),
          conversation_id: convId,
          role: 'assistant',
          content: fullContent,
          sequence: get().messages.length,
          created_at: new Date().toISOString(),
        };

        set((state) => ({
          messages: [...state.messages, assistantMsg],
          isStreaming: false,
          streamingContent: '',
          abortController: null,
          responseVersions: {
            ...state.responseVersions,
            [slotKey]: { versions: [fullContent], currentIndex: 0 },
          },
        }));

        if (convId) {
          try {
            const data = await getConversation(convId);
            if (data) {
              set({
                messages: data.messages || [],
                memoryBlocks: data.memoryBlocks || [],
              });
            }
          } catch {
            // Keep optimistic messages if query fails
          }
        }
      },
      onError: (err) => {
        set({
          isStreaming: false,
          streamingError: err,
          abortController: null,
        });
      },
    });
  },

  stopStreaming: () => {
    const { abortController, streamingContent, activeSessionId, messages } = get();
    if (abortController) {
      abortController.abort();
    }
    if (streamingContent && activeSessionId) {
      const partialMsg: MessageItem = {
        id: 'temp-ai-stopped-' + Date.now(),
        conversation_id: activeSessionId,
        role: 'assistant',
        content: streamingContent + ' [Stopped]',
        sequence: messages.length,
        created_at: new Date().toISOString(),
      };
      set((state) => ({
        messages: [...state.messages, partialMsg],
        isStreaming: false,
        streamingContent: '',
        abortController: null,
      }));
    } else {
      set({ isStreaming: false, streamingContent: '', abortController: null });
    }
  },

  clearActiveSession: () => {
    set({
      activeSessionId: null,
      messages: [],
      memoryBlocks: [],
      streamingContent: '',
      streamingError: null,
      responseVersions: {},
    });
  },
}));
