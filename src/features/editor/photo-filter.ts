const luminance = [0.2126, 0.7152, 0.0722] as const;
const alphaRow = [0, 0, 0, 1, 0];
const identity = [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, ...alphaRow];

export const classicMatrix = [...luminance, 0, 0, ...luminance, 0, 0, ...luminance, 0, 0, ...alphaRow];

function film(
  contrast: number,
  saturation: number,
  gain: readonly [number, number, number],
  lift: readonly [number, number, number]
) {
  return [
    ...luminance.flatMap((_, row) => [
      ...luminance.map((weight, column) => contrast * gain[row]
        * ((row === column ? saturation : 0) + (1 - saturation) * weight)),
      0,
      0.5 * (1 - contrast) + lift[row],
    ]),
    ...alphaRow,
  ];
}

export const photoFilters = [
  { id: 'original', label: 'Original', matrix: identity },
  { id: 'classic', label: 'Classic B&W', matrix: classicMatrix },
  { id: 'soft-film', label: 'Soft Film', matrix: film(0.87, 0.78, [1.015, 1.00, 0.98], [0.024, 0.021, 0.019]) },
  { id: 'strawberry-milk', label: 'Strawberry Milk', matrix: film(0.94, 0.91, [1.06, 0.975, 1.025], [0.033, 0.010, 0.024]) },
  { id: 'golden-hour', label: 'Golden Hour', matrix: film(1.02, 1.02, [1.10, 1.035, 0.89], [0.025, 0.014, -0.014]) },
  { id: 'disposable', label: 'Disposable Camera', matrix: film(1.17, 0.93, [1.055, 1.035, 0.91], [0.013, 0.015, 0.018]) },
  { id: 'dreamy', label: 'Dreamy', matrix: film(0.84, 0.71, [1.065, 1.045, 1.08], [0.062, 0.052, 0.059]) },
  { id: 'vintage', label: 'Vintage', matrix: film(0.88, 0.64, [1.045, 1.04, 0.94], [0.034, 0.039, 0.018]) },
  { id: 'cool-film', label: 'Cool Film', matrix: film(1.01, 0.88, [0.94, 1.015, 1.11], [-0.008, 0.008, 0.027]) },
  { id: 'peach-glow', label: 'Peach Glow', matrix: film(0.93, 0.88, [1.075, 1.015, 0.955], [0.050, 0.029, 0.021]) },
] as const;

export type PhotoFilter = (typeof photoFilters)[number]['id'];
export type FilterSelection = { id: PhotoFilter; intensity: number };

export const defaultFilterSelection: FilterSelection = { id: 'original', intensity: 100 };

export function normalizeFilterIntensity(intensity: number) {
  return Number.isFinite(intensity) ? Math.round(Math.max(0, Math.min(100, intensity))) : 100;
}

export function selectPhotoFilter(current: FilterSelection, id: PhotoFilter): FilterSelection {
  if (id === 'original') return defaultFilterSelection;
  return { id, intensity: current.id === 'original' ? 100 : current.intensity };
}

export function usesOriginalPhotos({ id, intensity }: FilterSelection) {
  return id === 'original' || intensity === 0;
}

export function getFilterMatrix({ id, intensity }: FilterSelection) {
  const target = photoFilters.find((filter) => filter.id === id)?.matrix ?? identity;
  const weight = normalizeFilterIntensity(intensity) / 100;
  return identity.map((original, index) => original * (1 - weight) + target[index] * weight);
}

export function getFilterSize(width: number, height: number, maxSide = 960) {
  const scale = Math.min(1, maxSide / Math.max(width, height));
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

export function selectFilterPhotos(originals: string[], filtered: string[], selection: FilterSelection) {
  if (usesOriginalPhotos(selection)) return originals;
  return filtered.length === originals.length ? filtered : null;
}
