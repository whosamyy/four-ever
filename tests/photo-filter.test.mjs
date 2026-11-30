import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  classicMatrix, defaultFilterSelection, getFilterMatrix, getFilterSize, normalizeFilterIntensity,
  photoFilters, selectFilterPhotos, selectPhotoFilter,
} from '../src/features/editor/photo-filter.ts';

test('the ten presets have distinct transforms and identity-to-preset intensity', () => {
  const original = getFilterMatrix(defaultFilterSelection);
  assert.equal(photoFilters.length, 10);
  const full = photoFilters.map(({ id }) => getFilterMatrix({ id, intensity: 100 }));
  assert.equal(new Set(full.map((matrix) => matrix.join(','))).size, 10);
  assert.deepEqual(classicMatrix.slice(0, 5), classicMatrix.slice(5, 10));
  assert.deepEqual(classicMatrix.slice(0, 5), classicMatrix.slice(10, 15));
  for (const { id } of photoFilters) {
    const matrix = getFilterMatrix({ id, intensity: 100 });
    assert.deepEqual(getFilterMatrix({ id, intensity: 0 }), original);
    assert.deepEqual(getFilterMatrix({ id, intensity: 50 }), matrix.map((channel, index) => (channel + original[index]) / 2));
    assert.deepEqual(matrix.slice(15), [0, 0, 0, 1, 0]);
  }
  assert.equal(normalizeFilterIntensity(-1), 0);
  assert.equal(normalizeFilterIntensity(110), 100);
  assert.equal(normalizeFilterIntensity(28.6), 29);
  assert.deepEqual(getFilterSize(3024, 4032), { width: 720, height: 960 });
  assert.deepEqual(getFilterSize(3024, 4032, 176), { width: 132, height: 176 });
});

test('selecting filters preserves intensity, resetting uses originals, and incomplete work cannot export', () => {
  const originals = ['one', 'two', 'three', 'four'];
  const filtered = ['bw-one', 'bw-two', 'bw-three', 'bw-four'];
  const selection = selectPhotoFilter({ id: 'classic', intensity: 42 }, 'cool-film');
  assert.deepEqual(selection, { id: 'cool-film', intensity: 42 });
  assert.equal(selectFilterPhotos(originals, filtered.slice(0, 3), selection), null);
  assert.equal(selectFilterPhotos(originals, filtered, selection), filtered);
  assert.equal(selectFilterPhotos(originals, filtered, { ...selection, intensity: 0 }), originals);
  const reset = selectPhotoFilter(selection, 'original');
  assert.deepEqual(reset, defaultFilterSelection);
  assert.equal(selectFilterPhotos(originals, filtered, reset), originals);
  assert.deepEqual(selectPhotoFilter(reset, 'dreamy'), { id: 'dreamy', intensity: 100 });
});
