import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight, ArrowUpRight, MapPin, Snowflake, Star, Truck } from 'lucide-react';
import { categories } from '../data/categories';
import { products } from '../data/products';
import { reviews } from '../data/reviews';
import { formatPrice } from '../lib/price';
import ProductCard from '../components/ProductCard';
import { Button } from '../components/ui/button';

const hits = products.filter(product => product.badge === 'hit');
const salmon = products.find(product => product.id === 'salmon-fillet');

function Hero() {
  return (
    <section className="hero">
      <picture>
        <source media="(max-width: 700px)" srcSet="/images/store/salmon-mobile.webp" />
        <img src="/images/store/salmon-hero.webp" width="2048" height="731" alt="Филе лосося на льду с лимоном и укропом" fetchPriority="high" />
      </picture>
      <motion.div className="hero-copy" initial={{ y: 12 }} animate={{ y: 0 }} transition={{ duration: 0.48 }}>
        <p className="hero-location"><MapPin size={16} /> Доставка по Москве и области</p>
        <h1>Свежая рыба<br /><em>и морепродукты</em></h1>
        <Button asChild size="lg" variant="accent" className="hero-button">
          <Link to="/catalog">Смотреть каталог <ArrowRight size={20} /></Link>
        </Button>
      </motion.div>
      {salmon && (
        <Link to={'/product/' + salmon.slug} className="hero-product">
          <span>Филе лосося <small>{salmon.weight} · {formatPrice(salmon.price)}</small></span>
          <span className="hero-arrow"><ArrowUpRight size={19} /></span>
        </Link>
      )}
    </section>
  );
}

function Reviews() {
  const [index, setIndex] = useState(0);
  const review = reviews[index];
  if (!review) return null;
  return (
    <section className="quotes" aria-label="Отзывы покупателей">
      <div className="flex justify-center gap-1 text-accent" aria-label={review.rating + ' из 5'}>
        {Array.from({ length: review.rating }, (_, i) => <Star key={i} fill="currentColor" size={16} />)}
      </div>
      <div aria-live="polite">
        <motion.blockquote key={review.id} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}>
          «{review.text}»
        </motion.blockquote>
        <p>{review.author} · <time dateTime={review.date}>{new Date(review.date).toLocaleDateString('ru-RU')}</time></p>
      </div>
      <div className="mt-5 flex items-center justify-center gap-5">
        <button className="round-action" aria-label="Предыдущий отзыв" onClick={() => setIndex((index + reviews.length - 1) % reviews.length)}><ArrowLeft size={19} /></button>
        <span className="text-sm tabular-nums">{index + 1} / {reviews.length}</span>
        <button className="round-action" aria-label="Следующий отзыв" onClick={() => setIndex((index + 1) % reviews.length)}><ArrowRight size={19} /></button>
      </div>
    </section>
  );
}

export default function HomePage() {
  return (
    <div className="wrap home">
      <Hero />
      <section className="home-section">
        <div className="section-head">
          <h2>Наш ассортимент</h2>
          <Link to="/catalog" className="text-link">Весь каталог <ArrowUpRight size={18} /></Link>
        </div>
        <nav className="category-grid" aria-label="Категории">
          {categories.map(category => (
            <Link key={category.id} to={'/catalog/' + category.slug} className="category-tile">
              <img src={category.image} alt="" width={500} height={500} />
              <span>{category.name}<ArrowUpRight size={17} /></span>
            </Link>
          ))}
        </nav>
      </section>
      <section className="home-section">
        <div className="section-head"><h2>Часто заказывают</h2></div>
        <div className="product-grid">
          {hits.map(product => <ProductCard key={product.id} product={product} />)}
        </div>
      </section>
      <section className="delivery-strip">
        <div><Snowflake /><span><strong>Холодная упаковка</strong>Везём в термобоксах с хладоэлементами</span></div>
        <div><Truck /><span><strong>Доставка в пределах МКАД</strong>Бесплатно при заказе от 3 000 ₽</span></div>
        <Link to="/delivery" className="text-link">Условия доставки <ArrowUpRight size={18} /></Link>
      </section>
      <Reviews />
    </div>
  );
}
