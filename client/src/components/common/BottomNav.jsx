import React from 'react';
import { Home, UtensilsCrossed, ShoppingBag, Calendar, User, ShieldCheck } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';

export function BottomNav({ currentPage, onNavigate }) {
  const { itemsCount } = useCart();
  const { isAuthenticated, isAdmin } = useAuth();

  return (
    <nav className="bottom-nav">
      {/* 1. Home */}
      <div
        className={`bottom-nav-item ${currentPage === 'home' ? 'active' : ''}`}
        onClick={() => onNavigate('home')}
      >
        <Home size={22} />
        <span>الرئيسية</span>
      </div>

      {/* 2. Menu */}
      <div
        className={`bottom-nav-item ${currentPage === 'menu' ? 'active' : ''}`}
        onClick={() => onNavigate('menu')}
      >
        <UtensilsCrossed size={22} />
        <span>المنيو</span>
      </div>

      {/* 3. Cart with Badge */}
      <div
        className={`bottom-nav-item ${currentPage === 'cart' || currentPage === 'checkout' ? 'active' : ''}`}
        onClick={() => onNavigate('cart')}
      >
        <ShoppingBag size={22} />
        {itemsCount > 0 && <span className="bottom-nav-badge">{itemsCount}</span>}
        <span>السلة</span>
      </div>

      {/* 4. Reservations */}
      <div
        className={`bottom-nav-item ${currentPage === 'reservation' ? 'active' : ''}`}
        onClick={() => onNavigate('reservation')}
      >
        <Calendar size={22} />
        <span>حجز طاولة</span>
      </div>

      {/* 5. Account / Admin */}
      {isAdmin ? (
        <div
          className={`bottom-nav-item ${currentPage === 'admin' ? 'active' : ''}`}
          onClick={() => onNavigate('admin')}
        >
          <ShieldCheck size={22} color="var(--accent-gold)" />
          <span style={{ color: 'var(--accent-gold)' }}>الإدارة</span>
        </div>
      ) : isAuthenticated ? (
        <div
          className={`bottom-nav-item ${currentPage === 'orders' ? 'active' : ''}`}
          onClick={() => onNavigate('orders')}
        >
          <User size={22} />
          <span>طلباتي</span>
        </div>
      ) : (
        <div
          className={`bottom-nav-item ${currentPage === 'login' || currentPage === 'register' ? 'active' : ''}`}
          onClick={() => onNavigate('login')}
        >
          <User size={22} />
          <span>دخول</span>
        </div>
      )}
    </nav>
  );
}
