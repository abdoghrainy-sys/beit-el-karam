const db = require('../config/db');
const { isValidEgyptianPhone, isValidDate, isValidTime } = require('../utils/validators');

const VALID_RESERVATION_STATUSES = ['معلق', 'مؤكد', 'مكتمل', 'ملغي'];

/**
 * @route   POST /api/reservations
 * @desc    Create a new table reservation
 * @access  Public (Guest or Authenticated User)
 */
async function createReservation(req, res, next) {
  try {
    const {
      customer_name,
      customer_phone,
      reservation_date,
      reservation_time,
      guest_count,
      special_requests
    } = req.body;

    // 1. Validation
    if (!customer_name || typeof customer_name !== 'string' || customer_name.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: 'الرجاء إدخال اسم صاحب الحجز'
      });
    }

    if (!isValidEgyptianPhone(customer_phone)) {
      return res.status(400).json({
        success: false,
        message: 'رقم الهاتف المصري غير صحيح. يجب أن يتكون من 11 رقماً ويبدأ بـ 010 أو 011 أو 012 أو 015'
      });
    }

    if (!isValidDate(reservation_date)) {
      return res.status(400).json({
        success: false,
        message: 'تاريخ الحجز غير صحيح (الصيغة المطلوبة: YYYY-MM-DD)'
      });
    }

    if (!isValidTime(reservation_time)) {
      return res.status(400).json({
        success: false,
        message: 'وقت الحجز غير صحيح (الصيغة المطلوبة: HH:MM)'
      });
    }

    const count = parseInt(guest_count, 10);
    if (isNaN(count) || count < 1 || count > 50) {
      return res.status(400).json({
        success: false,
        message: 'عدد الأفراد يجب أن يكون بين 1 و 50 فرداً'
      });
    }

    const userId = req.user ? req.user.id : null;

    // 2. Insert reservation using parameterized SQL
    const result = await db.query(
      `INSERT INTO reservations (user_id, customer_name, customer_phone, reservation_date, reservation_time, guest_count, status, special_requests)
       VALUES ($1, $2, $3, $4, $5, $6, 'معلق', $7)
       RETURNING *`,
      [
        userId,
        customer_name.trim(),
        customer_phone.trim(),
        reservation_date,
        reservation_time,
        count,
        special_requests ? special_requests.trim() : null
      ]
    );

    res.status(201).json({
      success: true,
      message: 'تم تسجيل طلب حجز الطاولة بنجاح! سنتواصل معكم لتأكيد الحجز.',
      data: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
}

/**
 * @route   GET /api/reservations
 * @desc    Get reservations (Admin views all, Customer views their own)
 * @access  Private
 */
async function getReservations(req, res, next) {
  try {
    const { date, status } = req.query;
    let sql = 'SELECT * FROM reservations WHERE 1=1';
    const params = [];

    // Non-admin can only view their own reservations
    if (req.user.role !== 'admin') {
      params.push(req.user.id);
      sql += ` AND user_id = $${params.length}`;
    }

    if (date) {
      params.push(date);
      sql += ` AND reservation_date = $${params.length}`;
    }

    if (status) {
      params.push(status);
      sql += ` AND status = $${params.length}`;
    }

    sql += ' ORDER BY reservation_date DESC, reservation_time DESC';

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
 * @route   PATCH /api/reservations/:id/status
 * @desc    Update reservation status (معلق / مؤكد / مكتمل / ملغي)
 * @access  Private (Admin Only)
 */
async function updateReservationStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status || !VALID_RESERVATION_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `حالة الحجز غير صالحة. الحالات المقبولة هي: ${VALID_RESERVATION_STATUSES.join('، ')}`
      });
    }

    const result = await db.query(
      `UPDATE reservations
       SET status = $1
       WHERE id = $2
       RETURNING *`,
      [status, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'طلب الحجز غير موجود'
      });
    }

    res.status(200).json({
      success: true,
      message: `تم تحديث حالة الحجز إلى "${status}" بنجاح`,
      data: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createReservation,
  getReservations,
  updateReservationStatus
};
