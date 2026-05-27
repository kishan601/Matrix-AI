import { getMessages, getMessageCount } from '../storage/conversations.js';
import { saveMemoryBlock, getMemoryBlocks } from '../storage/memory.js';
import { compactMessages } from '../ai/lmstudio.js';

export const COMPACTION_THRESHOLD = 40;
export const BATCH_SIZE = 20;

export async function checkAndTriggerCompaction(conversationId: string, model: string): Promise<boolean> {
  try {
    const count = await getMessageCount(conversationId);
    if (count < COMPACTION_THRESHOLD) {
      return false;
    }

    // Determine how many turns have already been compacted
    const existingBlocks = await getMemoryBlocks(conversationId);
    const lastCompactedTurn = existingBlocks.reduce((max, b) => Math.max(max, b.turn_end), 0);

    const messages = await getMessages(conversationId);
    // Identify uncompacted messages before the recent sliding window
    const uncompactedMessages = messages.filter((m) => m.sequence > lastCompactedTurn);

    // If we have at least BATCH_SIZE uncompacted messages outside the immediate recent window
    if (uncompactedMessages.length >= BATCH_SIZE * 2) {
      const batch = uncompactedMessages.slice(0, BATCH_SIZE);
      const turnStart = batch[0].sequence;
      const turnEnd = batch[batch.length - 1].sequence;

      console.log(`🧠 [Matrix Memory] Compacting turns ${turnStart}–${turnEnd} for conversation ${conversationId}...`);
      const summary = await compactMessages(
        batch.map((m) => ({ role: m.role, content: m.content })),
        model
      );

      if (summary && summary.trim().length > 0) {
        await saveMemoryBlock(conversationId, turnStart, turnEnd, summary.trim(), 2);
        console.log(`✅ [Matrix Memory] Saved compacted memory block for turns ${turnStart}–${turnEnd}`);
        return true;
      }
    }

    return false;
  } catch (err) {
    console.error('⚠️ [Matrix Memory] Compaction check error:', err);
    return false;
  }
}
