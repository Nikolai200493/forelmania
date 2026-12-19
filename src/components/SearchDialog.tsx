import { useRef, useState } from 'react';
import { Dialog } from '@base-ui/react/dialog';
import { ArrowRight, Search, X } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { findProducts } from '../lib/catalog';
import { formatPrice } from '../lib/price';

export default function SearchDialog({ onDismiss }: { onDismiss: () => void }) {
  const [open, setOpen] = useState(true);
  const [query, setQuery] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const results = findProducts(query);
  const target = query.trim() ? '/catalog?search=' + encodeURIComponent(query.trim()) : '/catalog';

  return (
    <Dialog.Root open={open} onOpenChange={setOpen} onOpenChangeComplete={shown => { if (!shown) onDismiss(); }}>
      <Dialog.Portal>
        <Dialog.Backdrop className="veil" />
        <Dialog.Popup initialFocus={input} className="search-box">
          <Dialog.Title className="sr-only">Поиск по каталогу</Dialog.Title>
          <form className="flex items-center gap-3 border-b border-border py-3"
            onSubmit={event => { event.preventDefault(); setOpen(false); navigate(target); }}>
            <Search size={21} />
            <input ref={input} className="min-w-0 flex-1 text-base outline-none" value={query}
              onChange={event => setQuery(event.target.value)} placeholder="Найти рыбу или морепродукты"
              aria-label="Поиск по каталогу" type="search" />
            <Dialog.Close className="round-action" aria-label="Закрыть поиск"><X size={20} /></Dialog.Close>
          </form>
          <p className="mt-5 mb-2 text-sm text-text-light" role="status">
            {!query.trim() ? 'Часто заказывают' : results.length ? 'Найдено товаров — ' + results.length : 'Ничего не нашли. Попробуйте другое название.'}
          </p>
          {results.slice(0, 4).map(product => (
            <Link to={'/product/' + product.slug} key={product.id} onClick={() => setOpen(false)}
              className="flex items-center gap-3 py-2 text-sm hover:text-accent">
              <img src={product.image} width="52" height="52" className="size-13 shrink-0 rounded-xl object-cover" alt="" />
              <span className="grow">{product.name}<span className="block text-xs text-text-light">{product.weight}</span></span>
              <strong className="shrink-0 whitespace-nowrap">{formatPrice(product.price)}</strong>
            </Link>
          ))}
          <Link className="text-link mt-4" to={results.length ? target : '/catalog'} onClick={() => setOpen(false)}>
            {query.trim() && results.length ? 'Все результаты' : 'Весь каталог'} <ArrowRight size={17} />
          </Link>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
