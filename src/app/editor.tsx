import { router } from 'expo-router';

import { useBoothSession } from '@/features/booth/session';
import { BoothButton, BoothPage } from '@/features/booth/ui';
import StripPreview from '@/features/prototype/strip-preview';

export default function EditorScreen() {
  const { photos, setPhotos } = useBoothSession();

  function startOver() {
    setPhotos([]);
    router.replace('/booth');
  }

  return (
    <BoothPage title="Strip editor" subtitle={photos.length ? 'Preview and export your four-cut strip.' : 'Take four photos to make a strip.'}>
      {photos.length ? (
        <StripPreview photos={photos} onReset={startOver} />
      ) : (
        <BoothButton label="Open booth" onPress={startOver} />
      )}
    </BoothPage>
  );
}
