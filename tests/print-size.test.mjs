import assert from 'node:assert/strict';
import { test } from 'node:test';

import { getPrintSize } from '../src/features/editor/print-size.ts';

test('the print reveal fits tall and wide PNGs without stretching them', () => {
  for (const ratio of [0.34, 1, 1.4]) {
    const { width, height } = getPrintSize(ratio, 180, 240);
    assert.ok(width <= 180 && height <= 240);
    assert.ok(Math.abs(width / height - ratio) < 1e-9);
  }
  assert.equal(getPrintSize(0.34, 180, 240).height, 240);
  assert.equal(getPrintSize(1.4, 180, 240).width, 180);
});
