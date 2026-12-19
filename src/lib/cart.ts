import type { CartItem } from '../data/types.js';
import { products } from '../data/products.js';

const catalog = new Map(products.map(product => [product.id, product]));

export function cartLines(items: CartItem[]) {
  return items.map(({ product, quantity }) => ({ productId: product.id, quantity }));
}

export function cartTotal(items: CartItem[]) {
  return items.reduce((sum, { product, quantity }) => sum + product.price * quantity, 0);
}

// Use current catalog data for both saved carts and incoming orders.
// Never silently drop a line from an order.
export function resolveCart(lines: unknown): CartItem[] | null {
  if (!Array.isArray(lines) || lines.length > catalog.size) return null;
  const items: CartItem[] = [];
  const seen = new Set<string>();

  for (const line of lines) {
    const product = catalog.get(line?.productId);
    if (!product?.inStock || seen.has(product.id)) return null;
    if (!Number.isSafeInteger(line.quantity) || line.quantity <= 0) return null;
    seen.add(product.id);
    items.push({ product, quantity: line.quantity });
  }
  return Number.isSafeInteger(cartTotal(items)) ? items : null;
}

// Keep items added while the server was processing an earlier cart snapshot.
export function subtractOrderedItems(current: CartItem[], ordered: CartItem[]) {
  const quantities = new Map(ordered.map(item => [item.product.id, item.quantity]));
  return current.map(({ product, quantity }) => ({
    product, quantity: quantity - (quantities.get(product.id) ?? 0),
  })).filter(item => item.quantity > 0);
}
