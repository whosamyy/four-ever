import { StyleSheet, Text, View } from 'react-native';

import { editorFontStyle } from './editor-fonts';
import type { TextDecoration } from './text-decoration';

export default function TextArt({ item, fontReady, unit }: { item: TextDecoration; fontReady: boolean; unit: number }) {
  return (
    <View pointerEvents="none" style={[styles.label, item.content.trim() ? {
      opacity: item.opacity, backgroundColor: item.background ?? 'transparent',
    } : null]}>
      <Text
        allowFontScaling={false}
        adjustsFontSizeToFit
        minimumFontScale={0.28}
        numberOfLines={3}
        style={[
          styles.content,
          editorFontStyle(item.font, fontReady, item.bold, item.italic),
          { fontSize: unit * 0.21, color: item.color, textAlign: item.align },
          item.shadow && styles.shadow,
        ]}>
        {item.content}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  label: { flex: 1, justifyContent: 'center', borderRadius: 5, paddingHorizontal: '5%', paddingVertical: 2 },
  content: { width: '100%' },
  shadow: { textShadowColor: '#221220cc', textShadowOffset: { width: 1, height: 1 }, textShadowRadius: 3 },
});
