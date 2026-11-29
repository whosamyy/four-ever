
type PhotoRect = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export function getStripLayout(
  width: number,
  padding: number,
  gap: number,
  aspectRatio: number,
  footerHeight = 60
) {
  const photoWidth = width - 2 * padding;
  const photoHeight = photoWidth / aspectRatio;

  const photos: PhotoRect[] = [];

  for (let i = 0; i < 4; i++) {
    photos.push({
      x: padding,
      y: padding + i * (photoHeight + gap),
      width: photoWidth,
      height: photoHeight,
    });
  }

  const footerY =
    padding + 4 * photoHeight + 3 * gap;

  const totalHeight =
    footerY + footerHeight + padding;

  return {
    width,
    height: totalHeight,
    photos,
    footerY,
  };
}