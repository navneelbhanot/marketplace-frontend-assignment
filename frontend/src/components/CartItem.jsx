import { Link } from 'react-router-dom';
import { formatPrice } from '../utils/format';
import ProductImage from './ProductImage';
import QuantityStepper from './QuantityStepper';

export default function CartItem({ item, busy, onQuantityChange, onRemove }) {
  const { product, quantity } = item;

  return (
    <li className="cart-item">
      <ProductImage src={product.images?.[0]} name={product.name} className="cart-item-image" />
      <div className="cart-item-info">
        <Link to={`/products/${product.id}`} className="cart-item-name">{product.name}</Link>
        <span className="muted">{formatPrice(product.price)} each</span>
      </div>
      <QuantityStepper
        value={quantity}
        max={product.stock}
        disabled={busy}
        onChange={(next) => onQuantityChange(product.id, next)}
        label={`Quantity of ${product.name}`}
      />
      <strong className="cart-item-total">{formatPrice(product.price * quantity)}</strong>
      <button type="button" className="btn btn-ghost btn-sm" disabled={busy} onClick={() => onRemove(product.id)} aria-label={`Remove ${product.name} from cart`}>
        Remove
      </button>
    </li>
  );
}
