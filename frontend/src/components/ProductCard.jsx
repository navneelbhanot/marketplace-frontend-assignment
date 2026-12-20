import { Link } from 'react-router-dom';
import Price from './Price';
import ProductImage from './ProductImage';
import Rating from './Rating';

export default function ProductCard({ product }) {
  return (
    <article className="card product-card">
      <Link to={`/products/${product.id}`} className="product-card-link">
        <ProductImage src={product.images?.[0]} name={product.name} />
        <div className="product-card-body">
          <h2 className="product-card-title">{product.name}</h2>
          <Rating value={product.rating} count={product.reviewCount} />
          <Price price={product.price} compareAtPrice={product.compareAtPrice} />
          {product.stock < 1 && <span className="tag">Out of stock</span>}
        </div>
      </Link>
    </article>
  );
}
