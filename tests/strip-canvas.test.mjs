import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import ts from 'typescript';

import * as textDecorations from '../src/features/editor/text-decoration.ts';
import * as transforms from '../src/features/editor/decoration-transform.ts';
import * as geometry from '../src/features/strip-layout.ts';

const require = createRequire(import.meta.url);
const root = new URL('../', import.meta.url);

// Inspect the React element tree without loading native image or view managers.
function loadCanvasModule(path, dependencies = {}) {
  const { outputText } = ts.transpileModule(readFileSync(new URL(path, root), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
  });
  const native = {
    Image: 'Image', Text: 'Text', View: 'View', Pressable: 'Pressable',
    StyleSheet: { absoluteFill: {}, create: (styles) => styles, hairlineWidth: 1 },
  };
  const module = { exports: {} };
  Function('require', 'module', 'exports', outputText)((id) => {
    if (id === 'react-native') return native;
    if (id in dependencies) return dependencies[id];
    if (id.startsWith('@/assets/')) {
      const bytes = readFileSync(new URL(id.slice(2), root));
      assert.equal(bytes.subarray(1, 4).toString(), 'PNG', id);
      return id;
    }
    return require(id);
  }, module, module.exports);
  return module.exports;
}

function descend(child) {
  if (Array.isArray(child)) return child.flatMap(descend);
  if (child?.props) return [child, ...descend(child.props.children)];
  return [];
}

test('both canvases render the same four photos in order with every theme and sticker', () => {
  const art = loadCanvasModule('src/features/editor/strip-design.ts');
  const { presets } = loadCanvasModule('src/features/preset-controls.tsx', { './editor/strip-design': art });
  const { default: StripCanvas } = loadCanvasModule('src/features/editor/strip-canvas.tsx', {
    '@/features/strip-layout': geometry, './decoration-transform': transforms, './interactive-decoration': 'InteractiveDecoration', './strip-design': art,
    './text-art': 'TextArt', './text-decoration': textDecorations,
  });
  const photos = ['shot-one', 'shot-two', 'shot-three', 'shot-four'];
  const caption = 'A long caption to wrap in the footer with art';
  const dateLabel = '11/29/2026';
  const stickers = art.stickers.map(({ id }, index) => ({
    kind: 'sticker', id: index + 1, artwork: id, scale: 0.35, rotation: 15,
    x: index / 26, y: 1 - index / 26,
  }));
  const text = textDecorations.createTextDecoration(27, 'Forever looks good on us');
  const elements = [stickers[0], text, ...stickers.slice(1)];
  assert.equal(presets.length, 15);
  assert.equal(stickers.length, 26);
  assert.equal(new Set(art.stickers.map(({ id }) => id)).size, 26);

  for (const { decoration: theme, color, textColor } of presets) {
    const decoration = art.decorations[theme];
    for (const layoutMode of ['vertical', 'collage']) {
      const loaded = [];
      const width = 191;
      const geometryResult = geometry.getStripLayout(width, decoration.filmRail ? 16 : 11, 7, 1.5, 60, layoutMode);
      const captureTarget = { current: null };
      const canvas = StripCanvas({
        photos, width, height: geometryResult.footerY + 100, layoutMode,
        appearance: { frameColor: color, inkColor: textColor, decoration },
        details: { caption, showDate: true, elements }, dateLabel,
        decorationKey: theme, measurementKey: 'test',
        onDecorationLoad: (id) => loaded.push(id),
        onPhotoLoad: () => {}, onMeasure: () => {},
        ink: { key: 'ink-revision', uri: 'data:image/png;base64,drawing', onLoad: () => {}, onError: () => {} },
        captureTarget, outlinedElementId: text.id, fontsLoaded: true, editingKind: 'text', interaction: { disabled: false },
      });
      const capture = canvas.props.children[0];
      const outline = canvas.props.children[1];
      assert.equal(capture.props.ref, captureTarget);
      const nodes = descend(capture);
      assert.ok(outline.props.style[0].borderWidth);
      assert.ok(!nodes.includes(outline));
      const drawing = nodes.find(({ props }) => props.accessibilityLabel === 'Handwritten drawing');
      assert.equal(drawing.type, 'Image');
      assert.equal(drawing.key, 'ink-revision');
      assert.equal(drawing.props.source.uri, 'data:image/png;base64,drawing');
      assert.equal(drawing.props.pointerEvents, 'none');
      assert.equal(drawing, nodes.at(-1));
      const renderedStickers = nodes.filter(({ type }) => type === 'InteractiveDecoration');
      assert.deepEqual(renderedStickers.map(({ props }) => props.transform), elements);
      assert.deepEqual(nodes.find(({ type }) => type === 'TextArt').props.item, text);
      assert.equal(nodes.find(({ type }) => type === 'TextArt').props.fontReady, true);
      const photoNodes = nodes.filter(({ props }) => /^Photo [1-4]$/.test(props.accessibilityLabel ?? ''));
      assert.deepEqual(photoNodes.map(({ props }) => props.source.uri), photos);
      assert.deepEqual(photoNodes.map(({ props }) => props.accessibilityLabel), ['Photo 1', 'Photo 2', 'Photo 3', 'Photo 4']);
      photoNodes.forEach(({ props }, index) => {
        const { x, y, width, height } = geometryResult.photos[index];
        const { left, top, width: actualWidth, height: actualHeight } = props.style.at(-1);
        assert.deepEqual(
          { left, top, width: actualWidth, height: actualHeight },
          { left: x, top: y, width, height }
        );
      });
      for (const { props } of nodes) props.onLoad?.();
      const expectedAssets = [
        `${theme}:mark`,
        ...(decoration.pattern ? [`${theme}:pattern`] : []),
        ...(decoration.cornerMark ? [`${theme}:corner`] : []),
        ...stickers.map(({ id }) => `sticker-${id}`),
      ];
      assert.deepEqual(loaded.sort(), expectedAssets.sort());
      const captionNode = nodes.find(({ props }) => props.children === caption);
      assert.equal(captionNode?.props.style[0].maxWidth, '100%');
      assert.ok(nodes.some(({ props }) => props.children === dateLabel));
      if (decoration.filmRail) {
        const rails = nodes.filter(({ props }) => props.style?.[0]?.left === 5);
        assert.equal(rails.length, layoutMode === 'collage' ? 6 : 12);
      }
    }
  }
});
