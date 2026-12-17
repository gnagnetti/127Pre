export type LanguageCode = 'en' | 'ru' | 'ka' | 'lv' | 'ua';

export interface CombinationItem {
  model: string;
  rawColor: string;
  formattedColor: string;
  displayLabel: string;
  imageUrl?: string;
}

export interface CombinationLook {
  id: string;
  source: 'brochure' | 'lookbook' | 'vetrine';
  title: string;
  items: CombinationItem[];
}

export interface SalesTip {
  index: number;
  title?: string;
  body: string;
  raw: string;
}

export interface ObjectionItem {
  index: number;
  objection: string;
  answer: string;
}

export interface ColorVariant {
  idColoreZ: string;
  formattedColor: string;
  displayLabel: string;
  imageUrl: string;
  rowIndex?: number;
}

export interface TrainingModelRow {
  id: string;
  rowIndex: number;
  model: string;
  idColoreZ: string;
  formattedColor: string;
  displayLabel: string;
  imageUrl: string;
  composition: string;
  availableColorUrls: string[];
  notes: Record<LanguageCode, string>;
  advice: Record<LanguageCode, SalesTip[]>;
  objections: Record<LanguageCode, ObjectionItem[]>;
  combinations: CombinationLook[];
}
