import { Image as ExpoImage } from 'expo-image';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { Alert, Image, Linking, StyleSheet, Text } from 'react-native';

import { BoothButton, BoothPage, boothColors } from '@/features/booth/ui';

import { deleteMemory, getMemory, memoryImageUri, type Memory } from './store';
import { saveStripToPhotos, shareMemoryFile } from './strip-export';

type Detail = { memory: Memory; uri: string | null };

export default function MemoryDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const active = useRef(false);
  const operation = useRef(false);
  const [detail, setDetail] = useState<Detail | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  const [ratio, setRatio] = useState(0.4);
  const [imageFailed, setImageFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [message, setMessage] = useState('');
  const [showSettings, setShowSettings] = useState(false);

  useFocusEffect(
    useCallback(() => {
      active.current = true;
      let current = true;
      setLoaded(false);
      setLoadFailed(false);
      setImageFailed(false);

      void getMemory(id)
        .then((memory) => {
          if (!current) return;
          setDetail(memory ? { memory, uri: memoryImageUri(memory) } : null);
          setLoaded(true);
        })
        .catch(() => {
          if (current) setLoadFailed(true);
        });

      return () => {
        current = false;
        active.current = false;
      };
      // Changing retry restarts this focus effect after a failed read.
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id, retry])
  );

  async function run(action: () => Promise<void>, failure: string) {
    if (operation.current || !active.current) return;
    operation.current = true;
    setBusy(true);
    setMessage('');
    setShowSettings(false);
    try {
      await action();
    } catch {
      if (active.current) setMessage(failure);
    } finally {
      operation.current = false;
      if (active.current) setBusy(false);
    }
  }

  function confirmDeletion() {
    Alert.alert('Delete this memory?', 'This removes the memory from Four Ever. Copies you exported are kept.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => void run(async () => {
          await deleteMemory(id);
          if (active.current) router.dismissTo('/memories');
        }, 'Could not finish deleting this memory. Try again.'),
      },
    ]);
  }

  const animated = detail?.memory.kind === 'gif';
  const uri = imageFailed ? null : detail?.uri;

  return (
    <BoothPage title={animated ? 'Live Memory' : 'A little keepsake'} subtitle={detail ? `${detail.memory.theme} · ${new Date(detail.memory.createdAt).toLocaleDateString()}` : undefined}>
      {loadFailed ? (
        <>
          <Text accessibilityRole="alert" style={styles.note}>Could not load this memory.</Text>
          <BoothButton label="Try again" onPress={() => setRetry((value) => value + 1)} />
        </>
      ) : !loaded ? (
        <Text style={styles.note}>Opening your strip…</Text>
      ) : !detail ? (
        <>
          <Text style={styles.note}>This memory is no longer in your scrapbook.</Text>
          <BoothButton label="Back to Memories" onPress={() => router.dismissTo('/memories')} />
        </>
      ) : (
        <>
          {!!detail.memory.caption && <Text style={styles.caption}>{detail.memory.caption}</Text>}
          {uri ? (
            <>
              {animated ? (
                <ExpoImage accessibilityLabel="Saved animated Live Memory" source={{ uri }}
                  contentFit="contain" style={styles.animation} onError={() => setImageFailed(true)} />
              ) : <Image
                accessibilityLabel="Saved four-photo strip"
                source={{ uri }}
                resizeMode="contain"
                style={[styles.strip, { aspectRatio: ratio }]}
                onLoad={({ nativeEvent: { source } }) => {
                  if (source.height > 0) setRatio(source.width / source.height);
                }}
                onError={() => setImageFailed(true)}
              />}
              {!animated && <BoothButton
                label={saved ? 'Saved to Photos' : 'Save to Photos'}
                disabled={busy || saved}
                onPress={() => run(async () => {
                  const result = await saveStripToPhotos(uri, () => active.current);
                  if (!active.current || result.status === 'cancelled') return;
                  if (result.status === 'denied') {
                    setMessage('Allow Expo Go to add photos in Settings, then try again.');
                    setShowSettings(!result.canAskAgain);
                    return;
                  }
                  setSaved(true);
                  setMessage('Saved to Photos.');
                }, 'Could not save this strip to Photos.')}
              />}
              <BoothButton
                label={animated ? 'Share or save GIF…' : 'Share strip'}
                secondary
                disabled={busy}
                onPress={() => run(async () => {
                  const available = await shareMemoryFile(uri, animated ? 'gif' : 'png', () => active.current);
                  if (active.current && !available) setMessage('The share sheet is unavailable on this device.');
                }, 'Could not share this memory.')}
              />
            </>
          ) : (
            <Text style={styles.note}>The image file is unavailable. You can still delete this memory.</Text>
          )}
          {showSettings && (
            <BoothButton label="Open Settings" secondary disabled={busy}
              onPress={() => run(() => Linking.openSettings(), 'Could not open Settings.')} />
          )}
          {!!message && <Text accessibilityLiveRegion="polite" style={styles.note}>{message}</Text>}
          <BoothButton label="Delete memory" secondary disabled={busy} onPress={confirmDeletion} />
        </>
      )}
    </BoothPage>
  );
}

const styles = StyleSheet.create({
  animation: { width: '100%', aspectRatio: 384 / 352, borderRadius: 10 },
  strip: { alignSelf: 'center', width: '67%' },
  caption: { color: boothColors.cherry, fontFamily: 'Georgia', fontSize: 21, textAlign: 'center' },
  note: { color: boothColors.ink, textAlign: 'center' },
});
