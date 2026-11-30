import type { ImageSourcePropType } from 'react-native';

import type { DecorationTransform } from './decoration-transform';
import type { TextDecoration } from './text-decoration';

export const stickerPacks = [
  {
    id: 'sweet',
    label: 'Sweet',
    items: [
      { id: 'bow', label: 'Bow', source: require('@/assets/decorations/bow.png') },
      { id: 'heart', label: 'Heart', source: require('@/assets/decorations/heart.png') },
      { id: 'strawberry', label: 'Strawberry', source: require('@/assets/decorations/strawberry.png') },
      { id: 'ribbon', label: 'Ribbon', source: require('@/assets/decorations/ribbon.png') },
      { id: 'pearl-heart', label: 'Pearl heart', source: require('@/assets/decorations/pearl-heart.png') },
      { id: 'mint-bow', label: 'Sage bow', source: require('@/assets/decorations/mint-bow.png') },
      { id: 'velvet-ribbon', label: 'Velvet ribbon', source: require('@/assets/decorations/velvet-ribbon.png') },
    ],
  },
  {
    id: 'dreamy',
    label: 'Dreamy',
    items: [
      { id: 'flower', label: 'Flower', source: require('@/assets/decorations/flower.png') },
      { id: 'daisy', label: 'Daisy', source: require('@/assets/decorations/daisy.png') },
      { id: 'sparkle', label: 'Sparkles', source: require('@/assets/decorations/sparkle.png') },
      { id: 'star', label: 'Star', source: require('@/assets/decorations/star.png') },
      { id: 'butterfly', label: 'Butterfly', source: require('@/assets/decorations/butterfly.png') },
      { id: 'cloud', label: 'Cloud', source: require('@/assets/decorations/cloud.png') },
      { id: 'moon', label: 'Crescent moon', source: require('@/assets/decorations/moon.png') },
    ],
  },
  {
    id: 'keepsakes',
    label: 'Keepsakes',
    items: [
      { id: 'teddy', label: 'Teddy bear', source: require('@/assets/decorations/teddy.png') },
      { id: 'cat', label: 'Cat', source: require('@/assets/decorations/cat.png') },
      { id: 'bunny', label: 'Bunny', source: require('@/assets/decorations/bunny.png') },
      { id: 'cherries', label: 'Cherries', source: require('@/assets/decorations/cherries.png') },
      { id: 'tape', label: 'Washi tape', source: require('@/assets/decorations/tape.png') },
      { id: 'label', label: 'Love label', source: require('@/assets/decorations/label.png') },
      { id: 'postage', label: 'Vintage postage stamp', source: require('@/assets/decorations/postage.png') },
      { id: 'cafe', label: 'Café cup', source: require('@/assets/decorations/cafe.png') },
    ],
  },
  {
    id: 'notes',
    label: 'Notes',
    items: [
      { id: 'label-besties', label: 'Besties', source: require('@/assets/decorations/label-besties.png') },
      { id: 'label-love-you', label: 'Love you', source: require('@/assets/decorations/label-love-you.png') },
      { id: 'label-with-you', label: 'With you', source: require('@/assets/decorations/label-with-you.png') },
      { id: 'label-forever', label: 'Forever', source: require('@/assets/decorations/label-forever.png') },
    ],
  },
] as const;

type Sticker = (typeof stickerPacks)[number]['items'][number];
export const stickers = stickerPacks.flatMap<Sticker>((pack) => pack.items);
export type StickerId = Sticker['id'];

export const stickerArtwork = Object.fromEntries(
  stickers.map((sticker) => [sticker.id, sticker])
) as Record<StickerId, Sticker>;

export type PlacedSticker = DecorationTransform & {
  kind: 'sticker';
  id: number;
  artwork: StickerId;
};

type Decoration = {
  pattern?: ImageSourcePropType;
  mark: ImageSourcePropType;
  accent: string;
  footer: string;
  rule: 'solid' | 'dashed' | 'dotted';
  captionFont: 'Georgia' | 'Courier';
  dateStamp: 'pill' | 'ticket' | 'seal' | 'postmark';
  dateFill?: string;
  captionItalic?: boolean;
  cornerMark?: ImageSourcePropType;
  photoRadius: number;
  filmRail?: boolean;
};

const milk: Decoration = {
  pattern: require('@/assets/decorations/pattern-milk.png'),
  mark: require('@/assets/decorations/strawberry.png'),
  accent: '#B45472',
  footer: '#FFF1F4',
  rule: 'dotted',
  captionFont: 'Georgia',
  dateStamp: 'pill',
  dateFill: '#FAD6E2',
  photoRadius: 5,
};

