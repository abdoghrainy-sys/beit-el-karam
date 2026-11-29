import React, { useState, useEffect } from 'react';
import { Utensils, Calendar, Phone, MessageCircle, MapPin, Clock, ArrowLeft, Star, Sparkles } from 'lucide-react';
import { api } from '../services/api';
import { MenuItemCard } from '../components/menu/MenuItemCard';
import { ItemDetailModal } from '../components/menu/ItemDetailModal';
import { LoadingSpinner, ErrorMessage } from '../components/common/LoadingSpinner';

export function HomePage({ onNavigate }) {
  const [featuredDishes, setFeaturedDishes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);

  const phone = import.meta.env.VITE_RESTAURANT_PHONE || '01141857599';
  const phoneTel = import.meta.env.VITE_RESTAURANT_TEL || 'tel:+201141857599';
  const whatsappUrl = import.meta.env.VITE_WHATSAPP_URL || 'https://wa.me/201141857599';
  const address = import.meta.env.VITE_RESTAURANT_ADDRESS || 'التجمع الخامس، شارع التسعين، القاهرة الجديدة';

  useEffect(() => {
    fetchFeatured();
  }, []);

  const fetchFeatured = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.menu.getAll();
      // Select 6 standout Egyptian dishes
      if (data.data) {
        setFeaturedDishes(data.data.slice(0, 6));
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {/* 1. HERO SECTION */}
      <section
        style={{
          position: 'relative',
          padding: '60px 0 80px',
          background: 'linear-gradient(135deg, rgba(194, 65, 12, 0.08) 0%, rgba(217, 119, 6, 0.04) 100%)',
          borderBottom: '1px solid var(--border)',
          overflow: 'hidden'
        }}
      >
        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ maxWidth: '680px', margin: '0 auto', textAlign: 'center' }}>
            {/* Pill */}
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 16px',
                backgroundColor: 'var(--bg-card)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-full)',
                fontSize: '0.85rem',
                fontWeight: 700,
                color: 'var(--accent)',
                marginBottom: '20px',
                boxShadow: 'var(--shadow-sm)'
              }}
            >
              <Sparkles size={16} />
              <span>أصالة النكهة المصرية وكرم الضيافة في التجمع الخامس</span>
            </div>

            <h1 className="heading-hero" style={{ marginBottom: '16px', color: 'var(--text-primary)' }}>
              أهلاً بكم في <span style={{ color: 'var(--accent)' }}>بيت الكرم</span>
            </h1>

            <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', lineHeight: 1.7, marginBottom: '32px' }}>
              من قلب المطبخ المصري الأصيل.. طواجن فخار سخنة بالسمن البلدي، كشري مخصوص بخلطة سرية، مشويات ضاني على الفحم، وفطار بلدي يشرف عيلتك وضيوفك.
            </p>

            {/* CTAs */}
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '16px' }}>
              <button
                onClick={() => onNavigate('menu')}
                className="btn btn-primary"
                style={{ padding: '14px 28px', fontSize: '1.05rem' }}
              >
                <Utensils size={20} />
                <span>اطلب أونلاين الآن</span>
                <ArrowLeft size={18} />
              </button>

              <button
                onClick={() => onNavigate('reservation')}
                className="btn btn-secondary"
                style={{ padding: '14px 28px', fontSize: '1.05rem' }}
              >
                <Calendar size={20} />
                <span>حجز طاولة بالمطعم</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. VALUE PROPOSITIONS */}
      <section style={{ padding: '40px 0', borderBottom: '1px solid var(--border)' }}>
        <div className="container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '20px',
              textAlign: 'center'
            }}
          >
            <div className="card" style={{ padding: '24px' }}>
              <span style={{ fontSize: '2.5rem', marginBottom: '8px', display: 'block' }}>🥩</span>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '4px' }}>لحوم بلدي طازجة</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>ذبح يومي معتمد ومتبل بخلطة بهارات الحاتي الشرقية</p>
            </div>

            <div className="card" style={{ padding: '24px' }}>
              <span style={{ fontSize: '2.5rem', marginBottom: '8px', display: 'block' }}>🏺</span>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '4px' }}>طواجن فخار بلدي</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>مطهوة ببطء في الفرن الحجري بالسمنة الفلاحي الأصلية</p>
            </div>

            <div className="card" style={{ padding: '24px' }}>
              <span style={{ fontSize: '2.5rem', marginBottom: '8px', display: 'block' }}>🛵</span>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '4px' }}>توصيل ساخن وسريع</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>يصلك الأكل في حرارة الفرن لجميع مناطق القاهرة الجديدة</p>
            </div>

            <div className="card" style={{ padding: '24px' }}>
              <span style={{ fontSize: '2.5rem', marginBottom: '8px', display: 'block' }}>✨</span>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '4px' }}>كرم الضيافة</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>جلسات عائلية مريحة وخدمة تليق بأهل الكرم</p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. FEATURED DISHES SECTION */}
      <section style={{ padding: '60px 0' }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '32px' }}>
            <div>
              <span style={{ color: 'var(--accent)', fontWeight: 800, fontSize: '0.9rem' }}>أطباق مميزة</span>
              <h2 className="heading-section">أشهر وجبات بيت الكرم</h2>
              <p className="subheading">أطباق يطلبها زبائننا باستمرار وحاصلة على أعلى تقييم</p>
            </div>
            <button
              onClick={() => onNavigate('menu')}
              className="btn btn-secondary btn-sm"
              style={{ display: 'inline-flex' }}
            >
              <span>عرض المنيو كامل</span>
              <ArrowLeft size={16} />
            </button>
          </div>

          {loading ? (
            <LoadingSpinner message="جاري تجهيز الأطباق المميزة..." />
          ) : error ? (
            <ErrorMessage message={error} onRetry={fetchFeatured} />
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                gap: '24px'
              }}
            >
              {featuredDishes.map(item => (
                <MenuItemCard
                  key={item.id}
                  item={item}
                  onClick={(dish) => setSelectedItem(dish)}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. LOCATION & DIRECT CONTACT SECTION (WITH GOOGLE MAP) */}
      <section
        style={{
          padding: '60px 0',
          backgroundColor: 'var(--bg-secondary)',
          borderTop: '1px solid var(--border)'
        }}
      >
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: '600px', margin: '0 auto 40px' }}>
            <span style={{ color: 'var(--accent)', fontWeight: 800, fontSize: '0.9rem' }}>زورونا في المطعم</span>
            <h2 className="heading-section">الموقع وبيانات التواصل</h2>
            <p className="subheading">نسعد بزيارتكم في فرعنا بالتجمع الخامس، أو بالاتصال وطلب الدليفري</p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: '32px',
              alignItems: 'center'
            }}
          >
            {/* Contact Details Card */}
            <div className="card" style={{ padding: '32px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
                  <div
                    style={{
                      width: '44px',
                      height: '44px',
                      borderRadius: 'var(--radius-md)',
                      backgroundColor: 'var(--bg-muted)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'var(--accent)',
                      flexShrink: 0
                    }}
                  >
                    <MapPin size={22} />
                  </div>
                  <div>
                    <h4 style={{ fontWeight: 800, marginBottom: '4px' }}>العنوان</h4>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>{address}</p>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
                  <div
                    style={{
                      width: '44px',
                      height: '44px',
                      borderRadius: 'var(--radius-md)',
                      backgroundColor: 'var(--bg-muted)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'var(--accent)',
                      flexShrink: 0
                    }}
                  >
                    <Phone size={22} />
                  </div>
                  <div>
                    <h4 style={{ fontWeight: 800, marginBottom: '4px' }}>رقم الهاتف (اتصال فوري)</h4>
                    <a
                      href={phoneTel}
                      style={{ color: 'var(--accent)', fontWeight: 800, fontSize: '1.1rem' }}
                    >
                      {phone}
                    </a>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
                  <div
                    style={{
                      width: '44px',
                      height: '44px',
                      borderRadius: 'var(--radius-md)',
                      backgroundColor: 'rgba(37, 211, 102, 0.12)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#25d366',
                      flexShrink: 0
                    }}
                  >
                    <MessageCircle size={22} />
                  </div>
                  <div>
                    <h4 style={{ fontWeight: 800, marginBottom: '4px' }}>محادثة واتساب سريعة</h4>
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-sm"
                      style={{ backgroundColor: '#25d366', color: '#ffffff', marginTop: '4px' }}
                    >
                      <span>تحدث معنا على واتساب</span>
                    </a>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
                  <div
                    style={{
                      width: '44px',
                      height: '44px',
                      borderRadius: 'var(--radius-md)',
                      backgroundColor: 'var(--bg-muted)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'var(--accent-gold)',
                      flexShrink: 0
                    }}
                  >
                    <Clock size={22} />
                  </div>
                  <div>
                    <h4 style={{ fontWeight: 800, marginBottom: '4px' }}>مواعيد العمل</h4>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
                      نستقبلكم يومياً من الساعة ٩:٠٠ صباحاً وحتى ٢:٠٠ بعد منتصف الليل
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Embedded Google Map */}
            <div
              className="card"
              style={{
                height: '360px',
                overflow: 'hidden',
                borderRadius: 'var(--radius-lg)'
              }}
            >
              <iframe
                title="موقع مطعم بيت الكرم على خريطة جوجل"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
                src="https://maps.google.com/maps?q=90th%20Street,%20New%20Cairo,%20Egypt&t=&z=14&ie=UTF8&iwloc=&output=embed"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Item Detail Modal */}
      {selectedItem && (
        <ItemDetailModal
          item={selectedItem}
          onClose={() => setSelectedItem(null)}
        />
      )}
    </div>
  );
}
