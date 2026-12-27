import { Gem, Heart, ShoppingBag, Sparkles, Store, Tag, type LucideIcon } from 'lucide-react';
import type { BrandDisplayMode } from './types';

export const BRAND_ICONS: Record<string, { label: string; icon: LucideIcon }> = {
  store: { label: 'Store', icon: Store },
  'shopping-bag': { label: 'Shopping Bag', icon: ShoppingBag },
  sparkles: { label: 'Sparkles', icon: Sparkles },
  gem: { label: 'Gem', icon: Gem },
  heart: { label: 'Heart', icon: Heart },
  tag: { label: 'Tag', icon: Tag },
};

export function NavbarBrand({
  storeName,
  display = 'text',
  iconKey = 'store',
  logoUrl,
  size = 'md',
}: {
  storeName: string;
  display?: BrandDisplayMode;
  iconKey?: string;
  logoUrl?: string;
  size?: 'sm' | 'md';
}) {
  const Icon = (BRAND_ICONS[iconKey] || BRAND_ICONS.store).icon;
  const showIcon = display === 'icon' || display === 'both';
  const showImage = (display === 'image' || display === 'image_text') && Boolean(logoUrl);
  const showText = display === 'text' || display === 'both' || display === 'image_text' || (!logoUrl && display === 'image');

  return (
    <span className="inline-flex items-center gap-2 font-bold tracking-tight">
      {showImage && (
        <img
          src={logoUrl}
          alt={storeName}
          className={size === 'sm' ? 'h-6 w-auto object-contain' : 'h-8 w-auto object-contain'}
        />
      )}
      {showIcon && <Icon className={size === 'sm' ? 'h-4 w-4' : 'h-5 w-5'} />}
      {showText && <span>{storeName}</span>}
    </span>
  );
}
