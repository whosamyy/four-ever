import Slider from '@react-native-community/slider';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { boothColors } from '@/features/booth/ui';

import type { DecorationTransform } from './decoration-transform';
import { editorFontStyle } from './editor-fonts';
import { Choice } from './sticker-controls';
import {
  captionSuggestions, normalizeTextColor, TEXT_LIMIT, textColors, textFonts, textShape,
  type TextDecoration, type TextStyleUpdate,
} from './text-decoration';

export function AddTextControls({ disabled, active, onAdd, onEdit, onSuggestion }: {
  disabled: boolean;
  active: TextDecoration | undefined;
  onAdd: () => void;
  onEdit: (content: string) => void;
  onSuggestion: (content: string) => void;
}) {
  const [showSuggestions, setShowSuggestions] = useState(false);
  return (
    <View style={styles.group}>
      <View style={styles.wrap}>
        <Choice label="+ Add text" selected disabled={disabled} onPress={onAdd} />
        <Choice label="Caption ideas" selected={showSuggestions} disabled={disabled}
          onPress={() => setShowSuggestions(!showSuggestions)} />
      </View>
      <TextInput
        accessibilityLabel="Edit movable text"
        placeholder={active ? 'Write something sweet' : 'Add or select text to edit'}
        placeholderTextColor="#795862"
        value={active?.content ?? ''} maxLength={TEXT_LIMIT} multiline editable={!!active && !disabled}
        onChangeText={onEdit} style={[styles.input, styles.editField]}
      />
      {showSuggestions && (
        <ScrollView horizontal keyboardShouldPersistTaps="handled" contentContainerStyle={styles.wrapRail}>
          {captionSuggestions.map((content) => (
            <Choice key={content} label={content} disabled={disabled} onPress={() => onSuggestion(content)} />
          ))}
        </ScrollView>
      )}
    </View>
  );
}

