import { createContext, useContext, useState, type ReactNode } from 'react';

const BoothSessionContext = createContext<{
  photos: string[];
  setPhotos: (photos: string[]) => void;
} | null>(null);

export function BoothSessionProvider({ children }: { children: ReactNode }) {
  const [photos, setPhotos] = useState<string[]>([]);
  return (
    <BoothSessionContext.Provider value={{ photos, setPhotos }}>
      {children}
    </BoothSessionContext.Provider>
  );
}

export function useBoothSession() {
  const session = useContext(BoothSessionContext);
  if (!session) throw new Error('BoothSessionProvider is missing');
  return session;
}
