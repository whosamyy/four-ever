import { useEffect, useState } from 'react';

import { photoFilters, usesOriginalPhotos, type FilterSelection, type PhotoFilter } from './photo-filter';
import { removeFilteredPhoto, renderPhotoVariants } from './photo-filter-renderer';

type Thumbnails = Partial<Record<PhotoFilter, string>>;
type Batch = { source: string[]; revision: number; photos: string[]; failed: boolean };

const thumbnailsToRender = photoFilters.map(({ id }) => ({ id, intensity: 100 }));

export function useFilterThumbnails(original: string | undefined, enabled: boolean) {
  const [preview, setPreview] = useState<{ source: string; files: Thumbnails }>();

  useEffect(() => {
    if (!enabled || !original) return;
    let active = true;
    const files: Thumbnails = {};
    void renderPhotoVariants(original, thumbnailsToRender, 176, ({ id }, uri) => {
      files[id] = uri;
      setPreview({ source: original, files: { ...files } });
    }, () => active).catch(() => {
      // If thumbnail preparation fails, preset labels still select the full filter.
    });
    return () => {
      active = false;
      Object.values(files).forEach(removeFilteredPhoto);
    };
  }, [enabled, original]);

  return preview?.source === original ? preview?.files : undefined;
}

export function useFilteredPhotos(
  photos: string[],
  selection: FilterSelection,
  revision: number,
  enabled: boolean
) {
  const [batch, setBatch] = useState<Batch>();
  const { id, intensity } = selection;

  useEffect(() => {
    if (!enabled || usesOriginalPhotos({ id, intensity })) return;
    let active = true;
    const filtered: string[] = [];

    async function renderBatch() {
      try {
        for (const uri of photos) {
          if (!active) return;
          await renderPhotoVariants(uri, [{ id, intensity }], 960, (_, result) => {
            filtered.push(result);
          }, () => active);
        }
        if (active) setBatch({ source: photos, revision, photos: filtered, failed: false });
      } catch {
        if (!active) return;
        filtered.splice(0).forEach(removeFilteredPhoto);
        setBatch({ source: photos, revision, photos: [], failed: true });
      }
    }

    const delay = setTimeout(() => { void renderBatch(); }, 210);
    return () => {
      active = false;
      clearTimeout(delay);
      filtered.forEach(removeFilteredPhoto);
    };
  }, [photos, id, intensity, revision, enabled]);

  return batch?.source === photos && batch.revision === revision ? batch : undefined;
}
