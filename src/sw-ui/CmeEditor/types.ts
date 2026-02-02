
export interface ProjectSettings {
  professionalName: string;
  clientName: string;
  siteAddress: string;
  projectDescription: string; 
  city: string; 
  region: string; 
  logoUrl: string;
  sitePhotoUrl?: string;
  startDate?: string;
}

export interface Measurement {
  id: string;
  description: string;
  length: number;
  width: number;
  height: number;
  parts: number; 
}

export enum UnitOfMeasure {
  M2 = 'mq',
  M3 = 'mc',
  ML = 'ml',
  KG = 'Kg',
  CAD = 'Cad',
  H = 'H',
  CORPO = 'a corpo'
}

export interface SafetyDetails {
  percentage: number; 
  unitCost: number;   
}

export interface PriceLibraryItem {
  code: string;
  shortDescription?: string; 
  subChapter?: string;
  description: string; 
  category?: string;
  superCategory?: string;
  uom: string;
  price: number;
  safety?: SafetyDetails;
  manpowerIncidence?: number; 
}

export interface ItemNote {
  id: string;
  content: string;
  imageUrl?: string;
  imageWidth?: number;
}

export interface Item {
  id: string;
  chapterId: string;
  code: string; 
  subChapter?: string;
  description: string;
  uom: UnitOfMeasure | string;
  quantity: number; 
  unitPrice: number;
  performedQuantity: number; 
  safety?: SafetyDetails; 
  manpowerIncidence?: number; 
  category?: string;
  superCategory?: string;
  localPrice?: number; 
  localPriceSource?: string; 
  isNewPrice: boolean; 
  notes: string;
  notesList?: ItemNote[];
  measurements: Measurement[];
  isApproved: boolean; 
  linkedIfcId?: string; 
}

export interface ChapterNote {
  id: string;
  content: string;
}

export interface Chapter {
  id: string;
  title: string;
  superChapter?: string; 
  order: number;
  notes?: string;
  notesList?: ChapterNote[];
}

export interface IfcLayer {
  id: string;
  expressId?: string;
  globalId?: string;
  materialName: string;
  swMaterialCode?: string;
  swArea?: number;
  swHeight?: number;
  swLength?: number;
  swThickness?: number;
  swSuperChapter?: string;
  swChapter?: string;
  swOperationalStatus?: string;
  swManpowerIncidence?: number;
  swSafetyPercentage?: number;
  swSafetyUnitCost?: number;
}

export interface IfcEntity {
  id: string; 
  type: string; 
  name: string; 
  description: string;
  layer: string; 
  rawDimensions: string; 
  quantity: number; 
  uom: string;
  status: 'EXISTING' | 'DEMOLITION' | 'NEW'; 
  globalId: string; 
  position: { x: number; y: number; z: number };
  boxDimensions: { l: number; w: number; h: number };
  materialHint?: string;
  layers: IfcLayer[];
}
