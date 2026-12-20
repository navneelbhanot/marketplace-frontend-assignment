import { discountPercent, formatPrice } from '../utils/format';

/** Price with the struck-through compare-at price and discount badge when the product is on sale. */
export default function Price({ price, compareAtPrice, large = false }) {
  const discount = discountPercent(price, compareAtPrice);

  return (
    <p className={large ? 'price-row price-row-lg' : 'price-row'}>
      <span className="price">{formatPrice(price)}</span>
      {discount > 0 && <span className="price-compare">{formatPrice(compareAtPrice)}</span>}
      {discount > 0 && <span className="tag tag-accent">-{discount}%</span>}
    </p>
  );
}
