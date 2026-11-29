const db = require('../config/db');

/**
 * @route   GET /api/categories
 * @desc    Get all menu categories
 * @access  Public
 */
async function getAllCategories(req, res, next) {
  try {
    const result = await db.query(
      'SELECT id, name_ar, name_en, slug, display_order, created_at FROM categories ORDER BY display_order ASC'
    );

    res.status(200).json({
      success: true,
      count: result.rows.length,
      data: result.rows
    });
  } catch (error) {
    next(error);
  }
}

/**
 * @route   GET /api/categories/:id
 * @desc    Get category by ID with its menu items
 * @access  Public
 */
async function getCategoryById(req, res, next) {
  try {
    const { id } = req.params;

    const categoryResult = await db.query(
      'SELECT id, name_ar, name_en, slug, display_order FROM categories WHERE id = $1',
      [id]
    );

    if (categoryResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'القسم المطلوب غير موجود'
      });
    }

    const itemsResult = await db.query(
      'SELECT * FROM menu_items WHERE category_id = $1 ORDER BY id ASC',
      [id]
    );

    res.status(200).json({
      success: true,
      data: {
        ...categoryResult.rows[0],
        items: itemsResult.rows
      }
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getAllCategories,
  getCategoryById
};
