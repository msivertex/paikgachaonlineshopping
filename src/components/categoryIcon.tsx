import React from 'react';
import {
  Candy, Carrot, Citrus, CookingPot, Cpu, Droplets, Fish, Flame, Footprints,
  Gem, GlassWater, Handbag, Hexagon, Layers, Milk, Shirt, Shrimp, Sparkles,
  Sprout, Glasses as Sunglasses, Wheat, type LucideIcon,
} from 'lucide-react';

// One distinct, category-correct premium icon per category (20 categories).
const CATEGORY_ICONS: Record<string, LucideIcon> = {
  Hexagon, Fish, Droplets, Candy, Layers, Flame, Wheat, Shrimp, Sprout, Milk,
  Citrus, CookingPot, Carrot, GlassWater, Gem, Shirt, Footprints, Handbag,
  Sunglasses, Cpu,
};

export const getCategoryIcon = (iconName: string, className = 'w-5 h-5') => {
  const Icon = CATEGORY_ICONS[iconName] ?? Sparkles;
  return <Icon className={className} strokeWidth={1.75} />;
};
