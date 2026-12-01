import assert from 'node:assert/strict';
import { test } from 'node:test';

import CanvasKitInit from 'canvaskit-wasm';

import { coverCrop, encodeLiveGif, gifFrame, gifTiming } from '../src/features/editor/live-gif.ts';

const colors = [[196, 42, 61], [122, 179, 83], [83, 111, 209], [242, 200, 51]];
const sources = ['shot1', 'shot2', 'shot3', 'shot4'];
const { width, height } = gifFrame;
const classic = gifTiming('Classic Loop', 'Normal');
const makeFrame = ([r, g, b], w = width, h = height) => {
  const pixels = new Uint8Array(w * h * 4);
  for (let i = 0; i < pixels.length; i += 4) pixels.set([r, g, b, 255], i);
  return pixels;
};

test('a Boomerang GIF decodes independently to six ordered frames with the expected timing and infinite repeat', async () => {
  const kit = await CanvasKitInit();
  const progress = [];
  const timing = gifTiming('Boomerang', 'Fast');
  const bytes = await encodeLiveGif(sources, width, height, timing,
    async (source) => makeFrame(colors[sources.indexOf(source)]),
    new AbortController().signal, (count) => progress.push(count));
  assert.deepEqual(progress, [1, 2, 3, 4, 5, 6]);
  const file = Buffer.from(bytes);
  assert.equal(file.subarray(0, 6).toString(), 'GIF89a');
  const loop = file.indexOf('NETSCAPE2.0');
  assert.ok(loop >= 0);
  assert.deepEqual([...file.subarray(loop + 11, loop + 16)], [3, 1, 0, 0, 0]);
  assert.equal(file.at(-1), 0x3b);
  const animation = kit.MakeAnimatedImageFromEncoded(bytes);
  assert.ok(animation);
  try {
    assert.equal(animation.getFrameCount(), 6);
    assert.equal(animation.width(), width);
    assert.equal(animation.height(), height);
    for (const [index, color] of [colors[0], colors[1], colors[2], colors[3], colors[2], colors[1]].entries()) {
      if (index !== 0) assert.equal(animation.decodeNextFrame(), timing.delay);
      assert.equal(animation.currentFrameDuration(), timing.delay);
      const image = animation.makeImageAtCurrentFrame();
      try {
        const [r, g, b, a] = image.readPixels(10, 10, {
          width: 1, height: 1, alphaType: kit.AlphaType.Unpremul,
          colorType: kit.ColorType.RGBA_8888, colorSpace: kit.ColorSpace.SRGB,
        });
        [r, g, b].forEach((channel, channelIndex) => assert.ok(Math.abs(channel - color[channelIndex]) <= 5));
        assert.equal(a, 255);
      } finally {
        image.delete();
      }
    }
    animation.reset();
    assert.equal(animation.currentFrameDuration(), timing.delay);
  } finally {
    animation.delete();
  }
});

test('cancelling stops further frame reads and returns no file bytes', async () => {
  const controller = new AbortController();
  const opened = [];
  const bytes = await encodeLiveGif(sources, 8, 8, classic, async (source) => {
    opened.push(source);
    return makeFrame(colors[0], 8, 8);
  }, controller.signal, () => controller.abort());
  assert.equal(bytes, undefined);
  assert.deepEqual(opened, ['shot1']);
});

test('invalid frame buffers fail and portrait and landscape photos use centered cover crops', async () => {
  const signal = new AbortController().signal;
  await assert.rejects(encodeLiveGif(sources.slice(1), 8, 8, classic, async () => new Uint8Array(), signal), /four photos/);
  await assert.rejects(encodeLiveGif(sources, 8, 8, classic, async () => new Uint8Array(), signal), /frame size/);
  assert.deepEqual(coverCrop(300, 600, 320, 240), { x: 0, y: 187.5, width: 300, height: 225 });
  assert.deepEqual(coverCrop(600, 300, 320, 240), { x: 100, y: 0, width: 400, height: 300 });
});

test('all modes and speeds have the intended order and centisecond-friendly delays', () => {
  for (const [mode, order, delays] of [
    ['Classic Loop', [0, 1, 2, 3], [500, 350, 210]],
    ['Boomerang', [0, 1, 2, 3, 2, 1], [500, 350, 210]],
    ['Slow Memory', [0, 1, 2, 3], [850, 650, 450]],
  ]) {
    for (const [index, speed] of ['Slow', 'Normal', 'Fast'].entries()) {
      assert.deepEqual(gifTiming(mode, speed), { order, delay: delays[index] });
    }
  }
});

