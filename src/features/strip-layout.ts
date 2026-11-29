type PhotoRect = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type LayoutMode = 'vertical' | 'collage';

export function getStripLayout(
  width: number,
  padding: number,
  gap: number,
  aspectRatio: number,
  footerHeight = 60,
  mode: LayoutMode = 'vertical'
) {
  const columns = mode === 'collage' ? 2 : 1;
  const rows = 4 / columns;

  const horizontalGaps = (columns - 1) * gap;
  const availableWidth = width - 2 * padding - horizontalGaps;

  if (
    ![width, padding, gap, aspectRatio, footerHeight].every(Number.isFinite) ||
    availableWidth <= 0 ||
    aspectRatio <= 0 ||
    padding < 0 ||
    gap < 0 ||
    footerHeight < 0
  ) {
    throw new Error('Invalid strip dimensions.');
  }

  const photoWidth = availableWidth / columns;
  const photoHeight = photoWidth / aspectRatio;

  const photos: PhotoRect[] = [];

  for (let i = 0; i < 4; i++) {
    const row = Math.floor(i / columns);
    const col = i % columns;

    photos.push({
      x: padding + col * (photoWidth + gap),
      y: padding + row * (photoHeight + gap),
      width: photoWidth,
      height: photoHeight,
    });
  }

  const footerY = padding + rows * photoHeight + (rows - 1) * gap;
  const totalHeight = footerY + footerHeight + padding;

  return {
    width,
    height: totalHeight,
    photos,
    footerY,
  };
}