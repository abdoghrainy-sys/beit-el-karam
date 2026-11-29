import React, { useState, useEffect } from 'react';
import { Search, UtensilsCrossed } from 'lucide-react';
import { api } from '../services/api';
import { MenuItemCard } from '../components/menu/MenuItemCard';
import { ItemDetailModal } from '../components/menu/ItemDetailModal';
import { LoadingSpinner, ErrorMessage } from '../components/common/LoadingSpinner';

export function MenuPage() {
  const [categories, setCategories] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [activeCategoryId, setActiveCategoryId] = useState(null); // null = All
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [categoriesRes, menuRes] = await Promise.all([
        api.categories.getAll(),
        api.menu.getAll()
      ]);
      setCategories(categoriesRes.data || []);
      setMenuItems(menuRes.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Filter items client-side for ultra-fast instant UI responsiveness
  const filteredItems = menuItems.filter(item => {
    const matchesCategory = activeCategoryId === null || item.category_id === activeCategoryId;
    const matchesSearch =
      !searchQuery.trim() ||
      item.name_ar.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
      item.description_ar.toLowerCase().includes(searchQuery.trim().toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="container" style={{ padding: '32px 16px 60px' }}>
      {/* Page Header */}
      <div style={{ textAlign: 'center', marginBottom: '32px' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 900, marginBottom: '8px', color: 'var(--text-primary)' }}>
          قائمة طعام <span style={{ color: 'var(--accent)' }}>بيت الكرم</span>
        </h1>
        <p className="subheading">
          تذوق أشهى المأكولات المصرية المجهزة بأيدي أمهر الطهاة بالسمنة البلدي والخامات الطازجة
        </p>
      </div>

      {/* Search Input Bar */}
      <div style={{ maxWidth: '520px', margin: '0 auto 28px', position: 'relative' }}>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="ابحث عن كشري، كباب، طاجن عكاوي، أم علي..."
          className="form-input"
          style={{
            paddingRight: '44px',
            borderRadius: 'var(--radius-full)',
            height: '48px',
            fontSize: '0.95rem'
          }}
        />
        <Search
          size={20}
          color="var(--text-muted)"
          style={{ position: 'absolute', top: '14px', right: '16px' }}
        />
      </div>

      {/* Horizontal Scrollable Category Tabs */}
      <div
        style={{
          display: 'flex',
          gap: '10px',
          overflowX: 'auto',
          paddingBottom: '16px',
          marginBottom: '32px',
          scrollbarWidth: 'none',
          msOverflowStyle: 'none'
        }}
      >
        {/* All Tab */}
        <button
          onClick={() => setActiveCategoryId(null)}
          className={`btn ${activeCategoryId === null ? 'btn-primary' : 'btn-secondary'}`}
          style={{
            borderRadius: 'var(--radius-full)',
            padding: '8px 20px',
            fontSize: '0.9rem',
            flexShrink: 0
          }}
        >
          <UtensilsCrossed size={16} />
          <span>كل الأصناف ({menuItems.length})</span>
        </button>

        {/* Categories Tabs */}
        {categories.map(cat => (
          <button
            key={cat.id}
            onClick={() => setActiveCategoryId(cat.id)}
            className={`btn ${activeCategoryId === cat.id ? 'btn-primary' : 'btn-secondary'}`}
            style={{
              borderRadius: 'var(--radius-full)',
              padding: '8px 20px',
              fontSize: '0.9rem',
              flexShrink: 0
            }}
          >
            <span>{cat.name_ar}</span>
          </button>
        ))}
      </div>

      {/* Content State */}
      {loading ? (
        <LoadingSpinner message="جاري تجهيز قائمة الطعام..." />
      ) : error ? (
        <ErrorMessage message={error} onRetry={fetchInitialData} />
      ) : filteredItems.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-muted)' }}>
          <span style={{ fontSize: '3rem', display: 'block', marginBottom: '12px' }}>🔍</span>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '6px' }}>
            لا توجد وجبات تطابق بحثك
          </h3>
          <p style={{ fontSize: '0.95rem' }}>جرب البحث بكلمات أخرى أو اختر قسماً آخر من الأقسام بالأعلى</p>
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: '24px'
          }}
        >
          {filteredItems.map(item => (
            <MenuItemCard
              key={item.id}
              item={item}
              onClick={(dish) => setSelectedItem(dish)}
            />
          ))}
        </div>
      )}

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
