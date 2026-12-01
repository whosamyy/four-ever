export type InkPoint = { x: number; y: number };
export type InkTool = 'pen' | 'highlighter' | 'eraser';
export type InkStyle = { tool: Exclude<InkTool, 'eraser'>; color: string; thickness: number };
export type InkStroke = InkStyle & { points: InkPoint[] };
export type InkHistory = { past: InkStroke[][]; strokes: InkStroke[]; future: InkStroke[][] };

export const emptyInk: InkHistory = { past: [], strokes: [], future: [] };

export function normalizeInkPoint(x: number, y: number, width: number, height: number): InkPoint {
  'worklet';
  return { x: Math.max(0, Math.min(1, x / width)), y: Math.max(0, Math.min(1, y / height)) };
}

export function inkWidth(style: InkStyle, width: number) {
  return width * style.thickness * (style.tool === 'highlighter' ? 2.5 : 1);
}

export function inkOpacity(tool: InkStyle['tool']) {
  return tool === 'highlighter' ? 0.32 : 1;
}

export function inkPath(points: InkPoint[], width: number, height: number) {
  'worklet';
  const position = ({ x, y }: InkPoint) => `${(x * width).toFixed(2)} ${(y * height).toFixed(2)}`;
  if (!points.length) return '';
  if (points.length === 1) {
    const [dot] = points;
    return `M ${position(dot)} l 0.01 0`;
  }
  let path = `M ${position(points[0])}`;
  for (let i = 1; i < points.length - 1; i++) {
    const current = points[i];
    const next = points[i + 1];
    path += ` Q ${position(current)} ${position({ x: (current.x + next.x) / 2, y: (current.y + next.y) / 2 })}`;
  }
  return `${path} L ${position(points[points.length - 1])}`;
}

export function commitInk(history: InkHistory, strokes: InkStroke[]): InkHistory {
  if (strokes === history.strokes || (!strokes.length && !history.strokes.length)) return history;
  return { past: [...history.past.slice(-39), history.strokes], strokes, future: [] };
}

export function undoInk(history: InkHistory): InkHistory {
  const previous = history.past.at(-1);
  if (!previous) return history;
  return { past: history.past.slice(0, -1), strokes: previous, future: [history.strokes, ...history.future] };
}

export function redoInk(history: InkHistory): InkHistory {
  const [next, ...remaining] = history.future;
  if (!next) return history;
  return { past: [...history.past, history.strokes], strokes: next, future: remaining };
}

export function eraseInk(strokes: InkStroke[], trail: InkPoint[], width: number, height: number) {
  if (!trail.length || !strokes.length) return strokes;
  // Fast swipes can leave wide gaps between touch samples.
  const samples: InkPoint[] = [trail[0]];
  for (let index = 1; index < trail.length; index++) {
    const start = trail[index - 1];
    const end = trail[index];
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const steps = Math.max(1, Math.ceil(Math.hypot(dx * width, dy * height) / 6));
    for (let step = 1; step <= steps; step++) {
      samples.push({ x: start.x + dx * step / steps, y: start.y + dy * step / steps });
    }
  }
  const retained = strokes.filter((stroke) => {
    const radius = 12 + inkWidth(stroke, width) / 2;
    return !samples.some((point) => stroke.points.some((end, index) => {
      const start = stroke.points[Math.max(index - 1, 0)];
      const dx = (end.x - start.x) * width;
      const dy = (end.y - start.y) * height;
      const x = (point.x - start.x) * width;
      const y = (point.y - start.y) * height;
      const lengthSquared = dx * dx + dy * dy;
      const t = lengthSquared ? Math.max(0, Math.min(1, (x * dx + y * dy) / lengthSquared)) : 0;
      return Math.hypot(x - t * dx, y - t * dy) <= radius;
    }));
  });
  return retained.length === strokes.length ? strokes : retained;
}
