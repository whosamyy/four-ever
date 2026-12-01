import { Image as ExpoImage } from 'expo-image';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Image, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { BoothButton, BoothPage, boothColors } from '@/features/booth/ui';

import { Choice } from '@/features/editor/sticker-controls';

import { listMemories, memoryImageUri, type Memory } from './store';

const galleryFilters = [{ key: 'all', label: 'All' }, { key: 'png', label: 'Photo Strips' },
  { key: 'gif', label: 'Live Memories' }] as const;

type Entry = { memory: Memory; uri: string | null };

export default function MemoriesGallery() {
  const [filter, setFilter] = useState<(typeof galleryFilters)[number]['key']>('all');
  const [entries, setEntries] = useState<Entry[] | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [retry, setRetry] = useState(0);

  useFocusEffect(
    useCallback(() => {
      if (Platform.OS === 'web') return;

      let active = true;
      setLoadFailed(false);
      void listMemories()
        .then((memories) => {
          if (active) setEntries(memories.map((memory) => ({ memory, uri: memoryImageUri(memory) })));
        })
        .catch(() => {
          if (active) setLoadFailed(true);
        });

      return () => { active = false; };
      // Changing retry restarts this focus effect after a failed read.
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [retry])
  );

  const visible = entries?.filter(({ memory }) => filter === 'all' || memory.kind === filter);

  return (
    <BoothPage title="Memories" subtitle="Your four-cut scrapbook">
      {Platform.OS === 'web' ? (
        <Text style={styles.note}>Open Four Ever in Expo Go to see your saved strips.</Text>
      ) : loadFailed ? (
        <>
          <Text accessibilityRole="alert" style={styles.note}>Could not open your scrapbook.</Text>
          <BoothButton label="Try again" onPress={() => setRetry((value) => value + 1)} />
        </>
      ) : entries === null ? (
        <Text style={styles.note}>Opening your scrapbook…</Text>
      ) : entries.length === 0 ? (
        <View style={styles.empty}>
          <Text accessible={false} style={styles.heart}>♡</Text>
          <Text style={styles.emptyTitle}>Room for a little memory</Text>
          <Text style={styles.note}>Take four photos and save your first strip here.</Text>
          <BoothButton label="Enter the booth" onPress={() => router.push('/booth-setup')} />
        </View>
      ) : (
        <>
          <View style={styles.filters}>
            {galleryFilters.map(({ key, label }) => (
              <Choice key={key} label={label} selected={key === filter} disabled={false} onPress={() => setFilter(key)} />
            ))}
          </View>
          {visible?.length ? <View style={styles.shelf}>
            {visible.map(({ memory, uri }) => (
              <MemoryKeepsake key={memory.id} memory={memory} uri={uri} />
            ))}
          </View> : <Text style={styles.note}>No keepsakes in this collection yet.</Text>}
        </>
      )}
    </BoothPage>
  );
}

function MemoryKeepsake({ memory, uri }: Entry) {
  const [imageFailed, setImageFailed] = useState(false);
  const animated = memory.kind === 'gif';
  const title = memory.caption || memory.theme;
  const date = new Date(memory.createdAt).toLocaleDateString();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Open ${animated ? 'Live Memory, ' : ''}${title}, ${date}`}
      onPress={() => router.push({ pathname: '/memory/[id]', params: { id: memory.id } })}
      style={({ pressed }) => [styles.keepsake, pressed && styles.pressed]}>
      <View accessible={false} style={styles.tape} />
      {animated && <Text style={styles.badge}>▶ Live Memory</Text>}
      {uri && !imageFailed ? animated ? (
        <ExpoImage source={{ uri }} autoplay={false} contentFit="contain" style={styles.liveThumbnail}
          onError={() => setImageFailed(true)} />
      ) : (
        <Image source={{ uri }} resizeMode="contain" style={styles.thumbnail} onError={() => setImageFailed(true)} />
      ) : (
        <View style={[styles.thumbnail, styles.missing]}>
          <Text style={styles.note}>Image unavailable</Text>
        </View>
      )}
      <Text numberOfLines={3} style={styles.caption}>{title}</Text>
      <Text style={styles.date}>{date}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  empty: { gap: 12, padding: 22, borderRadius: 16, backgroundColor: boothColors.pink },
  heart: { color: boothColors.cherry, fontSize: 48, textAlign: 'center' },
  emptyTitle: { color: boothColors.cherry, fontFamily: 'Georgia', fontSize: 22, textAlign: 'center' },
  note: { color: boothColors.ink, textAlign: 'center' },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  badge: { color: boothColors.cherry, backgroundColor: boothColors.pink, overflow: 'hidden',
    borderRadius: 9, paddingHorizontal: 6, paddingVertical: 3, marginTop: 5, fontSize: 11, fontWeight: '700' },
  liveThumbnail: { width: '100%', aspectRatio: 1.1 },
  shelf: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 18, paddingTop: 10 },
  keepsake: {
    width: '48%',
    padding: 10,
    gap: 4,
    alignItems: 'center',
    backgroundColor: '#fffdfa',
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#efd5d9',
  },
  pressed: { opacity: 0.65 },
  tape: { position: 'absolute', top: -6, width: 54, height: 13, backgroundColor: '#f4b8cb', transform: [{ rotate: '-5deg' }] },
  thumbnail: { width: '100%', height: 210 },
  missing: { justifyContent: 'center', backgroundColor: boothColors.cream },
  caption: { width: '100%', color: boothColors.cherry, fontFamily: 'Georgia', fontWeight: '700', textAlign: 'center' },
  date: { color: boothColors.ink, fontSize: 11, fontVariant: ['tabular-nums'] },
});
