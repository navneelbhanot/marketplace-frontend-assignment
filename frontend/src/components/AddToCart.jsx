import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../hooks/useCart';
import { getErrorMessage } from '../utils/errors';
import ErrorMessage from './ErrorMessage';
import QuantityStepper from './QuantityStepper';

/**
 * Stock status, quantity picker and add-to-cart button for one product.
 * Render it with `key={product.id}` so the quantity and feedback reset when
 * the product changes.
 */
export default function AddToCart({ product }) {
  const { items, addItem } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  // What is already in the cart counts against the stock that can still be added.
  const inCart = items.find((item) => item.productId === product.id)?.quantity ?? 0;
  const available = Math.max(product.stock - inCart, 0);
  const soldOut = available < 1;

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
    <div>
      <p className={product.stock > 0 ? 'stock in-stock' : 'stock'}>
        {product.stock > 0 ? `In stock (${product.stock} available)` : 'Out of stock'}
        {inCart > 0 && <span className="muted"> · {inCart} in your cart</span>}
      </p>
      <div className="buy-row">
        <QuantityStepper value={quantity} max={Math.max(available, 1)} onChange={setQuantity} disabled={adding || soldOut} />
        <button type="button" className="btn btn-primary" onClick={handleAdd} disabled={adding || soldOut}>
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
    </div>
  );
}
