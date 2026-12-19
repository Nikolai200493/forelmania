import { useLayoutEffect, useRef } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowDownUp, ArrowRight, ChevronRight, X } from 'lucide-react';
import { categories } from '../data/categories';
import { products } from '../data/products';
import { countLabel, findProducts, sortLabels } from '../lib/catalog';
import ProductCard from '../components/ProductCard';
import { Button } from '../components/ui/button';

export default function CatalogPage() {
  const { categorySlug, subcategorySlug } = useParams();
  const [params, setParams] = useSearchParams();
  const query = params.get('search')?.trim() || '';
  const sort = params.get('sort') ?? 'popular';
  const category = categories.find(entry => entry.slug === categorySlug);
  const subcategory = category?.subcategories?.find(entry => entry.slug === subcategorySlug);
  const results = findProducts(query, category?.id, subcategory?.id, sort);
  const title = subcategory?.name ?? category?.name ?? 'Каталог';
  const subcategories = category?.subcategories?.filter(sub => products.some(p => p.subcategoryId === sub.id));
  const path = (suffix = '') => ({ pathname: '/catalog' + suffix, search: params.toString() });
  const filters = useRef<HTMLDivElement>(null);

  // Deep links can point to a filter outside the visible part of a mobile row.
  useLayoutEffect(() => {
    filters.current?.querySelectorAll<HTMLElement>('[aria-current]').forEach(link => {
      const row = link.parentElement;
      if (row && row.scrollWidth > row.clientWidth) {
        row.scrollLeft += link.getBoundingClientRect().left - row.getBoundingClientRect().left
          - (row.clientWidth - link.offsetWidth) / 2;
      }
    });
  }, [categorySlug, subcategorySlug]);

  return (
    <section className="wrap catalog">
      <nav className="crumbs" aria-label="Навигация по каталогу">
        <Link to="/">Главная</Link><ChevronRight />
        {category && <><Link to={path()}>Каталог</Link><ChevronRight /></>}
        {subcategory && <><Link to={path('/' + categorySlug)}>{category?.name}</Link><ChevronRight /></>}
        <span>{title}</span>
      </nav>
      <div className="section-head">
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <h1>{title}</h1>
          <span role="status" className="text-sm text-text-light">{countLabel(results.length)}</span>
        </div>
        <label className="sort-options">
          <ArrowDownUp size={17} />
          <select aria-label="Сортировка" value={Object.keys(sortLabels).includes(sort) ? sort : 'popular'}
            onChange={event => {
              const next = new URLSearchParams(params);
              if (event.target.value === 'popular') next.delete('sort');
              else next.set('sort', event.target.value);
              setParams(next, { replace: true });
            }}>
            {Object.entries(sortLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
      </div>
      {query && (
        <button className="query-chip" onClick={() => {
          const next = new URLSearchParams(params);
          next.delete('search');
          setParams(next);
        }} aria-label={'Сбросить поиск — ' + query}>Поиск «{query}» <X size={16} /></button>
      )}
      <div ref={filters}>
        <nav className="category-list" aria-label="Категории">
          <Link to={path()} aria-current={!category ? 'page' : undefined}>Все товары</Link>
          {categories.map(item => (
            <Link key={item.id} aria-current={item === category ? 'page' : undefined} to={path('/' + item.slug)}>
              <img src={item.image} width={32} height={32} alt="" />{item.name}
            </Link>
          ))}
        </nav>
        {category && subcategories?.length ? (
          <nav className="subcategories" aria-label="Подкатегории">
            <Link to={path('/' + category.slug)} aria-current={!subcategory ? 'page' : undefined}>Все</Link>
            {subcategories.map(item => (
              <Link key={item.id} to={path('/' + category.slug + '/' + item.slug)}
                aria-current={item === subcategory ? 'page' : undefined}>{item.name}</Link>
            ))}
          </nav>
        ) : null}
      </div>
      {results.length > 0 ? (
        <div className="product-grid">{results.map(product => <ProductCard key={product.id} product={product} />)}</div>
      ) : (
        <div className="py-18 text-center">
          <p className="mb-6 text-xl">По вашему запросу ничего не найдено</p>
          <Button asChild><Link to="/catalog">Все товары <ArrowRight size={18} /></Link></Button>
        </div>
      )}
    </section>
  );
}
