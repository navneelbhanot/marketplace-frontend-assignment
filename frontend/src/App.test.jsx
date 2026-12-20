import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import * as api from './services/api';

vi.mock('./services/api', () => ({
  setUnauthorizedHandler: vi.fn(),
  login: vi.fn(),
  getProducts: vi.fn(),
  getCategories: vi.fn(),
  getCart: vi.fn(),
}));

const renderApp = (path) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <CartProvider>
          <App />
        </CartProvider>
      </AuthProvider>
    </MemoryRouter>,
  );

describe('App routing and auth', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.getProducts.mockResolvedValue({ products: [{ id: 'prod-1', name: 'iPhone 15 Pro', price: 999.99, images: [], stock: 5 }] });
    api.getCategories.mockResolvedValue([]);
    api.getCart.mockResolvedValue({ items: [{ productId: 'prod-1', quantity: 2, product: { id: 'prod-1', name: 'iPhone 15 Pro', price: 999.99 } }], subtotal: 1999.98 });
  });

  it('redirects an anonymous visitor from a protected route to the login page', () => {
    renderApp('/products');
    expect(screen.getByRole('heading', { name: 'Log in' })).toBeInTheDocument();
    expect(api.getProducts).not.toHaveBeenCalled();
  });

  it('logs in, stores the token and shows products with the cart count', async () => {
    api.login.mockResolvedValue({ token: 'jwt-token', user: { id: 'user-1', firstName: 'John' } });
    renderApp('/products');

    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'john.doe@example.com' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'password123' } });
    fireEvent.click(screen.getByRole('button', { name: 'Log in' }));

    expect(await screen.findByText('iPhone 15 Pro')).toBeInTheDocument();
    expect(api.login).toHaveBeenCalledWith('john.doe@example.com', 'password123');
    expect(localStorage.getItem('token')).toBe('jwt-token');
    await waitFor(() => expect(screen.getByTestId('cart-count')).toHaveTextContent('2'));
  });

  it('shows the API error when login fails', async () => {
    api.login.mockRejectedValue({ response: { data: { message: 'Invalid email or password' } } });
    renderApp('/login');

    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'a@b.co' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'wrong' } });
    fireEvent.click(screen.getByRole('button', { name: 'Log in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password');
    expect(localStorage.getItem('token')).toBeNull();
  });
});
