import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { decorations, type DecorationId, type StripAppearance } from './editor/strip-design';

const tileWidth = 76;
const tileGap = 5;

export type Preset = {
  name: string;
  color: string;
  textColor: string;
  decoration: DecorationId;
};

export const presets: Preset[] = [
  { name: 'Strawberry Milk', color: '#F8D7E3', textColor: '#A63454', decoration: 'milk' },
  { name: 'Cherry Pop', color: '#B91C39', textColor: '#FFFFFF', decoration: 'cherry' },
  { name: 'Coquette', color: '#FFE8F0', textColor: '#822D53', decoration: 'coquette' },
  { name: 'Classic Film', color: '#242424', textColor: '#FFFFFF', decoration: 'film' },
  { name: 'Scrapbook', color: '#F4E8CD', textColor: '#514430', decoration: 'scrapbook' },
  { name: 'Matcha Picnic', color: '#D5E4BB', textColor: '#35542F', decoration: 'picnic' },
  { name: 'Y2K Sparkle', color: '#E8DCFF', textColor: '#4E337C', decoration: 'y2k' },
  { name: 'Love Letter', color: '#F8DACC', textColor: '#802F42', decoration: 'letter' },
  { name: 'Teddy Bear Café', color: '#EED8BE', textColor: '#633C2B', decoration: 'cafe' },
  { name: 'Cloud Nine', color: '#D6E8FB', textColor: '#385C87', decoration: 'cloud' },
  { name: 'Doodle Diary', color: '#FFEDDF', textColor: '#683954', decoration: 'diary' },
  { name: 'Midnight Memories', color: '#17213D', textColor: '#EEF1FE', decoration: 'midnight' },
  { name: 'Vanilla', color: '#FFF1D6', textColor: '#886344', decoration: 'vanilla' },
  { name: 'Matcha', color: '#DCE8CB', textColor: '#4B6236', decoration: 'matcha' },
  { name: 'Blueberry', color: '#DCE4FA', textColor: '#4A568F', decoration: 'blueberry' },
];

type Props = {
  selected: Preset;
  disabled?: boolean;
  onSelect: (preset: Preset) => void;
};

export function PresetControls({ selected, onSelect, disabled }: Props) {
  const [initialOffset] = useState(() => ({
    x: Math.max(0, presets.indexOf(selected) - 1) * (tileWidth + tileGap),
    y: 0,
  }));

  return (
    <View style={styles.container}>
      <Text accessibilityRole="header" style={styles.heading}>Frame themes</Text>
      <ScrollView
        horizontal
        contentOffset={initialOffset}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.options}>
        {presets.map((preset) => {
          const isSelected = preset.name === selected.name;
          return (
            <Pressable
              key={preset.name}
              disabled={disabled}
              onPress={() => onSelect(preset)}
              accessibilityRole="button"
              accessibilityLabel={preset.name}
              accessibilityState={{ selected: isSelected, disabled }}
              style={({ pressed }) => [styles.option, isSelected && styles.selected, pressed && styles.pressed]}>
              <ThemeThumbnail preset={preset} />
              <Text style={[styles.name, isSelected && styles.selectedName]}>{preset.name}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

function ThemeThumbnail({ preset }: { preset: Preset }) {
  // The thumbnails reuse the print palette and artwork, with placeholder photo cells.
  const theme: StripAppearance['decoration'] = decorations[preset.decoration];

  return (
    <View style={[styles.thumbnail, { backgroundColor: preset.color, borderColor: theme.accent }]}>
      {theme.pattern && <Image source={theme.pattern} resizeMode="repeat" style={styles.pattern} />}
      <Image source={theme.mark} style={styles.mark} />
      <View style={[styles.cells, theme.filmRail && { borderColor: theme.accent, borderLeftWidth: 2, borderRightWidth: 2 }]}>
        {[0, 1, 2, 3].map((cell) => (
          <View key={cell} style={[
            styles.cell,
            cell % 2 === 0 && styles.alternateCell,
            { borderColor: theme.accent, borderRadius: theme.photoRadius / 3 },
          ]} />
        ))}
      </View>
      <View style={[styles.miniFooter, { backgroundColor: theme.footer, borderColor: theme.accent, borderStyle: theme.rule }]}>
        <View style={[styles.miniCaption, { backgroundColor: preset.textColor }]} />
        {!!theme.cornerMark && <Image source={theme.cornerMark} style={styles.miniCorner} />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 6 },
  heading: { fontSize: 14, fontWeight: '700', color: '#623D45' },
  options: { gap: tileGap, paddingBottom: 5 },
  option: {
    width: tileWidth,
    minHeight: 108,
    paddingVertical: 5,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'transparent',
    alignItems: 'center',
    gap: 4,
  },
  selected: { borderColor: '#A63454', backgroundColor: '#F9DCE4' },
  pressed: { opacity: 0.65 },
  thumbnail: {
    width: 39,
    height: 70,
    borderWidth: 1,
    borderRadius: 2,
    overflow: 'hidden',
    paddingHorizontal: 4,
    paddingVertical: 2,
    gap: 2,
  },
  pattern: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
  mark: { width: 15, height: 13, alignSelf: 'center', resizeMode: 'contain' },
  cells: { flex: 1, gap: 2, borderStyle: 'dotted' },
  cell: { flex: 1, borderWidth: StyleSheet.hairlineWidth, backgroundColor: '#E7BDBD' },
  alternateCell: { backgroundColor: '#F1D9C9' },
  miniFooter: { height: 7, justifyContent: 'center', alignItems: 'center', borderWidth: StyleSheet.hairlineWidth },
  miniCorner: { position: 'absolute', right: 1, bottom: -2, width: 8, height: 8, resizeMode: 'contain' },
  miniCaption: { height: 1, width: '52%', opacity: 0.75 },
  name: { fontSize: 11, textAlign: 'center', color: '#623D45' },
  selectedName: { fontWeight: '700' },
});
