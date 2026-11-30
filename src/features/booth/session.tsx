import { File } from 'expo-file-system';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import { defaultBoothSettings, type BoothSettings } from './capture-session';

const BoothSessionContext = createContext<{
  photos: string[];
  settings: BoothSettings;
  setSettings: (settings: BoothSettings) => void;
  setPhotos: (photos: string[]) => void;
} | null>(null);

export function discardCapture(uri: string) {
  try {
    const file = new File(uri);
    if (file.exists) file.delete();
  } catch {
    // Camera outputs live in the OS cache if a cleanup attempt fails.
  }
}

export function BoothSessionProvider({ children }: { children: ReactNode }) {
  const [photos, setPhotos] = useState<string[]>([]);
  useEffect(() => () => {
    photos.forEach(discardCapture);
  }, [photos]);

  const [settings, setSettings] = useState(defaultBoothSettings);
  return (
    <BoothSessionContext.Provider value={{ photos, setPhotos, settings, setSettings }}>
      {children}
    </BoothSessionContext.Provider>
  );
}

export function useBoothSession() {
  const session = useContext(BoothSessionContext);
  if (!session) throw new Error('BoothSessionProvider is missing');
  return session;
}
