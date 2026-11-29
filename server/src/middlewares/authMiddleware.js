const jwt = require('jsonwebtoken');
const db = require('../config/db');

/**
 * Protect middleware:
 * Requires valid JWT Bearer token in the 'Authorization' header.
 */
async function protect(req, res, next) {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'غير مصرح بالدخول، يرجى تسجيل الدخول أولاً (No token provided)'
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret');

    // Query user using parameterized SQL
    const result = await db.query(
      'SELECT id, name, email, phone, role, created_at FROM users WHERE id = $1',
      [decoded.id]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'المستخدم صاحب هذا الحساب لم يعد موجوداً'
      });
    }

    req.user = result.rows[0];
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'رمز الدخول غير صالح أو انتهت صلاحيته (Invalid or expired token)'
    });
  }
}

/**
 * Optional Auth middleware:
 * If token is provided, decodes and attaches user to req.user.
 * If no token is provided, allows request to proceed as a guest (req.user = null).
 */
async function optionalAuth(req, res, next) {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    req.user = null;
    return next();
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret');
    const result = await db.query(
      'SELECT id, name, email, phone, role FROM users WHERE id = $1',
      [decoded.id]
    );

    req.user = result.rows.length > 0 ? result.rows[0] : null;
  } catch (error) {
    req.user = null;
  }

  next();
}

/**
 * Admin Only middleware:
 * Must be preceded by 'protect'. Checks if req.user has 'admin' role.
 */
function adminOnly(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'هذا الإجراء مخصص لمدير المطعم فقط (Admin access required)'
    });
  }
  next();
}

module.exports = {
  protect,
  optionalAuth,
  adminOnly
};
