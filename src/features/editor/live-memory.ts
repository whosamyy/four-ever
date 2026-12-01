import type { LiveDesign, LiveTheme } from './live-design';
import type { FilterSelection } from './photo-filter';

export const supportsLiveMemory = false;

export async function generateLiveMemory(
  _photos: string[], _filter: FilterSelection, _theme: LiveTheme, _design: LiveDesign,
  _signal: AbortSignal, _onFrame: (completed: number) => void
): Promise<string | undefined> {
  throw new Error('Live Memories are unavailable on this platform.');
}

export function removeLiveMemoryFile(_uri: string) {}
