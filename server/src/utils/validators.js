/**
 * Validators for Beit El Karam (بيت الكرم)
 * Validates Egyptian phone numbers, emails, and input parameters.
 */

/**
 * Validates Egyptian mobile phone numbers:
 * Must be exactly 11 digits starting with:
 * - 010 (Vodafone Egypt)
 * - 011 (Etisalat Misr)
 * - 012 (Orange Egypt)
 * - 015 (WE Egypt)
 * 
 * @param {string} phone 
 * @returns {boolean}
 */
function isValidEgyptianPhone(phone) {
  if (!phone || typeof phone !== 'string') return false;
  const cleaned = phone.trim().replace(/[\s-]/g, '');
  const egyptianPhoneRegex = /^01[0125][0-9]{8}$/;
  return egyptianPhoneRegex.test(cleaned);
}

/**
 * Standard email validator
 * @param {string} email 
 * @returns {boolean}
 */
function isValidEmail(email) {
  if (!email || typeof email !== 'string') return false;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim().toLowerCase());
}

/**
 * Date validator (YYYY-MM-DD)
 * @param {string} dateString 
 * @returns {boolean}
 */
function isValidDate(dateString) {
  if (!dateString || typeof dateString !== 'string') return false;
  const regex = /^\d{4}-\d{2}-\d{2}$/;
  if (!regex.test(dateString)) return false;
  const date = new Date(dateString);
  return !isNaN(date.getTime());
}

/**
 * Time validator (HH:MM or HH:MM:SS)
 * @param {string} timeString 
 * @returns {boolean}
 */
function isValidTime(timeString) {
  if (!timeString || typeof timeString !== 'string') return false;
  const regex = /^([01]\d|2[0-3]):([0-5]\d)(:([0-5]\d))?$/;
  return regex.test(timeString);
}

module.exports = {
  isValidEgyptianPhone,
  isValidEmail,
  isValidDate,
  isValidTime
};
