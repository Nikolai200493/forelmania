import { products } from '../data/products';
import type { Product } from '../data/types';

export const sortLabels = {
  popular: 'По популярности',
  'price-asc': 'Сначала дешевле',
  'price-desc': 'Сначала дороже',
};

const normalize = (text: string) => text.trim().toLowerCase().replace(/ё/g, 'е');

export function findProducts(query: string, categoryId?: string, subcategoryId?: string, sort = 'popular') {
  const words = normalize(query).split(/\s+/);
  const result = products.filter(product => {
    if (categoryId && product.categoryId !== categoryId) return false;
    if (subcategoryId && product.subcategoryId !== subcategoryId) return false;
    if (!query.trim()) return true;
    const text = normalize([product.name, product.shortDescription, product.description].join(' '));
    return words.every(word => text.includes(word));
  });
  if (sort === 'price-asc') return result.sort((a, b) => a.price - b.price);
  if (sort === 'price-desc') return result.sort((a, b) => b.price - a.price);
  const priority = (product: Product) => product.badge ? { hit: 0, new: 1, sale: 2 }[product.badge] : 3;
  return result.sort((a, b) => priority(a) - priority(b));
}

export function countLabel(count: number) {
  const suffix = count % 100 >= 11 && count % 100 <= 14 ? 'товаров'
    : count % 10 === 1 ? 'товар' : [2, 3, 4].includes(count % 10) ? 'товара' : 'товаров';
  return count + ' ' + suffix;
}