const scrapbook: Decoration = {
  pattern: require('@/assets/decorations/pattern-paper.png'),
  mark: require('@/assets/decorations/tape.png'),
  cornerMark: require('@/assets/decorations/label.png'),
  accent: '#739173',
  footer: '#FFF8E7',
  rule: 'dashed',
  captionFont: 'Courier',
  dateStamp: 'ticket',
  dateFill: '#F3E4BF',
  photoRadius: 2,
};

const y2k: Decoration = {
  pattern: require('@/assets/decorations/pattern-disco.png'),
  mark: require('@/assets/decorations/sparkle.png'),
  accent: '#8A68BA',
  footer: '#FAF2FF',
  rule: 'dotted',
  captionFont: 'Courier',
  dateStamp: 'seal',
  dateFill: '#ECDDFF',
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
  picnic: {
    ...milk,
    pattern: require('@/assets/decorations/pattern-picnic.png'),
    mark: require('@/assets/decorations/daisy.png'),
    cornerMark: require('@/assets/decorations/tape.png'),
    accent: '#6D8A56',
    footer: '#F7F8E9',
    dateStamp: 'ticket',
    dateFill: '#E6EDC8',
    captionItalic: true,
    photoRadius: 3,
  },
  blueberry: { ...y2k, mark: require('@/assets/decorations/star.png'), accent: '#6B79AF', footer: '#F3F5FF' },
  cherry: {
    ...milk,
    pattern: require('@/assets/decorations/pattern-pop.png'),
    mark: require('@/assets/decorations/cherries.png'),
    accent: '#FFD3D8',
    footer: '#941531',
    rule: 'solid',
    dateStamp: 'seal',
    dateFill: '#75162C',
    photoRadius: 1,
  },
  film: {
    mark: require('@/assets/decorations/star.png'),
    accent: '#E4BC81',
    footer: '#36302B',
    rule: 'dashed',
    captionFont: 'Courier',
    dateStamp: 'ticket',
    dateFill: '#504031',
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
    dateStamp: 'postmark',
    dateFill: '#F9E1ED',
    captionItalic: true,
    photoRadius: 9,
  },
  scrapbook,
  y2k,
  cafe: {
    ...milk,
    pattern: require('@/assets/decorations/pattern-cafe.png'),
    mark: require('@/assets/decorations/teddy.png'),
    cornerMark: require('@/assets/decorations/cafe.png'),
    accent: '#956448',
    footer: '#FFF1D9',
    rule: 'solid',
    dateStamp: 'seal',
    dateFill: '#EFCFAD',
    photoRadius: 6,
  },
  cloud: {
    ...y2k,
    pattern: require('@/assets/decorations/pattern-cloud.png'),
    mark: require('@/assets/decorations/cloud.png'),
    cornerMark: require('@/assets/decorations/moon.png'),
    accent: '#7091B8',
    footer: '#EDF6FF',
    captionFont: 'Georgia',
    dateStamp: 'pill',
    dateFill: '#DCEAFE',
    photoRadius: 10,
  },
  diary: {
    ...scrapbook,
    pattern: require('@/assets/decorations/pattern-diary.png'),
    mark: require('@/assets/decorations/bunny.png'),
    cornerMark: require('@/assets/decorations/label-besties.png'),
    accent: '#A35D83',
    footer: '#FFF9E9',
    dateFill: '#DDEBDB',
    photoRadius: 4,
  },
  midnight: {
    ...y2k,
    pattern: require('@/assets/decorations/pattern-midnight.png'),
    mark: require('@/assets/decorations/moon.png'),
    cornerMark: require('@/assets/decorations/star.png'),
    accent: '#CBD7EF',
    footer: '#27304D',
    rule: 'solid',
    captionFont: 'Georgia',
    captionItalic: true,
    dateStamp: 'seal',
    dateFill: '#37456B',
    photoRadius: 2,
  },
  letter: {
    ...milk,
    pattern: require('@/assets/decorations/pattern-letter.png'),
    mark: require('@/assets/decorations/envelope.png'),
    cornerMark: require('@/assets/decorations/postage.png'),
    accent: '#9F4551',
    footer: '#FFF6E7',
    rule: 'dashed',
    dateStamp: 'postmark',
    dateFill: '#FFE2D7',
    captionItalic: true,
    photoRadius: 2,
  },
} satisfies Record<string, Decoration>;

export type DecorationId = keyof typeof decorations;

export type StripAppearance = {
  frameColor: string;
  inkColor: string;
  decoration: Decoration;
};

export type StripElement = PlacedSticker | TextDecoration;

export type StripDetails = {
  caption: string;
  elements: StripElement[];
  showDate: boolean;
};
