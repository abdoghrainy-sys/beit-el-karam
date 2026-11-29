import React from 'react';
import { Sun, Moon, ShoppingBag, Utensils, Calendar, User, LogOut, ShieldCheck } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';

export function Navbar({ currentPage, onNavigate }) {
  const { isDark, toggleTheme } = useTheme();
  const { itemsCount } = useCart();
  const { user, isAuthenticated, isAdmin, logout } = useAuth();

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 900,
        backgroundColor: 'var(--bg-card)',
        borderBottom: '1px solid var(--border)',
        boxShadow: 'var(--shadow-sm)',
        transition: 'background-color 0.25s ease'
      }}
    >
      <div
        className="container"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: '68px'
        }}
      >
        {/* Brand Logo */}
        <div
          onClick={() => onNavigate('home')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            cursor: 'pointer'
          }}
        >
          <span style={{ fontSize: '2rem' }}>🍲</span>
          <div>
            <h1 style={{ fontSize: '1.35rem', fontWeight: 900, color: 'var(--accent)', lineHeight: 1 }}>
              بيت الكرم
            </h1>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>
              أصل الأكل المصري 🇪🇬
            </span>
          </div>
        </div>

        {/* Desktop Navigation Links */}
        <nav
          style={{
            display: 'none',
            alignItems: 'center',
            gap: '24px',
            fontWeight: 700,
            fontSize: '0.95rem'
          }}
          className="desktop-nav"
        >
          <span
            onClick={() => onNavigate('home')}
            style={{
              cursor: 'pointer',
              color: currentPage === 'home' ? 'var(--accent)' : 'var(--text-primary)',
              transition: 'color 0.2s'
            }}
          >
            الرئيسية
          </span>
          <span
            onClick={() => onNavigate('menu')}
            style={{
              cursor: 'pointer',
              color: currentPage === 'menu' ? 'var(--accent)' : 'var(--text-primary)',
              transition: 'color 0.2s'
            }}
          >
            قائمة الطعام
          </span>
          <span
            onClick={() => onNavigate('reservation')}
            style={{
              cursor: 'pointer',
              color: currentPage === 'reservation' ? 'var(--accent)' : 'var(--text-primary)',
              transition: 'color 0.2s'
            }}
          >
            حجز طاولة
          </span>
          {isAuthenticated && (
            <span
              onClick={() => onNavigate('orders')}
              style={{
                cursor: 'pointer',
                color: currentPage === 'orders' ? 'var(--accent)' : 'var(--text-primary)',
                transition: 'color 0.2s'
              }}
            >
              طلباتي
            </span>
          )}
          {isAdmin && (
            <span
              onClick={() => onNavigate('admin')}
              style={{
                cursor: 'pointer',
                color: currentPage === 'admin' ? 'var(--accent)' : 'var(--accent-gold)',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              <ShieldCheck size={18} />
              لوحة الإدارة
            </span>
          )}
        </nav>

        {/* Actions (Theme toggle, Cart, User) */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {/* Theme Toggle Button */}
          <button
            onClick={toggleTheme}
            className="btn btn-secondary btn-icon"
            title={isDark ? 'تفعيل الوضع النهاري' : 'تفعيل الوضع الليلي'}
            aria-label="Toggle theme"
          >
            {isDark ? <Sun size={20} color="#f59e0b" /> : <Moon size={20} color="#6b5847" />}
          </button>

          {/* Cart Button */}
          <button
            onClick={() => onNavigate('cart')}
            className="btn btn-primary"
            style={{ position: 'relative', padding: '8px 16px' }}
            title="سلة المشتريات"
          >
            <ShoppingBag size={20} />
            <span style={{ display: 'none' }} className="cart-text">السلة</span>
            {itemsCount > 0 && (
              <span
                style={{
                  backgroundColor: '#ffffff',
                  color: 'var(--accent)',
                  fontSize: '0.75rem',
                  fontWeight: 900,
                  width: '20px',
                  height: '20px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginRight: '4px'
                }}
              >
                {itemsCount}
              </span>
            )}
          </button>

          {/* User Auth Buttons */}
          {isAuthenticated ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                onClick={() => onNavigate(isAdmin ? 'admin' : 'orders')}
                className="btn btn-secondary btn-sm desktop-auth-btn"
                style={{ display: 'none' }}
              >
                <User size={16} />
                <span>{user?.name?.split(' ')[0] || 'حسابي'}</span>
              </button>
              <button
                onClick={logout}
                className="btn btn-secondary btn-icon"
                title="تسجيل الخروج"
                style={{ width: '36px', height: '36px' }}
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <button
              onClick={() => onNavigate('login')}
              className="btn btn-secondary btn-sm"
            >
              <User size={16} />
              <span>دخول</span>
            </button>
          )}
        </div>
      </div>

      <style>{`
        @media (min-width: 768px) {
          .desktop-nav {
            display: flex !important;
          }
          .desktop-auth-btn {
            display: inline-flex !important;
          }
          .cart-text {
            display: inline !important;
          }
        }
      `}</style>
    </header>
  );
}
