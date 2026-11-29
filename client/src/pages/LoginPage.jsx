import React, { useState } from 'react';
import { Lock, Mail, AlertCircle, ArrowLeft, ShieldCheck, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function LoginPage({ onNavigate }) {
  const { login, loading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      const data = await login(email, password);
      if (data.user?.role === 'admin') {
        onNavigate('admin');
      } else {
        onNavigate('orders');
      }
    } catch (err) {
      setError(err.message || 'فشل تسجيل الدخول، يرجى التأكد من البيانات');
    }
  };

  const handleFillDemo = (demoEmail, demoPass) => {
    setEmail(demoEmail);
    setPassword(demoPass);
  };

  return (
    <div className="container" style={{ padding: '48px 16px 80px' }}>
      <div className="card" style={{ maxWidth: '440px', margin: '0 auto', padding: '36px 28px' }}>
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <span style={{ fontSize: '2.5rem', display: 'block', marginBottom: '8px' }}>🍲</span>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 900, marginBottom: '6px' }}>تسجيل الدخول</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            مرحباً بعودتك إلى بيت الكرم
          </p>
        </div>

        {/* Quick Demo Test Buttons */}
        <div
          style={{
            backgroundColor: 'var(--bg-muted)',
            padding: '12px',
            borderRadius: 'var(--radius-md)',
            marginBottom: '20px',
            fontSize: '0.85rem'
          }}
        >
          <span style={{ fontWeight: 700, display: 'block', marginBottom: '8px', color: 'var(--text-secondary)' }}>
            💡 بيانات تجريبية سريعة للفحص:
          </span>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              type="button"
              onClick={() => handleFillDemo('admin@beitelkaram.com', '123456')}
              className="btn btn-secondary btn-sm"
              style={{ flex: 1, fontSize: '0.75rem', padding: '4px 8px' }}
            >
              <ShieldCheck size={14} color="var(--accent-gold)" />
              مدير المطعم
            </button>
            <button
              type="button"
              onClick={() => handleFillDemo('ahmed@gmail.com', '123456')}
              className="btn btn-secondary btn-sm"
              style={{ flex: 1, fontSize: '0.75rem', padding: '4px 8px' }}
            >
              <User size={14} />
              عميل تجريبي
            </button>
          </div>
        </div>

        {error && (
          <div
            style={{
              padding: '12px',
              backgroundColor: 'var(--status-cancel-bg)',
              color: 'var(--status-cancel)',
              borderRadius: 'var(--radius-md)',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '20px',
              fontSize: '0.88rem',
              fontWeight: 700
            }}
          >
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">البريد الإلكتروني</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="example@mail.com"
              className="form-input"
              dir="ltr"
              style={{ textAlign: 'right' }}
            />
          </div>

          <div className="form-group" style={{ marginBottom: '24px' }}>
            <label className="form-label">كلمة المرور</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="form-input"
              dir="ltr"
              style={{ textAlign: 'right' }}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary"
            style={{ width: '100%', padding: '12px', fontSize: '1rem', marginBottom: '16px' }}
          >
            {loading ? 'جاري التحقق...' : 'دخول'}
          </button>
        </form>

        <div style={{ textAlign: 'center', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          ليس لديك حساب بعد؟{' '}
          <span
            onClick={() => onNavigate('register')}
            style={{ color: 'var(--accent)', fontWeight: 800, cursor: 'pointer' }}
          >
            إنشاء حساب جديد
          </span>
        </div>
      </div>
    </div>
  );
}

export function RegisterPage({ onNavigate }) {
  const { register, loading } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      await register({ name, email, phone, password });
      onNavigate('orders');
    } catch (err) {
      setError(err.message || 'فشل إنشاء الحساب، يرجى مراجعة البيانات');
    }
  };

  return (
    <div className="container" style={{ padding: '48px 16px 80px' }}>
      <div className="card" style={{ maxWidth: '440px', margin: '0 auto', padding: '36px 28px' }}>
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <span style={{ fontSize: '2.5rem', display: 'block', marginBottom: '8px' }}>🍲</span>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 900, marginBottom: '6px' }}>إنشاء حساب جديد</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            انضم إلى عائلة بيت الكرم واستمتع بعروض وخصومات حصرية
          </p>
        </div>

        {error && (
          <div
            style={{
              padding: '12px',
              backgroundColor: 'var(--status-cancel-bg)',
              color: 'var(--status-cancel)',
              borderRadius: 'var(--radius-md)',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '20px',
              fontSize: '0.88rem',
              fontWeight: 700
            }}
          >
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">الاسم بالكامل *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="محمود حسن..."
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label className="form-label">البريد الإلكتروني *</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="form-input"
              dir="ltr"
              style={{ textAlign: 'right' }}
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
          </div>

          <div className="form-group" style={{ marginBottom: '24px' }}>
            <label className="form-label">كلمة المرور (لا تقل عن 6 أحرف) *</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="form-input"
              dir="ltr"
              style={{ textAlign: 'right' }}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary"
            style={{ width: '100%', padding: '12px', fontSize: '1rem', marginBottom: '16px' }}
          >
            {loading ? 'جاري التسجيل...' : 'تسجيل حساب جديد'}
          </button>
        </form>

        <div style={{ textAlign: 'center', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          لديك حساب بالفعل؟{' '}
          <span
            onClick={() => onNavigate('login')}
            style={{ color: 'var(--accent)', fontWeight: 800, cursor: 'pointer' }}
          >
            تسجيل الدخول
          </span>
        </div>
      </div>
    </div>
  );
}
