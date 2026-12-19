import type { Product } from '../data/types';

const labels = { new: 'Новинка', sale: 'Скидка', hit: 'Хит' };

export default function ProductBadge({ badge }: Pick<Product, 'badge'>) {
  return badge ? <span className={'badge badge-' + badge}>{labels[badge]}</span> : null;
}
