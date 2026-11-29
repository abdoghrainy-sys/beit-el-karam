const db = require('../config/db');
const { isValidEgyptianPhone } = require('../utils/validators');

const VALID_STATUSES = ['جديد', 'بيتحضر', 'في الطريق', 'اتسلم', 'ملغي'];

/**
 * @route   POST /api/orders
 * @desc    Create a new order with items using a DATABASE TRANSACTION
 * @access  Public (Guest or Authenticated User)
 */
async function createOrder(req, res, next) {
  const client = await db.getClient();

  try {
    const {
      customer_name,
      customer_phone,
      order_type,
      delivery_address,
      items,
      notes
    } = req.body;

    // 1. Validation
    if (!customer_name || typeof customer_name !== 'string' || customer_name.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: 'الرجاء إدخال اسم العميل بشكل صحيح'
      });
    }

    if (!isValidEgyptianPhone(customer_phone)) {
      return res.status(400).json({
        success: false,
        message: 'رقم الهاتف المصري غير صحيح. يجب أن يتكون من 11 رقماً ويبدأ بـ 010 أو 011 أو 012 أو 015'
      });
    }

    if (!order_type || !['delivery', 'pickup'].includes(order_type)) {
      return res.status(400).json({
        success: false,
        message: 'نوع الطلب غير صالح. يجب اختيار إما توصيل (delivery) أو استلام من المطعم (pickup)'
      });
    }

    if (order_type === 'delivery' && (!delivery_address || delivery_address.trim().length < 5)) {
      return res.status(400).json({
        success: false,
        message: 'الرجاء إدخال عنوان التوصيل بالتفصيل'
      });
    }

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'سلة المشتريات فارغة، يرجى إضافة وجبة واحدة على الأقل'
      });
    }

    // Determine user ID if authenticated
    const userId = req.user ? req.user.id : null;

    // 2. BEGIN DATABASE TRANSACTION
    await client.query('BEGIN');

    // 3. Verify items in DB and calculate accurate server-side prices
    let calculatedTotal = 0;
    const validatedOrderItems = [];

    for (const item of items) {
      const quantity = parseInt(item.quantity, 10);
      if (!item.menu_item_id || isNaN(quantity) || quantity <= 0) {
        await client.query('ROLLBACK');
        return res.status(400).json({
          success: false,
          message: 'بيانات الصنف أو الكمية غير صالحة'
        });
      }

      const itemRes = await client.query(
        'SELECT id, name_ar, price, is_available FROM menu_items WHERE id = $1',
        [item.menu_item_id]
      );

      if (itemRes.rows.length === 0) {
        await client.query('ROLLBACK');
        return res.status(404).json({
          success: false,
          message: `الوجبة رقم ${item.menu_item_id} غير موجودة في المنيو`
        });
      }

      const menuItem = itemRes.rows[0];

      if (!menuItem.is_available) {
        await client.query('ROLLBACK');
        return res.status(400).json({
          success: false,
          message: `نعتذر، وجبة "${menuItem.name_ar}" غير متوفرة حالياً في المطبخ`
        });
      }

      const unitPrice = parseFloat(menuItem.price);
      const subtotal = unitPrice * quantity;
      calculatedTotal += subtotal;

      validatedOrderItems.push({
        menu_item_id: menuItem.id,
        quantity,
        unit_price: unitPrice,
        subtotal
      });
    }

    // 4. Insert into 'orders' table
    const orderInsertResult = await client.query(
      `INSERT INTO orders (user_id, customer_name, customer_phone, order_type, delivery_address, total_price, status, notes)
       VALUES ($1, $2, $3, $4, $5, $6, 'جديد', $7)
       RETURNING id, user_id, customer_name, customer_phone, order_type, delivery_address, total_price, status, notes, created_at`,
      [
        userId,
        customer_name.trim(),
        customer_phone.trim(),
        order_type,
        order_type === 'delivery' ? delivery_address.trim() : null,
        calculatedTotal,
        notes ? notes.trim() : null
      ]
    );

    const createdOrder = orderInsertResult.rows[0];

    // 5. Insert each line item into 'order_items' table
    for (const orderItem of validatedOrderItems) {
      await client.query(
        `INSERT INTO order_items (order_id, menu_item_id, quantity, unit_price, subtotal)
         VALUES ($1, $2, $3, $4, $5)`,
        [
          createdOrder.id,
          orderItem.menu_item_id,
          orderItem.quantity,
          orderItem.unit_price,
          orderItem.subtotal
        ]
      );
    }

    // 6. COMMIT TRANSACTION
    await client.query('COMMIT');

    res.status(201).json({
      success: true,
      message: 'تم استلام طلبك بنجاح في بيت الكرم وجاري إعداده!',
      orderId: createdOrder.id,
      data: {
        ...createdOrder,
        items: validatedOrderItems
      }
    });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
}

/**
 * @route   GET /api/orders
 * @desc    Get orders (Admin views all, Customer views their own)
 * @access  Private
 */
async function getOrders(req, res, next) {
  try {
    const { status } = req.query;
    let sql = `
      SELECT id, user_id, customer_name, customer_phone, order_type,
             delivery_address, total_price, status, notes, created_at, updated_at
      FROM orders
      WHERE 1=1
    `;
    const params = [];

    // If not admin, only see own orders
    if (req.user.role !== 'admin') {
      params.push(req.user.id);
      sql += ` AND user_id = $${params.length}`;
    }

    if (status) {
      params.push(status);
      sql += ` AND status = $${params.length}`;
    }

    sql += ' ORDER BY created_at DESC';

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
 * @route   GET /api/orders/:id
 * @desc    Get single order details with its items
 * @access  Private or Guest with phone match
 */
async function getOrderById(req, res, next) {
  try {
    const { id } = req.params;

    const orderResult = await db.query('SELECT * FROM orders WHERE id = $1', [id]);
    if (orderResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'الطلب غير موجود'
      });
    }

    const order = orderResult.rows[0];

    // Access control: Admin or the customer who made the order
    if (req.user && req.user.role !== 'admin' && order.user_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'غير مصرح لك بعرض تفاصيل هذا الطلب'
      });
    }

    const itemsResult = await db.query(
      `SELECT oi.id, oi.menu_item_id, oi.quantity, oi.unit_price, oi.subtotal,
              m.name_ar, m.image_url
       FROM order_items oi
       JOIN menu_items m ON oi.menu_item_id = m.id
       WHERE oi.order_id = $1`,
      [id]
    );

    res.status(200).json({
      success: true,
      data: {
        ...order,
        items: itemsResult.rows
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * @route   PATCH /api/orders/:id/status
 * @desc    Update order status
 * @access  Private (Admin Only)
 */
async function updateOrderStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status || !VALID_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `حالة الطلب غير صالحة. الحالات المقبولة هي: ${VALID_STATUSES.join('، ')}`
      });
    }

    const result = await db.query(
      `UPDATE orders 
       SET status = $1, updated_at = CURRENT_TIMESTAMP
       WHERE id = $2
       RETURNING *`,
      [status, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'الطلب المراد تحديث حالته غير موجود'
      });
    }

    res.status(200).json({
      success: true,
      message: `تم تحديث حالة الطلب إلى "${status}" بنجاح`,
      data: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createOrder,
  getOrders,
  getOrderById,
  updateOrderStatus
};
