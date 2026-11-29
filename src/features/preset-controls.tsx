
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { decorations, type DecorationId } from './editor/strip-design';

export type Preset = {
  name: string;
  color: string;
  textColor: string;
  decoration: DecorationId;
};

export const presets: Preset[] = [
  {
    name: 'Strawberry Milk',
    decoration: 'milk',
    color: '#F8D7E3',
    textColor: '#A63454',
  },
  {
    name: 'Vanilla',
    decoration: 'vanilla',
    color: '#FFF1D6',
    textColor: '#886344',
  },
  {
    name: 'Matcha',
    decoration: 'matcha',
    color: '#DCE8CB',
    textColor: '#4B6236',
  },
  {
    name: 'Blueberry',
    decoration: 'blueberry',
    color: '#DCE4FA',
    textColor: '#4A568F',
  },
  {
    name: 'Cherry Pop',
    decoration: 'cherry',
    color: '#B91C39',
    textColor: '#FFFFFF',
  },
  {
    name: 'Classic Film',
    decoration: 'film',
    color: '#242424',
    textColor: '#FFFFFF',
  },
  { name: 'Coquette', color: '#FFE8F0', textColor: '#822D53', decoration: 'coquette' },
  { name: 'Scrapbook', color: '#F4E8CD', textColor: '#514430', decoration: 'scrapbook' },
  { name: 'Y2K Sparkle', color: '#E8DCFF', textColor: '#4E337C', decoration: 'y2k' },
];

type Props = {
  selected: Preset;
  disabled?: boolean;
  onSelect: (preset: Preset) => void;
};

export function PresetControls({ selected, onSelect, disabled }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Frame theme</Text>

      <View style={styles.options}>
        {presets.map((preset) => (
          <Pressable
            key={preset.name}
            disabled={disabled}
            onPress={() => onSelect(preset)}
            accessibilityRole="button"
            accessibilityLabel={preset.name}
            accessibilityState={{
              selected: selected.name === preset.name,
              disabled,
            }}
            style={styles.option}
          >
            <View style={[
              styles.swatch,
              { backgroundColor: preset.color },
              selected.name === preset.name && styles.selected,
            ]}>
              <Image
                accessible={false}
                source={decorations[preset.decoration].mark}
                style={styles.mark}
              />
            </View>
            <Text style={[styles.name, selected.name === preset.name && styles.selectedName]}>
              {preset.name}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 6,
  },
  heading: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    color: '#623D45',
  },
  options: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  option: {
    flexBasis: '46%',
    flexGrow: 0,
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
  },
  swatch: {
    width: 35,
    height: 35,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#D9C5C5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  mark: { width: 27, height: 27, resizeMode: 'contain' },
  selected: {
    borderWidth: 2,
    borderColor: '#A63454',
  },
  selectedName: { fontWeight: '700' },
  name: {
    fontSize: 11,
    textAlign: 'center',
    marginTop: 6,
    color: '#623D45',
  },
});
