import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import CartItem from '../components/CartItem';
import EmptyState from '../components/EmptyState';
import ErrorMessage from '../components/ErrorMessage';
import Loader from '../components/Loader';
import { useAuth } from '../hooks/useAuth';
import { useCart } from '../hooks/useCart';
import { createOrder } from '../services/api';
import { getErrorMessage } from '../utils/errors';
import { formatPrice } from '../utils/format';

// Mirrors the API's order maths so the summary matches the order that gets created.
const TAX_RATE = 0.08;
const SHIPPING = 15.99;

export default function Cart() {
  const { user } = useAuth();
  const { items, subtotal, count, loading, error, refresh, updateQuantity, removeItem, clear } = useCart();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState('');

  // Shared wrapper: one in-flight cart action at a time, errors shown above the list.
  const run = async (action, fallback) => {
    setBusy(true);
    setActionError('');
    try {
      await action();
    } catch (err) {
      setActionError(getErrorMessage(err, fallback));
    } finally {
      setBusy(false);
    }
  };

  const handleCheckout = () =>
    run(async () => {
      const order = await createOrder({
        items: items.map((item) => ({ productId: item.productId, quantity: item.quantity })),
        shippingAddress: user?.address,
        paymentMethod: 'credit_card',
      });
      await refresh(); // the API empties the cart once the order exists
      navigate('/orders', { state: { placedOrderId: order.id } });
    }, 'Could not place your order.');

  if (loading && items.length === 0) return <Loader label="Loading cart" />;

  if (items.length === 0) {
    return (
      <section>
        <h1>Your cart</h1>
        <ErrorMessage message={error} onRetry={refresh} />
        {!error && (
          <EmptyState title="Your cart is empty">
            <p className="muted">Add something from the catalogue to get started.</p>
            <Link to="/products" className="btn btn-primary">Browse products</Link>
          </EmptyState>
        )}
      </section>
    );
  }

  const tax = subtotal * TAX_RATE;
  const total = subtotal + tax + SHIPPING;

  return (
    <section>
      <div className="page-header">
        <h1>Your cart</h1>
        <p className="muted">{count} {count === 1 ? 'item' : 'items'}</p>
      </div>
      <ErrorMessage message={actionError || error} />

      <div className="cart-layout">
        <div>
          <ul className="cart-list card">
            {items.map((item) => (
              <CartItem
                key={item.productId}
                item={item}
                busy={busy}
                onQuantityChange={(productId, quantity) => run(() => updateQuantity(productId, quantity), 'Could not update the quantity.')}
                onRemove={(productId) => run(() => removeItem(productId), 'Could not remove the item.')}
              />
            ))}
          </ul>
          <button type="button" className="btn btn-ghost" disabled={busy} onClick={() => run(clear, 'Could not clear the cart.')}>
            Clear cart
          </button>
        </div>

        <aside className="card summary" aria-label="Order summary">
          <h2>Summary</h2>
          <dl>
            <div><dt>Subtotal</dt><dd>{formatPrice(subtotal)}</dd></div>
            <div><dt>Tax (8%)</dt><dd>{formatPrice(tax)}</dd></div>
            <div><dt>Shipping</dt><dd>{formatPrice(SHIPPING)}</dd></div>
            <div className="summary-total"><dt>Total</dt><dd>{formatPrice(total)}</dd></div>
          </dl>
          <button type="button" className="btn btn-primary btn-block" disabled={busy} onClick={handleCheckout}>
            {busy ? 'Working…' : 'Place order'}
          </button>
          <p className="muted small">Demo checkout. No payment is taken.</p>
        </aside>
      </div>
    </section>
  );
}
