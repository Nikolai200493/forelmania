import { Link, useParams } from 'react-router-dom';
import { ArrowUpRight, ChevronRight } from 'lucide-react';
import { products } from '../data/products';
import { categories } from '../data/categories';
import ProductCard, { Price } from '../components/ProductCard';
import ProductBadge from '../components/ProductBadge';
import Purchase from '../components/Purchase';

export default function ProductPage() {
  const { slug } = useParams();
  const product = products.find(item => item.slug === slug);
  if (!product) {
    return (
      <div className="wrap py-20 text-center">
        <h1 className="mb-5 font-display text-3xl">Товар не найден</h1>
        <Link to="/catalog" className="text-link">Вернуться в каталог <ArrowUpRight size={17} /></Link>
      </div>
    );
  }

  const category = categories.find(item => item.id === product.categoryId);
  const related = products.filter(item => item.categoryId === product.categoryId && item !== product).slice(0, 4);
  const nutrition = product.nutritionPer100g;
  return (
    <div className="wrap mb-20">
      <nav className="crumbs" aria-label="Навигация по каталогу">
        <Link to="/">Главная</Link><ChevronRight />
        <Link to="/catalog">Каталог</Link><ChevronRight />
        {category && <><Link to={'/catalog/' + category.slug}>{category.name}</Link><ChevronRight /></>}
        <span>{product.name}</span>
      </nav>
      <section className="detail">
        <div className="product-image">
          <img src={product.image} width={512} height={512} alt={product.name} />
          <ProductBadge badge={product.badge} />
        </div>
        <div className="detail-info">
          <div className="flex items-center gap-3 text-sm">
            {product.weight}
            <span aria-hidden="true">·</span>
            <span className={product.inStock ? 'text-success' : 'text-accent'}>
              {product.inStock ? 'В наличии' : 'Нет в наличии'}
            </span>
          </div>
          <h1>{product.name}</h1>
          <p className="leading-relaxed text-text-light">{product.description}</p>
          <Price product={product} />
          <Purchase product={product} />
          <Link className="text-link mt-3" to="/delivery">Доставка и оплата <ArrowUpRight size={17} /></Link>
          {nutrition && (
            <div className="mt-6 border-t border-border pt-5">
              <h2 className="text-base font-medium">Пищевая ценность на 100 г</h2>
              <dl className="nutrition">
                <div><dt>Ккал</dt><dd>{nutrition.calories}</dd></div>
                <div><dt>Белки</dt><dd>{nutrition.protein} г</dd></div>
                <div><dt>Жиры</dt><dd>{nutrition.fat} г</dd></div>
                <div><dt>Углеводы</dt><dd>{nutrition.carbs} г</dd></div>
              </dl>
            </div>
          )}
        </div>
      </section>
      {related.length > 0 && (
        <section className="home-section">
          <div className="section-head"><h2>Похожие товары</h2></div>
          <div className="product-grid">{related.map(item => <ProductCard key={item.id} product={item} />)}</div>
        </section>
      )}
    </div>
  );
}
