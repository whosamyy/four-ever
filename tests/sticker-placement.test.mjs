import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  canCaptureDecorations, duplicateDecoration, fitDecoration, moveDecoration, moveDecorationLayer,
} from '../src/features/editor/decoration-transform.ts';

const anchor = { x: 0.35, y: 0.62, scale: 0.21, rotation: 0 };
const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} ≠ ${expected}`);

test('normalized transforms survive layout switches and returning to the draft', () => {
  const sticker = Object.freeze({ ...anchor, id: 1, artwork: 'bow', rotation: 15 });
  const classic = fitDecoration(200, 580, sticker);
  const collage = fitDecoration(300, 240, sticker);
  for (const [frame, width, height] of [[classic, 200, 580], [collage, 300, 240]]) {
    close((frame.left + frame.side / 2) / width, sticker.x);
    close((frame.top + frame.side / 2) / height, sticker.y);
    close(frame.side / width, sticker.scale);
    assert.equal(frame.transform.rotation, sticker.rotation);
  }
  assert.deepEqual(fitDecoration(200, 580, sticker), classic);
});

test('dragging uses canvas points and stops rotated stickers at every edge', () => {
  const width = 255;
  const height = 180;
  const moved = moveDecoration(width, height, anchor, 25.5, -18);
  close(moved.x, 0.45);
  close(moved.y, 0.52);
  for (const dx of [-1000, 1000]) {
    for (const dy of [-1000, 1000]) {
      const edge = moveDecoration(width, height, { ...anchor, rotation: 45, scale: 0.45 }, dx, dy);
      const frame = fitDecoration(width, height, edge);
      const extent = frame.side * Math.SQRT2 / 2;
      close(edge.x * width, dx < 0 ? extent : width - extent);
      close(edge.y * height, dy < 0 ? extent : height - extent);
    }
  }
});

test('resize clamps scale and wraps rotation without overflowing a short canvas', () => {
  const original = Object.freeze({ x: 0.02, y: 0.97, scale: 2, rotation: 405 });
  const frame = fitDecoration(235, 80, original);
  assert.equal(frame.transform.rotation, 45);
  assert.equal(frame.transform.scale, 0.55);
  close(frame.side * Math.SQRT2, 80);
  close(frame.transform.y, 0.5);
  assert.equal(fitDecoration(235, 80, { ...original, scale: 0 }).transform.scale, 0.12);
  assert.equal(original.y, 0.97);
});

test('duplicates have distinct IDs, retain scale and rotation, and can be layered independently', () => {
  const first = { ...anchor, id: 3, artwork: 'bow', rotation: -15 };
  const second = { ...anchor, id: 5, artwork: 'star' };
  const original = [first, second];
  assert.equal(duplicateDecoration(original, first, 5), original);
  const duplicated = duplicateDecoration(original, first, 6);
  assert.deepEqual(duplicated.map(({ id }) => id), [3, 5, 6]);
  const copy = duplicated[2];
  assert.equal(copy.artwork, first.artwork);
  assert.equal(copy.scale, first.scale);
  assert.equal(copy.rotation, first.rotation);
  assert.notEqual(copy.x, first.x);
  assert.equal(moveDecorationLayer(duplicated, 6, 1), duplicated);
  const back = moveDecorationLayer(duplicated, 6, -1);
  assert.deepEqual(back.map(({ id }) => id), [3, 6, 5]);
  assert.deepEqual(moveDecorationLayer(back, 6, 1), duplicated);
  assert.deepEqual(original, [first, second]);
});

test('capture waits for every gesture to finish and the current canvas to report its measurement', () => {
  assert.equal(canCaptureDecorations(1, 4, 4), false);
  assert.equal(canCaptureDecorations(0, 4, 5), false);
  assert.equal(canCaptureDecorations(0, -1, -1), false);
  assert.equal(canCaptureDecorations(0, 5, 5), true);
});
