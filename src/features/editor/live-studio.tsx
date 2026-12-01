import { Image } from 'expo-image';
import { useEffect, useRef, useState } from 'react';
import { Modal, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BoothButton, boothColors } from '@/features/booth/ui';
import { saveMemory } from '@/features/memories/store';
import { shareMemoryFile } from '@/features/memories/strip-export';

import type { LiveDesign } from './live-design';
import { gifFrame, gifTiming, memoryModes, memorySpeeds } from './live-gif';
import { generateLiveMemory, removeLiveMemoryFile } from './live-memory';
import type { FilterSelection } from './photo-filter';
import { Choice } from './sticker-controls';
import type { StripAppearance } from './strip-design';

type Preview = { design: LiveDesign; uri: string };
type Job = { design: LiveDesign; progress: number; error?: string };

export default function LiveStudio({ photos, filter, appearance, themeName, caption, reduceMotion, onClose }: {
  photos: string[];
  filter: FilterSelection;
  appearance: StripAppearance;
  themeName: string;
  caption: string;
  reduceMotion: boolean;
  onClose: () => void;
}) {
  const [design, setDesign] = useState<LiveDesign>({ mode: 'Classic Loop', speed: 'Normal', caption, branded: true });
  const [preview, setPreview] = useState<Preview>();
  const [job, setJob] = useState<Job>();
  const [retry, setRetry] = useState(0);
  const [playing, setPlaying] = useState(!reduceMotion);
  const [saved, setSaved] = useState<string>();
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const operation = useRef(false);
  const actionFile = useRef<string | undefined>(undefined);
  const retiredFile = useRef<string | undefined>(undefined);
  const latestDesign = useRef(design);
  const encoding = useRef<AbortController | null>(null);
  const image = useRef<Image>(null);
  const playingRef = useRef(!reduceMotion);
  const { frameColor, inkColor, decoration: { accent, filmRail = false } } = appearance;

  useEffect(() => {
    const controller = new AbortController();
    encoding.current = controller;
    let file: string | undefined;
    const timer = setTimeout(() => {
      void generateLiveMemory(photos, filter, { frameColor, inkColor, accent, filmRail }, design, controller.signal, (progress) => {
        if (!controller.signal.aborted && latestDesign.current === design) setJob({ design, progress });
      }).then((uri) => {
        if (!uri) return;
        if (controller.signal.aborted || latestDesign.current !== design) {
          removeLiveMemoryFile(uri);
          return;
        }
        file = uri;
        setPreview({ uri, design });
      }).catch(() => {
        if (!controller.signal.aborted && latestDesign.current === design) setJob({ design, progress: 0, error: 'Could not create this GIF.' });
      });
    }, 300);
    return () => {
      controller.abort();
      clearTimeout(timer);
      if (file === actionFile.current) retiredFile.current = file;
      else if (file) removeLiveMemoryFile(file);
    };
  }, [photos, filter, design, frameColor, inkColor, accent, filmRail, retry]);

  const uri = preview?.design === design ? preview.uri : undefined;
  const currentJob = job?.design === design ? job : undefined;
  const frameCount = gifTiming(design.mode, design.speed).order.length;

  function syncPlayback() {
    const player = image.current;
    if (player) void (playingRef.current ? player.startAnimating() : player.stopAnimating()).catch(() => undefined);
  }

  function update(update: Partial<LiveDesign>) {
    if (operation.current) return;
    const next = { ...latestDesign.current, ...update };
    latestDesign.current = next;
    setDesign(next);
    setMessage('');
  }

  async function exportGif(action: (file: string) => Promise<void>, failure: string) {
    if (!uri || operation.current || latestDesign.current !== design) return;
    operation.current = true;
    actionFile.current = uri;
    setBusy(true);
    setMessage('');
    try {
      await action(uri);
    } catch {
      setMessage(failure);
    } finally {
      if (retiredFile.current === uri) {
        removeLiveMemoryFile(uri);
        retiredFile.current = undefined;
      }
      actionFile.current = undefined;
      operation.current = false;
      setBusy(false);
    }
  }

  function close() {
    if (!operation.current) onClose();
  }

  return (
    <Modal animationType={reduceMotion ? 'none' : 'slide'} onRequestClose={close}>
      <SafeAreaView style={styles.screen}>
        <ScrollView automaticallyAdjustKeyboardInsets keyboardDismissMode="on-drag" keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.content}>
          <Text accessibilityRole="header" style={styles.title}>Make your memories move ♡</Text>
          <View style={styles.preview}>
            {uri ? (
              <Image key={uri} ref={image} source={{ uri }} autoplay={playing} onLoad={syncPlayback}
                contentFit="contain" style={StyleSheet.absoluteFill} cachePolicy="none"
                accessibilityLabel="Animated Live Memory preview"
                onError={() => setMessage('This GIF could not be previewed. Try changing a setting.')} />
            ) : (
              <Text accessibilityLiveRegion="polite" style={styles.note}>
                {currentJob?.error ?? `Making your GIF · ${currentJob?.progress ?? 0}/${frameCount}`}
              </Text>
            )}
          </View>
          <View style={styles.row}>
            {uri ? <Choice label={playing ? 'Pause' : 'Play'} selected={playing} disabled={busy} onPress={() => {
              playingRef.current = !playing;
              setPlaying(!playing);
              syncPlayback();
            }} /> : currentJob?.error ? <Choice label="Try again" disabled={false} onPress={() => {
              setJob(undefined);
              setRetry((value) => value + 1);
            }} /> : (
              <Choice label="Cancel GIF" disabled={false} onPress={() => {
                encoding.current?.abort();
                setJob({ design, progress: 0, error: 'GIF preparation cancelled.' });
              }} />
            )}
            <Choice label="Back to strip" disabled={busy} onPress={close} />
          </View>
          <View style={styles.controls}>
            <Text style={styles.label}>Loop</Text>
            <View style={styles.row}>
              {memoryModes.map((mode) => <Choice key={mode} label={mode} selected={mode === design.mode} disabled={busy}
                onPress={() => { if (mode !== design.mode) update({ mode }); }} />)}
            </View>
            <Text style={styles.label}>Speed</Text>
            <View style={styles.row}>
              {memorySpeeds.map((speed) => <Choice key={speed} label={speed} selected={speed === design.speed} disabled={busy}
                onPress={() => { if (speed !== design.speed) update({ speed }); }} />)}
            </View>
            <TextInput accessibilityLabel="Live Memory caption" placeholder="Add a caption" value={design.caption}
              editable={!busy} maxLength={48} onChangeText={(caption) => update({ caption })} style={styles.input} />
            <View style={styles.row}>
              <Text style={styles.label}>Four Ever signature</Text>
              <Switch accessibilityLabel="Four Ever signature" value={design.branded} disabled={busy}
                trackColor={{ true: boothColors.cherry }} onValueChange={(branded) => update({ branded })} />
            </View>
          </View>
          <BoothButton label={uri && saved === uri ? 'Saved to Memories' : 'Save to Memories'} disabled={!uri || busy || saved === uri}
            onPress={() => exportGif(async (file) => {
              await saveMemory(file, design.caption.trim(), themeName, 'gif');
              setSaved(file);
              setMessage('Live Memory saved.');
            }, 'Could not save this Live Memory.')} />
          <BoothButton secondary label="Share or save GIF…" disabled={!uri || busy}
            onPress={() => exportGif(async (file) => {
              if (!(await shareMemoryFile(file, 'gif', () => true))) setMessage('Sharing is unavailable.');
            }, 'Could not open the share sheet.')} />
          {!!message && <Text accessibilityLiveRegion="polite" style={styles.note}>{message}</Text>}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: boothColors.cream },
  content: { padding: 20, paddingBottom: 36, gap: 10, width: '100%', maxWidth: 460, alignSelf: 'center' },
  title: { fontFamily: 'Georgia', fontSize: 29, fontWeight: '700', color: boothColors.cherry, textAlign: 'center' },
  preview: { width: '100%', aspectRatio: gifFrame.width / gifFrame.height, backgroundColor: boothColors.pink,
    borderRadius: 10, overflow: 'hidden', justifyContent: 'center', padding: 12 },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 7 },
  controls: { gap: 6, backgroundColor: boothColors.pink, padding: 10, borderRadius: 12 },
  label: { color: boothColors.ink, fontWeight: '700' },
  note: { color: boothColors.ink, textAlign: 'center' },
  input: { minHeight: 44, backgroundColor: boothColors.cream, borderRadius: 8, color: boothColors.ink, padding: 8 },
});
