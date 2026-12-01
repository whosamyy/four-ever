import type { MemoryMode, MemorySpeed } from './live-gif';

export type LiveDesign = {
  mode: MemoryMode;
  speed: MemorySpeed;
  caption: string;
  branded: boolean;
};

export type LiveTheme = { frameColor: string; inkColor: string; accent: string; filmRail: boolean };
