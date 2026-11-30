import { Fragment, type ComponentProps } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

import { getStripLayout, type LayoutMode } from '@/features/strip-layout';

import { getStickerFrame, stickerRotationScale, stickerSizes } from './sticker-placement';
import { stickerArtwork, type StripAppearance, type StripDetails } from './strip-design';

const footerMargin = 11;
const footerPadding = 4;
const footerBorder = 1;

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
};

export default function StripCanvas({
  photos, photoLoadKey, width, height, layoutMode, measurementKey, onMeasure, details, appearance, dateLabel, captureTarget, onPhotoLoad, onPhotoError,
  decorationKey, onDecorationLoad, onDecorationError,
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
  const footerInnerWidth = Math.max(0, width - 2 * (footerMargin + footerPadding + footerBorder));
  const footerStickers = details.stickers.filter(({ position }) => position === null);

  return (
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
        {!!footerStickers.length && (
          <View style={styles.stickers}>
            {footerStickers.map(({ id, artwork, size, tilt }) => {
              const rotationScale = stickerRotationScale(tilt);
              const side = Math.min(width * stickerSizes[size], footerInnerWidth / rotationScale);
              const footprint = side * rotationScale;
              return (
                <View key={id} style={[styles.footerSticker, { width: footprint, height: footprint }]}>
                  <Image
                    accessible={false}
                    source={stickerArtwork[artwork].source}
                    style={[styles.sticker, { width: side, height: side, transform: [{ rotate: `${tilt}deg` }] }]}
                    onLoad={() => onDecorationLoad(`sticker-${id}`)}
                    onError={onDecorationError}
                  />
                </View>
              );
            })}
          </View>
        )}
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
        <View style={StyleSheet.absoluteFill} pointerEvents="none" accessible={false}>
          {details.stickers.map(({ id, artwork, position, size, tilt }) => position && (
            <Image
              key={id}
              accessible={false}
              source={stickerArtwork[artwork].source}
              style={[
                styles.sticker, styles.placedSticker,
                getStickerFrame(width, height, position, size, tilt),
                { transform: [{ rotate: `${tilt}deg` }] },
              ]}
              onLoad={() => onDecorationLoad(`sticker-${id}`)}
              onError={onDecorationError}
            />
          ))}
        </View>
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
    alignItems: 'center', marginHorizontal: footerMargin, marginTop: 7, marginBottom: 9,
    paddingHorizontal: footerPadding, paddingVertical: 4, gap: 4, borderWidth: footerBorder,
  },
  footerWithCorner: { paddingBottom: 19 },
  cornerArt: { position: 'absolute', width: 28, height: 21, right: 1, bottom: -5, resizeMode: 'contain' },
  stickers: { width: '100%', flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 2 },
  sticker: { resizeMode: 'contain' },
  footerSticker: { alignItems: 'center', justifyContent: 'center' },
  placedSticker: { position: 'absolute' },
  caption: { maxWidth: '100%', textAlign: 'center', fontWeight: '700' },
  italic: { fontStyle: 'italic' },
  date: { fontSize: 10, letterSpacing: 1, textAlign: 'center' },
  dateStamp: { maxWidth: '100%', paddingHorizontal: 6, paddingVertical: 2 },
  pill: { borderRadius: 14, borderWidth: 1 },
  ticket: { borderStyle: 'dashed', borderWidth: 1 },
  seal: { borderWidth: 2, borderRadius: 4 },
  postmark: { borderStyle: 'dotted', borderWidth: 2, borderRadius: 12 },
});
