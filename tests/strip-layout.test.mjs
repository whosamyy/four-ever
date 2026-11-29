import assert from 'node:assert/strict';
import { test } from 'node:test';

import { getStripLayout } from '../src/features/strip-layout.ts';

test('four-cut layout keeps the photos evenly spaced and inside the measured width', () => {
  for (const width of [151, 211]) {
    const padding = 9;
    const gap = 6;
    const layout = getStripLayout(width, padding, gap, 3 / 2);

    assert.equal(layout.photos.length, 4);
    layout.photos.forEach((photo, index) => {
      assert.equal(photo.x, padding);
      assert.equal(photo.x + photo.width, width - padding);
      assert.ok(Math.abs(photo.width / photo.height - 3 / 2) < 1e-9);
      assert.ok(Math.abs(photo.y - (padding + index * (photo.height + gap))) < 1e-9);
    });
    const last = layout.photos[3];
    assert.ok(Math.abs(layout.footerY - (last.y + last.height)) < 1e-9);
  }
});
