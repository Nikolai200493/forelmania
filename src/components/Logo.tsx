import { Link } from 'react-router-dom';
import clsx from 'clsx';

export default function Logo({ variant = 'header' }: { variant?: 'header' | 'footer' }) {
  return (
    <Link to="/" className={clsx('brand', variant === 'footer' && 'brand-footer')}
      aria-label="Forelmania — на главную">
      <span className="brand-mark"><img src="/images/logo.jpg" alt="" /></span>
      Forelmania
    </Link>
  );
}
