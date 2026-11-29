import assert from 'node:assert/strict';
import { test } from 'node:test';
import { setImmediate } from 'node:timers/promises';

import { captureSession, posePacks } from '../src/features/booth/capture-session.ts';

async function advance(clock, milliseconds) {
  clock.tick(milliseconds);
  await setImmediate();
}

test('captures four ordered shots with the selected timer and distinct prompts from the chosen pack', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });

  for (const [seconds, posePack] of [[3, 'Random'], [5, 'Besties'], [10, 'Couples'], [3, 'Silly'], [5, 'Cute']]) {
    const ticks = [];
    const poses = [];
    const progress = [];
    let captureCount = 0;
    const result = captureSession({
      signal: new AbortController().signal,
      settings: { seconds, posePack },
      takePhoto: async () => `photo-${++captureCount}`,
      onTick(remaining, pose) {
        ticks.push(remaining);
        if (remaining === seconds) poses.push(pose);
      },
      onTakingPhoto() {},
      onCaptured: (count) => progress.push(count),
    });

    for (let shot = 0; shot < 4; shot++) {
      for (let tick = 0; tick < seconds - 1; tick++) {
        await advance(t.mock.timers, 1000);
        assert.equal(captureCount, shot);
      }
      await advance(t.mock.timers, 1000);
      assert.equal(captureCount, shot + 1);
      await advance(t.mock.timers, 180);
    }

    const expectedTicks = Array.from({ length: seconds }, (_, index) => seconds - index);
    assert.deepEqual(await result, ['photo-1', 'photo-2', 'photo-3', 'photo-4']);
    assert.deepEqual(ticks, Array.from({ length: 4 }, () => expectedTicks).flat());
    assert.deepEqual(progress, [1, 2, 3, 4]);
    assert.equal(new Set(poses).size, 4);
    const pool = posePack === 'Random' ? Object.values(posePacks).flat() : posePacks[posePack];
    assert.ok(poses.every((pose) => pool.includes(pose)));
  }
});

test('cancelling during the countdown prevents the shutter from firing', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const controller = new AbortController();
  const result = captureSession({
    signal: controller.signal,
    takePhoto: async () => assert.fail('Shutter fired after cancellation'),
    onTick() {},
    onTakingPhoto() {},
    onCaptured() {},
  });

  controller.abort();
  assert.equal(await result, null);
});

test('cancelling an in-flight capture ignores its late result', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const controller = new AbortController();
  const capture = Promise.withResolvers();
  let shutterStarted = false;
  const result = captureSession({
    signal: controller.signal,
    takePhoto: () => {
      shutterStarted = true;
      return capture.promise;
    },
    onTick() {},
    onTakingPhoto() {},
    onCaptured: () => assert.fail('Late photo updated progress'),
  });

  for (let second = 0; second < 3; second++) {
    await advance(t.mock.timers, 1000);
  }
  assert.equal(shutterStarted, true);
  controller.abort();
  capture.resolve('late-photo');
  assert.equal(await result, null);
});
