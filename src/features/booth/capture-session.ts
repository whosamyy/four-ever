export const PHOTO_COUNT = 4;
const COUNTDOWN_SECONDS = 3;
const FLASH_DURATION_MS = 180;

const POSES = [
  'Make finger hearts',
  'Look at each other and laugh',
  'Frame your cheeks with peace signs',
  'Lean in and wink',
  'Make your best surprised face',
  'Blow a kiss',
  'Tilt your heads together',
  'Give the camera a tiny wave',
];

type SessionOptions = {
  signal: AbortSignal;
  takePhoto: () => Promise<string>;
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
  signal, takePhoto, onTick, onTakingPhoto, onCaptured,
}: SessionOptions): Promise<string[] | null> {
  const photos: string[] = [];
  const remainingPoses = [...POSES];

  for (let index = 0; index < PHOTO_COUNT; index++) {
    const [pose] = remainingPoses.splice(Math.floor(Math.random() * remainingPoses.length), 1);
    for (let seconds = COUNTDOWN_SECONDS; seconds > 0; seconds--) {
      if (signal.aborted) return null;
      onTick(seconds, pose);
      await wait(1000, signal);
    }

    if (signal.aborted) return null;
    onTakingPhoto();
    const uri = await takePhoto();
    if (signal.aborted) return null;

    photos.push(uri);
    onCaptured(photos.length);
    await wait(FLASH_DURATION_MS, signal);
  }

  return signal.aborted ? null : photos;
}
