import { useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import AddToCart from '../components/AddToCart';
import ErrorMessage from '../components/ErrorMessage';
import Loader from '../components/Loader';
import Price from '../components/Price';
import ProductImage from '../components/ProductImage';
import Rating from '../components/Rating';
import ReviewList from '../components/ReviewList';
import SpecList from '../components/SpecList';
import { useFetch } from '../hooks/useFetch';
import { getProduct } from '../services/api';

export default function ProductDetail() {
  const { id } = useParams();
  const loadProduct = useCallback((signal) => getProduct(id, { signal }), [id]);
  const { data: product, loading, error, retry } = useFetch(loadProduct);

  if (loading && !product) return <Loader label="Loading product" />;
  if (error || !product) {
    return (
      <section>
        <ErrorMessage message={error || 'Product not found.'} onRetry={retry} />
        <Link to="/products" className="btn">Back to products</Link>
      </section>
    );
  }

  const specifications = Object.entries(product.specifications ?? {});

  return (
    <article>
      <Link to="/products" className="back-link">← Back to products</Link>
      <div className="detail">
        <ProductImage src={product.images?.[0]} name={product.name} className="detail-image" />
        <div className="detail-info">
          <h1>{product.name}</h1>
          <Rating value={product.rating} count={product.reviewCount} />
          <Price price={product.price} compareAtPrice={product.compareAtPrice} large />
          <p>{product.description}</p>
          <AddToCart key={product.id} product={product} />
          {product.tags?.length > 0 && (
            <ul className="tag-list" aria-label="Tags">
              {product.tags.map((tag) => <li key={tag} className="tag">{tag}</li>)}
            </ul>
          )}
        </div>
      </div>

      {specifications.length > 0 && (
        <section className="detail-section">
          <h2>Specifications</h2>
          <SpecList items={specifications} />
        </section>
      )}

      <section className="detail-section">
        <h2>Reviews</h2>
        <ReviewList reviews={product.reviews ?? []} />
      </section>
    </article>
  );
}
