import assert from 'node:assert/strict';
import { test } from 'node:test';

import { getStickerFrame, stickerPositions, stickerSizes, stickerTilts } from '../src/features/editor/sticker-placement.ts';

test('sticker slots preserve normalized centers and fit the strip at all sizes and tilts', () => {
  for (const [width, height] of [[160, 490], [235, 710]]) {
    for (const position of stickerPositions) {
      for (const [size, scale] of Object.entries(stickerSizes)) {
        const frame = getStickerFrame(width, height, position, size);
        const x = frame.left + frame.width / 2;
        const y = frame.top + frame.height / 2;

        assert.ok(Math.abs(x / width - position.x) < 1e-9);
        assert.ok(Math.abs(y / height - position.y) < 1e-9);
        assert.equal(frame.width, width * scale);

        for (const tilt of stickerTilts) {
          const angle = Math.abs(tilt * Math.PI / 180);
          const extent = frame.width * (Math.cos(angle) + Math.sin(angle)) / 2;
          assert.ok(x - extent >= 0 && x + extent <= width);
          assert.ok(y - extent >= 0 && y + extent <= height);
        }
      }
    }
  }
});

test('rotated stickers stay within short collage canvases without changing stored anchors', () => {
  for (const [width, height] of [[200, 160], [235, 80]]) {
    for (const position of stickerPositions) {
      for (const tilt of stickerTilts) {
        const frame = getStickerFrame(width, height, position, 'Large', tilt);
        const x = frame.left + frame.width / 2;
        const y = frame.top + frame.height / 2;
        const radians = Math.abs(tilt * Math.PI / 180);
        const extent = frame.width * (Math.cos(radians) + Math.sin(radians)) / 2;

        assert.equal(frame.width, frame.height);
        assert.ok(frame.width <= width * stickerSizes.Large);
        assert.ok(x - extent >= -1e-9 && x + extent <= width + 1e-9);
        assert.ok(y - extent >= -1e-9 && y + extent <= height + 1e-9);
      }
    }
  }
});
