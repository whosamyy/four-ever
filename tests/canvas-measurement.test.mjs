import assert from 'node:assert/strict';
import { test } from 'node:test';

import { isCanvasMeasured } from '../src/features/editor/canvas-measurement.ts';

test('rapid layout changes require a current measurement even when the width stays the same', () => {
  const firstStrip = { width: 191, height: 540, revision: 1 };
  const collage = { width: 191, height: 197, revision: 2 };

  assert.equal(isCanvasMeasured(firstStrip, 1), true);
  assert.equal(isCanvasMeasured(firstStrip, 2), false);
  assert.equal(isCanvasMeasured(collage, 2), true);
  assert.equal(isCanvasMeasured(firstStrip, 3), false);
  assert.equal(isCanvasMeasured(collage, 3), false);
  assert.equal(isCanvasMeasured({ ...firstStrip, revision: 3 }, 3), true);
  assert.equal(isCanvasMeasured({ ...collage, height: 0 }, 2), false);
  assert.equal(isCanvasMeasured({ ...collage, width: NaN }, 2), false);
});
