import type { SharedValue } from 'react-native-reanimated';

import type { InkPoint, InkStroke, InkStyle } from './drawing';

export const supportsDrawing = false;

export function rasterizeInk(_strokes: InkStroke[], _width: number, _height: number, _density: number): string {
  throw new Error('Drawing is unavailable on this platform');
}

export function LiveInk(_props: { stroke: InkStyle; points: SharedValue<InkPoint[]>; width: number; height: number }) {
  return null;
}
