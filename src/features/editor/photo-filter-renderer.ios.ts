import { FilterMode, ImageFormat, MipmapMode, Skia, type SkImage } from '@shopify/react-native-skia';
import { File, Paths } from 'expo-file-system';

import { getFilterMatrix, getFilterSize, type FilterSelection } from './photo-filter';

export const supportsPhotoFilters = true;

function rasterize(original: SkImage, selection: FilterSelection, maxSide: number) {
  const size = getFilterSize(original.width(), original.height(), maxSide);
  const surface = Skia.Surface.Make(size.width, size.height);
  if (!surface) throw new Error('Could not create the filter surface');

  const paint = Skia.Paint();
  const matrix = Skia.ColorFilter.MakeMatrix(getFilterMatrix(selection));
  try {
    paint.setColorFilter(matrix);
    surface.getCanvas().drawImageRectOptions(
      original,
      Skia.XYWHRect(0, 0, original.width(), original.height()),
      Skia.XYWHRect(0, 0, size.width, size.height),
      FilterMode.Linear,
      MipmapMode.None,
      paint
    );
    surface.flush();

    const image = surface.makeImageSnapshot();
    try {
      const target = new File(Paths.cache, `four-ever-filter-${Date.now()}-${Math.random().toString(36).slice(2)}.png`);
      try {
        target.create();
        target.write(image.encodeToBytes(ImageFormat.PNG));
        return target.uri;
      } catch (error) {
        removeFilteredPhoto(target.uri);
        throw error;
      }
    } finally {
      image.dispose();
    }
  } finally {
    paint.dispose();
    matrix.dispose();
    surface.dispose();
  }
}

export async function renderPhotoVariants(
  uri: string,
  variants: readonly FilterSelection[],
  maxSide: number,
  onRendered: (selection: FilterSelection, uri: string) => void,
  isActive: () => boolean
) {
  const bytes = new Uint8Array(await new File(uri).arrayBuffer());
  if (!isActive()) return;
  const encoded = Skia.Data.fromBytes(bytes);
  try {
    const original = Skia.Image.MakeImageFromEncoded(encoded);
    if (!original) throw new Error('Could not decode the original photo');

    try {
      for (const selection of variants) {
        if (!isActive()) break;
        onRendered(selection, rasterize(original, selection, maxSide));
        if (variants.length > 1) await new Promise<void>((resolve) => setTimeout(resolve, 0));
      }
    } finally {
      original.dispose();
    }
  } finally {
    encoded.dispose();
  }
}

export function removeFilteredPhoto(uri: string) {
  try {
    const file = new File(uri);
    if (file.exists) file.delete();
  } catch {
    // These files live in the OS cache if a cleanup attempt fails.
  }
}
