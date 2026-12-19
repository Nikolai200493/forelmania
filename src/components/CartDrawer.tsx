import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShoppingBag, Trash2, X } from 'lucide-react';
import { Drawer } from '@base-ui/react/drawer';
import { useMediaQuery } from '@base-ui/react/unstable-use-media-query';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../lib/price';
import { countLabel } from '../lib/catalog';
import Purchase from './Purchase';
import { Button } from './ui/button';

export default function CartDrawer({ onDismiss }: { onDismiss: () => void }) {
  const [isOpen, setOpen] = useState(true);
  const closeCart = () => setOpen(false);
  const { items, totalItems, removeItem, totalPrice } = useCart();
  const small = useMediaQuery('(max-width: 640px)', { noSsr: true });
  return (
    <Drawer.Root open={isOpen} onOpenChange={setOpen} onOpenChangeComplete={open => { if (!open) onDismiss(); }}
      swipeDirection={small ? 'down' : 'right'}>
      <Drawer.Portal>
        <Drawer.Backdrop className="veil" />
        <Drawer.Viewport className="cart-viewport">
          <Drawer.Popup className="cart-panel">
            <div className="cart-top">
              <div>
                <Drawer.Title className="font-display text-3xl font-medium">Корзина</Drawer.Title>
                <Drawer.Description className="mt-1 text-sm text-text-light">{countLabel(totalItems)}</Drawer.Description>
              </div>
              <Drawer.Close className="round-action" aria-label="Закрыть корзину"><X size={22} /></Drawer.Close>
            </div>
            {items.length === 0 ? (
              <Drawer.Content className="flex flex-1 flex-col items-center justify-center gap-5 px-5 py-14">
                <ShoppingBag size={48} strokeWidth={1.3} />
                <p className="font-display text-2xl">Корзина пуста</p>
                <Button asChild><Link to="/catalog" onClick={closeCart}>В каталог <ArrowRight size={18} /></Link></Button>
              </Drawer.Content>
            ) : (
              <>
                <Drawer.Content className="cart-lines">
                  {items.map(({ product, quantity }) => (
                    <div className="cart-line" key={product.id}>
                      <Link to={'/product/' + product.slug} onClick={closeCart} className="cart-product">
                        <img src={product.image} alt="" width={76} height={76} />
                        <span>{product.name}<small>{product.weight} · {formatPrice(product.price)}</small></span>
                      </Link>
                      <button onClick={() => removeItem(product.id)} className="round-action"
                        aria-label={'Удалить — ' + product.name}><Trash2 size={17} /></button>
                      <div className="col-span-2 flex flex-wrap items-center justify-between gap-2">
                        <Purchase product={product} compact />
                        <strong>{formatPrice(product.price * quantity)}</strong>
                      </div>
                    </div>
                  ))}
                </Drawer.Content>
                <div className="cart-bottom">
                  <div className="flex items-center justify-between text-lg font-semibold">
                    <span>За товары</span><span aria-live="polite">{formatPrice(totalPrice)}</span>
                  </div>
                  <p className="my-3 text-sm text-text-light">
                    Стоимость <Link to="/delivery" onClick={closeCart} className="underline">доставки</Link> зависит от адреса.
                  </p>
                  <Button variant="accent" size="lg" className="w-full" asChild>
                    <Link to="/checkout" onClick={closeCart}>Оформить заказ <ArrowRight size={18} /></Link>
                  </Button>
                  <Drawer.Close className="mt-2 min-h-11 w-full text-sm font-medium hover:text-accent">
                    Продолжить покупки
                  </Drawer.Close>
                </div>
              </>
            )}
          </Drawer.Popup>
        </Drawer.Viewport>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
