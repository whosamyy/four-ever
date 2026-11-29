import { router } from 'expo-router';

import { useBoothSession } from '@/features/booth/session';
import { BoothButton, BoothPage } from '@/features/booth/ui';
import StripEditor from '@/features/editor/strip-editor';

export default function EditorScreen() {
  const { photos, setPhotos } = useBoothSession();

  function startOver() {
    setPhotos([]);
    router.replace('/booth');
  }

  return (
    <BoothPage title="Decorate your strip" subtitle={photos.length ? undefined : 'Take four photos to make a strip.'}>
      {photos.length ? (
        <StripEditor photos={photos} onReset={startOver} />
      ) : (
        <BoothButton label="Open booth" onPress={startOver} />
      )}
    </BoothPage>
  );
}
