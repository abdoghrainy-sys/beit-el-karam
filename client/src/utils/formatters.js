/**
 * Formatting and Helper Utilities for Beit El Karam (بيت الكرم)
 */

/**
 * Format price in Egyptian Pounds (EGP)
 * Example: 120 -> "120 ج.م"
 * @param {number|string} price 
 * @returns {string}
 */
export function formatPrice(price) {
  const num = parseFloat(price);
  if (isNaN(num)) return '0 ج.م';
  // Use Arabic locale number or clean number followed by ج.م
  return `${num.toLocaleString('ar-EG', { maximumFractionDigits: 2 })} ج.م`;
}

/**
 * Validate Egyptian mobile phone number:
 * 11 digits starting with 010, 011, 012, or 015
 * @param {string} phone 
 * @returns {boolean}
 */
export function isValidEgyptianPhone(phone) {
  if (!phone || typeof phone !== 'string') return false;
  const cleaned = phone.trim().replace(/[\s-]/g, '');
  return /^01[0125][0-9]{8}$/.test(cleaned);
}

/**
 * Format ISO date string into readable Arabic date
 * @param {string} dateStr 
 * @returns {string}
 */
export function formatDate(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleDateString('ar-EG', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}
