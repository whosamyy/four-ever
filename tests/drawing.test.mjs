import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import CanvasKitInit from 'canvaskit-wasm';
import ts from 'typescript';

import * as ink from '../src/features/editor/drawing.ts';
import { getStripLayout } from '../src/features/strip-layout.ts';

const pen = { tool: 'pen', color: '#a52144', thickness: 0.02,
  points: [{ x: 0.2, y: 0.25 }, { x: 0.8, y: 0.25 }] };
const highlighter = { ...pen, tool: 'highlighter', color: '#c8b6ef',
  points: [{ x: 0.2, y: 0.75 }, { x: 0.8, y: 0.75 }] };

test('pen points are normalized, clipped at edges, and placed proportionally in both layouts', () => {
  assert.deepEqual(ink.normalizeInkPoint(-8, 1500, 200, 600), { x: 0, y: 1 });
  const point = ink.normalizeInkPoint(100, 150, 200, 600);
  assert.deepEqual(point, { x: 0.5, y: 0.25 });
  for (const layout of ['vertical', 'collage']) {
    const { height } = getStripLayout(200, 11, 7, 1.5, 60, layout);
    assert.match(ink.inkPath([point], 200, height), new RegExp(`^M 100[.]00 ${(height / 4).toFixed(2)} l`));
    assert.equal(ink.inkWidth(pen, 200), 4);
  }
  assert.match(ink.inkPath([...pen.points, point], 200, 600), / Q /);
  assert.deepEqual(point, { x: 0.5, y: 0.25 });
});

test('each stroke, eraser gesture and clear is reversible, and a fresh stroke drops redo', () => {
  const first = ink.commitInk(ink.emptyInk, [pen]);
  const both = ink.commitInk(first, [pen, highlighter]);
  assert.deepEqual(ink.undoInk(both).strokes, [pen]);
  assert.deepEqual(ink.redoInk(ink.undoInk(both)).strokes, [pen, highlighter]);
  const noHit = ink.eraseInk(both.strokes, [{ x: 0.5, y: 0.5 }], 200, 400);
  assert.equal(ink.commitInk(both, noHit), both);
  const erased = ink.commitInk(both, ink.eraseInk(both.strokes, [{ x: 0.5, y: 0.25 }], 200, 400));
  assert.deepEqual(erased.strokes, [highlighter]);
  assert.deepEqual(ink.undoInk(erased).strokes, [pen, highlighter]);
  const cleared = ink.commitInk(both, []);
  assert.deepEqual(cleared.strokes, []);
  assert.deepEqual(ink.undoInk(cleared).strokes, [pen, highlighter]);
  assert.deepEqual(ink.redoInk(ink.undoInk(cleared)).strokes, []);
  assert.deepEqual(ink.commitInk(ink.undoInk(both), [{ ...pen, color: '#fff6e9' }]).future, []);
});

test('a fast eraser swipe catches crossings between touch samples', () => {
  const strokes = [pen, highlighter];
  const trail = [{ x: 0.5, y: 0 }, { x: 0.5, y: 0.5 }];
  assert.deepEqual(ink.eraseInk(strokes, trail, 200, 400), [highlighter]);
});

test('Skia ink PNG survives decoding and compositing, including translucent highlighter', async () => {
  const kit = await CanvasKitInit();
  const { outputText } = ts.transpileModule(readFileSync(new URL('../src/features/editor/drawing-skia.native.tsx', import.meta.url), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
  });
  const skia = {
    PaintStyle: kit.PaintStyle, StrokeCap: kit.StrokeCap, StrokeJoin: kit.StrokeJoin, ImageFormat: kit.ImageFormat,
    Skia: {
      Color: kit.parseColorString,
      Path: { MakeFromSVGString(path) {
        const native = kit.Path.MakeFromSVGString(path);
        native.dispose = () => native.delete();
        return native;
      } },
      Paint() {
        const paint = new kit.Paint();
        paint.dispose = () => paint.delete();
        return paint;
      },
      Surface: { Make(width, height) {
        const surface = kit.MakeSurface(width, height);
        return {
          getCanvas: () => surface.getCanvas(),
          flush: () => surface.flush(),
          dispose: () => surface.delete(),
          makeImageSnapshot() {
            const image = surface.makeImageSnapshot();
            return { encodeToBase64: (format) => Buffer.from(image.encodeToBytes(format)).toString('base64'),
              dispose: () => image.delete() };
          },
        };
      } },
    },
  };
  const module = { exports: {} };
  const dependencies = {
    '@shopify/react-native-skia': skia, './drawing': ink, 'react-native-reanimated': {},
    'react-native': {}, 'react/jsx-runtime': {},
  };
  Function('require', 'module', 'exports', outputText)((id) => {
    assert.ok(Object.hasOwn(dependencies, id), id);
    return dependencies[id];
  }, module, module.exports);

  for (const [width, height] of [[200, 540], [300, 220]]) {
    const uri = module.exports.rasterizeInk([pen, highlighter], width, height, 1);
    assert.match(uri, /^data:image\/png;base64,/);
    const inkImage = kit.MakeImageFromEncoded(Buffer.from(uri.split(',')[1], 'base64'));
    assert.equal(inkImage.width(), width);
    assert.equal(inkImage.height(), height);
    const surface = kit.MakeSurface(width, height);
    const canvas = surface.getCanvas();
    canvas.clear(kit.WHITE);
    canvas.drawImage(inkImage, 0, 0);
    surface.flush();
    const output = surface.makeImageSnapshot();
    const png = kit.MakeImageFromEncoded(output.encodeToBytes(kit.ImageFormat.PNG));
    const pixel = (y) => Array.from(png.readPixels(width / 2, Math.floor(height * y), {
      width: 1, height: 1, colorType: kit.ColorType.RGBA_8888, alphaType: kit.AlphaType.Unpremul, colorSpace: kit.ColorSpace.SRGB,
    }));
    assert.deepEqual(pixel(0.5), [255, 255, 255, 255]);
    assert.deepEqual(pixel(0.25), [165, 33, 68, 255]);
    assert.ok(pixel(0.75)[1] > 182 && pixel(0.75)[1] < 255);
    png.delete(); output.delete(); surface.delete(); inkImage.delete();
  }
});
