import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { formatPrice } from '../lib/price';
import type { Product } from '../data/types';
import ProductBadge from './ProductBadge';
import Purchase from './Purchase';

export function Price({ product }: { product: Product }) {
  return (
    <div className="price">
      <strong>{formatPrice(product.price)}</strong>
      {product.oldPrice && <s>{formatPrice(product.oldPrice)}</s>}
    </div>
  );
}

export default function ProductCard({ product }: { product: Product }) {
  return (
    <motion.article className="product" layout="position" transition={{ duration: 0.22 }}>
      <Link className="product-link" to={'/product/' + product.slug}>
        <div className="product-image">
          <img src={product.image} alt="" width={500} height={500} loading="lazy" />
          <ProductBadge badge={product.badge} />
        </div>
        <h3>{product.name}</h3>
        <span className="weight">{product.weight}</span>
      </Link>
      <Price product={product} />
      <Purchase product={product} />
    </motion.article>
  );
}
