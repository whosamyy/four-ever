import * as gifenc from 'gifenc';

// Metro exposes named exports, while Node's ESM loader wraps this CommonJS package.
const { applyPalette, GIFEncoder, quantize } = typeof gifenc.GIFEncoder === 'function' ? gifenc : gifenc.default;

export const gifFrame = { width: 384, height: 352 };
export const memoryModes = ['Classic Loop', 'Boomerang', 'Slow Memory'] as const;
export const memorySpeeds = ['Slow', 'Normal', 'Fast'] as const;
export type MemoryMode = (typeof memoryModes)[number];
export type MemorySpeed = (typeof memorySpeeds)[number];

export function gifTiming(mode: MemoryMode, speed: MemorySpeed) {
  const order = mode === 'Boomerang' ? [0, 1, 2, 3, 2, 1] : [0, 1, 2, 3];
  const delays = mode === 'Slow Memory' ? { Slow: 850, Normal: 650, Fast: 450 } : { Slow: 500, Normal: 350, Fast: 210 };
  return { order, delay: delays[speed] };
}

export function coverCrop(width: number, height: number, targetWidth: number, targetHeight: number) {
  const scale = Math.min(width / targetWidth, height / targetHeight);
  const cropWidth = targetWidth * scale;
  const cropHeight = targetHeight * scale;
  return { x: (width - cropWidth) / 2, y: (height - cropHeight) / 2, width: cropWidth, height: cropHeight };
}

export async function encodeLiveGif(
  sources: readonly string[],
  width: number,
  height: number,
  timing: ReturnType<typeof gifTiming>,
  readFrame: (source: string, index: number) => Promise<Uint8Array>,
  signal: AbortSignal,
  onFrame?: (completed: number) => void
): Promise<Uint8Array | undefined> {
  if (sources.length !== 4) throw new Error('A Live Memory needs four photos.');
  const gif = GIFEncoder();
  const frames = new Map<number, { palette: number[][]; indexes: Uint8Array }>();
  for (const [step, index] of timing.order.entries()) {
    if (signal.aborted) return;
    let frame = frames.get(index);
    if (!frame) {
      const pixels = await readFrame(sources[index], index);
      if (signal.aborted) return;
      if (pixels.length !== width * height * 4) throw new Error('Unexpected GIF frame size.');
      const palette = quantize(pixels, 256);
      frame = { palette, indexes: applyPalette(pixels, palette) };
      frames.set(index, frame);
    }
    gif.writeFrame(frame.indexes, width, height, { palette: frame.palette, delay: timing.delay, repeat: 0 });
    onFrame?.(step + 1);
    await new Promise<void>((resolve) => setTimeout(resolve, 0));
  }
  if (signal.aborted) return;
  gif.finish();
  return gif.bytesView();
}
