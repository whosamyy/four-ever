import { useEffect, useState } from 'react';
import { Animated, Easing, Image, Modal, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BoothButton, boothColors } from '@/features/booth/ui';

import { getPrintSize } from './print-size';

export default function PrintReveal({ output, onFinish }: {
  output: { uri: string; aspectRatio: number };
  onFinish: () => void;
}) {
  const window = useWindowDimensions();
  const [loaded, setLoaded] = useState(false);
  const [feed] = useState(() => new Animated.Value(0));
  const [glint] = useState(() => new Animated.Value(0));
  const paper = getPrintSize(output.aspectRatio, Math.min(196, window.width * 0.54), Math.min(280, window.height * 0.36));

  useEffect(() => {
    if (!loaded) return;

    const printing = Animated.sequence([
      Animated.timing(feed, {
        toValue: 1, duration: 1700, easing: Easing.bezier(0.22, 0.6, 0.3, 1), useNativeDriver: true,
      }),
      Animated.timing(glint, { toValue: 1, duration: 230, useNativeDriver: true }),
      Animated.delay(400),
    ]);
    printing.start(({ finished }) => {
      if (finished) onFinish();
    });
    return () => printing.stop();
  }, [feed, glint, loaded, onFinish]);

  const paperOffset = feed.interpolate({ inputRange: [0, 1], outputRange: [-paper.height, 0] });
  const lamp = feed.interpolate({ inputRange: [0, 0.2, 0.4, 0.6, 0.8, 1], outputRange: [0.6, 1, 0.6, 1, 0.6, 1] });
  const printerShift = feed.interpolate({ inputRange: [0, 0.12, 0.24, 0.42, 0.65, 1], outputRange: [0, 2, 0, 1, 0, 0] });

  return (
    <Modal animationType="fade" onRequestClose={onFinish} supportedOrientations={['portrait']}>
      <SafeAreaView style={styles.screen}>
        <View style={styles.presentation}>
          <Text accessibilityRole="header" style={styles.title}>Printing your memories…</Text>
          <View style={styles.scene} accessible={false}>
            <Animated.View style={[styles.printer, { transform: [{ translateY: printerShift }] }]}>
              <View style={styles.topLine} />
              <View style={styles.printerFace}>
                <Text style={styles.nameplate}>FOUR EVER</Text>
                <Animated.View style={[styles.indicator, { opacity: lamp }]} />
              </View>
              <View style={styles.slot} />
            </Animated.View>
            <View style={[styles.chute, { height: paper.height }]}>
              <Animated.Image
                accessible={false}
                source={{ uri: output.uri }}
                resizeMode="contain"
                onLoad={() => setLoaded(true)}
                onError={onFinish}
                style={[paper, { transform: [{ translateY: paperOffset }] }]}
              />
            </View>
            <Animated.View pointerEvents="none" style={[styles.sparkles, { opacity: glint }]}>
              <Image accessible={false} source={require('@/assets/decorations/sparkle.png')} style={styles.sparkle} />
            </Animated.View>
          </View>
          <Text style={styles.caption}>A little moment, forever.</Text>
        </View>
        <View style={styles.skip}>
          <BoothButton label="Skip animation" secondary onPress={onFinish} />
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: boothColors.cream, justifyContent: 'space-evenly', paddingHorizontal: 24 },
  presentation: { alignItems: 'center', gap: 14 },
  title: { fontFamily: 'Georgia', fontSize: 26, fontWeight: '700', color: boothColors.cherry, textAlign: 'center' },
  caption: { color: boothColors.ink, textAlign: 'center' },
  scene: { alignItems: 'center', width: '100%' },
  printer: {
    width: '90%', maxWidth: 288, backgroundColor: boothColors.pink, borderColor: boothColors.cherry,
    borderWidth: 2, borderBottomWidth: 5, borderRadius: 22, padding: 12,
    gap: 8, zIndex: 1, boxShadow: '0 5px 0 #522b351e',
  },
  topLine: { height: 4, width: '54%', alignSelf: 'center', borderRadius: 3, backgroundColor: '#e6a3b7' },
  printerFace: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 8 },
  nameplate: { color: boothColors.cherry, fontFamily: 'Georgia', fontWeight: '700', letterSpacing: 2 },
  indicator: { width: 10, height: 10, borderRadius: 5, backgroundColor: boothColors.cherry },
  slot: { height: 9, marginHorizontal: 2, borderRadius: 8, backgroundColor: boothColors.ink },
  chute: { width: '100%', alignItems: 'center', overflow: 'hidden' },
  sparkles: { position: 'absolute', right: 10, top: '49%' },
  sparkle: { width: 61, height: 61, resizeMode: 'contain' },
  skip: { width: '100%', maxWidth: 300, alignSelf: 'center' },
});
