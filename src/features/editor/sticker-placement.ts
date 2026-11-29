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

export function stickerRotationScale(tilt: StickerTilt) {
  const radians = Math.abs(tilt) * Math.PI / 180;
  return Math.cos(radians) + Math.sin(radians);
}

export function getStickerFrame(
  width: number,
  height: number,
  position: StickerPosition,
  size: StickerSize,
  tilt: StickerTilt = 0
) {
  const rotationScale = stickerRotationScale(tilt);
  const side = Math.min(width * stickerSizes[size], height / rotationScale);
  const extent = (side * rotationScale) / 2;
  const centerX = Math.max(extent, Math.min(width - extent, width * position.x));
  const centerY = Math.max(extent, Math.min(height - extent, height * position.y));

  return { left: centerX - side / 2, top: centerY - side / 2, width: side, height: side };
}
