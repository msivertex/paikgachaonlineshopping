import { CartItem, Product } from '../types';

/**
 * Extracts the BDT price from a selected weight/pack variant string such as
 * "1kg Economy Pack (৳1300)", falling back to product.price if no variant price is present.
 */
export function getOptionPrice(product: Product, selectedOption?: string): number {
  if (selectedOption) {
    const match = selectedOption.match(/৳\s*([\d,]+)/);
    if (match) {
      const parsed = Number(match[1].replace(/,/g, ''));
      if (!Number.isNaN(parsed) && parsed > 0) {
        return parsed;
      }
    }
  }
  return product.price;
}

/**
 * Resolves the authoritative unit price for a cart/order line item.
 * Always derives from selectedOption when present so persisted cart items also reflect exact variant pricing.
 */
export function getCartItemUnitPrice(item: CartItem): number {
  if (typeof item.unitPrice === 'number' && item.unitPrice > 0) {
    return item.unitPrice;
  }
  return getOptionPrice(item.product, item.selectedOption);
}
