/**
 * Shipping calculation utilities for server-side
 * Rules: Free shipping for orders over $500, $10 fixed fee for orders under $500
 */

const FREE_SHIPPING_THRESHOLD = 500;
const FIXED_SHIPPING_COST = 10;

/**
 * Calculate shipping cost based on order total
 * @param {number} orderTotal - The total amount of the order
 * @returns {Object} Shipping calculation object
 */
const calculateShipping = (orderTotal) => {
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
 * @param {number} subtotal - The subtotal amount
 * @returns {number} Total amount including shipping
 */
const calculateTotalWithShipping = (subtotal) => {
  const shipping = calculateShipping(subtotal);
  return subtotal + shipping.cost;
};

module.exports = {
  calculateShipping,
  calculateTotalWithShipping,
  FREE_SHIPPING_THRESHOLD,
  FIXED_SHIPPING_COST
};




