import { useCallback, useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import EmptyState from '../components/EmptyState';
import ErrorMessage from '../components/ErrorMessage';
import Loader from '../components/Loader';
import { useFetch } from '../hooks/useFetch';
import { getOrders } from '../services/api';
import { formatDate, formatPrice } from '../utils/format';

export default function Orders() {
  const location = useLocation();
  const placedOrderId = location.state?.placedOrderId;
  const loadOrders = useCallback((signal) => getOrders({ signal }), []);
  const { data, loading, error, retry } = useFetch(loadOrders);

  const orders = useMemo(
    () => [...(data ?? [])].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    [data],
  );

  return (
    <section>
      <h1>Order history</h1>
      {placedOrderId && (
        <div className="alert alert-success" role="status">Order placed. Reference: {placedOrderId}</div>
      )}
      <ErrorMessage message={error} onRetry={retry} />
      {loading && !data && <Loader label="Loading orders" />}

      {data && orders.length === 0 && (
        <EmptyState title="No orders yet">
          <Link to="/products" className="btn btn-primary">Browse products</Link>
        </EmptyState>
      )}

      <ul className="orders">
        {orders.map((order) => (
          <li key={order.id} className="card order">
            <div className="order-head">
              <div>
                <strong>{order.id}</strong>
                <p className="muted small">{formatDate(order.createdAt)}</p>
              </div>
              <span className={`tag status-${order.status}`}>{order.status}</span>
            </div>
            <ul className="order-items">
              {order.items.map((item) => (
                <li key={item.productId}>
                  <span>{item.quantity} × {item.name}</span>
                  <span>{formatPrice(item.price * item.quantity)}</span>
                </li>
              ))}
            </ul>
            <p className="order-total">
              <span>Total (incl. tax and shipping)</span>
              <strong>{formatPrice(order.total)}</strong>
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
