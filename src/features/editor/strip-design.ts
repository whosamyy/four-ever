import type { ImageSourcePropType } from 'react-native';

export const stickers = [
  { id: 'bow', label: 'Bow', source: require('@/assets/decorations/bow.png') },
  { id: 'heart', label: 'Heart', source: require('@/assets/decorations/heart.png') },
  { id: 'flower', label: 'Flower', source: require('@/assets/decorations/flower.png') },
  { id: 'sparkle', label: 'Sparkles', source: require('@/assets/decorations/sparkle.png') },
  { id: 'star', label: 'Star', source: require('@/assets/decorations/star.png') },
  { id: 'cherries', label: 'Cherries', source: require('@/assets/decorations/cherries.png') },
  { id: 'ribbon', label: 'Ribbon', source: require('@/assets/decorations/ribbon.png') },
] as const;

type Decoration = {
  pattern?: ImageSourcePropType;
  mark: ImageSourcePropType;
  accent: string;
  footer: string;
  rule: 'solid' | 'dashed' | 'dotted';
  captionFont: 'Georgia' | 'Courier';
  dateStamp: 'pill' | 'ticket';
  photoRadius: number;
  filmRail?: boolean;
};

const milk: Decoration = {
  pattern: require('@/assets/decorations/pattern-milk.png'),
  mark: require('@/assets/decorations/heart.png'),
  accent: '#B45472',
  footer: '#FFF1F4',
  rule: 'dotted',
  captionFont: 'Georgia',
  dateStamp: 'pill',
  photoRadius: 5,
};

const scrapbook: Decoration = {
  pattern: require('@/assets/decorations/pattern-paper.png'),
  mark: require('@/assets/decorations/ribbon.png'),
  accent: '#739173',
  footer: '#FFF8E7',
  rule: 'dashed',
  captionFont: 'Courier',
  dateStamp: 'ticket',
  photoRadius: 2,
};

const y2k: Decoration = {
  pattern: require('@/assets/decorations/pattern-disco.png'),
  mark: require('@/assets/decorations/sparkle.png'),
  accent: '#8A68BA',
  footer: '#FAF2FF',
  rule: 'dotted',
  captionFont: 'Courier',
  dateStamp: 'pill',
  photoRadius: 7,
};

export const decorations = {
  milk,
  vanilla: {
    ...milk,
    pattern: require('@/assets/decorations/pattern-flowers.png'),
    mark: require('@/assets/decorations/flower.png'),
    accent: '#A57A53',
    footer: '#FFF9E9',
  },
  matcha: { ...scrapbook, mark: require('@/assets/decorations/flower.png'), footer: '#F2F7E8' },
  blueberry: { ...y2k, mark: require('@/assets/decorations/star.png'), accent: '#6B79AF', footer: '#F3F5FF' },
  cherry: {
    ...milk,
    pattern: require('@/assets/decorations/pattern-pop.png'),
    mark: require('@/assets/decorations/cherries.png'),
    accent: '#FFD3D8',
    footer: '#941531',
    rule: 'solid',
    photoRadius: 1,
  },
  film: {
    mark: require('@/assets/decorations/star.png'),
    accent: '#E4BC81',
    footer: '#36302B',
    rule: 'dashed',
    captionFont: 'Courier',
    dateStamp: 'ticket',
    photoRadius: 0,
    filmRail: true,
  },
  coquette: {
    ...milk,
    pattern: require('@/assets/decorations/pattern-lace.png'),
    mark: require('@/assets/decorations/bow.png'),
    accent: '#AC557C',
    footer: '#FFF5F7',
    rule: 'dashed',
    photoRadius: 9,
  },
  scrapbook,
  y2k,
} satisfies Record<string, Decoration>;

export type DecorationId = keyof typeof decorations;

export type StripAppearance = {
  frameColor: string;
  inkColor: string;
  decoration: Decoration;
};

export type StickerId = (typeof stickers)[number]['id'];

export type StripDetails = {
  caption: string;
  stickerIds: StickerId[];
  showDate: boolean;
};
