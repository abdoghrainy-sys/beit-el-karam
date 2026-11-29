import React, { useState } from 'react';
import { Truck, Store, CheckCircle, ArrowLeft, AlertCircle } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { formatPrice, isValidEgyptianPhone } from '../utils/formatters';

export function CheckoutPage({ onNavigate }) {
  const { items, subtotal, deliveryFee, clearCart } = useCart();
  const { user, isAuthenticated } = useAuth();

  const [orderType, setOrderType] = useState('delivery'); // 'delivery' or 'pickup'
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [address, setAddress] = useState('التجمع الخامس، شارع التسعين، فيلا 14');
  const [notes, setNotes] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [orderSuccess, setOrderSuccess] = useState(null);

  if (items.length === 0 && !orderSuccess) {
    onNavigate('cart');
    return null;
  }

  const finalTotal = orderType === 'delivery' ? subtotal + deliveryFee : subtotal;

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    setError(null);

    // Validation
    if (!name.trim()) {
      setError('الرجاء إدخال اسم العميل');
      return;
    }

    if (!isValidEgyptianPhone(phone)) {
      setError('رقم الهاتف المصري غير صحيح! يجب أن يتكون من 11 رقماً ويبدأ بـ 010 أو 011 أو 012 أو 015');
      return;
    }

    if (orderType === 'delivery' && (!address || address.trim().length < 5)) {
      setError('الرجاء إدخال عنوان التوصيل بالتفصيل');
      return;
    }

    setLoading(true);

    try {
      const orderData = {
        customer_name: name.trim(),
        customer_phone: phone.trim(),
        order_type: orderType,
        delivery_address: orderType === 'delivery' ? address.trim() : null,
        notes: notes.trim() || null,
        items: items.map(item => ({
          menu_item_id: item.id,
          quantity: item.quantity
        }))
      };

      const result = await api.orders.create(orderData);
      setOrderSuccess(result);
      clearCart();
    } catch (err) {
      setError(err.message || 'حدث خطأ أثناء إرسال الطلب');
    } finally {
      setLoading(false);
    }
  };

  // Success Confirmation Screen
  if (orderSuccess) {
    return (
      <div className="container" style={{ padding: '60px 16px', textAlign: 'center' }}>
        <div className="card" style={{ maxWidth: '520px', margin: '0 auto', padding: '40px 24px' }}>
          <div
            style={{
              width: '72px',
              height: '72px',
              borderRadius: '50%',
              backgroundColor: 'rgba(22, 163, 74, 0.12)',
              color: 'var(--status-done)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 20px'
            }}
          >
            <CheckCircle size={44} />
          </div>

          <h2 style={{ fontSize: '1.6rem', fontWeight: 900, marginBottom: '8px', color: 'var(--text-primary)' }}>
            تم استلام طلبك بنجاح!
          </h2>

          <p style={{ color: 'var(--text-secondary)', marginBottom: '24px', fontSize: '0.95rem', lineHeight: 1.6 }}>
            شكراً لطلبك من <strong>بيت الكرم</strong>. طلبك رقم{' '}
            <span style={{ fontWeight: 900, color: 'var(--accent)' }}>#{orderSuccess.orderId}</span> تم إرساله للمطبخ وحالته الآن:
            <span className="badge badge-جديد" style={{ margin: '0 6px' }}>جديد</span>
          </p>

          <div
            style={{
              backgroundColor: 'var(--bg-muted)',
              padding: '16px',
              borderRadius: 'var(--radius-md)',
              marginBottom: '28px',
              textAlign: 'right',
              fontSize: '0.9rem'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
              <span style={{ color: 'var(--text-muted)' }}>اسم العميل:</span>
              <span style={{ fontWeight: 700 }}>{name}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
              <span style={{ color: 'var(--text-muted)' }}>رقم الهاتف:</span>
              <span style={{ fontWeight: 700 }}>{phone}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
              <span style={{ color: 'var(--text-muted)' }}>نوع الطلب:</span>
              <span style={{ fontWeight: 700 }}>{orderType === 'delivery' ? 'توصيل للمنزل' : 'استلام من المطعم'}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border)', paddingTop: '8px', marginTop: '8px' }}>
              <span style={{ fontWeight: 800 }}>المبلغ المطلوب:</span>
              <span style={{ fontWeight: 900, color: 'var(--accent)' }}>{formatPrice(finalTotal)}</span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {isAuthenticated ? (
              <button
                onClick={() => onNavigate('orders')}
                className="btn btn-primary"
                style={{ width: '100%', padding: '12px' }}
              >
                <span>متابعة حالة الطلب في صفحة طلباتي</span>
                <ArrowLeft size={16} />
              </button>
            ) : (
              <button
                onClick={() => onNavigate('home')}
                className="btn btn-primary"
                style={{ width: '100%', padding: '12px' }}
              >
                <span>العودة للرئيسية</span>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '32px 16px 60px' }}>
      <div style={{ maxWidth: '650px', margin: '0 auto' }}>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 900, marginBottom: '8px', color: 'var(--text-primary)' }}>
          إتمام الطلب
        </h1>
        <p className="subheading" style={{ marginBottom: '24px' }}>
          أدخل بيانات التوصيل والتواصل لتأكيد طلبك من بيت الكرم
        </p>

        {error && (
          <div
            style={{
              padding: '14px',
              backgroundColor: 'var(--status-cancel-bg)',
              color: 'var(--status-cancel)',
              borderRadius: 'var(--radius-md)',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              marginBottom: '20px',
              fontSize: '0.9rem',
              fontWeight: 700
            }}
          >
            <AlertCircle size={20} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmitOrder}>
          {/* Order Type Toggle */}
          <div className="card" style={{ padding: '20px', marginBottom: '24px' }}>
            <label className="form-label">طريقة الاستلام:</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginTop: '8px' }}>
              <button
                type="button"
                onClick={() => setOrderType('delivery')}
                className={`btn ${orderType === 'delivery' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '12px' }}
              >
                <Truck size={18} />
                <span>توصيل للمنزل (+25 ج.م)</span>
              </button>
              <button
                type="button"
                onClick={() => setOrderType('pickup')}
                className={`btn ${orderType === 'pickup' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '12px' }}
              >
                <Store size={18} />
                <span>استلام من الفرع (مجاناً)</span>
              </button>
            </div>
          </div>

          {/* Customer Details */}
          <div className="card" style={{ padding: '24px', marginBottom: '24px' }}>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '16px' }}>
              بيانات العميل
            </h2>

            <div className="form-group">
              <label className="form-label">الاسم بالكامل *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="أحمد محمود..."
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                رقم الهاتف المصري (11 رقماً يبدأ بـ 010 أو 011 أو 012 أو 015) *
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="01141857599"
                className="form-input"
                dir="ltr"
                style={{ textAlign: 'right' }}
              />
              {phone && !isValidEgyptianPhone(phone) && (
                <span style={{ color: 'var(--status-cancel)', fontSize: '0.8rem', marginTop: '4px', display: 'block' }}>
                  ⚠️ يجب إدخال 11 رقماً مصرياً صالحاً
                </span>
              )}
            </div>

            {orderType === 'delivery' && (
              <div className="form-group">
                <label className="form-label">عنوان التوصيل بالتفصيل *</label>
                <textarea
                  required
                  rows="2"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="التجمع الخامس، شارع التسعين، عمارة، شقة..."
                  className="form-textarea"
                />
              </div>
            )}

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">ملاحظات على الطلب (اختياري)</label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="مثال: زيادة الدقة والصلصة الحارة، بدون بصل..."
                className="form-input"
              />
            </div>
          </div>

          {/* Summary & Submit */}
          <div className="card" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.95rem' }}>
              <span style={{ color: 'var(--text-secondary)' }}>المجموع الفرعي:</span>
              <span style={{ fontWeight: 700 }}>{formatPrice(subtotal)}</span>
            </div>

            {orderType === 'delivery' && (
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px', fontSize: '0.95rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>رسوم التوصيل:</span>
                <span style={{ fontWeight: 700 }}>{formatPrice(deliveryFee)}</span>
              </div>
            )}

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                borderTop: '1px solid var(--border)',
                paddingTop: '14px',
                marginBottom: '20px'
              }}
            >
              <span style={{ fontSize: '1.1rem', fontWeight: 800 }}>المجموع النهائي:</span>
              <span style={{ fontSize: '1.4rem', fontWeight: 900, color: 'var(--accent)' }}>
                {formatPrice(finalTotal)}
              </span>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary"
              style={{ width: '100%', padding: '14px', fontSize: '1.05rem' }}
            >
              {loading ? 'جاري تأكيد الطلب...' : `تأكيد الطلب الآن (${formatPrice(finalTotal)})`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
