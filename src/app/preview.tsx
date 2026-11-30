import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { PHOTO_COUNT } from '@/features/booth/capture-session';
import { useBoothSession } from '@/features/booth/session';
import { BoothButton, BoothPage, boothColors } from '@/features/booth/ui';
import { useDiscardSession } from '@/features/booth/use-discard-session';

type PhotoStatus = 'ready' | 'failed';

function PhotoReview({ photos }: { photos: string[] }) {
  const [statuses, setStatuses] = useState<Partial<Record<number, PhotoStatus>>>({});
  const continueSession = useDiscardSession(photos.length > 0);
  const complete = photos.length === PHOTO_COUNT;
  const failed = Object.values(statuses).includes('failed');
  const ready = complete && photos.every((_, index) => statuses[index] === 'ready');

  function updateStatus(index: number, status: PhotoStatus) {
    setStatuses((current) => current[index] === status ? current : { ...current, [index]: status });
  }

  return (
    <BoothPage
      title={complete ? 'Four shots, ready!' : 'Your four shots'}
      subtitle={complete ? undefined : 'Take a full session to see your photos here.'}>
      {complete && (
        <>
          <View style={styles.contactSheet}>
            {[0, 2].map((offset) => (
              <View key={offset} style={styles.row}>
                {photos.slice(offset, offset + 2).map((uri, column) => {
                  const index = offset + column;
                  const status = statuses[index];
                  return (
                    <View key={index} style={styles.photoFrame}>
                      {status !== 'ready' && (
                        <Text accessible={false} style={styles.placeholder}>0{index + 1}</Text>
                      )}
                      <Image
                        accessibilityLabel={`Photo ${index + 1}`}
                        accessible={status === 'ready'}
                        source={{ uri }}
                        contentFit="cover"
                        style={[StyleSheet.absoluteFill, status !== 'ready' && styles.hidden]}
                        onLoad={() => updateStatus(index, 'ready')}
                        onError={() => updateStatus(index, 'failed')}
                      />
                    </View>
                  );
                })}
              </View>
            ))}
          </View>
          {failed ? (
            <Text accessibilityRole="alert" style={styles.status}>
              A photo couldn’t open. Retake the session to try again.
            </Text>
          ) : !ready && (
            <View style={styles.loading}>
              <ActivityIndicator color={boothColors.cherry} />
              <Text accessibilityLiveRegion="polite" style={styles.status}>Loading your photos…</Text>
            </View>
          )}
          <BoothButton
            label="Decorate your strip"
            disabled={!ready}
            onPress={() => continueSession(() => router.replace('/editor'))}
          />
        </>
      )}
      <BoothButton
        label={photos.length ? 'Retake session' : 'Open booth'}
        secondary={complete}
        onPress={() => router.replace('/booth')}
      />
    </BoothPage>
  );
}

export default function PreviewScreen() {
  const { photos } = useBoothSession();
  return <PhotoReview key={JSON.stringify(photos)} photos={photos} />;
}

const styles = StyleSheet.create({
  contactSheet: { padding: 8, gap: 8, borderRadius: 14, backgroundColor: boothColors.pink },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  photoFrame: {
    width: '48.5%', aspectRatio: 3 / 2, overflow: 'hidden', borderRadius: 8,
    alignItems: 'center', justifyContent: 'center', backgroundColor: boothColors.cream,
    borderWidth: StyleSheet.hairlineWidth, borderColor: '#deb3bf',
  },
  hidden: { opacity: 0 },
  placeholder: { color: boothColors.cherry, fontSize: 16, fontWeight: '600' },
  loading: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8 },
  status: { color: boothColors.ink, textAlign: 'center' },
});
