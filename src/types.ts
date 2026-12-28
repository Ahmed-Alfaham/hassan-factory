export type GalleryCategory = 'شبابيك' | 'أبواب' | 'PVC' | 'زجاج';

export type MeasurementUnit = 'cm' | 'm';

export interface WorkTypeItem {
  id: string;
  label: string;
  description: string;
  basePricePerSqm: number;
  category: GalleryCategory;
  kind: 'window-aluminum' | 'window-pvc' | 'door' | 'glass';
}

export interface ProfileColorItem {
  id: string;
  name: string;
  hex: string;
  borderHex?: string;
  priceDeltaPerSqm: number;
}

export interface GlassOptionItem {
  id: string;
  name: string;
  description: string;
  previewBg: string;
  previewOpacity: number;
  priceDeltaPerSqm: number;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: GalleryCategory;
  imageUrl: string;
  description: string;
  specs?: string;
}

export interface FactoryCatalogData {
  workTypes: WorkTypeItem[];
  profileColors: ProfileColorItem[];
  glassOptions: GlassOptionItem[];
  galleryItems: GalleryItem[];
}
