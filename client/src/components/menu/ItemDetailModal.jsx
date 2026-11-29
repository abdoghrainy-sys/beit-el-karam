import React, { useState } from 'react';
import { X, Plus, Minus, ShoppingBag } from 'lucide-react';
import { formatPrice } from '../../utils/formatters';
import { useCart } from '../../context/CartContext';

export function ItemDetailModal({ item, onClose }) {
  const [quantity, setQuantity] = useState(1);
  const { addItem } = useCart();

  if (!item) return null;

  const handleAddToCart = () => {
    addItem(item, quantity);
    onClose();
  };

  const totalPrice = parseFloat(item.price) * quantity;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.65)',
        backdropFilter: 'blur(5px)',
        zIndex: 1100,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px'
      }}
      onClick={onClose}
    >
      <div
        className="card"
        style={{
          width: '100%',
          maxWidth: '500px',
          maxHeight: '90vh',
          overflowY: 'auto',
          backgroundColor: 'var(--bg-card)',
          borderRadius: 'var(--radius-lg)',
          position: 'relative'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="btn btn-secondary btn-icon"
          style={{
            position: 'absolute',
            top: '12px',
            left: '12px',
            zIndex: 10,
            width: '36px',
            height: '36px',
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            color: '#ffffff',
            border: 'none'
          }}
        >
          <X size={20} />
        </button>

        {/* Modal Image */}
        <div style={{ width: '100%', height: '240px', position: 'relative' }}>
          <img
            src={item.image_url}
            alt={item.name_ar}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
          {item.category_name_ar && (
            <span
              style={{
                position: 'absolute',
                bottom: '12px',
                right: '12px',
                backgroundColor: 'var(--accent)',
                color: '#ffffff',
                padding: '4px 10px',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.8rem',
                fontWeight: 700
              }}
            >
              {item.category_name_ar}
            </span>
          )}
        </div>

        {/* Modal Details */}
        <div style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 900, color: 'var(--text-primary)' }}>
              {item.name_ar}
            </h2>
            <span style={{ fontSize: '1.3rem', fontWeight: 900, color: 'var(--accent)' }}>
              {formatPrice(item.price)}
            </span>
          </div>

          <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6, fontSize: '0.95rem', marginBottom: '24px' }}>
            {item.description_ar}
          </p>

          {/* Quantity Selector */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '12px 16px',
              backgroundColor: 'var(--bg-muted)',
              borderRadius: 'var(--radius-md)',
              marginBottom: '24px'
            }}
          >
            <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>الكمية المطلوبة:</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <button
                onClick={() => setQuantity(q => Math.max(1, q - 1))}
                className="btn btn-secondary btn-icon"
                style={{ width: '34px', height: '34px' }}
                disabled={quantity <= 1}
              >
                <Minus size={16} />
              </button>
              <span style={{ fontSize: '1.2rem', fontWeight: 900, minWidth: '24px', textAlign: 'center' }}>
                {quantity}
              </span>
              <button
                onClick={() => setQuantity(q => q + 1)}
                className="btn btn-secondary btn-icon"
                style={{ width: '34px', height: '34px' }}
              >
                <Plus size={16} />
              </button>
            </div>
          </div>

          {/* Add to Cart Button */}
          <button
            onClick={handleAddToCart}
            className="btn btn-primary"
            style={{ width: '100%', padding: '14px', fontSize: '1.05rem' }}
          >
            <ShoppingBag size={20} />
            <span>إضافة إلى السلة ({formatPrice(totalPrice)})</span>
          </button>
        </div>
      </div>
    </div>
  );
}
