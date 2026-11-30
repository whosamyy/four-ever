import type { ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { fitDecoration, moveDecoration, type DecorationTransform } from './decoration-transform';

export type DecorationInteractions = {
  scrollGesture: ReturnType<typeof Gesture.Native>;
  activity: SharedValue<number>;
  captureLocked: SharedValue<boolean>;
  disabled: boolean;
  onSelect: (id?: number) => void;
  onBegin: (id: number) => void;
  onFinish: (id: number, transform: DecorationTransform) => void;
};

export default function InteractiveDecoration({
  id, width, height, transform, revision, interaction, children,
}: {
  id: number;
  width: number;
  height: number;
  transform: DecorationTransform;
  revision: string;
  interaction: DecorationInteractions;
  children: ReactNode;
}) {
  const { x, y, scale, rotation } = transform;
  const anchor = { x, y, scale, rotation };
  const { activity, captureLocked, disabled, scrollGesture, onSelect, onBegin, onFinish } = interaction;
  const draft = useSharedValue<DecorationTransform | null>(null);
  const draftRevision = useSharedValue<string | null>(null);
  const participants = useSharedValue(0);
  const pinching = useSharedValue(false);
  const panning = useSharedValue(false);
  const startScale = useSharedValue(1);

  function begin() {
    'worklet';
    if (captureLocked.get() || (activity.get() > 0 && participants.get() === 0)) return false;
    if (participants.get() === 0) {
      draftRevision.set(revision);
      draft.set(fitDecoration(width, height, anchor).transform);
      activity.set(activity.get() + 1);
      scheduleOnRN(onBegin, id);
    }
    participants.set(participants.get() + 1);
    return true;
  }

  function finish() {
    'worklet';
    participants.set(participants.get() - 1);
    if (participants.get() !== 0) return;
    const value = draft.get();
    if (value) scheduleOnRN(onFinish, id, value);
  }

  const pan = Gesture.Pan().enabled(!disabled).minDistance(3).averageTouches(true)
    .shouldCancelWhenOutside(false).blocksExternalGesture(scrollGesture)
    .onStart(() => {
      'worklet';
      panning.set(begin());
    })
    .onChange(({ changeX, changeY }) => {
      'worklet';
      const value = draft.get();
      if (panning.get() && value) draft.set(moveDecoration(width, height, value, changeX, changeY));
    })
    .onFinalize(() => {
      'worklet';
      if (!panning.get()) return;
      panning.set(false);
      finish();
    });

  const pinch = Gesture.Pinch().enabled(!disabled).shouldCancelWhenOutside(false)
    .blocksExternalGesture(scrollGesture)
    .onStart(() => {
      'worklet';
      pinching.set(begin());
      startScale.set(draft.get()?.scale ?? scale);
    })
    .onUpdate((event) => {
      'worklet';
      const value = draft.get();
      if (pinching.get() && value) {
        draft.set(fitDecoration(width, height, { ...value, scale: startScale.get() * event.scale }).transform);
      }
    })
    .onFinalize(() => {
      'worklet';
      if (!pinching.get()) return;
      pinching.set(false);
      finish();
    });

  const tap = Gesture.Tap().enabled(!disabled)
    .onEnd((_event, success) => {
      'worklet';
      if (success && activity.get() === 0 && !captureLocked.get()) scheduleOnRN(onSelect, id);
    });

  const animatedStyle = useAnimatedStyle(() => {
    const current = draftRevision.get() === revision ? draft.get() : null;
    const frame = fitDecoration(width, height, current ?? anchor);
    const unit = width * 0.55;
    return { transform: [
      { translateX: frame.left + (frame.side - unit) / 2 },
      { translateY: frame.top + (frame.side - unit) / 2 },
      { rotate: `${frame.transform.rotation}deg` },
      { scale: frame.side / unit },
    ] };
  });

  // A fixed square is translated and scaled on the UI thread, so moving it never reflows the strip.
  return (
    <GestureDetector gesture={Gesture.Simultaneous(Gesture.Exclusive(pan, tap), pinch)}>
      <Animated.View collapsable={false} style={[styles.art, { width: width * 0.55, height: width * 0.55 }, animatedStyle]}>
        {children}
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({ art: { position: 'absolute', top: 0, left: 0 } });
