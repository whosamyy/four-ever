import type { ComponentProps } from 'react';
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
};

export default function StripCanvas({
  photos, width, details, appearance, dateLabel, captureTarget, onPhotoLoad, onPhotoError,
}: Props) {
  const layout = width > 18 ? getStripLayout(width, 9, 6, 3 / 2) : null;
  const caption = details.caption.trim();

  return (
    <View ref={captureTarget} collapsable={false} style={[styles.paper, { backgroundColor: appearance.frameColor }]}>
      <View style={styles.header}>
        <Text style={[styles.brand, { color: appearance.inkColor }]}>FOUR EVER</Text>
        <Text style={[styles.mark, { color: appearance.accentColor }]}>✦</Text>
      </View>
      {layout && (
        <View style={{ height: layout.footerY }}>
          {layout.photos.slice(0, photos.length).map(({ x, y, width, height }, index) => {
            const uri = photos[index];
            return (
              <Image
                key={uri}
                accessibilityLabel={`Photo ${index + 1}`}
                source={{ uri }}
                style={[styles.photo, { left: x, top: y, width, height }]}
                onLoad={() => onPhotoLoad(uri)}
                onError={onPhotoError}
              />
            );
          })}
        </View>
      )}
      <View style={styles.footer}>
        {!!details.stickerIds.length && (
          <View style={styles.stickers}>
            {stickers.filter(({ id }) => details.stickerIds.includes(id)).map(({ id, glyph }) => (
              <Text key={id} style={[styles.sticker, { color: appearance.inkColor }]}>{glyph}</Text>
            ))}
          </View>
        )}
        {!!caption && <Text style={[styles.caption, { color: appearance.inkColor }]}>{caption}</Text>}
        {details.showDate && <Text style={[styles.date, { color: appearance.inkColor }]}>{dateLabel}</Text>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  paper: { width: '100%' },
  header: { paddingHorizontal: 9, paddingTop: 9, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  brand: { fontFamily: 'Georgia', fontSize: 12, fontWeight: '700', letterSpacing: 1.5 },
  mark: { fontSize: 14 },
  photo: { position: 'absolute', backgroundColor: '#f0d9df' },
  footer: { alignItems: 'center', paddingHorizontal: 9, paddingTop: 8, paddingBottom: 9, gap: 4 },
  stickers: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
  sticker: { fontSize: 19 },
  caption: { fontFamily: 'Georgia', textAlign: 'center', fontWeight: '700' },
  date: { fontSize: 10, fontVariant: ['tabular-nums'], letterSpacing: 1 },
});
