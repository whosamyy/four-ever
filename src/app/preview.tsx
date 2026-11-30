import { router } from 'expo-router';
import { Image, StyleSheet, View } from 'react-native';

import { useDiscardSession } from '@/features/booth/use-discard-session';
import { useBoothSession } from '@/features/booth/session';
import { BoothButton, BoothPage, boothColors } from '@/features/booth/ui';

export default function PreviewScreen() {
  const { photos } = useBoothSession();
  const continueSession = useDiscardSession(photos.length > 0);

  return (
    <BoothPage title="Your four shots" subtitle={photos.length ? undefined : 'Take a session to preview it here.'}>
      {!!photos.length && (
        <View style={styles.grid}>
          {photos.map((uri, index) => (
            <Image
              key={uri}
              source={{ uri }}
              accessibilityLabel={`Photo ${index + 1}`}
              style={styles.photo}
            />
          ))}
        </View>
      )}
      {!!photos.length && (
        <BoothButton label="Decorate your strip" onPress={() => continueSession(() => router.replace('/editor'))} />
      )}
      <BoothButton
        label={photos.length ? 'Retake session' : 'Open booth'}
        secondary={!!photos.length}
        onPress={() => router.replace('/booth')}
      />
    </BoothPage>
  );
}

const styles = StyleSheet.create({
  grid: { padding: 8, borderRadius: 14, backgroundColor: boothColors.pink, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 8 },
  photo: { width: '49%', aspectRatio: 3 / 2, backgroundColor: boothColors.pink, borderRadius: 8 },
});
