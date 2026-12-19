import { lazy, Suspense, useEffect, useRef, useState, type PointerEvent } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowUpRight, ChevronDown, Menu, Search, ShoppingBag } from 'lucide-react';
import { categories } from '../data/categories';
import { links } from '../data/navigation';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../lib/price';
import { countLabel } from '../lib/catalog';
import Logo from './Logo';

const panels = {
  search: lazy(() => import('./SearchDialog')),
  cart: lazy(() => import('./CartDrawer')),
  menu: lazy(() => import('./MobileMenu')),
};

function CatalogMenu() {
  const menu = useRef<HTMLDivElement>(null);
  const hoverTimer = useRef<number | undefined>(undefined);
  const cancelHover = () => window.clearTimeout(hoverTimer.current);
  useEffect(() => cancelHover, []);

  function close() {
    cancelHover();
    menu.current?.hidePopover?.();
  }

  function enter(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== 'mouse' || !menu.current?.showPopover) return;
    cancelHover();
    if (event.buttons || menu.current.matches(':popover-open')) return;
    hoverTimer.current = window.setTimeout(() => menu.current?.showPopover?.(), 300);
  }

  function leave(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== 'mouse' || !menu.current?.showPopover) return;
    cancelHover();
    if (!menu.current.matches(':popover-open')) return;
    hoverTimer.current = window.setTimeout(() => {
      // Keep the links accessible while the user tabs through the menu.
      if (!menu.current?.matches(':focus-within')) close();
    }, 200);
  }

  return (
    <div className="category-trigger flex items-center"
      onPointerEnter={enter} onPointerLeave={leave} onPointerDown={cancelHover}
      onBlur={event => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) close();
      }}>
      <NavLink to="/catalog" onClick={close}>Каталог</NavLink>
      <button type="button" popoverTarget="category-menu" aria-label="Категории товаров"
        className="flex h-11 w-7 items-center justify-center">
        <ChevronDown size={16} />
      </button>
      <div ref={menu} id="category-menu" popover="auto" onBeforeToggle={cancelHover} className="catalog-menu">
        {categories.map(category => (
          <Link key={category.id} className="flex items-center gap-3 rounded-xl p-2 hover:bg-bg-light"
            to={'/catalog/' + category.slug} onClick={close}>
            <img src={category.image} alt="" className="size-11 rounded-full object-cover" />
            {category.name}
          </Link>
        ))}
        <Link to="/catalog" className="text-link col-span-2 ml-2" onClick={close}>
          Весь каталог <ArrowUpRight size={17} />
        </Link>
      </div>
    </div>
  );
}

export default function Header() {
  const { totalItems, totalPrice } = useCart();
  const [panel, setPanel] = useState<keyof typeof panels | null>(null);
  const Panel = panel && panels[panel];
  return (
    <header className="masthead">
      <div className="wrap flex h-full items-center justify-between">
        <Logo />
        <nav className="desktop-nav hidden lg:flex" aria-label="Основная навигация">
          <CatalogMenu />
          {links.map(([to, title]) => <NavLink key={to} to={to}>{title}</NavLink>)}
        </nav>
        <div className="header-actions flex items-center">
          <button className="round-action" aria-label="Поиск" aria-haspopup="dialog" onClick={() => setPanel('search')}>
            <Search size={22} />
          </button>
          <button type="button" className="bag" aria-haspopup="dialog" onClick={() => setPanel('cart')}
            aria-label={totalItems ? 'Корзина, ' + countLabel(totalItems) + ', ' + formatPrice(totalPrice) : 'Корзина'}>
            <ShoppingBag size={19} strokeWidth={1.8} />
            <span className="hidden sm:inline">{totalItems ? formatPrice(totalPrice) : 'Корзина'}</span>
            <motion.span key={totalItems} initial={{ scale: 0.8 }} animate={{ scale: [0.85, 1.12, 1] }}
              transition={{ duration: 0.24 }} className="item-count">{totalItems}</motion.span>
          </button>
          <span aria-live="polite" aria-atomic="true" className="sr-only">
            {totalItems ? 'В корзине ' + countLabel(totalItems) + ' на ' + formatPrice(totalPrice) : 'Корзина пуста'}
          </span>
          <button className="round-action lg:hidden" aria-label="Открыть меню" aria-haspopup="dialog" onClick={() => setPanel('menu')}>
            <Menu size={22} />
          </button>
          {Panel && (
            <Suspense fallback={<span className="sr-only" role="status">Загрузка…</span>}>
              <Panel onDismiss={() => setPanel(null)} />
            </Suspense>
          )}
        </div>
      </div>
    </header>
  );
}
