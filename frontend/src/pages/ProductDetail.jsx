import { useCallback, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import ErrorMessage from '../components/ErrorMessage';
import Loader from '../components/Loader';
import ProductImage from '../components/ProductImage';
import QuantityStepper from '../components/QuantityStepper';
import Rating from '../components/Rating';
import { useCart } from '../hooks/useCart';
import { useFetch } from '../hooks/useFetch';
import { getProduct } from '../services/api';
import { getErrorMessage } from '../utils/errors';
import { discountPercent, formatDate, formatPrice } from '../utils/format';

export default function ProductDetail() {
  const { id } = useParams();
  const loadProduct = useCallback((signal) => getProduct(id, { signal }), [id]);
  const { data: product, loading, error, retry } = useFetch(loadProduct);

  const { items, addItem } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  if (loading && !product) return <Loader label="Loading product" />;
  if (error || !product) {
    return (
      <section>
        <ErrorMessage message={error || 'Product not found.'} onRetry={retry} />
        <Link to="/products" className="btn">Back to products</Link>
      </section>
    );
  }

  const inCart = items.find((item) => item.productId === product.id)?.quantity ?? 0;
  const available = Math.max(product.stock - inCart, 0);
  const discount = discountPercent(product.price, product.compareAtPrice);
  const specifications = Object.entries(product.specifications ?? {});
  const reviews = product.reviews ?? [];

  const handleAdd = async () => {
    setAdding(true);
    setFeedback({ type: '', message: '' });
    try {
      await addItem(product.id, quantity);
      setFeedback({ type: 'success', message: `Added ${quantity} to your cart.` });
      setQuantity(1);
    } catch (err) {
      setFeedback({ type: 'error', message: getErrorMessage(err, 'Could not add this item to your cart.') });
    } finally {
      setAdding(false);
    }
  };

  return (
    <article>
      <Link to="/products" className="back-link">← Back to products</Link>
      <div className="detail">
        <ProductImage src={product.images?.[0]} name={product.name} className="detail-image" />
        <div className="detail-info">
          <h1>{product.name}</h1>
          <Rating value={product.rating} count={product.reviewCount} />
          <p className="price-row price-row-lg">
            <span className="price">{formatPrice(product.price)}</span>
            {discount > 0 && <span className="price-compare">{formatPrice(product.compareAtPrice)}</span>}
            {discount > 0 && <span className="tag tag-accent">-{discount}%</span>}
          </p>
          <p>{product.description}</p>
          <p className={product.stock > 0 ? 'stock in-stock' : 'stock'}>
            {product.stock > 0 ? `In stock (${product.stock} available)` : 'Out of stock'}
            {inCart > 0 && <span className="muted"> · {inCart} in your cart</span>}
          </p>

          <div className="buy-row">
            <QuantityStepper value={quantity} max={Math.max(available, 1)} onChange={setQuantity} disabled={adding || available < 1} />
            <button type="button" className="btn btn-primary" onClick={handleAdd} disabled={adding || available < 1}>
              {adding ? 'Adding…' : 'Add to cart'}
            </button>
          </div>
          {feedback.type === 'error' && <ErrorMessage message={feedback.message} />}
          {feedback.type === 'success' && (
            <div className="alert alert-success" role="status">
              <span>{feedback.message}</span>
              <Link to="/cart" className="btn btn-sm">View cart</Link>
            </div>
          )}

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
          <dl className="specs">
            {specifications.map(([key, value]) => (
              <div key={key}>
                <dt>{key}</dt>
                <dd>{String(value)}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <section className="detail-section">
        <h2>Reviews</h2>
        {reviews.length === 0 ? (
          <p className="muted">No reviews yet.</p>
        ) : (
          <ul className="reviews">
            {reviews.map((review) => (
              <li key={review.id} className="card review">
                <div className="review-head">
                  <strong>{review.title}</strong>
                  <Rating value={review.rating} />
                </div>
                <p>{review.comment}</p>
                <p className="muted small">
                  {formatDate(review.createdAt)}
                  {review.verifiedPurchase && ' · Verified purchase'}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </article>
  );
}
