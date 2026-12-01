import { Fragment, type ComponentProps } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { getStripLayout, type LayoutMode } from '@/features/strip-layout';

import { fitDecoration, stickerShape } from './decoration-transform';
import InteractiveDecoration, { type DecorationInteractions } from './interactive-decoration';
import { stickerArtwork, type StripAppearance, type StripDetails } from './strip-design';
import TextArt from './text-art';
import { textShape } from './text-decoration';

type Props = {
  photos: string[];
  photoLoadKey?: string;
  width: number;
  height: number;
  layoutMode: LayoutMode;
  measurementKey: string;
  onMeasure: (width: number, height: number) => void;
  details: StripDetails;
  appearance: StripAppearance;
  dateLabel: string;
  captureTarget: ComponentProps<typeof View>['ref'];
  onPhotoLoad: (uri: string) => void;
  onPhotoError: () => void;
  decorationKey: string;
  onDecorationLoad: (key: string) => void;
  onDecorationError: () => void;
  interaction?: DecorationInteractions;
  outlinedElementId?: number;
  fontsLoaded?: boolean;
  ink?: { key: string; uri: string; onLoad: () => void; onError: () => void };
  editingKind?: 'sticker' | 'text';
};

export default function StripCanvas({
  photos, photoLoadKey, width, height, layoutMode, measurementKey, onMeasure, details, appearance, dateLabel, captureTarget, onPhotoLoad, onPhotoError,
  decorationKey, onDecorationLoad, onDecorationError, interaction, outlinedElementId, fontsLoaded = false, editingKind, ink,
}: Props) {
  const { frameColor, inkColor, decoration } = appearance;
  const {
    pattern, mark, accent, footer, rule, captionFont, captionItalic,
    dateStamp, dateFill, photoRadius, filmRail, cornerMark,
  } = decoration;
  const inset = filmRail ? 16 : 11;
  const gap = 7;
  const collage = layoutMode === 'collage';
  const minimumWidth = 2 * inset + (collage ? gap : 0);
  const layout = width > minimumWidth ? getStripLayout(width, inset, gap, 3 / 2, 60, layoutMode) : null;
  const caption = details.caption.trim();
  const outlined = details.elements.find(({ id }) => id === outlinedElementId);
  const outlineFrame = outlined && width > 0 && height > 0
    ? fitDecoration(width, height, outlined, outlined.kind === 'text' ? textShape : stickerShape) : null;

  return (
    <View>
      <View ref={captureTarget} collapsable={false} style={[styles.paper, { backgroundColor: frameColor }]}>
        {pattern && (
          <Image
            key={`${decorationKey}:pattern`}
            accessible={false}
            source={pattern}
            resizeMode="repeat"
            style={styles.pattern}
            onLoad={() => onDecorationLoad(`${decorationKey}:pattern`)}
            onError={onDecorationError}
          />
        )}
        <View style={[styles.header, { borderColor: accent, borderStyle: rule }]}>
          <Text style={[styles.brand, { color: inkColor, fontFamily: captionFont }]}>FOUR EVER</Text>
          <Image
            key={`${decorationKey}:mark`}
            accessible={false}
            source={mark}
            style={styles.mark}
            onLoad={() => onDecorationLoad(`${decorationKey}:mark`)}
            onError={onDecorationError}
          />
        </View>
        {layout && (
          <View key={photoLoadKey} style={{ height: layout.footerY }}>
            {layout.photos.slice(0, photos.length).map(({ x, y, width, height }, index) => {
              const uri = photos[index];
              return (
                <Fragment key={uri}>
                  {filmRail && (!collage || index % 2 === 0) && [0.23, 0.5, 0.77].map((offset) => (
                    <View key={offset} pointerEvents="none" style={[styles.perforations, { top: y + height * offset }]}>
                      <View style={[styles.hole, { backgroundColor: accent }]} />
                      <View style={[styles.hole, { backgroundColor: accent }]} />
                    </View>
                  ))}
                  <Image
                    accessibilityLabel={`Photo ${index + 1}`}
                    source={{ uri }}
                    style={[
                      styles.photo,
                      { left: x, top: y, width, height, borderColor: accent, borderRadius: photoRadius },
                    ]}
                    onLoad={() => onPhotoLoad(uri)}
                    onError={onPhotoError}
                  />
                </Fragment>
              );
            })}
          </View>
        )}
        <View style={[
          styles.footer,
          { backgroundColor: footer, borderColor: accent, borderStyle: rule },
          !!cornerMark && styles.footerWithCorner,
        ]}>
          {!!caption && (
            <Text style={[
              styles.caption, { color: inkColor, fontFamily: captionFont },
              captionItalic && styles.italic,
            ]}>{caption}</Text>
          )}
          {details.showDate && (
            <View style={[
              styles.dateStamp,
              { borderColor: accent, backgroundColor: dateFill },
              styles[dateStamp],
            ]}>
              <Text style={[styles.date, { color: inkColor, fontFamily: captionFont }]}>{dateLabel}</Text>
            </View>
          )}
          {!!cornerMark && (
            <Image
              key={`${decorationKey}:corner`}
              accessible={false}
              source={cornerMark}
              style={styles.cornerArt}
              onLoad={() => onDecorationLoad(`${decorationKey}:corner`)}
              onError={onDecorationError}
            />
          )}
        </View>
        {layout && (
          <View
            key={measurementKey}
            collapsable={false}
            pointerEvents="none"
            style={StyleSheet.absoluteFill}
            onLayout={({ nativeEvent: { layout: measured } }) => onMeasure(measured.width, measured.height)}
          />
        )}
        {width > 0 && height > 0 && (
          <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
            {interaction && (
              <Pressable
                accessibilityLabel="Deselect decoration"
                disabled={interaction.disabled || !outlined}
                onPress={() => interaction.onSelect()}
                style={StyleSheet.absoluteFill}
              />
            )}
            {details.elements.map((item) => {
              const { id } = item;
              const shape = item.kind === 'text' ? textShape : stickerShape;
              const frame = fitDecoration(width, height, item, shape);
              const artwork = item.kind === 'text'
                ? <TextArt item={item} fontReady={fontsLoaded} unit={interaction ? width * shape.maxScale : frame.side} />
                : <Image
                    accessible={false}
                    pointerEvents="none"
                    source={stickerArtwork[item.artwork].source}
                    style={styles.sticker}
                    onLoad={() => onDecorationLoad(`sticker-${id}`)}
                    onError={onDecorationError}
                  />;
              if (interaction) return (
                <InteractiveDecoration key={id} id={id} width={width} height={height} shape={shape}
                  transform={item} revision={measurementKey}
                  interaction={{ ...interaction, disabled: interaction.disabled || editingKind !== item.kind }}>
                  {artwork}
                </InteractiveDecoration>
              );
              return (
                <View key={id} pointerEvents="none" style={{
                  position: 'absolute', left: frame.left, top: frame.top, width: frame.side, height: frame.boxHeight,
                  transform: [{ rotate: `${frame.transform.rotation}deg` }],
                }}>{artwork}</View>
              );
            })}
          </View>
        )}
        {ink && (
          <Image key={ink.key} accessibilityLabel="Handwritten drawing" accessible={false} pointerEvents="none"
            source={{ uri: ink.uri }} style={StyleSheet.absoluteFill} resizeMode="stretch"
            onLoad={ink.onLoad} onError={ink.onError} />
        )}
      </View>
      {outlineFrame && (
        <View pointerEvents="none" accessible={false} style={[styles.selection, {
          left: outlineFrame.left, top: outlineFrame.top,
          width: outlineFrame.side, height: outlineFrame.boxHeight,
          transform: [{ rotate: `${outlineFrame.transform.rotation}deg` }],
        }]} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  paper: { width: '100%', overflow: 'hidden' },
  pattern: { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' },
  header: {
    marginHorizontal: 11, marginTop: 7, paddingHorizontal: 5, borderWidth: 1,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  brand: { fontSize: 12, fontWeight: '700', letterSpacing: 1.5, flexShrink: 1 },
  mark: { width: 28, height: 28, resizeMode: 'contain' },
  photo: { position: 'absolute', backgroundColor: '#f0d9df', borderWidth: 1 },
  perforations: { position: 'absolute', left: 5, right: 5, flexDirection: 'row', justifyContent: 'space-between' },
  hole: { width: 6, height: 4, borderRadius: 1 },
  footer: {
    alignItems: 'center', marginHorizontal: 11, marginTop: 7, marginBottom: 9,
    paddingHorizontal: 4, paddingVertical: 4, gap: 4, borderWidth: 1,
  },
  footerWithCorner: { paddingBottom: 19 },
  cornerArt: { position: 'absolute', width: 28, height: 21, right: 1, bottom: -5, resizeMode: 'contain' },
  sticker: { width: '100%', height: '100%', resizeMode: 'contain' },
  selection: { position: 'absolute', borderWidth: 1.5, borderColor: '#a52144', borderRadius: 5 },
  caption: { maxWidth: '100%', textAlign: 'center', fontWeight: '700' },
  italic: { fontStyle: 'italic' },
  date: { fontSize: 10, letterSpacing: 1, textAlign: 'center' },
  dateStamp: { maxWidth: '100%', paddingHorizontal: 6, paddingVertical: 2 },
  pill: { borderRadius: 14, borderWidth: 1 },
  ticket: { borderStyle: 'dashed', borderWidth: 1 },
  seal: { borderWidth: 2, borderRadius: 4 },
  postmark: { borderStyle: 'dotted', borderWidth: 2, borderRadius: 12 },
});
