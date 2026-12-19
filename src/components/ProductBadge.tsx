import clsx from 'clsx';
import type { Product } from '../data/types';

const badgeLabels: Record<string, string> = {
  new: 'Новинка',
  sale: 'Скидка',
  hit: 'Хит',
};

const badgeStyles: Record<string, string> = {
  new: 'bg-success text-white',
  sale: 'bg-accent text-white',
  hit: 'bg-gold text-primary',
};

export default function ProductBadge({ badge, className }: { badge: Product['badge']; className: string }) {
  if (!badge) return null;
  return (
    <span className={clsx('px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide', badgeStyles[badge], className)}>
      {badgeLabels[badge]}
    </span>
  );
}
