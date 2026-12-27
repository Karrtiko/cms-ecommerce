export type SectionType =
  | 'HeroBanner'
  | 'Heading'
  | 'Paragraph'
  | 'Button'
  | 'Image'
  | 'Badge'
  | 'Divider'
  | 'Promo Box'
  | 'ProductGrid'
  | 'FAQ'
  | 'Testimonial'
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

export interface NavbarLink {
  id: string;
  label: string;
  href: string;
}

export type BrandDisplayMode = 'text' | 'icon' | 'both' | 'image' | 'image_text';

export interface NavbarData {
  showAnnouncement: boolean;
  announcementText: string;
  announcementBgColor?: string;
  bgColor?: string;
  textColor?: string;
  brandDisplay?: BrandDisplayMode;
  brandIcon?: string;
  brandLogoUrl?: string;
  links: NavbarLink[];
}
