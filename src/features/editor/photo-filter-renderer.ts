import type { FilterSelection } from './photo-filter';

// The camera and filter renderer are available on iPhone.
export const supportsPhotoFilters = false;

export async function renderPhotoVariants(
  _uri: string,
  _variants: readonly FilterSelection[],
  _maxSide: number,
  _onRendered: (selection: FilterSelection, uri: string) => void,
  _isActive: () => boolean
): Promise<void> {
  throw new Error('Photo filters are available on iPhone.');
}

export function removeFilteredPhoto(_uri: string) {}
