import { router } from 'expo-router';
import { useMemo } from 'react';
import { Gesture, GestureHandlerRootView } from 'react-native-gesture-handler';

import { useBoothSession } from '@/features/booth/session';
import { BoothButton, BoothPage } from '@/features/booth/ui';
import StripEditor from '@/features/editor/strip-editor';

export default function EditorScreen() {
  const { photos } = useBoothSession();
  const scrollGesture = useMemo(() => Gesture.Native(), []);

  function startOver() {
    router.replace('/booth');
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <BoothPage adjustForKeyboard scrollGesture={scrollGesture} title="Decorate your strip" subtitle={photos.length ? undefined : 'Take four photos to make a strip.'}>
        {photos.length ? (
          <StripEditor scrollGesture={scrollGesture} photos={photos} onReset={startOver} />
        ) : (
          <BoothButton label="Open booth" onPress={startOver} />
        )}
      </BoothPage>
    </GestureHandlerRootView>
  );
}
