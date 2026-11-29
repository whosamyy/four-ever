import { Fragment, type ComponentProps } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

import { getStripLayout } from '@/features/strip-layout';

import { stickers, type StripAppearance, type StripDetails } from './strip-design';

type Props = {
  photos: string[];
  width: number;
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
  photos, width, details, appearance, dateLabel, captureTarget, onPhotoLoad, onPhotoError,
  decorationKey, onDecorationLoad, onDecorationError,
}: Props) {
  const { frameColor, inkColor, decoration } = appearance;
  const { pattern, mark, accent, footer, rule, captionFont, dateStamp, photoRadius, filmRail } = decoration;
  const inset = filmRail ? 16 : 11;
  const layout = width > inset * 2 ? getStripLayout(width, inset, 7, 3 / 2) : null;
  const caption = details.caption.trim();
  const selectedStickers = stickers.filter(({ id }) => details.stickerIds.includes(id));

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
        <View style={{ height: layout.footerY }}>
          {layout.photos.slice(0, photos.length).map(({ x, y, width, height }, index) => {
            const uri = photos[index];
            return (
              <Fragment key={uri}>
                {filmRail && [0.23, 0.5, 0.77].map((offset) => (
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
      <View style={[styles.footer, { backgroundColor: footer, borderColor: accent, borderStyle: rule }]}>
        {!!selectedStickers.length && (
          <View style={styles.stickers} accessibilityLabel={selectedStickers.map(({ label }) => label).join(', ')}>
            {selectedStickers.map(({ id, source }) => (
              <Image
                key={id}
                accessible={false}
                source={source}
                style={styles.sticker}
                onLoad={() => onDecorationLoad(id)}
                onError={onDecorationError}
              />
            ))}
          </View>
        )}
        {!!caption && (
          <Text style={[styles.caption, { color: inkColor, fontFamily: captionFont }]}>{caption}</Text>
        )}
        {details.showDate && (
          <View style={[
            styles.dateStamp,
            { borderColor: accent },
            dateStamp === 'pill' ? styles.datePill : styles.dateTicket,
          ]}>
            <Text style={[styles.date, { color: inkColor, fontFamily: captionFont }]}>{dateLabel}</Text>
          </View>
        )}
      </View>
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
  stickers: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 2 },
  sticker: { width: 24, height: 24, resizeMode: 'contain' },
  caption: { textAlign: 'center', fontWeight: '700' },
  date: { fontSize: 10, letterSpacing: 1, textAlign: 'center' },
  dateStamp: { maxWidth: '100%', paddingHorizontal: 6, paddingVertical: 2 },
  datePill: { borderRadius: 14, borderWidth: 1 },
  dateTicket: { borderStyle: 'dashed', borderWidth: 1 },
});
