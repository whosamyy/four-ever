declare module 'gifenc' {
  type Palette = number[][];
  export function quantize(rgba: Uint8Array, maxColors: number): Palette;
  export function applyPalette(rgba: Uint8Array, palette: Palette): Uint8Array;
  const cjs: { applyPalette: typeof applyPalette; quantize: typeof quantize; GIFEncoder: typeof GIFEncoder };
  export default cjs;
  export function GIFEncoder(): {
    writeFrame(data: Uint8Array, width: number, height: number, options: {
      palette: Palette; delay: number; repeat?: number;
    }): void;
    finish(): void;
    bytesView(): Uint8Array;
  };
}
