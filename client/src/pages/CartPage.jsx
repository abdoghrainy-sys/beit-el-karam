import React from 'react';
import { Trash2, Plus, Minus, ArrowLeft, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../utils/formatters';

export function CartPage({ onNavigate }) {
  const { items, itemsCount, subtotal, updateQuantity, removeItem, clearCart } = useCart();

  if (items.length === 0) {
    return (
      <div className="container" style={{ padding: '80px 16px', textAlign: 'center' }}>
        <div style={{ maxWidth: '450px', margin: '0 auto' }}>
          <div
            style={{
              width: '80px',
              height: '80px',
              borderRadius: '50%',
              backgroundColor: 'var(--bg-muted)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 20px',
              color: 'var(--text-muted)'
            }}
          >
            <ShoppingBag size={40} />
          </div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '8px' }}>سلة المشتريات فارغة</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '24px', fontSize: '0.95rem' }}>
            لم تقم بإضافة أي وجبات بعد. تصفح منيو بيت الكرم الشهي واختر ما يروق لك!
          </p>
          <button onClick={() => onNavigate('menu')} className="btn btn-primary" style={{ padding: '12px 28px' }}>
            <span>تصفح قائمة الطعام الآن</span>
            <ArrowLeft size={18} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '32px 16px 60px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--text-primary)' }}>
            سلة المشتريات ({itemsCount} وجبات)
          </h1>
          <p className="subheading">راجع طلباتك قبل المتابعة لإتمام الطلب</p>
        </div>
        <button onClick={clearCart} className="btn btn-secondary btn-sm" style={{ color: 'var(--status-cancel)' }}>
          <Trash2 size={16} />
          <span>تفريغ السلة</span>
        </button>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '32px',
          alignItems: 'start'
        }}
      >
        {/* Items List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {items.map(item => (
            <div
              key={item.id}
              className="card"
              style={{
                padding: '16px',
                display: 'flex',
                alignItems: 'center',
                gap: '16px'
              }}
            >
              <img
                src={item.image_url}
                alt={item.name_ar}
                style={{
                  width: '80px',
                  height: '80px',
                  borderRadius: 'var(--radius-md)',
                  objectFit: 'cover',
                  flexShrink: 0
                }}
              />

              <div style={{ flex: 1, minWidth: 0 }}>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 800, marginBottom: '4px' }}>
                  {item.name_ar}
                </h3>
                <span style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--accent)' }}>
                  {formatPrice(item.price)}
                </span>
              </div>

              {/* Quantity Stepper */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button
                  onClick={() => updateQuantity(item.id, item.quantity - 1)}
                  className="btn btn-secondary btn-icon"
                  style={{ width: '32px', height: '32px' }}
                >
                  <Minus size={14} />
                </button>
                <span style={{ fontWeight: 800, minWidth: '20px', textAlign: 'center' }}>
                  {item.quantity}
                </span>
                <button
                  onClick={() => updateQuantity(item.id, item.quantity + 1)}
                  className="btn btn-secondary btn-icon"
                  style={{ width: '32px', height: '32px' }}
                >
                  <Plus size={14} />
                </button>
              </div>

              {/* Remove button */}
              <button
                onClick={() => removeItem(item.id)}
                className="btn btn-secondary btn-icon"
                style={{ width: '32px', height: '32px', color: 'var(--text-muted)' }}
                title="حذف الوجبة"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>

        {/* Order Summary Box */}
        <div className="card" style={{ padding: '24px' }}>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '18px', borderBottom: '1px solid var(--border)', paddingBottom: '12px' }}>
            ملخص الحساب
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px', fontSize: '0.95rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>المجموع الفرعي:</span>
              <span style={{ fontWeight: 800 }}>{formatPrice(subtotal)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>خدمة التوصيل التقريبية:</span>
              <span style={{ color: 'var(--text-muted)' }}>تُحدد في صفحة الدفع</span>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderTop: '2px dashed var(--border)',
              paddingTop: '16px',
              marginBottom: '24px'
            }}
          >
            <span style={{ fontSize: '1.1rem', fontWeight: 800 }}>الإجمالي المبدئي:</span>
            <span style={{ fontSize: '1.4rem', fontWeight: 900, color: 'var(--accent)' }}>
              {formatPrice(subtotal)}
            </span>
          </div>

          <button
            onClick={() => onNavigate('checkout')}
            className="btn btn-primary"
            style={{ width: '100%', padding: '14px', fontSize: '1.05rem' }}
          >
            <span>متابعة إتمام الطلب</span>
            <ArrowLeft size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
