import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { cartTotal, resolveCart } from '../src/lib/cart.js';
import { checkoutSchema } from '../src/lib/forms.js';
import { formatPrice } from '../src/lib/price.js';

export const orderSchema = z.object({
  customer: checkoutSchema,
  items: z.unknown(),
  totalPrice: z.int().positive().optional(),
}).transform(({ customer, items, totalPrice }, ctx) => {
  const cart = resolveCart(items);
  if (!cart?.length) {
    ctx.addIssue({ code: 'custom', message: 'Проверьте состав корзины и количество товаров' });
    return z.NEVER;
  }

  const actualTotal = cartTotal(cart);
  if (totalPrice !== undefined && totalPrice !== actualTotal) {
    ctx.addIssue({ code: 'custom', message: 'Сумма изменилась. Обновите страницу и проверьте корзину.' });
    return z.NEVER;
  }
  return { customer, items: cart, totalPrice: actualTotal };
});

export type Order = z.infer<typeof orderSchema>;

export function makeOrderId(prefix = 'FM') {
  const date = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Moscow' });
  return `${prefix}-${date.slice(2).replaceAll('-', '')}-${randomUUID().slice(-12)}`;
}

export function formatItems(order: Order) {
  return order.items.map(({ product, quantity }) =>
    `${product.name} (${product.weight}) — ${formatPrice(product.price)} × ${quantity} шт. = ${formatPrice(product.price * quantity)}`
  ).join('\n');
}

type OrderDestination = (id: string, order: Order) => Promise<void>;

export async function deliverOrder(order: Order, destinations: Record<string, OrderDestination>) {
  const orderId = makeOrderId();
  const results = await Promise.allSettled(Object.entries(destinations).map(async ([name, send]) => {
    try {
      await send(orderId, order);
    } catch {
      // Provider errors can contain customer data and credentials.
      console.error(`Order ${orderId}: ${name} failed`);
      throw new Error(name);
    }
  }));
  if (!results.some(result => result.status === 'fulfilled')) {
    throw new Error('No order destination available');
  }
  return { orderId };
}
