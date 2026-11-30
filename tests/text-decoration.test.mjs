import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  duplicateDecoration, fitDecoration, moveDecoration, moveDecorationLayer, removeDecoration,
} from '../src/features/editor/decoration-transform.ts';
import {
  createTextDecoration, normalizeTextColor, textFontsReady, textShape, updateTextDecoration, TEXT_LIMIT,
} from '../src/features/editor/text-decoration.ts';

test('independent text edits keep identity and transforms and validate custom colors', () => {
  const first = createTextDecoration(1);
  const second = createTextDecoration(2, 'Better together');
  const edited = updateTextDecoration(first, {
    content: 'a'.repeat(TEXT_LIMIT + 8), font: 'romantic', align: 'right', opacity: 0,
    background: null, shadow: true,
  });
  assert.equal(edited.id, 1);
  assert.equal(edited.x, first.x);
  assert.equal(edited.y, first.y);
  assert.equal(edited.scale, first.scale);
  assert.equal(edited.content.length, TEXT_LIMIT);
  assert.equal(edited.align, 'right');
  assert.equal(edited.opacity, 0.2);
  assert.equal(edited.background, null);
  assert.equal(edited.shadow, true);
  assert.equal(first.content, 'With love');
  assert.equal(second.content, 'Better together');
  assert.equal(normalizeTextColor('  A52144  '), '#a52144');
  assert.equal(normalizeTextColor('#acf'), undefined);
  assert.equal(textFontsReady([second], false), true);
  assert.equal(textFontsReady([second, edited], false), false);
  assert.equal(textFontsReady([second, edited], true), true);
});

test('a rotated rectangular label stays within both canvases without changing its stored draft', () => {
  const item = Object.freeze({
    ...createTextDecoration(1, 'Four little moments'),
    ...moveDecoration(232, 670, createTextDecoration(1), 32, -65, textShape), scale: 0.81, rotation: 55,
  });
  const classic = fitDecoration(232, 670, item, textShape);
  const collage = fitDecoration(296, 273, item, textShape);
  for (const [frame, w, h] of [[classic, 232, 670], [collage, 296, 273]]) {
    const halfW = frame.side / 2;
    const halfH = frame.boxHeight / 2;
    const radians = 55 * Math.PI / 180;
    for (const dx of [-halfW, halfW]) {
      for (const dy of [-halfH, halfH]) {
        const x = frame.left + halfW + dx * Math.cos(radians) - dy * Math.sin(radians);
        const y = frame.top + halfH + dx * Math.sin(radians) + dy * Math.cos(radians);
        assert.ok(x >= -1e-9 && x <= w + 1e-9);
        assert.ok(y >= -1e-9 && y <= h + 1e-9);
      }
    }
  }
  assert.equal(item.rotation, 55);
  assert.equal(item.scale, 0.81);
  assert.deepEqual(fitDecoration(232, 670, item, textShape), classic);
  const resumed = JSON.parse(JSON.stringify(item));
  assert.deepEqual(resumed, item);
  assert.deepEqual(fitDecoration(232, 670, resumed, textShape), classic);
});

test('layering, duplication, and deletion work across text and sticker types', () => {
  const label = updateTextDecoration(createTextDecoration(1), { color: '#abc123', italic: true });
  const sticker = { ...createTextDecoration(2), kind: 'sticker', artwork: 'bow' };
  const moved = moveDecorationLayer([label, sticker], label.id, 1);
  assert.deepEqual(moved.map(({ kind }) => kind), ['sticker', 'text']);
  assert.equal(duplicateDecoration(moved, label, sticker.id), moved);
  const withCopy = duplicateDecoration(moved, label, 3);
  assert.equal(withCopy[2].color, label.color);
  assert.equal(withCopy[2].italic, label.italic);
  assert.equal(withCopy[2].rotation, label.rotation);
  assert.notEqual(withCopy[2].x, label.x);
  assert.deepEqual(removeDecoration(withCopy, label.id).map(({ id }) => id), [2, 3]);
  assert.deepEqual(withCopy.map(({ id }) => id), [2, 1, 3]);
});
