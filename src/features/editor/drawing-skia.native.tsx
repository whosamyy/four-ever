import { Canvas, ImageFormat, Path, PaintStyle, Skia, StrokeCap, StrokeJoin, type SkPaint } from '@shopify/react-native-skia';
import { useDerivedValue, type SharedValue } from 'react-native-reanimated';
import { StyleSheet, View } from 'react-native';

import { inkOpacity, inkPath, inkWidth, type InkPoint, type InkStroke, type InkStyle } from './drawing';

export const supportsDrawing = true;

export function rasterizeInk(strokes: InkStroke[], width: number, height: number, density: number) {
  const scale = Math.min(density, 2048 / Math.max(width, height));
  const surface = Skia.Surface.Make(Math.ceil(width * scale), Math.ceil(height * scale));
  if (!surface) throw new Error('Could not make drawing surface');
  let paint: SkPaint | undefined;
  try {
    const canvas = surface.getCanvas();
    canvas.scale(scale, scale);
    paint = Skia.Paint();
    paint.setAntiAlias(true);
    paint.setStyle(PaintStyle.Stroke);
    paint.setStrokeCap(StrokeCap.Round);
    paint.setStrokeJoin(StrokeJoin.Round);
    for (const stroke of strokes) {
      const path = Skia.Path.MakeFromSVGString(inkPath(stroke.points, width, height));
      if (!path) continue;
      try {
        paint.setColor(Skia.Color(stroke.color));
        paint.setAlphaf(inkOpacity(stroke.tool));
        paint.setStrokeWidth(inkWidth(stroke, width));
        canvas.drawPath(path, paint);
      } finally {
        path.dispose();
      }
    }
    surface.flush();
    const image = surface.makeImageSnapshot();
    try {
      const png = image.encodeToBase64(ImageFormat.PNG);
      if (!png) throw new Error('Could not encode drawing');
      return `data:image/png;base64,${png}`;
    } finally {
      image.dispose();
    }
  } finally {
    paint?.dispose();
    surface.dispose();
  }
}

export function LiveInk({ stroke, points, width, height }: {
  stroke: InkStyle;
  points: SharedValue<InkPoint[]>;
  width: number;
  height: number;
}) {
  const path = useDerivedValue(() => inkPath(points.get(), width, height) || 'M 0 0');
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill} accessible={false}>
      <Canvas style={StyleSheet.absoluteFill}>
        <Path path={path} color={stroke.color} opacity={inkOpacity(stroke.tool)}
          style="stroke" strokeWidth={inkWidth(stroke, width)} strokeCap="round" strokeJoin="round" />
      </Canvas>
    </View>
  );
}
