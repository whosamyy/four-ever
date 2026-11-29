import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { countdownChoices, posePacks, type BoothSettings } from '@/features/booth/capture-session';
import { useBoothSession } from '@/features/booth/session';
import { BoothButton, BoothPage, boothColors } from '@/features/booth/ui';

const packNames: BoothSettings['posePack'][] = [...Object.keys(posePacks) as (keyof typeof posePacks)[], 'Random'];
const packNotes: Record<BoothSettings['posePack'], string> = {
  Besties: 'Inside jokes and matching energy.',
  Couples: 'Sweet, playful poses for two.',
  Silly: 'Permission to look ridiculous.',
  Cute: 'Finger hearts and tiny waves.',
  Random: 'A little of everything.',
};

export default function BoothSetupScreen() {
  const { settings, setSettings, setPhotos } = useBoothSession();

  return (
    <BoothPage title="Set the scene" subtitle="Pick your pace and a pose pack.">
      <View style={styles.ticket}>
        <Text accessibilityRole="header" style={styles.heading}>Countdown per photo</Text>
        <View style={styles.choices}>
          {countdownChoices.map((seconds) => (
            <Choice key={seconds} label={`${seconds} sec`} selected={seconds === settings.seconds}
              onPress={() => setSettings({ ...settings, seconds })} />
          ))}
        </View>
        <View style={styles.perforation} />
        <Text accessibilityRole="header" style={styles.heading}>Pose pack</Text>
        <View style={styles.choices}>
          {packNames.map((posePack) => (
            <Choice key={posePack} label={posePack} selected={posePack === settings.posePack}
              onPress={() => setSettings({ ...settings, posePack })} />
          ))}
        </View>
        <Text style={styles.note}>{packNotes[settings.posePack]}</Text>
      </View>
      <BoothButton label="Open camera" onPress={() => {
        setPhotos([]);
        router.replace('/booth');
      }} />
    </BoothPage>
  );
}

function Choice({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="radio" accessibilityState={{ checked: selected }}
      onPress={onPress} style={[styles.choice, selected && styles.chosen]}>
      <Text style={[styles.choiceText, selected && styles.chosenText]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  ticket: { backgroundColor: '#fffdf8', borderRadius: 16, padding: 16, gap: 10, borderWidth: 1, borderColor: '#e6b6c0' },
  heading: { fontFamily: 'Georgia', fontWeight: '700', fontSize: 21, color: boothColors.ink },
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  choice: { minHeight: 44, minWidth: 58, paddingHorizontal: 12, borderRadius: 14, backgroundColor: boothColors.pink, justifyContent: 'center', alignItems: 'center' },
  chosen: { backgroundColor: boothColors.cherry },
  choiceText: { color: boothColors.ink, fontWeight: '700' },
  chosenText: { color: '#fff' },
  perforation: { borderWidth: StyleSheet.hairlineWidth, borderColor: '#d89aae', borderStyle: 'dashed', marginVertical: 3 },
  note: { color: boothColors.ink },
});
