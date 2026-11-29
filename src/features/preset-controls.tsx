
import { Pressable, StyleSheet, Text, View } from 'react-native';

export type Preset = {
  name: string;
  color: string;
  textColor: string;
};

export const presets: Preset[] = [
  {
    name: 'Strawberry Milk',
    color: '#F8D7E3',
    textColor: '#A63454',
  },
  {
    name: 'Vanilla',
    color: '#FFF1D6',
    textColor: '#886344',
  },
  {
    name: 'Matcha',
    color: '#DCE8CB',
    textColor: '#4B6236',
  },
  {
    name: 'Blueberry',
    color: '#DCE4FA',
    textColor: '#4A568F',
  },
  {
    name: 'Cherry Pop',
    color: '#B91C39',
    textColor: '#FFFFFF',
  },
  {
    name: 'Classic Film',
    color: '#242424',
    textColor: '#FFFFFF',
  },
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
            accessibilityState={{
              selected: selected.name === preset.name,
              disabled,
            }}
            style={styles.option}
          >
            <View
              style={[
                styles.swatch,
                { backgroundColor: preset.color },
                selected.name === preset.name &&
                  styles.selected,
              ]}
            >
              {selected.name === preset.name && (
                <Text style={{ color: preset.textColor }}>
                  ✓
                </Text>
              )}
            </View>

            <Text style={styles.name}>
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
    flexGrow: 1,
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
  },
  swatch: {
    width: 36,
    height: 36,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#D9C5C5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  selected: {
    borderWidth: 3,
    borderColor: '#A63454',
  },
  name: {
    fontSize: 11,
    textAlign: 'center',
    marginTop: 6,
    color: '#623D45',
  },
});
