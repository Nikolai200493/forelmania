import { useState } from 'react';
import { Dialog } from '@base-ui/react/dialog';
import { Link } from 'react-router-dom';
import { ArrowUpRight, X } from 'lucide-react';
import { categories } from '../data/categories';
import { siteConfig } from '../data/config';
import { links } from '../data/navigation';

export default function MobileMenu({ onDismiss }: { onDismiss: () => void }) {
  const [open, setOpen] = useState(true);
  const close = () => setOpen(false);
  return (
    <Dialog.Root open={open} onOpenChange={setOpen} onOpenChangeComplete={shown => { if (!shown) onDismiss(); }}>
      <Dialog.Portal>
        <Dialog.Backdrop className="veil" />
        <Dialog.Popup className="mobile-menu">
          <div className="mb-5 flex items-center justify-between">
            <Dialog.Title className="font-display text-2xl">Меню</Dialog.Title>
            <Dialog.Close className="round-action" aria-label="Закрыть меню"><X /></Dialog.Close>
          </div>
          <nav aria-label="Разделы сайта" className="flex flex-col gap-1 font-medium">
            <Link to="/catalog" onClick={close} className="flex items-center justify-between py-3">
              Весь каталог <ArrowUpRight size={20} />
            </Link>
            <div className="mb-3 grid grid-cols-2 gap-2 border-b border-border pb-5">
              {categories.map(category => (
                <Link key={category.id} to={'/catalog/' + category.slug} onClick={close}
                  className="flex flex-col gap-1 rounded-xl bg-bg-light p-2 text-sm">
                  <img src={category.image} alt="" className="h-16 w-full rounded-lg object-cover" />
                  {category.name}
                </Link>
              ))}
            </div>
            {links.map(([to, title]) => <Link key={to} to={to} onClick={close} className="py-3">{title}</Link>)}
            <a href={'tel:' + siteConfig.phone.replace(/[^+0-9]/g, '')} className="py-3 text-secondary">{siteConfig.phone}</a>
          </nav>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
