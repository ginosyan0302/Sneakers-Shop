/**
 * Shipping calculation utilities
 * Rules: Free shipping for orders over $500, $10 fixed fee for orders under $500
 * Note: All amounts are in USD base currency, conversion happens in components
 */

export interface ShippingCalculation {
  cost: number;
  isFree: boolean;
  threshold: number;
}

/**
 * Calculate shipping cost based on order total
 * @param orderTotal - The total amount of the order
 * @returns Shipping calculation object
 */
export const calculateShipping = (orderTotal: number): ShippingCalculation => {
  const FREE_SHIPPING_THRESHOLD = 500;
  const FIXED_SHIPPING_COST = 10;
  
  const isFree = orderTotal >= FREE_SHIPPING_THRESHOLD;
  const cost = isFree ? 0 : FIXED_SHIPPING_COST;
  
  return {
    cost,
    isFree,
    threshold: FREE_SHIPPING_THRESHOLD
  };
};

/**
 * Calculate total order amount including shipping
 * @param subtotal - The subtotal amount
 * @returns Total amount including shipping
 */
export const calculateTotalWithShipping = (subtotal: number): number => {
  const shipping = calculateShipping(subtotal);
  return subtotal + shipping.cost;
};

/**
 * Get shipping display text
 * @param orderTotal - The total amount of the order
 * @returns Display text for shipping cost
 */
export const getShippingDisplayText = (orderTotal: number): string => {
  const shipping = calculateShipping(orderTotal);
  return shipping.isFree ? 'Free' : `$${shipping.cost}`;
};

/**
 * Get shipping description text
 * @param orderTotal - The total amount of the order
 * @returns Description text for shipping
 */
export const getShippingDescription = (orderTotal: number): string => {
  const shipping = calculateShipping(orderTotal);
  const remaining = shipping.threshold - orderTotal;
  
  if (shipping.isFree) {
    return 'Free shipping on orders over $500';
  } else {
    return `Add $${remaining.toFixed(2)} more for free shipping`;
  }
};
