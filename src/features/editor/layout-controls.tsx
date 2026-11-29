import { Pressable, StyleSheet, Text, View } from 'react-native';

import { boothColors } from '@/features/booth/ui';
import type { LayoutMode } from '@/features/strip-layout';

const layoutOptions = [
  { mode: 'vertical', label: 'Classic Strip' },
  { mode: 'collage', label: '2×2 Collage' },
] as const;

export default function LayoutControls({ selected, disabled, onSelect }: {
  selected: LayoutMode;
  disabled: boolean;
  onSelect: (layout: LayoutMode) => void;
}) {
  return (
    <View style={styles.options}>
      {layoutOptions.map(({ mode, label }) => {
        const collage = mode === 'collage';
        const active = selected === mode;

        return (
          <Pressable
            key={mode}
            accessibilityRole="radio"
            accessibilityState={{ checked: active, disabled }}
            accessibilityLabel={label}
            disabled={disabled}
            onPress={() => onSelect(mode)}
            style={({ pressed }) => [styles.option, active && styles.selected, pressed && styles.pressed]}>
            <View style={styles.art}>
              <View style={[styles.paper, collage ? styles.collage : styles.vertical]}>
                <View style={styles.printHeader} />
                <View style={styles.row}>
                  <View style={[styles.photo, styles.rose]} />
                  {collage && <View style={[styles.photo, styles.lilac]} />}
                </View>
                <View style={styles.row}>
                  <View style={[styles.photo, collage ? styles.peach : styles.lilac]} />
                  {collage && <View style={[styles.photo, styles.rose]} />}
                </View>
                {!collage && (
                  <>
                    <View style={styles.row}><View style={[styles.photo, styles.peach]} /></View>
                    <View style={styles.row}><View style={[styles.photo, styles.rose]} /></View>
                  </>
                )}
                <View style={styles.printFooter} />
              </View>
              {active && <Text accessible={false} style={styles.check}>✓</Text>}
            </View>
            <Text style={[styles.label, active && styles.selectedLabel]}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  options: { flexDirection: 'row', gap: 8 },
  option: {
    flex: 1, minWidth: 0, alignItems: 'center', padding: 8, gap: 5, borderRadius: 14,
    backgroundColor: '#fffaf2', borderWidth: 1, borderColor: '#e8bac6',
  },
  selected: { backgroundColor: boothColors.pink, borderColor: boothColors.cherry },
  pressed: { opacity: 0.7 },
  art: { width: '100%', height: 86, alignItems: 'center', justifyContent: 'center' },
  paper: {
    padding: 4, gap: 2, backgroundColor: '#fff9ee', borderColor: '#df9bae', borderWidth: 1,
    boxShadow: '0 2px 5px #522b3530',
  },
  vertical: { width: 32, height: 77, transform: [{ rotate: '-5deg' }] },
  collage: { width: 63, height: 61, transform: [{ rotate: '5deg' }] },
  printHeader: { width: '58%', height: 2, alignSelf: 'center', backgroundColor: boothColors.cherry },
  row: { flex: 1, flexDirection: 'row', gap: 2 },
  photo: { flex: 1, borderRadius: 1 },
  rose: { backgroundColor: '#dba1ae' },
  lilac: { backgroundColor: '#c7b2d3' },
  peach: { backgroundColor: '#ebbea9' },
  printFooter: { width: '65%', height: 2, alignSelf: 'center', backgroundColor: '#d694a8' },
  check: {
    position: 'absolute', top: 1, right: 1, paddingHorizontal: 5, borderRadius: 10,
    backgroundColor: boothColors.cherry, color: '#fff', fontWeight: '700',
  },
  label: { color: boothColors.ink, textAlign: 'center', fontWeight: '600' },
  selectedLabel: { color: boothColors.cherry, fontWeight: '700' },
});
