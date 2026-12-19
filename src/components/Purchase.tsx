import { useRef } from 'react';
import { motion } from 'motion/react';
import { Minus, Plus } from 'lucide-react';
import { useCart } from '../context/CartContext';
import type { Product } from '../data/types';
import { Button } from './ui/button';

export default function Purchase({ product, compact = false }: { product: Product; compact?: boolean }) {
  const { items, addItem, updateQuantity } = useCart();
  const quantity = items.find(item => item.product.id === product.id)?.quantity ?? 0;
  const action = useRef<HTMLButtonElement>(null);

  function change(delta: number) {
    if (!quantity) addItem(product);
    else updateQuantity(product.id, quantity + delta);
    if (!compact && (quantity === 0 || quantity + delta === 0)) {
      requestAnimationFrame(() => action.current?.focus({ preventScroll: true }));
    }
  }

  if (!product.inStock) return <Button disabled className="w-full">Нет в наличии</Button>;
  if (!quantity && compact) return null;
  if (!quantity) {
    return (
      <Button type="button" ref={action} onClick={() => change(1)}
        aria-label={'В корзину — ' + product.name} className="buy-button">
        В корзину <Plus size={18} />
      </Button>
    );
  }

  return (
    <motion.div className={compact ? 'stepper compact' : 'stepper'}
      initial={{ opacity: 0.5, scaleX: 0.95 }} animate={{ opacity: 1, scaleX: 1 }}
      transition={{ duration: 0.18 }} role="group" aria-label={product.name}>
      <button type="button" onClick={() => change(-1)} aria-label={'Уменьшить количество — ' + product.name}>
        <Minus size={17} />
      </button>
      <motion.span key={quantity} initial={{ opacity: 0.35, y: 5 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.12 }} aria-live="polite">{quantity} шт.</motion.span>
      <button type="button" ref={action} onClick={() => change(1)} aria-label={'Увеличить количество — ' + product.name}>
        <Plus size={17} />
      </button>
    </motion.div>
  );
}
