import { formatPrice } from '../utils/format';
import { TAX_RATE, estimateOrderTotals } from '../utils/order';

export default function OrderSummary({ subtotal, busy, onCheckout }) {
  const totals = estimateOrderTotals(subtotal);

  return (
    <aside className="card summary" aria-label="Order summary">
      <h2>Summary</h2>
      <dl>
        <div><dt>Subtotal</dt><dd>{formatPrice(totals.subtotal)}</dd></div>
        <div><dt>Tax ({Math.round(TAX_RATE * 100)}%)</dt><dd>{formatPrice(totals.tax)}</dd></div>
        <div><dt>Shipping</dt><dd>{formatPrice(totals.shipping)}</dd></div>
        <div className="summary-total"><dt>Total</dt><dd>{formatPrice(totals.total)}</dd></div>
      </dl>
      <button type="button" className="btn btn-primary btn-block" disabled={busy} onClick={onCheckout}>
        {busy ? 'Working…' : 'Place order'}
      </button>
      <p className="muted small">Demo checkout. No payment is taken.</p>
    </aside>
  );
}
