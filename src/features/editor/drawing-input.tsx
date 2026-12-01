import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { useSharedValue, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { LiveInk } from './drawing-skia';
import { normalizeInkPoint, type InkPoint, type InkStroke } from './drawing';

type Props = {
  width: number;
  height: number;
  scrollGesture: ReturnType<typeof Gesture.Native>;
  activity: SharedValue<number>;
  captureLocked: SharedValue<boolean>;
  style?: Omit<InkStroke, 'points'>;
  onActive: (active: boolean) => void;
  onFinish: (points: InkPoint[]) => void;
};

export default function DrawingInput({
  width, height, scrollGesture, activity, captureLocked, style, onActive, onFinish,
}: Props) {
  const owned = useSharedValue(false);
  const points = useSharedValue<InkPoint[]>([]);

  function complete(trail: InkPoint[]) {
    if (trail.length) onFinish(trail);
    onActive(false);
    points.set([]);
    activity.set(0);
  }

  function append(x: number, y: number) {
    'worklet';
    const trail = points.get();
    if (!trail.length || trail.length >= 2048) return;
    const previous = trail[trail.length - 1];
    const next = normalizeInkPoint(x, y, width, height);
    if (Math.hypot((next.x - previous.x) * width, (next.y - previous.y) * height) >= 1) {
      points.set([...trail, next]);
    }
  }

  useEffect(() => () => {
    if (!owned.get()) return;
    owned.set(false);
    activity.set(0);
    onActive(false);
  }, [activity, onActive, owned]);

  const pan = Gesture.Pan().minDistance(0).maxPointers(1)
    .shouldCancelWhenOutside(false).blocksExternalGesture(scrollGesture)
    .onStart(({ x, y, translationX, translationY }) => {
      'worklet';
      if (captureLocked.get() || activity.get()) return;
      owned.set(true);
      activity.set(1);
      points.set([normalizeInkPoint(x - translationX, y - translationY, width, height)]);
      scheduleOnRN(onActive, true);
    })
    .onUpdate(({ x, y }) => {
      'worklet';
      if (owned.get()) append(x, y);
    })
    .onFinalize(({ x, y }, success) => {
      'worklet';
      if (!owned.get()) return;
      owned.set(false);
      if (success) append(x, y);
      scheduleOnRN(complete, success ? points.get() : []);
    });

  const tap = Gesture.Tap().onEnd(({ x, y }, success) => {
    'worklet';
    if (!success || captureLocked.get() || activity.get()) return;
    activity.set(1);
    scheduleOnRN(complete, [normalizeInkPoint(x, y, width, height)]);
  });

  return (
    <GestureDetector gesture={Gesture.Exclusive(pan, tap)}>
      <View collapsable={false} style={StyleSheet.absoluteFill} accessible={false}>
        {style && <LiveInk stroke={style} points={points} width={width} height={height} />}
      </View>
    </GestureDetector>
  );
}
