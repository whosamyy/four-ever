import { Platform } from 'react-native';

import { textFonts, type TextDecoration } from './text-decoration';

export const editorFonts = {
  FourEverKalam: require('@/assets/fonts/Kalam-Regular.ttf'),
  FourEverAllura: require('@/assets/fonts/Allura-Regular.ttf'),
  FourEverAbril: require('@/assets/fonts/AbrilFatface-Regular.ttf'),
  FourEverItaliana: require('@/assets/fonts/Italiana-Regular.ttf'),
};

export function editorFontStyle(fontId: TextDecoration['font'], loaded: boolean, bold = false, italic = false) {
  const font = textFonts[fontId];
  const family = font.custom && loaded ? font.native : Platform.OS === 'ios' && !font.custom ? font.native : font.fallback;
  return {
    fontFamily: family === 'System' ? undefined : family,
    fontWeight: font.variants && bold ? 'bold' as const : undefined,
    fontStyle: font.variants && italic ? 'italic' as const : undefined,
  };
}