export default function TextInspector({
  items, active, fontsLoaded, fontError, disabled, canMoveBackward, canMoveForward,
  onSelect, onStyle, onTransform, onLayer, onDuplicate, onDelete,
}: {
  items: TextDecoration[];
  active: TextDecoration | undefined;
  fontsLoaded: boolean;
  fontError: boolean;
  disabled: boolean;
  canMoveBackward: boolean;
  canMoveForward: boolean;
  onSelect: (id: number) => void;
  onStyle: (update: TextStyleUpdate) => void;
  onTransform: (update: Partial<DecorationTransform>) => void;
  onLayer: (direction: -1 | 1) => void;
  onDuplicate: () => void;
  onDelete: () => void;
}) {
  const [panel, setPanel] = useState<'Style' | 'Arrange'>('Style');
  return (
    <View style={styles.group}>
      {!!items.length && (
        <ScrollView horizontal keyboardShouldPersistTaps="handled" contentContainerStyle={styles.wrapRail}>
          {items.map(({ id, content }, index) => (
            <Choice key={id} label={content.trim().slice(0, 22) || `Text ${index + 1}`}
              selected={active?.id === id} disabled={disabled} onPress={() => onSelect(id)} />
          ))}
        </ScrollView>
      )}
      {active && <>
        <View style={styles.wrap}>
          {(['Style', 'Arrange'] as const).map((name) => (
            <Choice key={name} label={name} selected={panel === name} disabled={disabled} onPress={() => setPanel(name)} />
          ))}
        </View>
        {panel === 'Style' ? (
          <>
            {fontError && <Text accessibilityRole="alert" style={styles.heading}>Decorative fonts could not load.</Text>}
            <ScrollView horizontal keyboardShouldPersistTaps="handled" contentContainerStyle={styles.wrapRail}>
              {(Object.entries(textFonts) as [TextDecoration['font'], typeof textFonts[keyof typeof textFonts]][]).map(([id, font]) => {
                const unavailable = disabled || (font.custom && !fontsLoaded);
                return (
                  <Pressable key={id} accessibilityRole="radio" accessibilityLabel={font.label}
                    accessibilityState={{ checked: id === active.font, disabled: unavailable }} disabled={unavailable}
                    onPress={() => onStyle({ font: id, ...(!font.variants ? { bold: false, italic: false } : {}) })}
                    style={[styles.font, id === active.font && styles.selected, unavailable && styles.disabled]}>
                    <Text style={[styles.sample, editorFontStyle(id, fontsLoaded)]}>Aa</Text>
                    <Text style={styles.fontLabel}>{font.label}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>
            <ColorRow key={`ink-${active.id}`} label="Ink" value={active.color} disabled={disabled} onColor={(color) => { if (color) onStyle({ color }); }} />
            <ColorRow key={`paper-${active.id}`} label="Paper" value={active.background} allowClear disabled={disabled}
              onColor={(background) => onStyle({ background })} />
            <View style={styles.wrap}>
              {(['left', 'center', 'right'] as const).map((align) => (
                <Choice key={align} label={`Align ${align}`} selected={active.align === align}
                  disabled={disabled} onPress={() => onStyle({ align })} />
              ))}
              {textFonts[active.font].variants && <>
                <Choice label="Bold" selected={active.bold} disabled={disabled} onPress={() => onStyle({ bold: !active.bold })} />
                <Choice label="Italic" selected={active.italic} disabled={disabled} onPress={() => onStyle({ italic: !active.italic })} />
              </>}
              <Choice label="Shadow" selected={active.shadow} disabled={disabled} onPress={() => onStyle({ shadow: !active.shadow })} />
            </View>
            <View style={styles.slider}>
              <Text style={styles.heading}>Opacity {Math.round(active.opacity * 100)}%</Text>
              <Slider accessibilityLabel="Text opacity" disabled={disabled} value={Math.round(active.opacity * 100)}
                minimumValue={20} maximumValue={100} step={5} style={styles.track}
                minimumTrackTintColor={boothColors.cherry}
                onValueChange={(percent) => onStyle({ opacity: percent / 100 })} />
            </View>
          </>
        ) : (
          <View style={styles.wrap}>
            <Choice label="Smaller" disabled={disabled || active.scale <= 0.12} onPress={() => onTransform({ scale: active.scale - 0.05 })} />
            <Choice label="Larger" disabled={disabled || active.scale >= textShape.maxScale} onPress={() => onTransform({ scale: active.scale + 0.05 })} />
            <Choice label="Rotate left" disabled={disabled} onPress={() => onTransform({ rotation: active.rotation - 15 })} />
            <Choice label="Rotate right" disabled={disabled} onPress={() => onTransform({ rotation: active.rotation + 15 })} />
            <Choice label="Backward" disabled={disabled || !canMoveBackward} onPress={() => onLayer(-1)} />
            <Choice label="Forward" disabled={disabled || !canMoveForward} onPress={() => onLayer(1)} />
            <Choice label="Duplicate" disabled={disabled} onPress={onDuplicate} />
            <Choice label="Delete" disabled={disabled} onPress={onDelete} />
          </View>
        )}
      </>}
    </View>
  );
}

function ColorRow({ label, value, allowClear, disabled, onColor }: {
  label: string;
  value: string | null;
  allowClear?: boolean;
  disabled: boolean;
  onColor: (color: string | null) => void;
}) {
  const [custom, setCustom] = useState<string | null>(null);
  const color = custom === null ? undefined : normalizeTextColor(custom);
  return (
    <View style={styles.group}>
      <Text style={styles.heading}>{label}</Text>
      <ScrollView horizontal keyboardShouldPersistTaps="handled" contentContainerStyle={styles.wrapRail}>
        {allowClear && <Choice label="None" selected={!value} disabled={disabled} onPress={() => onColor(null)} />}
        {textColors.map(([name, hex]) => (
          <Pressable key={name} accessibilityRole="radio" accessibilityLabel={`${label} ${name}`}
            accessibilityState={{ checked: value === hex, disabled }} disabled={disabled}
            onPress={() => onColor(hex)} style={[styles.swatch, value === hex && styles.selected]}>
            <View style={[styles.dot, { backgroundColor: hex }]} /><Text style={styles.fontLabel}>{name}</Text>
          </Pressable>
        ))}
        <Choice label="Custom" selected={custom !== null} disabled={disabled}
          onPress={() => setCustom(custom === null ? value ?? '#' : null)} />
      </ScrollView>
      {custom !== null && (
        <View style={styles.wrap}>
          <TextInput accessibilityLabel={`Custom ${label.toLowerCase()} hex color`} value={custom}
            onChangeText={setCustom} editable={!disabled} maxLength={7} autoCapitalize="none" autoCorrect={false}
            placeholder="#a52144" placeholderTextColor="#795862" style={[styles.input, styles.hex]} />
          <Choice label="Apply color" disabled={disabled || !color} onPress={() => {
            if (color) { onColor(color); setCustom(null); }
          }} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: 6 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 4 },
  wrapRail: { gap: 5 },
  heading: { color: boothColors.ink, fontWeight: '700' },
  input: { minHeight: 48, borderRadius: 8, padding: 8, backgroundColor: boothColors.cream, color: boothColors.ink },
  editField: { height: 48 },
  hex: { minWidth: 100 },
  font: { width: 90, minHeight: 62, alignItems: 'center', justifyContent: 'center', borderRadius: 8,
    borderWidth: 1, borderColor: 'transparent', backgroundColor: boothColors.cream },
  selected: { borderColor: boothColors.cherry, backgroundColor: '#f6c4d2' },
  disabled: { opacity: 0.5 },
  sample: { color: boothColors.ink, fontSize: 23 },
  fontLabel: { color: boothColors.ink, fontWeight: '600', fontSize: 10, textAlign: 'center' },
  swatch: { width: 48, height: 54, alignItems: 'center', justifyContent: 'center', gap: 2,
    borderWidth: 1, borderColor: 'transparent', borderRadius: 8, backgroundColor: boothColors.cream },
  dot: { width: 22, height: 22, borderRadius: 11, borderWidth: StyleSheet.hairlineWidth, borderColor: '#8d6772' },
  slider: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  track: { height: 44, flex: 1 },
});
