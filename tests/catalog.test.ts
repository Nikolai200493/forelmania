import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { categories } from '../src/data/categories.js';
import { products } from '../src/data/products.js';
import { countLabel, findProducts } from '../src/lib/catalog.js';
import { resolveCart } from '../src/lib/cart.js';

test('catalog preserves all available products and order identifiers', () => {
  const all = findProducts('');
  assert.equal(all.length, products.length);
  assert.equal(new Set(all.map(product => product.slug)).size, all.length);
  const lines = all.filter(product => product.inStock).map(product => ({ productId: product.id, quantity: 1 }));
  assert.deepEqual(resolveCart(lines)?.map(item => item.product.id), lines.map(line => line.productId));
  for (const product of all) {
    assert.ok(categories.some(category => category.id === product.categoryId));
    assert.ok(findProducts('', product.categoryId, product.subcategoryId).includes(product));
  }
});

test('all catalog and hero image paths resolve to WebP files', () => {
  const files = [...products, ...categories].map(item => item.image);
  assert.equal(new Set(files).size, files.length);
  for (const path of [...files, '/images/store/salmon-hero.webp', '/images/store/salmon-mobile.webp']) {
    const file = readFileSync(new URL('../public' + path, import.meta.url));
    assert.equal(file.toString('ascii', 8, 12), 'WEBP', path);
  }
});

test('search handles multiple words, Cyrillic case, ё and combined filters', () => {
  assert.deepEqual(findProducts(' радужная   ФОРЕЛЬ ').map(p => p.id), ['trout-whole']);
  assert.equal(findProducts('лосося охлажденное', 'fish')[0].id, 'salmon-fillet');
  assert.equal(findProducts('форель', 'shrimp').length, 0);
  assert.equal(findProducts('   ').length, products.length);
});

test('sort changes only the result order and keeps equally priced products', () => {
  const ids = products.map(p => p.id);
  const prices = products.map(p => p.price).sort((a, b) => a - b);
  for (const sort of ['price-asc', 'price-desc']) {
    const actual = findProducts('', undefined, undefined, sort);
    assert.deepEqual(actual.map(p => p.price), sort === 'price-asc' ? prices : [...prices].reverse());
  }
  assert.deepEqual(products.map(p => p.id), ids);
  assert.equal(findProducts('')[0].badge, 'hit');
});

test('Russian item counts include teens and compound numerals', () => {
  assert.deepEqual([1, 2, 11, 14, 21, 22, 100].map(countLabel),
    ['1 товар', '2 товара', '11 товаров', '14 товаров', '21 товар', '22 товара', '100 товаров']);
});
