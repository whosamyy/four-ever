import { AlphaType, ColorType, FilterMode, MipmapMode, Skia, matchFont, type SkCanvas, type SkPaint } from '@shopify/react-native-skia';
import { File, Paths } from 'expo-file-system';

import type { LiveDesign, LiveTheme } from './live-design';
import { coverCrop, encodeLiveGif, gifFrame, gifTiming } from './live-gif';
import { getFilterMatrix, usesOriginalPhotos, type FilterSelection } from './photo-filter';

export const supportsLiveMemory = true;

function drawFrame(canvas: SkCanvas, paint: SkPaint, index: number, theme: LiveTheme, design: LiveDesign) {
  paint.setAntiAlias(true);
  paint.setColor(Skia.Color(theme.inkColor));
  canvas.drawRect(Skia.XYWHRect(14, 22, 356, 268), paint);
  paint.setColor(Skia.Color(theme.accent));
  canvas.drawRect(Skia.XYWHRect(16, 16, 352, 2), paint);
  for (let dot = 0; dot < 4; dot++) {
    const x = 174 + 12 * dot;
    canvas.drawCircle(x, 340, dot === index ? 3 : 1.5, paint);
  }

  if (theme.filmRail) {
    for (let y = 34; y < 280; y += 27) {
      canvas.drawRect(Skia.XYWHRect(5, y, 6, 9), paint);
      canvas.drawRect(Skia.XYWHRect(373, y, 6, 9), paint);
    }
  } else {
    for (const x of [26, 358]) {
      const y = x === 26 ? 318 + index * 2 : 325 - index * 2;
      paint.setStrokeWidth(1.5);
      canvas.drawLine(x - 5, y, x + 5, y, paint);
      canvas.drawLine(x, y - 5, x, y + 5, paint);
      canvas.drawCircle(x + 8, y - 7, 1.5, paint);
    }
  }

  const caption = design.caption.trim().replace(/\s+/g, ' ');
  const labels = [
    ...(caption ? [{ text: caption, y: design.branded ? 311 : 320, size: 20 }] : []),
    ...(design.branded ? [{ text: 'F O U R  E V E R', y: caption ? 329 : 320, size: caption ? 12 : 17 }] : []),
  ];
  paint.setColor(Skia.Color(theme.inkColor));
  for (const { text, y, size } of labels) {
    const font = matchFont({ fontFamily: 'Georgia', fontSize: size });
    try {
      const glyphs = font.getGlyphIDs(text);
      const width = font.getGlyphWidths(glyphs).reduce((total, advance) => total + advance, 0);
      const fittedWidth = Math.min(width, 300);
      if (width > fittedWidth) font.setSize(size * fittedWidth / width);
      canvas.drawText(text, (gifFrame.width - fittedWidth) / 2, y, paint, font);
    } finally {
      font.dispose();
    }
  }
}

async function readFrame(
  uri: string, index: number, filter: FilterSelection, theme: LiveTheme, design: LiveDesign, signal: AbortSignal
) {
  const bytes = new Uint8Array(await new File(uri).arrayBuffer());
  if (signal.aborted) return new Uint8Array();
  const encoded = Skia.Data.fromBytes(bytes);
  try {
    const image = Skia.Image.MakeImageFromEncoded(encoded);
    if (!image) throw new Error('Could not open a captured photo.');
    try {
      const { width, height } = gifFrame;
      const crop = coverCrop(image.width(), image.height(), 352, 264);
      const surface = Skia.Surface.Make(width, height);
      if (!surface) throw new Error('Could not create a GIF frame.');
      const paint = Skia.Paint();
      const framePaint = Skia.Paint();
      const matrix = usesOriginalPhotos(filter) ? undefined : Skia.ColorFilter.MakeMatrix(getFilterMatrix(filter));
      try {
        if (matrix) paint.setColorFilter(matrix);
        const canvas = surface.getCanvas();
        canvas.clear(Skia.Color(theme.frameColor));
        drawFrame(canvas, framePaint, index, theme, design);
        canvas.drawImageRectOptions(image, Skia.XYWHRect(crop.x, crop.y, crop.width, crop.height),
          Skia.XYWHRect(16, 24, 352, 264), FilterMode.Linear, MipmapMode.None, paint);
        surface.flush();
        const pixels = canvas.readPixels(0, 0, { width, height, colorType: ColorType.RGBA_8888, alphaType: AlphaType.Unpremul });
        if (!(pixels instanceof Uint8Array)) throw new Error('Could not read GIF pixels.');
        return pixels;
      } finally {
        matrix?.dispose();
        paint.dispose();
        framePaint.dispose();
        surface.dispose();
      }
    } finally {
      image.dispose();
    }
  } finally {
    encoded.dispose();
  }
}

export function removeLiveMemoryFile(uri: string) {
  try {
    const file = new File(uri);
    if (file.exists) file.delete();
  } catch {
    // The OS can reclaim the cache if removal fails.
  }
}

export async function generateLiveMemory(
  photos: string[], filter: FilterSelection, theme: LiveTheme, design: LiveDesign,
  signal: AbortSignal, onFrame: (completed: number) => void
) {
  const { width, height } = gifFrame;
  const gif = await encodeLiveGif(photos, width, height, gifTiming(design.mode, design.speed),
    (uri, index) => readFrame(uri, index, filter, theme, design, signal), signal, onFrame);
  if (!gif || signal.aborted) return;
  const file = new File(Paths.cache, `Four-Ever-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.gif`);
  try {
    file.create();
    file.write(gif);
    return file.uri;
  } catch (error) {
    removeLiveMemoryFile(file.uri);
    throw error;
  }
}
