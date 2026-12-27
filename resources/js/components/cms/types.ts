export type SectionType =
  | 'Heading'
  | 'Paragraph'
  | 'Button'
  | 'Promo Box'
  | 'HeroBanner'
  | 'ProductGrid'
  | 'RichText';

export interface PageSection {
  id: string;
  type: SectionType;
  text?: string;
  props?: Record<string, any>;
}

export interface ProductItem {
  id: number;
  name: string;
  category: string;
  price: number;
  stock: number;
}

export interface StoreTheme {
  primary_color: string;
  accent_color: string;
  bg_color: string;
  surface_color: string;
  text_color: string;
  font_pair: string;
}