test('the native render pipeline encodes the filter, themed frame and caption into the actual GIF', async () => {
  const { readFileSync } = await import('node:fs');
  const ts = (await import('typescript')).default;
  const filters = await import('../src/features/editor/photo-filter.ts');
  const kit = await CanvasKitInit();
  const input = kit.MakeSurface(120, 180);
  input.getCanvas().clear(kit.Color(196, 42, 61));
  const inputImage = input.makeImageSnapshot();
  const jpg = inputImage.encodeToBytes(kit.ImageFormat.PNG);
  inputImage.delete();
  input.delete();
  const { outputText } = ts.transpileModule(readFileSync(new URL('../src/features/editor/live-memory.ios.ts', import.meta.url), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  });
  const typeface = kit.Typeface.MakeFreeTypeFaceFromData(readFileSync(new URL('../assets/fonts/AbrilFatface-Regular.ttf', import.meta.url)));
  const disposable = (object) => { object.dispose = () => object.delete(); return object; };
  const files = new Map();
  class File {
    constructor(...parts) { this.uri = parts.join('/'); }
    get exists() { return files.has(this.uri); }
    async arrayBuffer() { return jpg.slice().buffer; }
    create() { files.set(this.uri, null); }
    write(bytes) { files.set(this.uri, bytes.slice()); }
    delete() { files.delete(this.uri); }
  }
  const skia = {
    AlphaType: kit.AlphaType, ColorType: kit.ColorType, FilterMode: kit.FilterMode, MipmapMode: kit.MipmapMode,
    matchFont: ({ fontSize }) => disposable(new kit.Font(typeface, fontSize)),
    Skia: {
      Color: kit.parseColorString, XYWHRect: kit.XYWHRect,
      Data: { fromBytes: (bytes) => ({ bytes, dispose() {} }) },
      Image: { MakeImageFromEncoded: ({ bytes }) => disposable(kit.MakeImageFromEncoded(bytes)) },
      Paint: () => disposable(new kit.Paint()),
      ColorFilter: { MakeMatrix: (matrix) => disposable(kit.ColorFilter.MakeMatrix(matrix)) },
      Surface: { Make(w, h) {
        const surface = kit.MakeSurface(w, h);
        const canvas = surface.getCanvas();
        const read = canvas.readPixels.bind(canvas);
        canvas.readPixels = (x, y, info) => read(x, y, { ...info, colorSpace: kit.ColorSpace.SRGB });
        return { getCanvas: () => canvas, flush: () => surface.flush(), dispose: () => surface.delete() };
      } },
    },
  };
  const module = { exports: {} };
  const maps = {
    '@shopify/react-native-skia': skia, 'expo-file-system': { File, Paths: { cache: 'cache' } },
    './live-gif': { coverCrop, encodeLiveGif, gifFrame, gifTiming }, './photo-filter': filters,
  };
  Function('require', 'module', 'exports', outputText)((id) => maps[id], module, module.exports);
  const theme = { frameColor: '#f9dce4', inkColor: '#522b35', accent: '#a52144', filmRail: false };
  const design = { mode: 'Classic Loop', speed: 'Normal', caption: 'With love', branded: true };
  try {
    const uri = await module.exports.generateLiveMemory(sources, { id: 'classic', intensity: 100 }, theme, design,
      new AbortController().signal, () => {});
    const bytes = files.get(uri);
    assert.ok(bytes);
    const image = kit.MakeImageFromEncoded(bytes);
    try {
      const info = { alphaType: kit.AlphaType.Unpremul, colorType: kit.ColorType.RGBA_8888, colorSpace: kit.ColorSpace.SRGB };
      const [r, g, b] = image.readPixels(100, 100, { ...info, width: 1, height: 1 });
      assert.ok(Math.abs(r - g) <= 4 && Math.abs(g - b) <= 4);
      const [fr, fg, fb] = image.readPixels(4, 4, { ...info, width: 1, height: 1 });
      assert.ok(fr > 240 && fg > 210 && fb > fg);
      for (const top of [295, 319]) {
        const text = image.readPixels(75, top, { ...info, width: 230, height: 13 });
        assert.ok(text.some((value, index) => index % 4 === 0 && value < 150), 'expected caption or branding pixels');
      }
    } finally {
      image.delete();
    }
    module.exports.removeLiveMemoryFile(uri);
    assert.equal(files.size, 0);
  } finally {
    typeface.delete();
  }
});
