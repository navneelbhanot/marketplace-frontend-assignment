import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { CartContext } from '../context/contexts';
import AddToCart from './AddToCart';

const product = { id: 'prod-1', name: 'iPhone 15 Pro', stock: 3 };

const renderWithCart = (cart, props = { product }) =>
  render(
    <MemoryRouter>
      <CartContext.Provider value={{ items: [], addItem: vi.fn().mockResolvedValue(), ...cart }}>
        <AddToCart key={props.product.id} {...props} />
      </CartContext.Provider>
    </MemoryRouter>,
  );

describe('AddToCart', () => {
  it('adds the chosen quantity and confirms it', async () => {
    const addItem = vi.fn().mockResolvedValue();
    renderWithCart({ addItem });

    fireEvent.click(screen.getByRole('button', { name: 'Increase quantity' }));
    fireEvent.click(screen.getByRole('button', { name: 'Add to cart' }));

    expect(await screen.findByText('Added 2 to your cart.')).toBeInTheDocument();
    expect(addItem).toHaveBeenCalledWith('prod-1', 2);
  });

  it('shows the API error when the add fails', async () => {
    const addItem = vi.fn().mockRejectedValue({ response: { data: { message: 'Insufficient stock' } } });
    renderWithCart({ addItem });

    fireEvent.click(screen.getByRole('button', { name: 'Add to cart' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Insufficient stock');
  });

  it('disables adding once the cart already holds all the stock', () => {
    renderWithCart({ items: [{ productId: 'prod-1', quantity: 3 }] });

    expect(screen.getByRole('button', { name: 'Add to cart' })).toBeDisabled();
    expect(screen.getByText(/3 in your cart/)).toBeInTheDocument();
  });

  it('caps the quantity at the remaining stock', () => {
    renderWithCart({ items: [{ productId: 'prod-1', quantity: 1 }] });

    const increase = screen.getByRole('button', { name: 'Increase quantity' });
    fireEvent.click(increase);
    expect(increase).toBeDisabled();
  });
});
