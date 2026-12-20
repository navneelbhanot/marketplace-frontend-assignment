import { useCallback, useEffect, useMemo, useState } from 'react';
import * as api from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { getErrorMessage } from '../utils/errors';
import { CartContext } from './contexts';

const EMPTY_CART = { items: [], subtotal: 0 };

// Design decision: the server cart (/api/cart) is the source of truth rather
// than local state, so the cart follows the account and stock is validated by
// the API. Every mutation re-reads the cart instead of patching it locally.
export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [cart, setCart] = useState(EMPTY_CART);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.getCart();
      // Drop lines whose product no longer exists.
      setCart({ items: data.items.filter((item) => item.product), subtotal: data.subtotal });
      setError('');
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load your cart.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- syncing with the server cart on login/logout
    if (isAuthenticated) refresh();
    else setCart(EMPTY_CART);
  }, [isAuthenticated, refresh]);

  // Mutations throw so the calling component can show the error next to the control.
  const mutate = useCallback(
    async (request) => {
      await request();
      await refresh();
    },
    [refresh],
  );

  const addItem = useCallback((productId, quantity = 1) => mutate(() => api.addToCart(productId, quantity)), [mutate]);
  const removeItem = useCallback((productId) => mutate(() => api.removeFromCart(productId)), [mutate]);
  const clear = useCallback(() => mutate(() => api.clearCart()), [mutate]);
  const updateQuantity = useCallback(
    (productId, quantity) =>
      mutate(() => (quantity < 1 ? api.removeFromCart(productId) : api.updateCartItem(productId, quantity))),
    [mutate],
  );

  const value = useMemo(
    () => ({
      items: cart.items,
      subtotal: cart.subtotal,
      count: cart.items.reduce((sum, item) => sum + item.quantity, 0),
      loading,
      error,
      refresh,
      addItem,
      updateQuantity,
      removeItem,
      clear,
    }),
    [cart, loading, error, refresh, addItem, updateQuantity, removeItem, clear],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
