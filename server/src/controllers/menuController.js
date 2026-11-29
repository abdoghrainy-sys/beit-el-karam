const db = require('../config/db');

/**
 * @route   GET /api/menu
 * @desc    Get all menu items with optional category filtering and search
 * @access  Public
 */
async function getMenuItems(req, res, next) {
  try {
    const { category_id, is_available, search } = req.query;

    let sql = `
      SELECT m.id, m.category_id, m.name_ar, m.name_en, m.description_ar, 
             m.price, m.image_url, m.is_available, m.created_at,
             c.name_ar AS category_name_ar, c.slug AS category_slug
      FROM menu_items m
      JOIN categories c ON m.category_id = c.id
      WHERE 1=1
    `;
    const params = [];

    if (category_id) {
      params.push(parseInt(category_id, 10));
      sql += ` AND m.category_id = $${params.length}`;
    }

    if (is_available !== undefined) {
      params.push(is_available === 'true');
      sql += ` AND m.is_available = $${params.length}`;
    }

    if (search && search.trim()) {
      params.push(`%${search.trim()}%`);
      sql += ` AND (m.name_ar ILIKE $${params.length} OR m.description_ar ILIKE $${params.length})`;
    }

    sql += ' ORDER BY m.category_id ASC, m.id ASC';

    const result = await db.query(sql, params);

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
 * @route   GET /api/menu/:id
 * @desc    Get single menu item details
 * @access  Public
 */
async function getMenuItemById(req, res, next) {
  try {
    const { id } = req.params;

    const result = await db.query(
      `SELECT m.*, c.name_ar AS category_name_ar, c.slug AS category_slug
       FROM menu_items m
       JOIN categories c ON m.category_id = c.id
       WHERE m.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'الوجبة المطلوبة غير موجودة'
      });
    }

    res.status(200).json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
}

/**
 * @route   POST /api/menu
 * @desc    Create a new menu item
 * @access  Private (Admin Only)
 */
async function createMenuItem(req, res, next) {
  try {
    const { category_id, name_ar, name_en, description_ar, price, image_url, is_available } = req.body;

    // Validation
    if (!category_id || !name_ar || !description_ar || price === undefined || !image_url) {
      return res.status(400).json({
        success: false,
        message: 'الرجاء توفير جميع الحقول المطلوبة: القسم، الاسم، الوصف، السعر، ورابط الصورة'
      });
    }

    const numericPrice = parseFloat(price);
    if (isNaN(numericPrice) || numericPrice < 0) {
      return res.status(400).json({
        success: false,
        message: 'يجب أن يكون السعر رقماً موجباً'
      });
    }

    // Verify category exists
    const categoryCheck = await db.query('SELECT id FROM categories WHERE id = $1', [category_id]);
    if (categoryCheck.rows.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'القسم المحدد غير موجود'
      });
    }

    const result = await db.query(
      `INSERT INTO menu_items (category_id, name_ar, name_en, description_ar, price, image_url, is_available)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [
        category_id,
        name_ar.trim(),
        name_en ? name_en.trim() : null,
        description_ar.trim(),
        numericPrice,
        image_url.trim(),
        is_available !== undefined ? Boolean(is_available) : true
      ]
    );

    res.status(201).json({
      success: true,
      message: 'تمت إضافة الوجبة بنجاح إلى المنيو',
      data: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
}

/**
 * @route   PUT /api/menu/:id
 * @desc    Update an existing menu item
 * @access  Private (Admin Only)
 */
async function updateMenuItem(req, res, next) {
  try {
    const { id } = req.params;
    const { category_id, name_ar, name_en, description_ar, price, image_url, is_available } = req.body;

    // Check if item exists
    const check = await db.query('SELECT * FROM menu_items WHERE id = $1', [id]);
    if (check.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'الوجبة المراد تعديلها غير موجودة'
      });
    }

    const current = check.rows[0];

    const updatedCategoryId = category_id !== undefined ? category_id : current.category_id;
    const updatedNameAr = name_ar !== undefined ? name_ar.trim() : current.name_ar;
    const updatedNameEn = name_en !== undefined ? name_en.trim() : current.name_en;
    const updatedDesc = description_ar !== undefined ? description_ar.trim() : current.description_ar;
    const updatedPrice = price !== undefined ? parseFloat(price) : current.price;
    const updatedImage = image_url !== undefined ? image_url.trim() : current.image_url;
    const updatedAvailable = is_available !== undefined ? Boolean(is_available) : current.is_available;

    if (isNaN(updatedPrice) || updatedPrice < 0) {
      return res.status(400).json({
        success: false,
        message: 'يجب أن يكون السعر رقماً موجباً'
      });
    }

    const result = await db.query(
      `UPDATE menu_items
       SET category_id = $1, name_ar = $2, name_en = $3, description_ar = $4,
           price = $5, image_url = $6, is_available = $7, updated_at = CURRENT_TIMESTAMP
       WHERE id = $8
       RETURNING *`,
      [updatedCategoryId, updatedNameAr, updatedNameEn, updatedDesc, updatedPrice, updatedImage, updatedAvailable, id]
    );

    res.status(200).json({
      success: true,
      message: 'تم تحديث بيانات الوجبة بنجاح',
      data: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
}

/**
 * @route   DELETE /api/menu/:id
 * @desc    Delete a menu item
 * @access  Private (Admin Only)
 */
async function deleteMenuItem(req, res, next) {
  try {
    const { id } = req.params;

    // Check if item was ever ordered
    const orderCheck = await db.query('SELECT id FROM order_items WHERE menu_item_id = $1 LIMIT 1', [id]);
    if (orderCheck.rows.length > 0) {
      // Instead of hard deleting, recommend deactivating
      return res.status(400).json({
        success: false,
        message: 'لا يمكن حذف هذا الطبق لوجود طلبات سابقة معتمدة عليه. يمكنك بدلاً من ذلك تغيير حالة التوفر (is_available = false)'
      });
    }

    const result = await db.query('DELETE FROM menu_items WHERE id = $1 RETURNING id, name_ar', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'الوجبة المراد حذفها غير موجودة'
      });
    }

    res.status(200).json({
      success: true,
      message: `تم حذف الوجبة "${result.rows[0].name_ar}" بنجاح`,
      deletedId: result.rows[0].id
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getMenuItems,
  getMenuItemById,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem
};
