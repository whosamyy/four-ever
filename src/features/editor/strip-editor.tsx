import { useEffect, useRef, useState, type ElementRef } from 'react';
import { Image, Linking, Platform, Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { captureRef, releaseCapture } from 'react-native-view-shot';

import { BoothButton, boothColors } from '@/features/booth/ui';
import { saveMemory } from '@/features/memories/store';
import { saveStripToPhotos, shareStripImage } from '@/features/memories/strip-export';
import { PresetControls, presets, type Preset } from '@/features/preset-controls';

import StripCanvas from './strip-canvas';
import { decorations, stickers, type StickerId, type StripAppearance, type StripDetails } from './strip-design';

type Props = {
  photos: string[];
  onReset: () => void;
};

export default function StripEditor({ photos, onReset }: Props) {
  const strip = useRef<ElementRef<typeof View>>(null);
  const captureUri = useRef<string | null>(null);
  const mounted = useRef(false);
  const [details, setDetails] = useState<StripDetails>({ caption: '', stickerIds: [], showDate: false });
  const [dateLabel] = useState(() => new Date().toLocaleDateString());
  const [stripSize, setStripSize] = useState({ width: 0, height: 0 });
  const [selectedPreset, setSelectedPreset] = useState<Preset>(presets[0]);
  const appearance: StripAppearance = {
    frameColor: selectedPreset.color,
    inkColor: selectedPreset.textColor,
    decoration: decorations[selectedPreset.decoration],
  };
  const operationInFlight = useRef(false);
  const [loadedPhotos, setLoadedPhotos] = useState<string[]>([]);
  const [loadedDecorations, setLoadedDecorations] = useState<string[]>([]);
  const [output, setOutput] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [savedToMemories, setSavedToMemories] = useState(false);
  const [message, setMessage] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const decorationKey = selectedPreset.decoration;
  const requiredDecorations = [`${decorationKey}:mark`, ...details.stickerIds];
  if (appearance.decoration.pattern) requiredDecorations.push(`${decorationKey}:pattern`);
  const readyToGenerate = stripSize.height > 0 && loadedPhotos.length === photos.length
    && requiredDecorations.every((key) => loadedDecorations.includes(key));

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      if (!operationInFlight.current && captureUri.current) releaseCapture(captureUri.current);
    };
  }, []);

  function selectPreset(preset: Preset) {
    if (preset === selectedPreset || operationInFlight.current) return;
    setLoadedDecorations((loaded) => loaded.filter((key) => !key.includes(':')));
    setSelectedPreset(preset);
    setMessage('');
  }

  function toggleSticker(id: StickerId) {
    if (operationInFlight.current) return;
    setLoadedDecorations((loaded) => loaded.filter((key) => key !== id));
    setDetails((current) => ({
      ...current,
      stickerIds: current.stickerIds.includes(id)
        ? current.stickerIds.filter((sticker) => sticker !== id)
        : [...current.stickerIds, id],
    }));
  }

  function editStrip() {
    if (operationInFlight.current) return;
    if (captureUri.current) releaseCapture(captureUri.current);
    captureUri.current = null;
    setOutput(null);
    setLoadedPhotos([]);
    setLoadedDecorations([]);
    setSaved(false);
    setSavedToMemories(false);
    setMessage('');
    setShowSettings(false);
  }

  async function run(action: () => Promise<void>, failureMessage: string) {
    if (operationInFlight.current) return;
    operationInFlight.current = true;
    setBusy(true);
    setMessage('');
    setShowSettings(false);
    try {
      await action();
    } catch {
      if (mounted.current) setMessage(failureMessage);
    } finally {
      operationInFlight.current = false;
      if (mounted.current) setBusy(false);
      else if (captureUri.current) releaseCapture(captureUri.current);
    }
  }

  function generateStrip() {
    return run(async () => {
      if (!strip.current || !readyToGenerate) return;
      const uri = await captureRef(strip.current, { format: 'png', result: 'tmpfile' });
      if (!mounted.current) {
        releaseCapture(uri);
        return;
      }
      captureUri.current = uri;
      setOutput(uri);
    }, 'Could not generate the strip. Try again.');
  }

  function saveStrip() {
    if (!output || saved) return;
    return run(async () => {
      const result = await saveStripToPhotos(output, () => mounted.current);
      if (!mounted.current || result.status === 'cancelled') return;
      if (result.status === 'denied') {
        setMessage('Allow Expo Go to add photos in Settings, then try again.');
        setShowSettings(!result.canAskAgain);
        return;
      }
      setSaved(true);
      setMessage('Saved to Photos.');
    }, 'Could not save to Photos. Your strip is still available to share.');
  }

  function saveToMemories() {
    if (!output || savedToMemories) return;
    return run(async () => {
      await saveMemory(output, details.caption.trim(), selectedPreset.name);
      if (!mounted.current) return;
      setSavedToMemories(true);
      setMessage('Saved to Memories.');
    }, 'Could not save to Memories. Your strip is still available to export.');
  }

  function shareStrip() {
    if (!output) return;
    return run(async () => {
      const available = await shareStripImage(output, () => mounted.current);
      if (mounted.current && !available) setMessage('The share sheet is unavailable on this device.');
    }, 'Could not open the share sheet. Try again.');
  }

  return (
    <>
      {output ? (
        <>
          <Image
            accessibilityLabel="Generated four-photo strip"
            source={{ uri: output }}
            resizeMode="contain"
            style={[styles.exportPreview, { aspectRatio: stripSize.width / stripSize.height }]}
          />
          {Platform.OS !== 'web' && (
            <BoothButton
              label={savedToMemories ? 'Saved to Memories' : 'Save to Memories'}
              disabled={busy || savedToMemories}
              onPress={saveToMemories}
            />
          )}
          <BoothButton secondary label={saved ? 'Saved to Photos' : 'Save to Photos'} disabled={busy || saved} onPress={saveStrip} />
          <BoothButton label="Share strip" disabled={busy} onPress={shareStrip} />
          <BoothButton label="Keep decorating" secondary disabled={busy} onPress={editStrip} />
        </>
      ) : (
        <>
          <View style={styles.workbench}>
            <View
              style={styles.stripColumn}
              onLayout={({ nativeEvent: { layout: { width, height } } }) => setStripSize({ width, height })}>
              <StripCanvas
                photos={photos}
                width={stripSize.width}
                details={details}
                dateLabel={dateLabel}
                appearance={appearance}
                captureTarget={strip}
                onPhotoLoad={(uri) => setLoadedPhotos((loaded) => loaded.includes(uri) ? loaded : [...loaded, uri])}
                onPhotoError={() => setMessage('A photo could not load. Start over to try again.')}
                decorationKey={decorationKey}
                onDecorationLoad={(key) => setLoadedDecorations((loaded) => loaded.includes(key) ? loaded : [...loaded, key])}
                onDecorationError={() => setMessage('A decoration could not load. Try choosing another theme or sticker.')}
              />
            </View>
            <View style={styles.controls}>
              <PresetControls selected={selectedPreset} onSelect={selectPreset} disabled={busy} />
              <Text style={styles.heading}>Caption</Text>
              <TextInput
                accessibilityLabel="Caption"
                placeholder="Write a little note"
                placeholderTextColor="#795862"
                value={details.caption}
                maxLength={48}
                multiline
                editable={!busy}
                onChangeText={(caption) => setDetails((current) => ({ ...current, caption }))}
                style={styles.captionInput}
              />
              <Text style={styles.heading}>Stickers</Text>
              <View style={styles.stickerGrid}>
                {stickers.map(({ id, label, source }) => {
                  const selected = details.stickerIds.includes(id);
                  return (
                    <Pressable
                      key={id}
                      accessibilityRole="checkbox"
                      accessibilityLabel={label}
                      accessibilityState={{ checked: selected }}
                      disabled={busy}
                      onPress={() => toggleSticker(id)}
                      style={[styles.stickerButton, selected && styles.stickerSelected]}>
                      <Image accessible={false} source={source} style={styles.stickerIcon} />
                    </Pressable>
                  );
                })}
              </View>
              <View style={styles.dateControl}>
                <Text style={styles.heading}>Date stamp</Text>
                <Switch
                  accessibilityLabel="Date stamp"
                  value={details.showDate}
                  disabled={busy}
                  trackColor={{ true: boothColors.cherry }}
                  onValueChange={(showDate) => setDetails((current) => ({ ...current, showDate }))}
                />
              </View>
            </View>
          </View>
          <BoothButton
            label={busy ? 'Generating…' : 'Generate strip'}
            disabled={busy || !readyToGenerate}
            onPress={generateStrip}
          />
        </>
      )}
      {!!message && <Text accessibilityLiveRegion="polite" style={styles.message}>{message}</Text>}
      {showSettings && (
        <BoothButton
          label="Open Settings"
          secondary
          disabled={busy}
          onPress={() => run(() => Linking.openSettings(), 'Could not open Settings.')}
        />
      )}
      <BoothButton label="Start over" secondary disabled={busy} onPress={onReset} />
    </>
  );
}

const styles = StyleSheet.create({
  workbench: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  stripColumn: { flex: 1.35, borderRadius: 4, boxShadow: '0 3px 10px #522b3526' },
  controls: { flex: 1, gap: 8, padding: 10, borderRadius: 14, backgroundColor: boothColors.pink },
  heading: { color: boothColors.ink, fontWeight: '700' },
  captionInput: {
    minHeight: 74,
    borderRadius: 8,
    padding: 7,
    backgroundColor: boothColors.cream,
    color: boothColors.ink,
    fontSize: 15,
  },
  stickerGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 5 },
  stickerButton: {
    minWidth: 44,
    minHeight: 44,
    borderRadius: 8,
    backgroundColor: boothColors.cream,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stickerSelected: { backgroundColor: boothColors.cherry },
  stickerIcon: { width: 35, height: 35, resizeMode: 'contain' },
  dateControl: { alignItems: 'flex-start', gap: 6 },
  exportPreview: { alignSelf: 'center', width: '65%' },
  message: { textAlign: 'center', color: boothColors.cherry, fontWeight: '600' },
});
