import { Link } from 'react-router-dom';
import { discountPercent, formatPrice } from '../utils/format';
import ProductImage from './ProductImage';
import Rating from './Rating';

export default function ProductCard({ product }) {
  const discount = discountPercent(product.price, product.compareAtPrice);

  return (
    <article className="card product-card">
      <Link to={`/products/${product.id}`} className="product-card-link">
        <ProductImage src={product.images?.[0]} name={product.name} />
        <div className="product-card-body">
          <h2 className="product-card-title">{product.name}</h2>
          <Rating value={product.rating} count={product.reviewCount} />
          <p className="price-row">
            <span className="price">{formatPrice(product.price)}</span>
            {discount > 0 && <span className="price-compare">{formatPrice(product.compareAtPrice)}</span>}
            {discount > 0 && <span className="tag tag-accent">-{discount}%</span>}
          </p>
          {product.stock < 1 && <span className="tag">Out of stock</span>}
        </div>
      </Link>
    </article>
  );
}
