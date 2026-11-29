import React, { useState } from 'react';
import { Calendar, Users, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { isValidEgyptianPhone } from '../utils/formatters';

export function ReservationPage({ onNavigate }) {
  const { user } = useAuth();

  // Tomorrow as default date
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const defaultDate = tomorrow.toISOString().split('T')[0];

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [date, setDate] = useState(defaultDate);
  const [time, setTime] = useState('20:00');
  const [guestCount, setGuestCount] = useState(4);
  const [specialRequests, setSpecialRequests] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successData, setSuccessData] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError('الرجاء إدخال اسم صاحب الحجز');
      return;
    }

    if (!isValidEgyptianPhone(phone)) {
      setError('رقم الهاتف غير صالح. يجب أن يتكون من 11 رقماً ويبدأ بـ 010 أو 011 أو 012 أو 015');
      return;
    }

    setLoading(true);

    try {
      const payload = {
        customer_name: name.trim(),
        customer_phone: phone.trim(),
        reservation_date: date,
        reservation_time: time,
        guest_count: parseInt(guestCount, 10),
        special_requests: specialRequests.trim() || null
      };

      const result = await api.reservations.create(payload);
      setSuccessData(result.data);
    } catch (err) {
      setError(err.message || 'حدث خطأ أثناء حجز الطاولة');
    } finally {
      setLoading(false);
    }
  };

  if (successData) {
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

          <h2 style={{ fontSize: '1.6rem', fontWeight: 900, marginBottom: '8px' }}>
            تم تسجيل طلب حجز الطاولة!
          </h2>

          <p style={{ color: 'var(--text-secondary)', marginBottom: '24px', fontSize: '0.95rem', lineHeight: 1.6 }}>
            أهلاً بك يا <strong>{successData.customer_name}</strong> في بيت الكرم. تم استلام طلب حجز طاولة لـ{' '}
            <strong>{successData.guest_count} أفراد</strong> يوم <strong>{successData.reservation_date}</strong> الساعة{' '}
            <strong>{successData.reservation_time}</strong>.
          </p>

          <div
            style={{
              backgroundColor: 'var(--bg-muted)',
              padding: '16px',
              borderRadius: 'var(--radius-md)',
              marginBottom: '28px',
              fontSize: '0.85rem',
              color: 'var(--text-muted)'
            }}
          >
            حالة الحجز الحالية: <span className="badge badge-معلق">معلق</span> (سيتصل بك فريق الاستقبال لتأكيد الحجز)
          </div>

          <button onClick={() => onNavigate('home')} className="btn btn-primary" style={{ width: '100%', padding: '12px' }}>
            العودة للرئيسية
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '32px 16px 60px' }}>
      <div style={{ maxWidth: '600px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 900, marginBottom: '8px', color: 'var(--text-primary)' }}>
            حجز طاولة في <span style={{ color: 'var(--accent)' }}>بيت الكرم</span>
          </h1>
          <p className="subheading">
            استمتع بأشهى المأكولات المصرية في أجواء عائلية دافئة بشارع التسعين، التجمع الخامس
          </p>
        </div>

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

        <form onSubmit={handleSubmit} className="card" style={{ padding: '28px' }}>
          {/* Name */}
          <div className="form-group">
            <label className="form-label">الاسم بالكامل *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="شريف عادل..."
              className="form-input"
            />
          </div>

          {/* Phone */}
          <div className="form-group">
            <label className="form-label">
              رقم الهاتف المصري للتأكيد (11 رقماً يبدأ بـ 010 أو 011 أو 012 أو 015) *
            </label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="01234567890"
              className="form-input"
              dir="ltr"
              style={{ textAlign: 'right' }}
            />
            {phone && !isValidEgyptianPhone(phone) && (
              <span style={{ color: 'var(--status-cancel)', fontSize: '0.8rem', marginTop: '4px', display: 'block' }}>
                ⚠️ يجب إدخال رقم محمول مصري صحيح
              </span>
            )}
          </div>

          {/* Date & Time Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">تاريخ الحجز *</label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label className="form-label">وقت الحجز *</label>
              <select
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="form-select"
              >
                <option value="13:00">1:00 ظهراً (غداء)</option>
                <option value="14:30">2:30 عصراً</option>
                <option value="16:00">4:00 عصراً</option>
                <option value="18:00">6:00 مساءً</option>
                <option value="19:30">7:30 مساءً (عشاء)</option>
                <option value="20:30">8:30 مساءً</option>
                <option value="22:00">10:00 مساءً</option>
                <option value="23:30">11:30 مساءً</option>
              </select>
            </div>
          </div>

          {/* Guest Count */}
          <div className="form-group">
            <label className="form-label">
              عدد الأفراد: <strong style={{ color: 'var(--accent)', fontSize: '1.05rem' }}>{guestCount} أفراد</strong>
            </label>
            <input
              type="range"
              min="1"
              max="20"
              value={guestCount}
              onChange={(e) => setGuestCount(e.target.value)}
              style={{ width: '100%', accentColor: 'var(--accent)', cursor: 'pointer' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              <span>فرد واحد</span>
              <span>10 أفراد</span>
              <span>20 فرداً</span>
            </div>
          </div>

          {/* Special Requests */}
          <div className="form-group">
            <label className="form-label">طلبات خاصة أو مناسبة (اختياري)</label>
            <textarea
              rows="2"
              value={specialRequests}
              onChange={(e) => setSpecialRequests(e.target.value)}
              placeholder="مثال: طاولة عائلية هادئة، مقاعد أطفال، احتفال بعيد ميلاد..."
              className="form-textarea"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary"
            style={{ width: '100%', padding: '14px', fontSize: '1.05rem', marginTop: '8px' }}
          >
            {loading ? 'جاري تسجيل الحجز...' : 'تأكيد طلب حجز الطاولة'}
          </button>
        </form>
      </div>
    </div>
  );
}
