import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import ts from 'typescript';

import * as placement from '../src/features/editor/sticker-placement.ts';
import * as geometry from '../src/features/strip-layout.ts';

const require = createRequire(import.meta.url);
const root = new URL('../', import.meta.url);

// Inspect the React element tree without loading native image or view managers.
function loadCanvasModule(path, dependencies = {}) {
  const { outputText } = ts.transpileModule(readFileSync(new URL(path, root), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
  });
  const native = {
    Image: 'Image', Text: 'Text', View: 'View',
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
    '@/features/strip-layout': geometry, './sticker-placement': placement, './strip-design': art,
  });
  const photos = ['shot-one', 'shot-two', 'shot-three', 'shot-four'];
  const caption = 'A long caption to wrap in the footer with art';
  const dateLabel = '11/29/2026';
  const stickers = art.stickers.map(({ id }, index) => ({
    id: index + 1, artwork: id, size: 'Large', tilt: 15,
    position: placement.stickerPositions[index] ?? null,
  }));
  assert.equal(presets.length, 15);
  assert.equal(stickers.length, 26);
  assert.equal(new Set(art.stickers.map(({ id }) => id)).size, 26);

  for (const { decoration: theme, color, textColor } of presets) {
    const decoration = art.decorations[theme];
    for (const layoutMode of ['vertical', 'collage']) {
      const loaded = [];
      const width = 191;
      const geometryResult = geometry.getStripLayout(width, decoration.filmRail ? 16 : 11, 7, 1.5, 60, layoutMode);
      const nodes = descend(StripCanvas({
        photos, width, height: geometryResult.footerY + 100, layoutMode,
        appearance: { frameColor: color, inkColor: textColor, decoration },
        details: { caption, showDate: true, stickers }, dateLabel,
        decorationKey: theme, measurementKey: 'test',
        onDecorationLoad: (id) => loaded.push(id),
        onPhotoLoad: () => {}, onMeasure: () => {},
      }));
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
      const stickerTray = nodes.find(({ props }) => props.style?.flexWrap === 'wrap');
      assert.equal(stickerTray?.props.style.width, '100%');
      assert.ok(nodes.some(({ props }) => props.children === dateLabel));
      if (decoration.filmRail) {
        const rails = nodes.filter(({ props }) => props.style?.[0]?.left === 5);
        assert.equal(rails.length, layoutMode === 'collage' ? 6 : 12);
      }
    }
  }
});
