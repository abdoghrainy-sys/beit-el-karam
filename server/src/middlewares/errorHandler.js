/**
 * Global Error Handling Middleware
 * Ensures every error returns clean, predictable JSON to the client.
 */
function errorHandler(err, req, res, next) {
  console.error('💥 [Server Error]:', err);

  const statusCode = res.statusCode !== 200 ? res.statusCode : 500;
  
  res.status(statusCode).json({
    success: false,
    message: err.message || 'حدث خطأ في الخادم (Internal Server Error)',
    stack: process.env.NODE_ENV === 'production' ? null : err.stack
  });
}

/**
 * 404 Route Not Found Handler
 */
function notFoundHandler(req, res, next) {
  res.status(404).json({
    success: false,
    message: `المسار المطلوب غير موجود: ${req.originalUrl}`
  });
}

module.exports = {
  errorHandler,
  notFoundHandler
};
