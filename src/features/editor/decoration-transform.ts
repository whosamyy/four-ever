export type DecorationTransform = { x: number; y: number; scale: number; rotation: number };
type Identified = { id: number };

export function clamp(value: number, min: number, max: number) {
  'worklet';
  return Math.min(max, Math.max(min, value));
}

export function fitDecoration(width: number, height: number, transform: DecorationTransform) {
  'worklet';
  const rotation = ((transform.rotation + 180) % 360 + 360) % 360 - 180;
  const radians = rotation * Math.PI / 180;
  const footprint = Math.abs(Math.cos(radians)) + Math.abs(Math.sin(radians));
  const scale = clamp(transform.scale, 0.12, 0.55);
  const side = Math.min(width * scale, Math.min(width, height) / footprint);
  const half = side * footprint / 2;
  const x = clamp(transform.x * width, half, width - half);
  const y = clamp(transform.y * height, half, height - half);
  return { left: x - side / 2, top: y - side / 2, side, transform: {
    x: x / width, y: y / height, scale, rotation,
  } };
}

export function moveDecoration(
  width: number, height: number, transform: DecorationTransform, dx: number, dy: number
) {
  'worklet';
  return fitDecoration(width, height, { ...transform, x: transform.x + dx / width, y: transform.y + dy / height }).transform;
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
