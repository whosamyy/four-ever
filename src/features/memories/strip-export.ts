import { requestPermissionsAsync, saveToLibraryAsync } from 'expo-media-library/legacy';
import * as Sharing from 'expo-sharing';

export async function saveStripToPhotos(uri: string, isActive: () => boolean) {
  const permission = await requestPermissionsAsync(true);
  if (!isActive()) return { status: 'cancelled' } as const;
  if (!permission.granted) {
    return { status: 'denied', canAskAgain: permission.canAskAgain } as const;
  }
  await saveToLibraryAsync(uri);
  return { status: 'saved' } as const;
}

export async function shareStripImage(uri: string, isActive: () => boolean) {
  if (!(await Sharing.isAvailableAsync())) return false;
  if (isActive()) {
    await Sharing.shareAsync(uri, { mimeType: 'image/png', UTI: 'public.png' });
  }
  return true;
}
