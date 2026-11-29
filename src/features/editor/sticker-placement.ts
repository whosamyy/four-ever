export const stickerPositions = [
  { id: 'top-left', label: 'Top left', x: 0.14, y: 0.15 },
  { id: 'top-right', label: 'Top right', x: 0.86, y: 0.15 },
  { id: 'middle-left', label: 'Mid left', x: 0.14, y: 0.49 },
  { id: 'middle-right', label: 'Mid right', x: 0.86, y: 0.49 },
  { id: 'bottom-left', label: 'Low left', x: 0.14, y: 0.81 },
  { id: 'bottom-right', label: 'Low right', x: 0.86, y: 0.81 },
] as const;

export type StickerPosition = (typeof stickerPositions)[number];

export const stickerSizes = { Small: 0.12, Medium: 0.16, Large: 0.21 } as const;
export type StickerSize = keyof typeof stickerSizes;
export const stickerTilts = [-15, 0, 15] as const;
export type StickerTilt = (typeof stickerTilts)[number];

export function getStickerFrame(width: number, height: number, position: StickerPosition, size: StickerSize) {
  const side = width * stickerSizes[size];
  return {
    left: width * position.x - side / 2,
    top: height * position.y - side / 2,
    width: side,
    height: side,
  };
}
