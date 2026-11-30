export type DecorationTransform = { x: number; y: number; scale: number; rotation: number };
export type DecorationShape = { aspectRatio: number; maxScale: number };
export const stickerShape: DecorationShape = { aspectRatio: 1, maxScale: 0.55 };
type Identified = { id: number };

export function clamp(value: number, min: number, max: number) {
  'worklet';
  return Math.min(max, Math.max(min, value));
}

export function fitDecoration(
  width: number, height: number, transform: DecorationTransform, shape: DecorationShape = stickerShape
) {
  'worklet';
  const rotation = ((transform.rotation + 180) % 360 + 360) % 360 - 180;
  const radians = rotation * Math.PI / 180;
  const cos = Math.abs(Math.cos(radians));
  const sin = Math.abs(Math.sin(radians));
  const horizontal = cos + sin / shape.aspectRatio;
  const vertical = sin + cos / shape.aspectRatio;
  const scale = clamp(transform.scale, 0.12, shape.maxScale);
  const side = Math.min(width * scale, width / horizontal, height / vertical);
  const boxHeight = side / shape.aspectRatio;
  const halfWidth = side * horizontal / 2;
  const halfHeight = side * vertical / 2;
  const x = clamp(transform.x * width, halfWidth, width - halfWidth);
  const y = clamp(transform.y * height, halfHeight, height - halfHeight);
  return { left: x - side / 2, top: y - boxHeight / 2, side, boxHeight, transform: {
    x: x / width, y: y / height, scale, rotation,
  } };
}

export function moveDecoration(
  width: number, height: number, transform: DecorationTransform, dx: number, dy: number, shape?: DecorationShape
) {
  'worklet';
  return fitDecoration(width, height, { ...transform, x: transform.x + dx / width, y: transform.y + dy / height }, shape).transform;
}

export function removeDecoration<T extends Identified>(items: T[], id: number): T[] {
  return items.filter((item) => item.id !== id);
}

export function duplicateDecoration<T extends Identified & DecorationTransform>(items: T[], item: T, id: number): T[] {
  if (items.some((other) => other.id === id)) return items;
  const x = item.x + (item.x < 0.5 ? 0.06 : -0.06);
  const y = item.y + (item.y < 0.5 ? 0.035 : -0.035);
  return [...items, { ...item, id, x, y }];
}

export function moveDecorationLayer<T extends Identified>(items: T[], id: number, direction: -1 | 1): T[] {
  const index = items.findIndex((item) => item.id === id);
  const target = index + direction;
  if (index < 0 || target < 0 || target >= items.length) return items;
  const reordered = [...items];
  [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
  return reordered;
}

export function canCaptureDecorations(gestureCount: number, measuredRevision: number, latestRevision: number) {
  'worklet';
  return gestureCount === 0 && measuredRevision >= 0 && measuredRevision === latestRevision;
}
