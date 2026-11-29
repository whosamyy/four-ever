import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { boothColors } from '@/features/booth/ui';

import { stickerPositions, stickerSizes, stickerTilts, type StickerSize } from './sticker-placement';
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

export type StickerUpdate = Partial<Pick<PlacedSticker, 'position' | 'size' | 'tilt'>>;

type InspectorProps = {
  stickers: PlacedSticker[];
  active: PlacedSticker | undefined;
  disabled: boolean;
  onSelect: (id: number) => void;
  onUpdate: (update: StickerUpdate) => void;
  onRemove: () => void;
};

export function StickerInspector({ stickers, active, disabled, onSelect, onUpdate, onRemove }: InspectorProps) {
  if (!active) return <Text style={styles.text}>Tap a sticker to add it. Then choose where it goes.</Text>;

  return (
    <View style={styles.group}>
      <Text style={styles.heading}>On this strip</Text>
      <ScrollView horizontal keyboardShouldPersistTaps="handled" contentContainerStyle={styles.artRow}>
        {stickers.map(({ id, artwork }, index) => (
          <Pressable
            key={id}
            accessibilityRole="button"
            accessibilityLabel={`Select ${stickerArtwork[artwork].label}, sticker ${index + 1}`}
            accessibilityState={{ selected: active.id === id, disabled }}
            onPress={() => onSelect(id)}
            disabled={disabled}
            style={[styles.artButton, active.id === id && styles.activeArt]}>
            <Image accessible={false} source={stickerArtwork[artwork].source} style={styles.art} />
          </Pressable>
        ))}
      </ScrollView>
      <Text style={styles.heading}>Place</Text>
      <View style={styles.options}>
        <Choice label="Footer" selected={!active.position} disabled={disabled} onPress={() => onUpdate({ position: null })} />
        {stickerPositions.map((position) => {
          const occupied = stickers.some((sticker) => sticker.id !== active.id && sticker.position?.id === position.id);
          return (
            <Choice key={position.id} label={position.label} selected={active.position?.id === position.id}
              disabled={disabled || occupied} onPress={() => onUpdate({ position })} />
          );
        })}
      </View>
      <Text style={styles.heading}>Size</Text>
      <View style={styles.options}>
        {(Object.keys(stickerSizes) as StickerSize[]).map((size) => (
          <Choice key={size} label={size} selected={active.size === size} disabled={disabled}
            onPress={() => onUpdate({ size })} />
        ))}
      </View>
      <Text style={styles.heading}>Tilt</Text>
      <View style={styles.options}>
        {stickerTilts.map((tilt) => (
          <Choice key={tilt} label={tilt === 0 ? 'Straight' : tilt < 0 ? 'Left' : 'Right'}
            selected={active.tilt === tilt} disabled={disabled} onPress={() => onUpdate({ tilt })} />
        ))}
      </View>
      <Choice label="Remove sticker" disabled={disabled} onPress={onRemove} />
    </View>
  );
}

function Choice({ label, selected, disabled, onPress }: {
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
