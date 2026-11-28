import { requestPermissionsAsync, saveToLibraryAsync } from 'expo-media-library/legacy';
import * as Sharing from 'expo-sharing';
import { useEffect, useRef, useState, type ElementRef } from 'react';
import { Button, Image, Linking, StyleSheet, Text, View } from 'react-native';
import { captureRef, releaseCapture } from 'react-native-view-shot';

type Props = {
  photos: string[];
  onReset: () => void;
};

export default function StripPreview({ photos, onReset }: Props) {
  const strip = useRef<ElementRef<typeof View>>(null);
  const captureUri = useRef<string | null>(null);
  const operationInFlight = useRef(false);
  const [loadedPhotos, setLoadedPhotos] = useState<string[]>([]);
  const [output, setOutput] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [message, setMessage] = useState('');
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => () => {
    if (captureUri.current) releaseCapture(captureUri.current);
  }, []);

  async function run(action: () => Promise<void>, failureMessage: string) {
    if (operationInFlight.current) return;
    operationInFlight.current = true;
    setBusy(true);
    setMessage('');
    setShowSettings(false);
    try {
      await action();
    } catch {
      setMessage(failureMessage);
    } finally {
      operationInFlight.current = false;
      setBusy(false);
    }
  }

  function generateStrip() {
    return run(async () => {
      if (!strip.current || loadedPhotos.length !== photos.length) return;
      const uri = await captureRef(strip.current, { format: 'png', result: 'tmpfile' });
      captureUri.current = uri;
      setOutput(uri);
    }, 'Could not generate the strip. Try again.');
  }

  function saveStrip() {
    if (!output || saved) return;
    return run(async () => {
      const permission = await requestPermissionsAsync(true);
      if (!permission.granted) {
        setMessage('Allow Expo Go to add photos in Settings, then try again.');
        setShowSettings(!permission.canAskAgain);
        return;
      }
      await saveToLibraryAsync(output);
      setSaved(true);
      setMessage('Saved to Photos.');
    }, 'Could not save to Photos. Your strip is still available to share.');
  }

  function shareStrip() {
    if (!output) return;
    return run(async () => {
      if (!(await Sharing.isAvailableAsync())) {
        setMessage('The share sheet is unavailable on this device.');
        return;
      }
      await Sharing.shareAsync(output, { mimeType: 'image/png', UTI: 'public.png' });
    }, 'Could not open the share sheet. Try again.');
  }

  return (
    <>
      {output ? (
        <>
          <Image accessibilityLabel="Generated four-photo strip" source={{ uri: output }} style={styles.preview} />
          <Button title={saved ? 'Saved to Photos' : 'Save to Photos'} disabled={busy || saved} onPress={saveStrip} />
          <Button title="Share strip" disabled={busy} onPress={shareStrip} />
        </>
      ) : (
        <>
          <View ref={strip} collapsable={false} style={styles.paper}>
            {photos.map((uri, index) => (
              <Image
                key={uri}
                accessibilityLabel={`Photo ${index + 1}`}
                source={{ uri }}
                style={styles.photo}
                onLoad={() => setLoadedPhotos((loaded) => loaded.includes(uri) ? loaded : [...loaded, uri])}
                onError={() => setMessage('A photo could not load. Start over to try again.')}
              />
            ))}
            <Text style={styles.label}>FOUR EVER</Text>
          </View>
          <Button
            title={busy ? 'Generating…' : 'Generate strip'}
            disabled={busy || loadedPhotos.length !== photos.length}
            onPress={generateStrip}
          />
        </>
      )}
      {!!message && <Text accessibilityLiveRegion="polite" style={styles.label}>{message}</Text>}
      {showSettings && (
        <Button
          title="Open Settings"
          disabled={busy}
          onPress={() => run(() => Linking.openSettings(), 'Could not open Settings.')}
        />
      )}
      <Button title="Start over" disabled={busy} onPress={onReset} />
    </>
  );
}

const styles = StyleSheet.create({
  paper: { width: 176, padding: 8, gap: 6, backgroundColor: '#fff' },
  photo: { width: 160, height: 104, backgroundColor: '#fae5e9' },
  preview: { width: 176, height: 468, resizeMode: 'contain' },
  label: { textAlign: 'center', color: '#981c38', fontWeight: '600' },
});
