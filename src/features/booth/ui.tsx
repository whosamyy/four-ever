import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { GestureDetector, type Gesture } from 'react-native-gesture-handler';
import { SafeAreaView } from 'react-native-safe-area-context';

export const boothColors = {
  cream: '#fff6e9',
  pink: '#f9dce4',
  cherry: '#a52144',
  ink: '#522b35',
};

export function BoothPage({ title, subtitle, adjustForKeyboard = false, scrollGesture, children }: {
  title?: string;
  adjustForKeyboard?: boolean;
  subtitle?: string;
  scrollGesture?: ReturnType<typeof Gesture.Native>;
  children: ReactNode;
}) {
  const scroll = (
    <ScrollView
      automaticallyAdjustKeyboardInsets={adjustForKeyboard}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode={adjustForKeyboard ? (Platform.OS === 'ios' ? 'interactive' : 'on-drag') : 'none'}
      contentContainerStyle={styles.scroll}>
      <View style={styles.content}>
        {router.canGoBack() && (
          <Pressable accessibilityRole="button" hitSlop={8} onPress={() => router.back()} style={styles.back}>
            <Text style={styles.backText}>‹ Back</Text>
          </Pressable>
        )}
        {title && <Text accessibilityRole="header" style={styles.title}>{title}</Text>}
        {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
        {children}
      </View>
    </ScrollView>
  );
  return (
    <SafeAreaView style={styles.screen}>
      {scrollGesture ? <GestureDetector gesture={scrollGesture}>{scroll}</GestureDetector> : scroll}
    </SafeAreaView>
  );
}

export function BoothButton({ label, onPress, disabled, secondary }: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  secondary?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        secondary && styles.secondary,
        (pressed || disabled) && styles.dimmed,
      ]}>
      <Text style={[styles.buttonText, secondary && styles.secondaryText]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: boothColors.cream },
  scroll: { padding: 20, paddingBottom: 56, alignItems: 'center' },
  content: { width: '100%', maxWidth: 420, gap: 12 },
  back: { alignSelf: 'flex-start', minHeight: 44, justifyContent: 'center' },
  backText: { color: boothColors.cherry, fontSize: 17, fontWeight: '600' },
  title: { color: boothColors.cherry, fontFamily: 'Georgia', fontSize: 42, fontWeight: '700' },
  subtitle: { color: boothColors.ink, fontSize: 16, marginBottom: 4 },
  button: { minHeight: 48, paddingHorizontal: 16, paddingVertical: 12, justifyContent: 'center', borderRadius: 24, backgroundColor: boothColors.cherry },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '700', textAlign: 'center' },
  secondary: { backgroundColor: boothColors.pink },
  secondaryText: { color: boothColors.cherry },
  dimmed: { opacity: 0.55 },
});
