import { useCallback, useEffect, useRef, useState, type ElementRef } from 'react';
import { Image, Linking, Platform, Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import type { Gesture } from 'react-native-gesture-handler';
import { useReducedMotion, useSharedValue } from 'react-native-reanimated';
import { captureRef, releaseCapture } from 'react-native-view-shot';
import { runOnUISync } from 'react-native-worklets';

import { PHOTO_COUNT } from '@/features/booth/capture-session';
import { useDiscardSession } from '@/features/booth/use-discard-session';
import { BoothButton, boothColors } from '@/features/booth/ui';
import { saveMemory } from '@/features/memories/store';
import { saveStripToPhotos, shareStripImage } from '@/features/memories/strip-export';
import { PresetControls, presets, type Preset } from '@/features/preset-controls';
import type { LayoutMode } from '@/features/strip-layout';

import { isCanvasMeasured } from './canvas-measurement';
import {
  canCaptureDecorations, duplicateDecoration, fitDecoration, moveDecorationLayer, type DecorationTransform,
} from './decoration-transform';
import FilterControls from './filter-controls';
import LayoutControls from './layout-controls';
import {
  defaultFilterSelection, normalizeFilterIntensity, photoFilters, selectFilterPhotos, selectPhotoFilter,
  type FilterSelection, type PhotoFilter,
} from './photo-filter';
import { supportsPhotoFilters } from './photo-filter-renderer';
import PrintReveal from './print-reveal';
import { StickerControls, StickerInspector, type StickerPackId, type StickerUpdate } from './sticker-controls';
import StripCanvas from './strip-canvas';
import { decorations, type StickerId, type StripAppearance, type StripDetails } from './strip-design';

import { useFilteredPhotos, useFilterThumbnails } from './use-photo-filters';

const editorTabs = ['Themes', 'Layout', 'Filters', 'Stickers', 'Text'] as const;

type Props = {
  photos: string[];
  onReset: () => void;
  scrollGesture: ReturnType<typeof Gesture.Native>;
};

export default function StripEditor({ photos, onReset, scrollGesture }: Props) {
  const reduceMotion = useReducedMotion();
  const [printing, setPrinting] = useState(false);
  const finishPrinting = useCallback(() => setPrinting(false), []);
  const strip = useRef<ElementRef<typeof View>>(null);
  const captureUri = useRef<string | null>(null);
  const mounted = useRef(false);
  const nextStickerId = useRef(0);
  const stickerActivity = useSharedValue(0);
  const captureLocked = useSharedValue(false);
  const [stickerMoving, setStickerMoving] = useState(false);
  const [details, setDetails] = useState<StripDetails>({ caption: '', stickers: [], showDate: false });
  const [tab, setTab] = useState<(typeof editorTabs)[number]>('Themes');
  const [activeStickerId, setActiveStickerId] = useState<number>();
  const activeSticker = details.stickers.find(({ id }) => id === activeStickerId);
  const [dateLabel] = useState(() => new Date().toLocaleDateString());
  const [stripSize, setStripSize] = useState({ width: 0, height: 0, revision: -1 });
  const [canvasRevision, setCanvasRevision] = useState(0);
  const latestCanvasRevision = useRef(0);
  const latestStripWidth = useRef(0);
  const [stickerPack, setStickerPack] = useState<StickerPackId>('sweet');
  const [selectedPreset, setSelectedPreset] = useState<Preset>(presets[0]);
  const [selectedLayout, setSelectedLayout] = useState<LayoutMode>('vertical');
  const appearance: StripAppearance = {
    frameColor: selectedPreset.color,
    inkColor: selectedPreset.textColor,
    decoration: decorations[selectedPreset.decoration],
  };
  const operationInFlight = useRef(false);
  const [filterChoice, setFilterChoice] = useState({ ...defaultFilterSelection, revision: 0 });
  const filterRevision = useRef(0);
  const [loadFilters, setLoadFilters] = useState(false);
  const thumbnails = useFilterThumbnails(photos[0], supportsPhotoFilters && loadFilters);
  const filterBatch = useFilteredPhotos(photos, filterChoice, filterChoice.revision, supportsPhotoFilters);
  const selectedPhotos = selectFilterPhotos(photos, filterBatch?.photos ?? [], filterChoice);
  const canvasPhotos = selectedPhotos ?? photos;
  const photoLoadKey = JSON.stringify([selectedPhotos ? filterChoice.revision : 'pending', canvasPhotos]);
  const filterLabel = photoFilters.find(({ id }) => id === filterChoice.id)?.label ?? filterChoice.id;
  const [loadedPhotos, setLoadedPhotos] = useState<Record<string, string[]>>({});
  const [loadedDecorations, setLoadedDecorations] = useState<string[]>([]);
  const [output, setOutput] = useState<{ uri: string; aspectRatio: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [savedToMemories, setSavedToMemories] = useState(false);
  const [message, setMessage] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [lastSavedDesign, setLastSavedDesign] = useState<string>();
  const designKey = JSON.stringify([selectedPreset.name, selectedLayout, filterChoice.id, filterChoice.intensity, details]);
  useDiscardSession(designKey !== lastSavedDesign, busy || stickerMoving);

  const decorationKey = selectedPreset.decoration;
  const requiredDecorations = [`${decorationKey}:mark`, ...details.stickers.map(({ id }) => `sticker-${id}`)];
  if (appearance.decoration.pattern) requiredDecorations.push(`${decorationKey}:pattern`);
  if (appearance.decoration.cornerMark) requiredDecorations.push(`${decorationKey}:corner`);
  const readyToGenerate = !stickerMoving && isCanvasMeasured(stripSize, canvasRevision)
    && selectedPhotos?.length === PHOTO_COUNT
    && selectedPhotos.every((uri) => loadedPhotos[photoLoadKey]?.includes(uri))
    && requiredDecorations.every((key) => loadedDecorations.includes(key));

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      if (!operationInFlight.current && captureUri.current) releaseCapture(captureUri.current);
    };
  }, []);

  const remeasureCanvas = useCallback(() => {
    latestCanvasRevision.current += 1;
    setCanvasRevision(latestCanvasRevision.current);
  }, []);

  function updateFilter(selection: FilterSelection, retry = false) {
    if (operationInFlight.current) return;
    if (!retry && selection.id === filterChoice.id && selection.intensity === filterChoice.intensity) return;
    setLoadedPhotos({});
    setMessage('');
    setFilterChoice({ ...selection, revision: ++filterRevision.current });
  }

  function selectFilter(id: PhotoFilter) {
    updateFilter(selectPhotoFilter(filterChoice, id));
  }

  function recordPhotoLoad(uri: string) {
    if (filterRevision.current !== filterChoice.revision) return;
    setLoadedPhotos((current) => {
      const loaded = current[photoLoadKey] ?? [];
      return loaded.includes(uri) ? current : { ...current, [photoLoadKey]: [...loaded, uri] };
    });
  }

  function selectLayout(layout: LayoutMode) {
    if (layout === selectedLayout || operationInFlight.current) return;
    remeasureCanvas();
    setSelectedLayout(layout);
    setMessage('');
  }

  function recordStripWidth(width: number) {
    if (width === latestStripWidth.current) return;
    latestStripWidth.current = width;
    remeasureCanvas();
    setStripSize((current) => ({ ...current, width, revision: -1 }));
  }

  function recordCanvasSize(width: number, height: number) {
    // Ignore measurements queued for a previous layout or an older workbench width.
    if (latestCanvasRevision.current !== canvasRevision || Math.abs(latestStripWidth.current - width) > 0.5) return;
    setStripSize((current) => current.width === stripSize.width
      ? { width: current.width, height, revision: canvasRevision }
      : current);
  }

  function selectPreset(preset: Preset) {
    if (preset === selectedPreset || operationInFlight.current) return;
    setLoadedDecorations((loaded) => loaded.filter((key) => !key.includes(':')));
    remeasureCanvas();
    setSelectedPreset(preset);
    setMessage('');
  }

  function addSticker(artwork: StickerId) {
    if (operationInFlight.current || stickerMoving) return;
    remeasureCanvas();
    const id = ++nextStickerId.current;
    const offset = ((id - 1) % 5) * 0.04;
    setDetails((current) => ({
      ...current,
      stickers: [...current.stickers, { id, artwork, x: 0.38 + offset, y: 0.38 + offset, scale: 0.22, rotation: 0 }],
    }));
    setActiveStickerId(id);
  }

  const selectSticker = useCallback((id?: number) => {
    if (operationInFlight.current) return;
    setActiveStickerId(id);
    if (id !== undefined) setTab('Stickers');
  }, []);

  const beginStickerMove = useCallback((id: number) => {
    setStickerMoving(true);
    selectSticker(id);
  }, [selectSticker]);

  const finishStickerMove = useCallback((id: number, transform: DecorationTransform) => {
    if (mounted.current) {
      remeasureCanvas();
      setDetails((current) => ({
        ...current, stickers: current.stickers.map((item) => item.id === id ? { ...item, ...transform } : item),
      }));
      setStickerMoving(false);
    }
    // Keep the native gate closed until the new measurement revision has been requested.
    stickerActivity.set(0);
  }, [remeasureCanvas, stickerActivity]);

  function updateSticker(update: StickerUpdate) {
    if (operationInFlight.current || stickerMoving || !activeSticker || !isCanvasMeasured(stripSize, canvasRevision)) return;
    const { transform } = fitDecoration(stripSize.width, stripSize.height, { ...activeSticker, ...update });
    remeasureCanvas();
    setDetails((current) => ({
      ...current,
      stickers: current.stickers.map((item) => item.id === activeSticker.id ? { ...item, ...transform } : item),
    }));
  }

  function duplicateSticker() {
    if (operationInFlight.current || stickerMoving || !activeSticker) return;
    const id = ++nextStickerId.current;
    remeasureCanvas();
    setDetails((current) => ({ ...current, stickers: duplicateDecoration(current.stickers, activeSticker, id) }));
    setActiveStickerId(id);
  }

  function changeStickerLayer(direction: -1 | 1) {
    if (operationInFlight.current || stickerMoving || !activeSticker) return;
    remeasureCanvas();
    setDetails((current) => ({
      ...current, stickers: moveDecorationLayer(current.stickers, activeSticker.id, direction),
    }));
  }

  function removeSticker() {
    if (operationInFlight.current || stickerMoving || !activeSticker) return;
    remeasureCanvas();
    setDetails((current) => ({
      ...current, stickers: current.stickers.filter(({ id }) => id !== activeSticker.id),
    }));
    setLoadedDecorations((loaded) => loaded.filter((key) => key !== `sticker-${activeSticker.id}`));
    setActiveStickerId(undefined);
  }

  function editStrip() {
    if (operationInFlight.current) return;
    if (captureUri.current) releaseCapture(captureUri.current);
    captureUri.current = null;
    remeasureCanvas();
    setOutput(null);
    setLoadedPhotos({});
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

  async function generateStrip() {
    const target = strip.current;
    const latestRevision = latestCanvasRevision.current;
    if (!target || operationInFlight.current || !readyToGenerate || !isCanvasMeasured(stripSize, latestRevision)
      || filterRevision.current !== filterChoice.revision) return;

    const measuredRevision = stripSize.revision;
    const locked = Platform.OS === 'web' || runOnUISync(() => {
      'worklet';
      if (captureLocked.get() || !canCaptureDecorations(stickerActivity.get(), measuredRevision, latestRevision)) return false;
      captureLocked.set(true);
      return true;
    });
    if (!locked) return;

    try {
      await run(async () => {
        const uri = await captureRef(target, { format: 'png', result: 'tmpfile' });
        if (!mounted.current) {
          releaseCapture(uri);
          return;
        }
        if (!isCanvasMeasured(stripSize, latestCanvasRevision.current)
          || filterRevision.current !== filterChoice.revision) {
          releaseCapture(uri);
          throw new Error('Canvas layout changed during capture');
        }
        captureUri.current = uri;
        setOutput({ uri, aspectRatio: stripSize.width / stripSize.height });
        if (!reduceMotion) setPrinting(true);
      }, 'Could not generate the strip. Try again.');
    } finally {
      if (Platform.OS !== 'web') captureLocked.set(false);
    }
  }

  function saveStrip() {
    if (!output || saved) return;
    return run(async () => {
      const result = await saveStripToPhotos(output.uri, () => mounted.current);
      if (!mounted.current || result.status === 'cancelled') return;
      if (result.status === 'denied') {
        setMessage('Allow Expo Go to add photos in Settings, then try again.');
        setShowSettings(!result.canAskAgain);
        return;
      }
      setSaved(true);
      setLastSavedDesign(designKey);
      setMessage('Saved to Photos.');
    }, 'Could not save to Photos. Your strip is still available to share.');
  }

  function saveToMemories() {
    if (!output || savedToMemories) return;
    return run(async () => {
      await saveMemory(output.uri, details.caption.trim(), selectedPreset.name);
      if (!mounted.current) return;
      setSavedToMemories(true);
      setLastSavedDesign(designKey);
      setMessage('Saved to Memories.');
    }, 'Could not save to Memories. Your strip is still available to export.');
  }

  function shareStrip() {
    if (!output) return;
    return run(async () => {
      const available = await shareStripImage(output.uri, () => mounted.current);
      if (mounted.current && !available) setMessage('The share sheet is unavailable on this device.');
    }, 'Could not open the share sheet. Try again.');
  }

  const controlsDisabled = busy || stickerMoving;

  return (
    <>
      {output ? (
        <>
          <Image
            accessibilityLabel="Generated four-photo strip"
            source={{ uri: output.uri }}
            resizeMode="contain"
            style={[styles.exportPreview, { aspectRatio: output.aspectRatio }]}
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
          <View style={styles.tabRow} accessibilityRole="tablist">
            {editorTabs.filter((option) => option !== 'Filters' || supportsPhotoFilters).map((option) => (
              <Pressable
                key={option}
                accessibilityRole="tab"
                accessibilityState={{ selected: option === tab, disabled: controlsDisabled }}
                disabled={controlsDisabled}
                onPress={() => {
                  setTab(option);
                  if (option === 'Filters') setLoadFilters(true);
                }}
                style={[styles.tab, option === tab && styles.activeTab]}>
                <Text style={[styles.tabLabel, option === tab && styles.activeTabLabel]}>{option}</Text>
              </Pressable>
            ))}
          </View>
          {tab === 'Themes' && <PresetControls selected={selectedPreset} onSelect={selectPreset} disabled={controlsDisabled} />}
          {tab === 'Filters' && (
            <FilterControls
              thumbnails={thumbnails}
              selection={filterChoice} disabled={controlsDisabled} onSelect={selectFilter}
              onIntensity={(value) => updateFilter({ id: filterChoice.id, intensity: normalizeFilterIntensity(value) })}
              onReset={() => updateFilter(defaultFilterSelection)}
            />
          )}
          {!selectedPhotos && (
            filterBatch?.failed ? (
              <>
                <Text accessibilityRole="alert" style={styles.message}>Could not prepare {filterLabel}.</Text>
                <BoothButton label="Retry filter" secondary disabled={controlsDisabled} onPress={() => updateFilter(filterChoice, true)} />
                <BoothButton label="Use original photos" secondary disabled={controlsDisabled} onPress={() => selectFilter('original')} />
              </>
            ) : (
              <Text accessibilityLiveRegion="polite" style={styles.message}>Preparing {filterLabel}…</Text>
            )
          )}
          {tab === 'Stickers' && (
            <StickerControls
              packId={stickerPack}
              disabled={controlsDisabled}
              onSelectPack={setStickerPack}
              onAddSticker={addSticker}
            />
          )}
          {tab === 'Layout' && <LayoutControls selected={selectedLayout} disabled={controlsDisabled} onSelect={selectLayout} />}
          <BoothButton
            label={busy ? 'Generating…' : 'Generate strip'}
            disabled={controlsDisabled || !readyToGenerate}
            onPress={generateStrip}
          />
          <View
            style={[styles.stripColumn, selectedLayout === 'collage' && styles.collageColumn]}
            onLayout={({ nativeEvent: { layout: { width } } }) => recordStripWidth(width)}>
            <StripCanvas
              photos={canvasPhotos}
              photoLoadKey={photoLoadKey}
              width={stripSize.width}
              height={stripSize.height}
              layoutMode={selectedLayout}
              measurementKey={`${canvasRevision}:${stripSize.width}`}
              onMeasure={recordCanvasSize}
              details={details}
              dateLabel={dateLabel}
              appearance={appearance}
              captureTarget={strip}
              onPhotoLoad={recordPhotoLoad}
              onPhotoError={() => setMessage('A photo could not load. Start over to try again.')}
              decorationKey={decorationKey}
              onDecorationLoad={(key) => setLoadedDecorations((loaded) => loaded.includes(key) ? loaded : [...loaded, key])}
              onDecorationError={() => setMessage('A decoration could not load. Try choosing another theme or sticker.')}
              outlinedStickerId={tab === 'Stickers' && !stickerMoving ? activeStickerId : undefined}
              interaction={Platform.OS !== 'web' ? {
                activity: stickerActivity, captureLocked, scrollGesture,
                disabled: tab !== 'Stickers' || busy || !selectedPhotos || !isCanvasMeasured(stripSize, canvasRevision),
                onBegin: beginStickerMove, onFinish: finishStickerMove, onSelect: selectSticker,
              } : undefined}
            />
          </View>
          {tab === 'Stickers' && (
            <View style={styles.controls}>
              <StickerInspector
                stickers={details.stickers}
                active={activeSticker}
                disabled={controlsDisabled || !isCanvasMeasured(stripSize, canvasRevision)}
                onSelect={selectSticker}
                onUpdate={updateSticker}
                onRemove={removeSticker}
                onDuplicate={duplicateSticker}
                onLayer={changeStickerLayer}
              />
            </View>
          )}
          {tab === 'Text' && (
            <View style={styles.controls}>
              <Text style={styles.heading}>Caption</Text>
              <TextInput
                accessibilityLabel="Caption"
                placeholder="Write a little note"
                placeholderTextColor="#795862"
                value={details.caption}
                maxLength={48}
                multiline
                editable={!controlsDisabled}
                onChangeText={(caption) => {
                  if (operationInFlight.current) return;
                  remeasureCanvas();
                  setDetails((current) => ({ ...current, caption }));
                }}
                style={styles.captionInput}
              />
              <View style={styles.dateControl}>
                <Text style={styles.heading}>Date stamp</Text>
                <Switch
                  accessibilityLabel="Date stamp"
                  value={details.showDate}
                  disabled={controlsDisabled}
                  trackColor={{ true: boothColors.cherry }}
                  onValueChange={(showDate) => {
                    if (operationInFlight.current) return;
                    remeasureCanvas();
                    setDetails((current) => ({ ...current, showDate }));
                  }}
                />
              </View>
            </View>
          )}
        </>
      )}
      {output && printing && <PrintReveal output={output} onFinish={finishPrinting} />}
      {!!message && <Text accessibilityLiveRegion="polite" style={styles.message}>{message}</Text>}
      {showSettings && (
        <BoothButton
          label="Open Settings"
          secondary
          disabled={busy}
          onPress={() => run(() => Linking.openSettings(), 'Could not open Settings.')}
        />
      )}
      <BoothButton label="Start over" secondary disabled={controlsDisabled} onPress={onReset} />
    </>
  );
}

const styles = StyleSheet.create({
  stripColumn: { alignSelf: 'center', width: '62%', maxWidth: 245, borderRadius: 4, boxShadow: '0 3px 10px #522b3526' },
  collageColumn: { width: '82%', maxWidth: 340 },
  controls: { gap: 8, padding: 7, borderRadius: 14, backgroundColor: boothColors.pink },
  tabRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tab: { flexGrow: 1, flexBasis: 54, minHeight: 44, justifyContent: 'center', borderRadius: 12, backgroundColor: boothColors.pink },
  activeTab: { backgroundColor: boothColors.cherry },
  tabLabel: { flexShrink: 1, fontWeight: '700', color: boothColors.ink, textAlign: 'center' },
  activeTabLabel: { color: '#fff' },
  heading: { color: boothColors.ink, fontWeight: '700' },
  captionInput: {
    minHeight: 74,
    borderRadius: 8,
    padding: 7,
    backgroundColor: boothColors.cream,
    color: boothColors.ink,
    fontSize: 15,
  },
  dateControl: { alignItems: 'flex-start', gap: 6 },
  exportPreview: { alignSelf: 'center', width: '65%' },
  message: { textAlign: 'center', color: boothColors.cherry, fontWeight: '600' },
});
