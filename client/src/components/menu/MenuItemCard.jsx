import React from 'react';
import { Plus, Check } from 'lucide-react';
import { formatPrice } from '../../utils/formatters';
import { useCart } from '../../context/CartContext';

export function MenuItemCard({ item, onClick }) {
  const { addItem, items } = useCart();
  const inCart = items.find(i => i.id === item.id);

  const handleQuickAdd = (e) => {
    e.stopPropagation();
    addItem(item, 1);
  };

  return (
    <div
      className="card"
      onClick={() => onClick(item)}
      style={{
        cursor: 'pointer',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        position: 'relative'
      }}
    >
      {/* Dish Image */}
      <div style={{ position: 'relative', width: '100%', height: '180px', overflow: 'hidden' }}>
        <img
          src={item.image_url}
          alt={item.name_ar}
          loading="lazy"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transition: 'transform 0.3s ease'
          }}
          onError={(e) => {
            e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80';
          }}
        />
        {/* Category Badge */}
        {item.category_name_ar && (
          <span
            style={{
              position: 'absolute',
              top: '10px',
              right: '10px',
              backgroundColor: 'rgba(0, 0, 0, 0.65)',
              color: '#ffffff',
              padding: '3px 8px',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.75rem',
              fontWeight: 700,
              backdropFilter: 'blur(4px)'
            }}
          >
            {item.category_name_ar}
          </span>
        )}

        {/* In-Cart Indicator */}
        {inCart && (
          <span
            style={{
              position: 'absolute',
              top: '10px',
              left: '10px',
              backgroundColor: 'var(--accent)',
              color: '#ffffff',
              padding: '3px 8px',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.75rem',
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            <Check size={12} />
            في السلة ({inCart.quantity})
          </span>
        )}
      </div>

      {/* Content */}
      <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', flex: 1 }}>
        <h3 style={{ fontSize: '1.05rem', fontWeight: 800, marginBottom: '6px', color: 'var(--text-primary)' }}>
          {item.name_ar}
        </h3>
        
        <p
          style={{
            color: 'var(--text-secondary)',
            fontSize: '0.85rem',
            lineHeight: 1.5,
            marginBottom: '16px',
            flex: 1,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden'
          }}
        >
          {item.description_ar}
        </p>

        {/* Footer: Price & Add Button */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto' }}>
          <div>
            <span style={{ fontSize: '1.15rem', fontWeight: 900, color: 'var(--accent)' }}>
              {formatPrice(item.price)}
            </span>
          </div>

          <button
            onClick={handleQuickAdd}
            className="btn btn-primary btn-sm"
            style={{ borderRadius: 'var(--radius-full)', padding: '6px 14px' }}
            title="إضافة سريعة إلى السلة"
          >
            <Plus size={16} />
            <span>إضافة</span>
          </button>
        </div>
      </div>
    </div>
  );
}
