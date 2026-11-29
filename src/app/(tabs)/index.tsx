import { router } from 'expo-router';
import { Image, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, ReduceMotion } from 'react-native-reanimated';

import { BoothButton, BoothPage, boothColors } from '@/features/booth/ui';

const entrance = FadeInDown.duration(280).reduceMotion(ReduceMotion.System);

export default function HomeScreen() {
  return (
    <BoothPage>
      <Animated.View entering={entrance} style={styles.entrance}>
        <View style={styles.wordmark} accessible accessibilityRole="header" accessibilityLabel="Four Ever">
          <Text style={styles.four}>Four</Text>
          <Text style={styles.ever}>Ever</Text>
          <Image source={require('@/assets/decorations/sparkle.png')} style={styles.sparkle} accessible={false} />
        </View>
        <Text style={styles.tagline}>Four photos to keep.</Text>
        <View style={styles.display} accessible accessibilityLabel="Sample photo strips in Strawberry Milk and Classic Film">
          <View style={styles.arch} />
          <Image style={[styles.sample, styles.film]} source={require('@/assets/branding/sample-classic-film.jpg')} />
          <Image style={[styles.sample, styles.milk]} source={require('@/assets/branding/sample-strawberry-milk.jpg')} />
          <Image style={styles.bow} source={require('@/assets/decorations/bow.png')} accessible={false} />
        </View>
        <View style={styles.ticket}>
          <BoothButton label="Enter the booth" onPress={() => router.push('/booth-setup')} />
        </View>
      </Animated.View>
    </BoothPage>
  );
}

const styles = StyleSheet.create({
  entrance: { gap: 10 },
  wordmark: { alignSelf: 'center', paddingHorizontal: 34 },
  four: { color: boothColors.cherry, fontFamily: 'Georgia', fontWeight: '700', fontSize: 58, letterSpacing: -3 },
  ever: {
    color: boothColors.cherry, fontFamily: 'Georgia', fontStyle: 'italic', fontWeight: '700',
    fontSize: 62, letterSpacing: -4, marginTop: -16, marginLeft: 23,
  },
  sparkle: { position: 'absolute', right: 0, top: 15, width: 48, height: 48, resizeMode: 'contain' },
  tagline: { color: boothColors.ink, textAlign: 'center', fontSize: 15 },
  display: { height: 295, alignItems: 'center', justifyContent: 'center', marginTop: 2 },
  arch: { width: '74%', maxWidth: 255, height: '94%', borderRadius: 110, borderWidth: 1, borderColor: '#e6a3b8', backgroundColor: boothColors.pink },
  sample: { position: 'absolute', width: 100, height: 251, borderRadius: 3, boxShadow: '0 5px 13px #522b3548' },
  film: { transform: [{ translateX: 38 }, { rotate: '11deg' }, { scale: 0.94 }] },
  milk: { transform: [{ translateX: -33 }, { rotate: '-9deg' }] },
  bow: { position: 'absolute', width: 66, height: 66, right: '12%', top: 4, resizeMode: 'contain' },
  ticket: { padding: 6, borderWidth: 1, borderStyle: 'dashed', borderColor: '#ba647c', borderRadius: 28, marginTop: 4 },
});
