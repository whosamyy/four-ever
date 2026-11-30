import Slider from '@react-native-community/slider';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { boothColors } from '@/features/booth/ui';

import { photoFilters, type FilterSelection, type PhotoFilter } from './photo-filter';

export default function FilterControls({
  thumbnails, selection, disabled, onSelect, onIntensity, onReset,
}: {
  thumbnails?: Partial<Record<PhotoFilter, string>>;
  selection: FilterSelection;
  disabled: boolean;
  onSelect: (filter: PhotoFilter) => void;
  onIntensity: (intensity: number) => void;
  onReset: () => void;
}) {
  const active = selection.id !== 'original';

  return (
    <View style={styles.controls}>
      <ScrollView horizontal keyboardShouldPersistTaps="handled" contentContainerStyle={styles.row}>
        {photoFilters.map(({ id, label }) => {
          const uri = thumbnails?.[id];
          return (
            <Pressable
              key={id}
              accessibilityRole="radio"
              accessibilityLabel={label}
              accessibilityState={{ checked: selection.id === id, disabled }}
              disabled={disabled}
              onPress={() => onSelect(id)}
              style={[styles.choice, selection.id === id && styles.selected]}>
              <View style={styles.thumbnail}>
                {!!uri && <Image source={{ uri }} style={styles.image} accessible={false} />}
              </View>
              <Text style={styles.label}>{label}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
      {active && (
        <View style={styles.adjustments}>
          <Text style={styles.intensity}>Intensity {selection.intensity}%</Text>
          <Slider
            accessibilityLabel="Filter intensity"
            accessibilityValue={{ min: 0, max: 100, now: selection.intensity }}
            disabled={disabled}
            minimumValue={0}
            maximumValue={100}
            step={1}
            value={selection.intensity}
            onValueChange={onIntensity}
            minimumTrackTintColor={boothColors.cherry}
            maximumTrackTintColor="#d4abb8"
            style={styles.slider}
          />
          <Pressable accessibilityRole="button" accessibilityLabel="Reset filter to Original"
            disabled={disabled} onPress={onReset} style={styles.reset}>
            <Text style={styles.resetLabel}>Reset</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  controls: { gap: 4 },
  row: { gap: 8, paddingBottom: 3 },
  choice: { width: 112, padding: 5, gap: 5, borderWidth: 1, borderColor: 'transparent', borderRadius: 10 },
  selected: { backgroundColor: boothColors.pink, borderColor: boothColors.cherry },
  thumbnail: { aspectRatio: 1.5, borderRadius: 6, backgroundColor: '#f2dbde', overflow: 'hidden' },
  image: { width: '100%', height: '100%' },
  label: { color: boothColors.ink, textAlign: 'center', fontWeight: '600' },
  adjustments: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', columnGap: 8 },
  intensity: { color: boothColors.ink, fontWeight: '600' },
  slider: { flex: 1, minWidth: 105, height: 44 },
  reset: { minHeight: 44, minWidth: 44, alignItems: 'center', justifyContent: 'center' },
  resetLabel: { color: boothColors.cherry, fontWeight: '700' },
});
