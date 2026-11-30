import { CameraView, useCameraPermissions, type CameraType } from 'expo-camera';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { useReducedMotion } from 'react-native-reanimated';
import { Animated, AppState, Linking, StyleSheet, Text, View } from 'react-native';

import { captureSession, PHOTO_COUNT } from './capture-session';
import { discardCapture, useBoothSession } from './session';
import { BoothButton, BoothPage, boothColors } from './ui';

export default function PhotoBooth() {
  const [permission, requestPermission, refreshPermission] = useCameraPermissions();
  const reduceMotion = useReducedMotion();
  const { settings, setPhotos } = useBoothSession();
  const camera = useRef<CameraView>(null);
  const operation = useRef<AbortController | null>(null);
  const [tickScale] = useState(() => new Animated.Value(1));
  const [flash] = useState(() => new Animated.Value(0));
  const [facing, setFacing] = useState<CameraType>('front');
  const [cameraActive, setCameraActive] = useState(false);
  const [ready, setReady] = useState(false);
  const [running, setRunning] = useState(false);
  const [sessionBusy, setSessionBusy] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [pose, setPose] = useState('');
  const [captured, setCaptured] = useState(0);
  const [message, setMessage] = useState('');

  const cancelSession = useCallback((notice?: string) => {
    const current = operation.current;
    if (!current || current.signal.aborted) return;
    current.abort();
    flash.stopAnimation();
    flash.setValue(0);
    tickScale.stopAnimation();
    setRunning(false);
    setCountdown(null);
    setCaptured(0);
    if (notice) setMessage(notice);
  }, [flash, tickScale]);

  useFocusEffect(
    useCallback(() => {
      function pauseCamera() {
        setReady(false);
        setCameraActive(false);
      }

      function updateCamera(state: typeof AppState.currentState) {
        if (state === 'active') {
          setCameraActive(true);
          void refreshPermission().catch(() => setMessage('Could not check camera access.'));
        } else {
          cancelSession('Session interrupted. Start again when you’re ready.');
          pauseCamera();
        }
      }

      updateCamera(AppState.currentState);
      const subscription = AppState.addEventListener('change', updateCamera);
      return () => {
        subscription.remove();
        cancelSession('Session interrupted. Start again when you’re ready.');
        pauseCamera();
      };
    }, [cancelSession, refreshPermission])
  );

  async function startSession() {
    const activeCamera = camera.current;
    if (!activeCamera || !ready || operation.current || AppState.currentState !== 'active') return;

    const controller = new AbortController();
    operation.current = controller;
    setPhotos([]);
    setRunning(true);
    setSessionBusy(true);
    setCaptured(0);
    setMessage('');
    try {
      const photos = await captureSession({
        signal: controller.signal,
        settings,
        async takePhoto() {
          const photo = await activeCamera.takePictureAsync({ quality: 0.7 });
          if (!photo?.uri) throw new Error('Camera returned no image');
          return photo.uri;
        },
        discardPhoto: discardCapture,
        onTick(seconds, suggestion) {
          setPose(suggestion);
          setCountdown(seconds);
          if (!reduceMotion) {
            tickScale.setValue(0.86);
            Animated.timing(tickScale, { toValue: 1, duration: 185, useNativeDriver: true }).start();
          }
        },
        onTakingPhoto: () => setCountdown(null),
        onCaptured(count) {
          setCaptured(count);
          if (!reduceMotion) {
            flash.setValue(0.65);
            Animated.timing(flash, { toValue: 0, duration: 160, useNativeDriver: true }).start();
          }
        },
      });
      if (photos && !controller.signal.aborted && AppState.currentState === 'active') {
        setPhotos(photos);
        router.replace('/preview');
      } else {
        photos?.forEach(discardCapture);
      }
    } catch {
      if (!controller.signal.aborted) {
        setCaptured(0);
        setMessage('A photo could not be taken. Start a new session to try again.');
      }
    } finally {
      operation.current = null;
      setRunning(false);
      setSessionBusy(false);
      setCountdown(null);
    }
  }

  async function allowCamera() {
    setMessage('');
    try {
      if (permission?.canAskAgain) await requestPermission();
      else await Linking.openSettings();
    } catch {
      setMessage('Could not open camera permissions.');
    }
  }

  return (
    <BoothPage title="Photo booth" subtitle={`${settings.seconds} seconds per shot · ${settings.posePack}`}>
      <View style={styles.frame}>
        <View style={styles.camera}>
          {permission?.granted && cameraActive && (
            <CameraView
              key={facing}
              ref={camera}
              style={StyleSheet.absoluteFill}
              facing={facing}
              onCameraReady={() => setReady(true)}
              onMountError={() => {
                cancelSession();
                setReady(false);
                setMessage('Camera could not start. Switch lenses or reopen the booth.');
              }}
            />
          )}
          <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.flash, { opacity: flash }]} />
          {countdown !== null && (
            <Animated.View pointerEvents="none" style={[styles.countdownBadge, { transform: [{ scale: tickScale }] }]}>
              <Text style={styles.countdown}>{countdown}</Text>
            </Animated.View>
          )}
        </View>
        <View style={styles.progress} accessible accessibilityLabel={`${captured} of ${PHOTO_COUNT} photos taken`}>
          {Array.from({ length: PHOTO_COUNT }, (_, index) => (
            <View key={index} style={[styles.tick, index < captured && styles.tickDone]}>
              <Text style={[styles.tickText, index < captured && styles.tickTextDone]}>
                {index < captured ? '✓' : index + 1}
              </Text>
            </View>
          ))}
        </View>
      </View>

      {permission?.granted ? (
        <>
          <Text style={styles.pose} accessibilityLiveRegion="polite">
            {running ? pose : facing === 'front' ? 'Front camera' : 'Rear camera'}
          </Text>
          {running ? (
            <BoothButton label="Cancel session" secondary onPress={() => cancelSession('Session cancelled.')} />
          ) : (
            <>
              <BoothButton
                label="Start four photos"
                disabled={!ready || !cameraActive || sessionBusy}
                onPress={startSession}
              />
              <BoothButton
                label={facing === 'front' ? 'Switch to rear camera' : 'Switch to front camera'}
                secondary
                disabled={!cameraActive || sessionBusy}
                onPress={() => {
                  setReady(false);
                  setMessage('');
                  setFacing(facing === 'front' ? 'back' : 'front');
                }}
              />
            </>
          )}
        </>
      ) : permission ? (
        <>
          <Text style={styles.pose}>Camera access is needed to take photos.</Text>
          <BoothButton label={permission.canAskAgain ? 'Allow camera' : 'Open Settings'} onPress={allowCamera} />
        </>
      ) : (
        <Text style={styles.pose}>Checking camera access…</Text>
      )}
      {!!message && <Text accessibilityRole="alert" style={styles.pose}>{message}</Text>}
    </BoothPage>
  );
}

const styles = StyleSheet.create({
  frame: { padding: 10, gap: 12, borderRadius: 20, backgroundColor: boothColors.pink },
  camera: { aspectRatio: 4 / 3, backgroundColor: boothColors.ink, borderRadius: 12, overflow: 'hidden' },
  flash: { backgroundColor: '#fff' },
  countdownBadge: { position: 'absolute', top: 12, right: 12, minWidth: 54, borderRadius: 30, backgroundColor: boothColors.cherry },
  countdown: { color: '#fff', fontFamily: 'Georgia', fontSize: 42, textAlign: 'center' },
  progress: { flexDirection: 'row', justifyContent: 'center', gap: 12 },
  tick: { width: 34, height: 34, borderRadius: 17, backgroundColor: boothColors.cream, alignItems: 'center', justifyContent: 'center' },
  tickDone: { backgroundColor: boothColors.cherry },
  tickText: { color: boothColors.cherry, fontWeight: '700' },
  tickTextDone: { color: '#fff' },
  pose: { color: boothColors.ink, fontSize: 17, textAlign: 'center', fontWeight: '600' },
});
