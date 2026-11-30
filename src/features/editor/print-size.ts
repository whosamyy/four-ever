export function getPrintSize(aspectRatio: number, maxWidth: number, maxHeight: number) {
  const width = Math.min(maxWidth, maxHeight * aspectRatio);
  return { width, height: width / aspectRatio };
}
