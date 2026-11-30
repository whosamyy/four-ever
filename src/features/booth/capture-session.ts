export const PHOTO_COUNT = 4;
const FLASH_DURATION_MS = 180;

export const countdownChoices = [3, 5, 10] as const;

export const posePacks = {
  Besties: [
    'Give each other the side-eye',
    'Lean shoulder to shoulder',
    'Point at the funnier friend',
    'Do your best album cover stare',
    'Copy each other’s smile',
    'Look at each other and try not to laugh',
  ],
  Couples: [
    'Make one heart together',
    'Put your heads together',
    'Look at each other like you just met',
    'One wink, one surprised face',
    'Blow a kiss to the camera',
    'Show off your matching smiles',
  ],
  Silly: [
    'Freeze like you heard gossip',
    'Pretend the floor is lava',
    'Do your most dramatic gasp',
    'Strike a very serious superhero pose',
    'Make a face like you tasted a lemon',
    'Pretend you both forgot why you’re here',
  ],
  Cute: [
    'Make tiny finger hearts',
    'Frame your cheeks with peace signs',
    'Give a tiny wave',
    'Make bunny ears with your fingers',
    'Rest your chin in your hands',
    'Tilt your heads and smile with your eyes',
  ],
} as const;

export type BoothSettings = {
  seconds: (typeof countdownChoices)[number];
  posePack: keyof typeof posePacks | 'Random';
};

export const defaultBoothSettings: BoothSettings = { seconds: 3, posePack: 'Random' };

type SessionOptions = {
  signal: AbortSignal;
  settings?: BoothSettings;
  takePhoto: () => Promise<string>;
  discardPhoto?: (uri: string) => void;
  onTick: (seconds: number, pose: string) => void;
  onTakingPhoto: () => void;
  onCaptured: (count: number) => void;
};

function wait(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve) => {
    if (signal.aborted) {
      resolve();
      return;
    }

    const timer = setTimeout(finish, ms);
    signal.addEventListener('abort', finish, { once: true });

    function finish() {
      clearTimeout(timer);
      signal.removeEventListener('abort', finish);
      resolve();
    }
  });
}

export async function captureSession({
  signal, settings = defaultBoothSettings, takePhoto, discardPhoto, onTick, onTakingPhoto, onCaptured,
}: SessionOptions): Promise<string[] | null> {
  const photos: string[] = [];
  const remainingPoses = settings.posePack === 'Random'
    ? [...new Set(Object.values(posePacks).flat())]
    : [...posePacks[settings.posePack]];

  let handedOff = false;
  try {
    for (let index = 0; index < PHOTO_COUNT; index++) {
      const [pose] = remainingPoses.splice(Math.floor(Math.random() * remainingPoses.length), 1);
      for (let seconds = settings.seconds; seconds > 0; seconds--) {
        if (signal.aborted) return null;
        onTick(seconds, pose);
        await wait(1000, signal);
      }

      if (signal.aborted) return null;
      onTakingPhoto();
      photos.push(await takePhoto());
      if (signal.aborted) return null;
      onCaptured(photos.length);
      await wait(FLASH_DURATION_MS, signal);
    }

    if (signal.aborted) return null;
    handedOff = true;
    return photos;
  } finally {
    if (!handedOff) photos.forEach((uri) => discardPhoto?.(uri));
  }
}
