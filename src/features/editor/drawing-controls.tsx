import Slider from '@react-native-community/slider';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { boothColors } from '@/features/booth/ui';

import type { InkTool } from './drawing';
import { Choice } from './sticker-controls';
import { normalizeTextColor, textColors } from './text-decoration';

const tools = [{ id: 'pen', label: 'Pen' }, { id: 'highlighter', label: 'Highlighter' }, { id: 'eraser', label: 'Eraser' }] as const;

export default function DrawingControls(props: {
  active: boolean;
  disabled: boolean;
  tool: InkTool;
  color: string;
  thickness: number;
  canUndo: boolean;
  canRedo: boolean;
  canClear: boolean;
  onActive: () => void;
  onTool: (tool: InkTool) => void;
  onColor: (color: string) => void;
  onThickness: (thickness: number) => void;
  onUndo: () => void;
  onRedo: () => void;
  onClear: () => void;
}) {
  const [custom, setCustom] = useState<string | null>(null);
  const hex = custom === null ? undefined : normalizeTextColor(custom);
  return (
    <View style={styles.tray}>
      <View style={styles.row}>
        <View style={styles.header}>
          <Text style={styles.title}>Sign your strip</Text>
          <Text style={styles.note}>Leave a little piece of you ♡</Text>
        </View>
        <Choice label={props.active ? 'Drawing on' : 'Drawing off'} selected={props.active}
          disabled={props.disabled} onPress={props.onActive} />
      </View>
      <View style={styles.row}>
        {tools.map(({ id, label }) => (
          <Pressable key={id} accessibilityRole="radio" accessibilityLabel={label}
            accessibilityState={{ checked: props.tool === id, disabled: props.disabled }}
            disabled={props.disabled} onPress={() => props.onTool(id)}
            style={[styles.tool, props.tool === id && styles.selected]}>
            <View accessible={false} style={[styles.nib, styles[id]]} />
            <Text style={styles.ink}>{label}</Text>
          </Pressable>
        ))}
      </View>
      {props.tool !== 'eraser' && (
        <>
          <ScrollView horizontal keyboardShouldPersistTaps="handled" contentContainerStyle={styles.swatches}>
            {textColors.map(([name, color]) => (
              <Pressable key={name} accessibilityRole="radio" accessibilityLabel={name}
                accessibilityState={{ checked: props.color === color, disabled: props.disabled }}
                disabled={props.disabled} onPress={() => props.onColor(color)}
                style={[styles.swatch, props.color === color && styles.selected]}>
                <View style={[styles.dot, { backgroundColor: color }]} />
              </Pressable>
            ))}
            <Choice label="Custom" selected={custom !== null} disabled={props.disabled}
              onPress={() => setCustom(custom === null ? props.color : null)} />
          </ScrollView>
          {custom !== null && (
            <View style={styles.row}>
              <TextInput accessibilityLabel="Custom pen hex color" autoCapitalize="none" autoCorrect={false}
                maxLength={7} editable={!props.disabled} value={custom} onChangeText={setCustom} style={styles.input} />
              <Choice label="Apply" disabled={props.disabled || !hex} onPress={() => {
                if (hex) { props.onColor(hex); setCustom(null); }
              }} />
            </View>
          )}
          <View style={styles.row}>
            <Text style={styles.ink}>Thickness</Text>
            <Slider accessibilityLabel="Pen thickness" disabled={props.disabled}
              minimumValue={1} maximumValue={12} step={1} value={props.thickness}
              minimumTrackTintColor={boothColors.cherry} onValueChange={props.onThickness} style={styles.slider} />
          </View>
        </>
      )}
      <View style={styles.row}>
        <Choice label="Undo" disabled={props.disabled || !props.canUndo} onPress={props.onUndo} />
        <Choice label="Redo" disabled={props.disabled || !props.canRedo} onPress={props.onRedo} />
        <Choice label="Clear all" disabled={props.disabled || !props.canClear}
          onPress={() => Alert.alert('Clear all drawings?', 'You can undo this while decorating.', [
            { text: 'Cancel', style: 'cancel' }, { text: 'Clear', style: 'destructive', onPress: props.onClear },
          ])} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tray: { gap: 3, padding: 8, backgroundColor: boothColors.pink, borderRadius: 14 },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 5 },
  header: { flex: 1, minWidth: 135 },
  title: { color: boothColors.cherry, fontFamily: 'Georgia', fontWeight: '700' },
  note: { color: boothColors.ink, fontSize: 12, fontStyle: 'italic' },
  ink: { color: boothColors.ink, fontWeight: '600', fontSize: 12 },
  tool: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 8,
    minHeight: 44, borderRadius: 8, borderWidth: 1, borderColor: 'transparent', backgroundColor: boothColors.cream },
  nib: { width: 20, height: 7, borderRadius: 4, transform: [{ rotate: '-32deg' }] },
  pen: { backgroundColor: boothColors.cherry, borderLeftWidth: 4, borderLeftColor: boothColors.ink },
  highlighter: { backgroundColor: '#c8b6ef', borderLeftWidth: 5, borderLeftColor: '#947ac4' },
  eraser: { backgroundColor: '#f6b8cb', borderRightWidth: 7, borderRightColor: '#a52144' },
  selected: { borderColor: boothColors.cherry },
  swatches: { gap: 4 },
  swatch: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center',
    borderRadius: 8, borderWidth: 1, borderColor: 'transparent' },
  dot: { width: 24, height: 24, borderRadius: 12, borderWidth: StyleSheet.hairlineWidth, borderColor: '#976578' },
  input: { backgroundColor: boothColors.cream, color: boothColors.ink, borderRadius: 8, padding: 8, minWidth: 110 },
  slider: { flex: 1, minWidth: 82, height: 44 },
});
