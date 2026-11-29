import assert from 'node:assert/strict';
import { test } from 'node:test';

import { getStripLayout } from '../src/features/strip-layout.ts';

test('four-cut layout keeps the photos evenly spaced and inside the measured width', () => {
  for (const width of [151, 211]) {
    const padding = 9;
    const gap = 6;
    const layout = getStripLayout(width, padding, gap, 3 / 2);

    assert.deepEqual(layout, getStripLayout(width, padding, gap, 3 / 2, 60, 'vertical'));
    assert.equal(layout.photos.length, 4);
    layout.photos.forEach((photo, index) => {
      assert.equal(photo.x, padding);
      assert.equal(photo.x + photo.width, width - padding);
      assert.ok(Math.abs(photo.width / photo.height - 3 / 2) < 1e-9);
      assert.ok(Math.abs(photo.y - (padding + index * (photo.height + gap))) < 1e-9);
    });
    const last = layout.photos[3];
    assert.ok(Math.abs(layout.footerY - (last.y + last.height)) < 1e-9);
    assert.equal(layout.height, layout.footerY + 60 + padding);
  }
});

test('collage places the reference photos in reading order and leaves room for the footer', () => {
  assert.deepEqual(getStripLayout(191, 11, 7, 1.5, 60, 'collage'), {
    width: 191,
    height: 197,
    photos: [
      { x: 11, y: 11, width: 81, height: 54 },
      { x: 99, y: 11, width: 81, height: 54 },
      { x: 11, y: 72, width: 81, height: 54 },
      { x: 99, y: 72, width: 81, height: 54 },
    ],
    footerY: 126,
  });
});

test('fractional collage widths and the Classic Film inset keep equal gutters and bounds', () => {
  const gap = 7;
  const aspectRatio = 1.5;
  const footerHeight = 38;
  const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9);

  for (const [width, padding] of [[151.25, 11], [211.5, 16]]) {
    const layout = getStripLayout(width, padding, gap, aspectRatio, footerHeight, 'collage');
    assert.equal(layout.photos.length, 4);
    const [topLeft, topRight, bottomLeft, bottomRight] = layout.photos;

    for (const photo of layout.photos) {
      close(photo.width, topLeft.width);
      close(photo.height, topLeft.height);
      close(photo.width / photo.height, aspectRatio);
      assert.ok(photo.x >= padding - 1e-9 && photo.x + photo.width <= width - padding + 1e-9);
      assert.ok(photo.y >= padding - 1e-9 && photo.y + photo.height <= layout.footerY + 1e-9);
    }

    close(topLeft.x, padding);
    close(topLeft.y, padding);
    close(topRight.x + topRight.width, width - padding);
    close(bottomRight.x + bottomRight.width, width - padding);
    close(topRight.y, topLeft.y);
    close(bottomRight.y, bottomLeft.y);
    close(bottomLeft.x, topLeft.x);
    close(bottomRight.x, topRight.x);
    close(topRight.x - (topLeft.x + topLeft.width), gap);
    close(bottomLeft.y - (topLeft.y + topLeft.height), gap);
    close(layout.footerY, bottomRight.y + bottomRight.height);
    close(layout.height, layout.footerY + footerHeight + padding);
  }
});

test('both layouts reject unusable width and non-positive aspect ratios', () => {
  const invalidDimensions = /Invalid strip dimensions/;
  for (const [mode, minimumWidth] of [['vertical', 22], ['collage', 29]]) {
    for (const width of [0, minimumWidth - 0.5, minimumWidth]) {
      assert.throws(() => getStripLayout(width, 11, 7, 1.5, 60, mode), invalidDimensions);
    }
    for (const aspectRatio of [0, -1]) {
      assert.throws(() => getStripLayout(191, 11, 7, aspectRatio, 60, mode), invalidDimensions);
    }
  }
});

test('both layouts reject non-finite values in every geometry argument', () => {
  const valid = [191, 11, 7, 1.5, 60];
  const fields = ['width', 'padding', 'gap', 'aspect ratio', 'footer height'];

  for (const mode of ['vertical', 'collage']) {
    for (const [index, field] of fields.entries()) {
      for (const value of [NaN, Infinity, -Infinity]) {
        const args = [...valid];
        args[index] = value;
        assert.throws(() => getStripLayout(...args, mode), /Invalid strip dimensions/, `${mode}: ${field} = ${value}`);
      }
    }
  }
});

test('both layouts reject negative padding, gap, and footer height but allow zero', () => {
  for (const mode of ['vertical', 'collage']) {
    for (const args of [[191, -1, 7, 1.5, 60], [191, 11, -1, 1.5, 60], [191, 11, 7, 1.5, -1]]) {
      assert.throws(() => getStripLayout(...args, mode), /Invalid strip dimensions/);
    }

    const layout = getStripLayout(192, 0, 0, 1.5, 0, mode);
    assert.equal(layout.photos.length, 4);
    assert.equal(layout.height, layout.footerY);
  }
});
