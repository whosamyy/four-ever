import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { boothColors } from '@/features/booth/ui';

import { clamp, type DecorationTransform } from './decoration-transform';
import { stickerPositions } from './sticker-placement';
import { stickerArtwork, stickerPacks, type PlacedSticker, type StickerId } from './strip-design';

export type StickerPackId = (typeof stickerPacks)[number]['id'];

type PickerProps = {
  packId: StickerPackId;
  disabled: boolean;
  onSelectPack: (id: StickerPackId) => void;
  onAddSticker: (id: StickerId) => void;
};

export function StickerControls({ packId, disabled, onSelectPack, onAddSticker }: PickerProps) {
  const pack = stickerPacks.find(({ id }) => id === packId) ?? stickerPacks[0];

  return (
    <View style={styles.group}>
      <View style={styles.options}>
        {stickerPacks.map(({ id, label }) => (
          <Choice key={id} label={label} selected={id === packId} disabled={disabled}
            onPress={() => onSelectPack(id)} />
        ))}
      </View>
      <ScrollView horizontal keyboardShouldPersistTaps="handled" contentContainerStyle={styles.artRow}>
        {pack.items.map(({ id, label, source }) => (
          <Pressable
            key={id}
            accessibilityRole="button"
            accessibilityLabel={`Add ${label}`}
            disabled={disabled}
            onPress={() => onAddSticker(id)}
            style={styles.artButton}>
            <Image accessible={false} source={source} style={styles.art} />
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

export type StickerUpdate = Partial<DecorationTransform>;

type InspectorProps = {
  stickers: PlacedSticker[];
  active: PlacedSticker | undefined;
  canMoveBackward: boolean;
  canMoveForward: boolean;
  disabled: boolean;
  onSelect: (id: number) => void;
  onUpdate: (update: StickerUpdate) => void;
  onRemove: () => void;
  onDuplicate: () => void;
  onLayer: (direction: -1 | 1) => void;
};

export function StickerInspector({ stickers, active, disabled, onSelect, onUpdate, onRemove, onDuplicate, onLayer, canMoveBackward, canMoveForward }: InspectorProps) {
  if (!stickers.length) return <Text style={styles.text}>Pick a sticker to start decorating.</Text>;

  return (
    <View style={styles.group}>
      <Text style={styles.heading}>On this strip</Text>
      <ScrollView horizontal keyboardShouldPersistTaps="handled" contentContainerStyle={styles.artRow}>
        {stickers.map(({ id, artwork }, index) => (
          <Pressable
            key={id}
            accessibilityRole="button"
            accessibilityLabel={`Select ${stickerArtwork[artwork].label}, sticker ${index + 1}`}
            accessibilityState={{ selected: active?.id === id, disabled }}
            onPress={() => onSelect(id)}
            disabled={disabled}
            style={[styles.artButton, active?.id === id && styles.activeArt]}>
            <Image accessible={false} source={stickerArtwork[artwork].source} style={styles.art} />
          </Pressable>
        ))}
      </ScrollView>
      {active && <>
        <Text style={styles.text}>Drag to move. Pinch to resize.</Text>
        <View style={styles.options}>
          <Choice label="Smaller" disabled={disabled || active.scale <= 0.12}
            onPress={() => onUpdate({ scale: clamp(active.scale - 0.04, 0.12, 0.55) })} />
          <Choice label="Larger" disabled={disabled || active.scale >= 0.55}
            onPress={() => onUpdate({ scale: clamp(active.scale + 0.04, 0.12, 0.55) })} />
          <Choice label="Rotate left" disabled={disabled} onPress={() => onUpdate({ rotation: active.rotation - 15 })} />
          <Choice label="Rotate right" disabled={disabled} onPress={() => onUpdate({ rotation: active.rotation + 15 })} />
          <Choice label="Backward" disabled={disabled || !canMoveBackward} onPress={() => onLayer(-1)} />
          <Choice label="Forward" disabled={disabled || !canMoveForward} onPress={() => onLayer(1)} />
          <Choice label="Duplicate" disabled={disabled} onPress={onDuplicate} />
          <Choice label="Delete" disabled={disabled} onPress={onRemove} />
        </View>
        <Text style={styles.heading}>Quick placement</Text>
        <ScrollView horizontal keyboardShouldPersistTaps="handled" contentContainerStyle={styles.artRow}>
          {stickerPositions.map(({ id, label, x, y }) => (
            <Choice key={id} label={label} disabled={disabled} onPress={() => onUpdate({ x, y })} />
          ))}
        </ScrollView>
      </>}
    </View>
  );
}

export function Choice({ label, selected, disabled, onPress }: {
  label: string;
  selected?: boolean;
  disabled: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[styles.choice, selected && styles.activeChoice, disabled && styles.disabled]}>
      <Text style={[styles.choiceText, selected && styles.activeText]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  group: { gap: 6 },
  heading: { color: boothColors.ink, fontWeight: '700' },
  text: { color: boothColors.ink },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  artRow: { gap: 5 },
  choice: {
    minHeight: 44,
    minWidth: 44,
    paddingHorizontal: 6,
    borderRadius: 9,
    backgroundColor: boothColors.cream,
    justifyContent: 'center',
    alignItems: 'center',
  },
  activeChoice: { backgroundColor: boothColors.cherry },
  choiceText: { fontSize: 11, fontWeight: '700', color: boothColors.ink, textAlign: 'center' },
  activeText: { color: '#fff' },
  disabled: { opacity: 0.45 },
  artButton: {
    width: 44, height: 44, borderRadius: 8, borderWidth: 1, borderColor: 'transparent',
    backgroundColor: boothColors.cream, alignItems: 'center', justifyContent: 'center',
  },
  activeArt: { borderColor: boothColors.cherry, backgroundColor: '#F6B8CB' },
  art: { width: 35, height: 35, resizeMode: 'contain' },
});
