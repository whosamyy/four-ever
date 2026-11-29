import * as SplashScreen from 'expo-splash-screen';
import { useState } from 'react';
import { Animated, Image, Platform, StyleSheet } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

import { boothColors } from './ui';

export default function BrandSplash() {
  const [visible, setVisible] = useState(true);
  const [opacity] = useState(() => new Animated.Value(1));
  const reduceMotion = useReducedMotion();

  if (Platform.OS === 'web' || !visible) return null;

  function finish() {
    SplashScreen.hide();
    if (reduceMotion) {
      setVisible(false);
      return;
    }
    Animated.timing(opacity, {
      toValue: 0,
      duration: 240,
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) setVisible(false);
    });
  }

  return (
    <Animated.View pointerEvents="none" style={[styles.overlay, { opacity }]}>
      <Image
        source={require('@/assets/branding/splash.png')}
        onLoad={finish}
        onError={finish}
        accessible={false}
        style={styles.mark}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFill, zIndex: 20, backgroundColor: boothColors.cream, alignItems: 'center', justifyContent: 'center' },
  mark: { width: 225, height: 172, resizeMode: 'contain' },
});
