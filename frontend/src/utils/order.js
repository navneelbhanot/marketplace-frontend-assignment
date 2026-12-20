// The API exposes no pricing endpoint, so these mirror the values it applies
// when an order is created (backend/src/controllers/orderController.js).
// They live here, in one place, so a backend change is a one-line update.
export const TAX_RATE = 0.08;
export const SHIPPING_FEE = 15.99;

const round = (value) => Math.round(value * 100) / 100;

/** Estimated order totals for a cart subtotal, rounded the way the API rounds them. */
export const estimateOrderTotals = (subtotal) => {
  const tax = round(subtotal * TAX_RATE);
  return { subtotal: round(subtotal), tax, shipping: SHIPPING_FEE, total: round(subtotal + tax + SHIPPING_FEE) };
};
