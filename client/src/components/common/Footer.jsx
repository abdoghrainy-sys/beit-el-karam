import React from 'react';
import { Phone, MapPin, Clock, MessageCircle } from 'lucide-react';

export function Footer({ onNavigate }) {
  const phone = import.meta.env.VITE_RESTAURANT_PHONE || '01141857599';
  const phoneTel = import.meta.env.VITE_RESTAURANT_TEL || 'tel:+201141857599';
  const whatsappUrl = import.meta.env.VITE_WHATSAPP_URL || 'https://wa.me/201141857599';
  const address = import.meta.env.VITE_RESTAURANT_ADDRESS || 'التجمع الخامس، شارع التسعين، القاهرة الجديدة';

  return (
    <footer
      style={{
        backgroundColor: 'var(--bg-secondary)',
        borderTop: '1px solid var(--border)',
        padding: '48px 0 32px',
        marginTop: '64px'
      }}
    >
      <div className="container">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: '32px',
            marginBottom: '36px'
          }}
        >
          {/* Column 1: Brand */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
              <span style={{ fontSize: '2rem' }}>🍲</span>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 900, color: 'var(--accent)' }}>بيت الكرم</h2>
            </div>
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6, fontSize: '0.95rem', marginBottom: '16px' }}>
              مطعم مصري تراثي يقدم أشهى وأطيب الوجبات البلدي من الفطار والمشويات إلى الطواجن الفخارية والكشري، بطعم زمان وكرم الضيافة الأصيل.
            </p>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '16px', color: 'var(--text-primary)' }}>
              روابط سريعة
            </h3>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.95rem' }}>
              <li>
                <span onClick={() => onNavigate('home')} style={{ cursor: 'pointer', color: 'var(--text-secondary)' }}>
                  الرئيسية
                </span>
              </li>
              <li>
                <span onClick={() => onNavigate('menu')} style={{ cursor: 'pointer', color: 'var(--text-secondary)' }}>
                  قائمة الطعام (المنيو)
                </span>
              </li>
              <li>
                <span onClick={() => onNavigate('reservation')} style={{ cursor: 'pointer', color: 'var(--text-secondary)' }}>
                  حجز طاولة مسبق
                </span>
              </li>
              <li>
                <span onClick={() => onNavigate('cart')} style={{ cursor: 'pointer', color: 'var(--text-secondary)' }}>
                  سلة المشتريات والطلب
                </span>
              </li>
            </ul>
          </div>

          {/* Column 3: Contact & Info */}
          <div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '16px', color: 'var(--text-primary)' }}>
              معلومات التواصل والعنوان
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.95rem', color: 'var(--text-secondary)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <MapPin size={18} color="var(--accent)" />
                <span>{address}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Phone size={18} color="var(--accent)" />
                <a href={phoneTel} style={{ fontWeight: 700, color: 'var(--accent)' }}>
                  {phone} (اتصال فوري)
                </a>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <MessageCircle size={18} color="#25d366" />
                <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" style={{ fontWeight: 700, color: '#25d366' }}>
                  محادثة واتساب مباشرة
                </a>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Clock size={18} color="var(--accent-gold)" />
                <span>يومياً: ٩:٠٠ ص حتى ٢:٠٠ ص</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom copyright */}
        <div
          style={{
            borderTop: '1px solid var(--border)',
            paddingTop: '20px',
            textAlign: 'center',
            fontSize: '0.85rem',
            color: 'var(--text-muted)'
          }}
        >
          جميع الحقوق محفوظة © {new Date().getFullYear()} مطعم بيت الكرم (Beit El Karam).
        </div>
      </div>
    </footer>
  );
}
