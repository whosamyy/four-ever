import { router } from 'expo-router';

import { useBoothSession } from '@/features/booth/session';
import { BoothButton, BoothPage } from '@/features/booth/ui';

export default function HomeScreen() {
  const { setPhotos } = useBoothSession();

  return (
    <BoothPage title="Four Ever" subtitle="Four photos to keep.">
      <BoothButton
        label="Enter the booth"
        onPress={() => {
          setPhotos([]);
          router.push('/booth');
        }}
      />
    </BoothPage>
  );
}
