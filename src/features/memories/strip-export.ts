import { requestPermissionsAsync, saveToLibraryAsync } from 'expo-media-library/legacy';
import * as Sharing from 'expo-sharing';

import type { MemoryKind } from './memory-schema';

export async function saveStripToPhotos(uri: string, isActive: () => boolean) {
  const permission = await requestPermissionsAsync(true);
  if (!isActive()) return { status: 'cancelled' } as const;
  if (!permission.granted) {
    return { status: 'denied', canAskAgain: permission.canAskAgain } as const;
  }
  await saveToLibraryAsync(uri);
  return { status: 'saved' } as const;
}

export function shareStripImage(uri: string, isActive: () => boolean) {
  return shareMemoryFile(uri, 'png', isActive);
}

export async function shareMemoryFile(uri: string, kind: MemoryKind, isActive: () => boolean) {
  if (!(await Sharing.isAvailableAsync())) return false;
  if (isActive()) {
    await Sharing.shareAsync(uri, kind === 'gif'
      ? { mimeType: 'image/gif', UTI: 'com.compuserve.gif' }
      : { mimeType: 'image/png', UTI: 'public.png' });
  }
  return true;
}
