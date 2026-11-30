import type { DecorationTransform } from './decoration-transform';

export const textFonts = {
  serif: { label: 'Elegant serif', native: 'Georgia', fallback: 'serif', custom: false, variants: true },
  handwritten: { label: 'Handwritten', native: 'FourEverKalam', fallback: 'cursive', custom: true, variants: false },
  typewriter: { label: 'Typewriter', native: 'Courier New', fallback: 'monospace', custom: false, variants: true },
  rounded: { label: 'Rounded', native: 'ArialRoundedMTBold', fallback: 'sans-serif', custom: false, variants: false },
  sans: { label: 'Minimal sans', native: 'System', fallback: 'sans-serif', custom: false, variants: true },
  cursive: { label: 'Vintage cursive', native: 'FourEverAllura', fallback: 'cursive', custom: true, variants: false },
  retro: { label: 'Bold retro', native: 'FourEverAbril', fallback: 'serif', custom: true, variants: false },
  romantic: { label: 'Soft romantic', native: 'FourEverItaliana', fallback: 'serif', custom: true, variants: false },
} as const;

export type TextDecoration = DecorationTransform & {
  kind: 'text';
  id: number;
  content: string;
  font: keyof typeof textFonts;
  color: string;
  background: string | null;
  align: 'left' | 'center' | 'right';
  opacity: number;
  bold: boolean;
  italic: boolean;
  shadow: boolean;
};
export type TextStyleUpdate = Partial<Omit<TextDecoration, keyof DecorationTransform | 'id' | 'kind'>>;

export const textColors = [
  ['Cherry', '#a52144'], ['Cream', '#fff6e9'], ['Pink', '#f6b8cb'], ['Lavender', '#c8b6ef'],
  ['Sage', '#afc4a7'], ['Chocolate', '#563529'], ['Black', '#16131a'], ['White', '#ffffff'],
] as const;

export const captionSuggestions = [
  'Better together', 'My favorite human', 'Four little moments', 'Forever looks good on us',
  'Just us being us', 'Life lately', 'Lucky to have you', 'In our little world',
  'A moment worth keeping', 'With love', 'Best day ever', 'Stay a little longer',
];

export const TEXT_LIMIT = 72;
export const textShape = { aspectRatio: 2.3, maxScale: 0.86 };

export function createTextDecoration(id: number, content = 'With love'): TextDecoration {
  return {
    id, kind: 'text', content: content.slice(0, TEXT_LIMIT), font: 'serif', color: '#a52144',
    background: '#fff6e9', align: 'center', opacity: 1, bold: false, italic: false, shadow: false,
    x: 0.5, y: 0.38 + ((id - 1) % 5) * 0.06, scale: 0.62, rotation: 0,
  };
}

export function normalizeTextColor(value: string) {
  return /^#?[0-9a-f]{6}$/i.test(value.trim()) ? '#' + value.trim().replace(/^#/, '').toLowerCase() : undefined;
}

export function updateTextDecoration(item: TextDecoration, update: TextStyleUpdate): TextDecoration {
  return {
    ...item, ...update,
    content: update.content?.slice(0, TEXT_LIMIT) ?? item.content,
    opacity: Math.min(1, Math.max(0.2, update.opacity ?? item.opacity)),
  };
}

export function textFontsReady(elements: readonly ({ kind: 'sticker' } | TextDecoration)[], bundledLoaded: boolean) {
  return bundledLoaded || !elements.some((element) => {
    if (element.kind !== 'text') return false;
    return textFonts[element.font].custom;
  });
}
