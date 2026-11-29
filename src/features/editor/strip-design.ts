export type StripAppearance = {
  frameColor: string;
  inkColor: string;
  accentColor: string;
};

export const stickers = [
  { id: 'heart', label: 'Heart', glyph: '♥' },
  { id: 'star', label: 'Star', glyph: '★' },
  { id: 'bow', label: 'Bow', glyph: '🎀' },
  { id: 'flower', label: 'Flower', glyph: '✿' },
] as const;

export type StickerId = (typeof stickers)[number]['id'];

export type StripDetails = {
  caption: string;
  stickerIds: StickerId[];
  showDate: boolean;
};
