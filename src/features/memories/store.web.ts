import type { MemoryKind } from './memory-schema';
import type { Memory } from './store';

export async function listMemories(): Promise<Memory[]> {
  return [];
}

export async function getMemory(_id: string): Promise<Memory | null> {
  return null;
}

export function memoryImageUri(_memory: Memory): string | null {
  return null;
}

export async function saveMemory(_uri: string, _caption: string, _theme: string, _kind?: MemoryKind): Promise<void> {
  throw new Error('Memories storage is available in the mobile app.');
}

export async function deleteMemory(_id: string): Promise<void> {
  throw new Error('Memories storage is available in the mobile app.');
}
