import { getMemoryBlocks, MemoryBlock } from '../storage/memory.js';

export async function getRelevantMemoryBlocks(conversationId: string): Promise<MemoryBlock[]> {
  // Prototype: returns all chronological memory blocks
  // Readily expandable to vector/semantic similarity
  const blocks = await getMemoryBlocks(conversationId);
  return blocks;
}
