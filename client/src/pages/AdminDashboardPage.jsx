import React, { useState, useEffect } from 'react';
import {
  Package,
  UtensilsCrossed,
  Calendar,
  Plus,
  RefreshCw,
  Edit2,
  Trash2,
  CheckCircle,
  Clock,
  Check,
  AlertCircle
} from 'lucide-react';
import { api } from '../services/api';
import { formatPrice, formatDate } from '../utils/formatters';
import { LoadingSpinner, ErrorMessage } from '../components/common/LoadingSpinner';

const EGYPTIAN_STATUSES = ['جديد', 'بيتحضر', 'في الطريق', 'اتسلم', 'ملغي'];

export function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState('orders'); // 'orders', 'menu', 'reservations'
  
  // Orders State
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [selectedStatusFilter, setSelectedStatusFilter] = useState('');

  // Menu State
  const [menuItems, setMenuItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [menuLoading, setMenuLoading] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  
  // New Dish Form State
  const [newDishName, setNewDishName] = useState('');
  const [newDishCat, setNewDishCat] = useState(1);
  const [newDishPrice, setNewDishPrice] = useState('');
  const [newDishDesc, setNewDishDesc] = useState('');
  const [newDishImg, setNewDishImg] = useState('');

  // Reservations State
  const [reservations, setReservations] = useState([]);
  const [resLoading, setResLoading] = useState(false);

  const [notification, setNotification] = useState(null);

  useEffect(() => {
    if (activeTab === 'orders') fetchOrders();
    if (activeTab === 'menu') fetchMenuData();
    if (activeTab === 'reservations') fetchReservations();
  }, [activeTab]);

  const showNotification = (msg) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3500);
  };

  // 1. ORDERS LOGIC
  const fetchOrders = async () => {
    setOrdersLoading(true);
    try {
      const data = await api.orders.getAll(selectedStatusFilter || undefined);
      setOrders(data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setOrdersLoading(false);
    }
  };

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      await api.orders.updateStatus(orderId, newStatus);
      setOrders(prev =>
        prev.map(o => (o.id === orderId ? { ...o, status: newStatus } : o))
      );
      showNotification(`تم تحديث حالة الطلب #${orderId} إلى "${newStatus}" بنجاح`);
    } catch (err) {
      alert(err.message || 'فشل تحديث حالة الطلب');
    }
  };

  // 2. MENU MANAGEMENT LOGIC
  const fetchMenuData = async () => {
    setMenuLoading(true);
    try {
      const [menuRes, catRes] = await Promise.all([
        api.menu.getAll(),
        api.categories.getAll()
      ]);
      setMenuItems(menuRes.data || []);
      setCategories(catRes.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setMenuLoading(false);
    }
  };

  const handleToggleAvailable = async (dish) => {
    try {
      const updated = !dish.is_available;
      await api.menu.update(dish.id, { is_available: updated });
      setMenuItems(prev =>
        prev.map(d => (d.id === dish.id ? { ...d, is_available: updated } : d))
      );
      showNotification(`تم تغيير حالة "${dish.name_ar}" إلى ${updated ? 'متوفر' : 'غير متوفر'}`);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDeleteDish = async (dishId, dishName) => {
    if (!window.confirm(`هل أنت متأكد من حذف الوجبة "${dishName}"؟`)) return;
    try {
      await api.menu.delete(dishId);
      setMenuItems(prev => prev.filter(d => d.id !== dishId));
      showNotification(`تم حذف وجبة "${dishName}" بنجاح`);
    } catch (err) {
      alert(err.message || 'لا يمكن حذف هذا الطبق');
    }
  };

  const handleCreateDish = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        category_id: parseInt(newDishCat, 10),
        name_ar: newDishName.trim(),
        price: parseFloat(newDishPrice),
        description_ar: newDishDesc.trim(),
        image_url: newDishImg.trim() || 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80',
        is_available: true
      };
      await api.menu.create(payload);
      setIsAddModalOpen(false);
      setNewDishName('');
      setNewDishPrice('');
      setNewDishDesc('');
      setNewDishImg('');
      fetchMenuData();
      showNotification('تمت إضافة الوجبة الجديدة للمنيو بنجاح!');
    } catch (err) {
      alert(err.message || 'فشلت إضافة الوجبة');
    }
  };

  // 3. RESERVATIONS LOGIC
  const fetchReservations = async () => {
    setResLoading(true);
    try {
      const data = await api.reservations.getAll();
      setReservations(data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setResLoading(false);
    }
  };

  const handleUpdateResStatus = async (resId, newStatus) => {
    try {
      await api.reservations.updateStatus(resId, newStatus);
      setReservations(prev =>
        prev.map(r => (r.id === resId ? { ...r, status: newStatus } : r))
      );
      showNotification(`تم تحديث حالة الحجز #${resId} إلى "${newStatus}"`);
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="container" style={{ padding: '32px 16px 60px' }}>
      {/* Toast Notification */}
      {notification && (
        <div
          style={{
            position: 'fixed',
            top: '80px',
            left: '50%',
            transform: 'translateX(-50%)',
            backgroundColor: 'var(--accent)',
            color: '#ffffff',
            padding: '10px 20px',
            borderRadius: 'var(--radius-full)',
            boxShadow: 'var(--shadow-lg)',
            zIndex: 1200,
            fontWeight: 700,
            fontSize: '0.9rem',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <CheckCircle size={18} />
          <span>{notification}</span>
        </div>
      )}

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--accent-gold)' }}>
            لوحة تحكم إدارة المطعم
          </h1>
          <p className="subheading">إدارة الطلبات المباشرة، قائمة الطعام، وحجوزات الطاولات</p>
        </div>
      </div>

      {/* Main Tabs Navigation */}
      <div
        style={{
          display: 'flex',
          gap: '8px',
          borderBottom: '2px solid var(--border)',
          marginBottom: '24px',
          overflowX: 'auto',
          paddingBottom: '2px'
        }}
      >
        <button
          onClick={() => setActiveTab('orders')}
          className={`btn ${activeTab === 'orders' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ borderRadius: 'var(--radius-md) var(--radius-md) 0 0', flexShrink: 0 }}
        >
          <Package size={18} />
          <span>إدارة الطلبات ({orders.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('menu')}
          className={`btn ${activeTab === 'menu' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ borderRadius: 'var(--radius-md) var(--radius-md) 0 0', flexShrink: 0 }}
        >
          <UtensilsCrossed size={18} />
          <span>إدارة المنيو ({menuItems.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('reservations')}
          className={`btn ${activeTab === 'reservations' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ borderRadius: 'var(--radius-md) var(--radius-md) 0 0', flexShrink: 0 }}
        >
          <Calendar size={18} />
          <span>حجوزات الطاولات ({reservations.length})</span>
        </button>
      </div>

      {/* TAB 1: ORDERS */}
      {activeTab === 'orders' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 700 }}>فلترة حسب الحالة:</span>
              <select
                value={selectedStatusFilter}
                onChange={(e) => {
                  setSelectedStatusFilter(e.target.value);
                  setTimeout(fetchOrders, 0);
                }}
                className="form-select"
                style={{ padding: '6px 12px', width: 'auto', fontSize: '0.85rem' }}
              >
                <option value="">كل الحالات</option>
                {EGYPTIAN_STATUSES.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <button onClick={fetchOrders} className="btn btn-secondary btn-sm">
              <RefreshCw size={14} />
              <span>تحديث</span>
            </button>
          </div>

          {ordersLoading ? (
            <LoadingSpinner message="جاري جلب الطلبات..." />
          ) : orders.length === 0 ? (
            <div className="card" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
              لا توجد طلبات مسجلة حالياً
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {orders.map(order => (
                <div key={order.id} className="card" style={{ padding: '20px' }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', marginBottom: '14px' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
                        <h3 style={{ fontSize: '1.15rem', fontWeight: 900 }}>طلب #{order.id}</h3>
                        <span className={`badge badge-${order.status.replace(/\s+/g, '_')}`}>
                          {order.status}
                        </span>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                          {formatDate(order.created_at)}
                        </span>
                      </div>
                      <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                        <strong>العميل:</strong> {order.customer_name} ({order.customer_phone}) •{' '}
                        <strong>النوع:</strong> {order.order_type === 'delivery' ? 'توصيل للمنزل' : 'استلام من المطعم'}
                      </p>
                      {order.delivery_address && (
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                          📍 {order.delivery_address}
                        </p>
                      )}
                      {order.notes && (
                        <p style={{ fontSize: '0.85rem', color: 'var(--accent-gold)', marginTop: '4px' }}>
                          💬 ملاحظة العميل: {order.notes}
                        </p>
                      )}
                    </div>

                    <div style={{ textAlign: 'left' }}>
                      <span style={{ fontSize: '1.3rem', fontWeight: 900, color: 'var(--accent)' }}>
                        {formatPrice(order.total_price)}
                      </span>
                    </div>
                  </div>

                  {/* Status Change Workflow Buttons */}
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      gap: '8px',
                      borderTop: '1px solid var(--border)',
                      paddingTop: '12px'
                    }}
                  >
                    <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                      تغيير الحالة:
                    </span>
                    {EGYPTIAN_STATUSES.map(status => (
                      <button
                        key={status}
                        onClick={() => handleUpdateOrderStatus(order.id, status)}
                        className={`btn btn-sm ${order.status === status ? 'btn-primary' : 'btn-secondary'}`}
                        style={{ fontSize: '0.78rem', padding: '4px 10px' }}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: MENU ITEMS */}
      {activeTab === 'menu' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>أصناف قائمة الطعام ({menuItems.length})</h2>
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="btn btn-primary btn-sm"
            >
              <Plus size={16} />
              <span>إضافة طبق جديد</span>
            </button>
          </div>

          {menuLoading ? (
            <LoadingSpinner message="جاري جلب قائمة الأصناف..." />
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                gap: '16px'
              }}
            >
              {menuItems.map(item => (
                <div key={item.id} className="card" style={{ padding: '16px', display: 'flex', gap: '14px' }}>
                  <img
                    src={item.image_url}
                    alt={item.name_ar}
                    style={{ width: '70px', height: '70px', borderRadius: 'var(--radius-md)', objectFit: 'cover' }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <h4 style={{ fontSize: '0.95rem', fontWeight: 800, marginBottom: '2px' }}>{item.name_ar}</h4>
                      <span style={{ fontSize: '0.9rem', fontWeight: 900, color: 'var(--accent)' }}>
                        {formatPrice(item.price)}
                      </span>
                    </div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginBottom: '8px' }}>
                      {item.category_name_ar}
                    </span>

                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                      <button
                        onClick={() => handleToggleAvailable(item)}
                        className={`btn btn-sm ${item.is_available ? 'btn-secondary' : 'btn-gold'}`}
                        style={{ fontSize: '0.72rem', padding: '3px 8px' }}
                      >
                        {item.is_available ? 'متوفر' : 'غير متوفر'}
                      </button>
                      <button
                        onClick={() => handleDeleteDish(item.id, item.name_ar)}
                        className="btn btn-secondary btn-sm"
                        style={{ fontSize: '0.72rem', padding: '3px 8px', color: 'var(--status-cancel)' }}
                      >
                        <Trash2 size={12} />
                        حذف
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: RESERVATIONS */}
      {activeTab === 'reservations' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>قائمة حجز الطاولات ({reservations.length})</h2>
            <button onClick={fetchReservations} className="btn btn-secondary btn-sm">
              <RefreshCw size={14} />
              <span>تحديث</span>
            </button>
          </div>

          {resLoading ? (
            <LoadingSpinner message="جاري جلب الحجوزات..." />
          ) : reservations.length === 0 ? (
            <div className="card" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
              لا توجد حجوزات طاولات مسجلة حالياً
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {reservations.map(res => (
                <div key={res.id} className="card" style={{ padding: '18px' }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', marginBottom: '12px' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
                        <h4 style={{ fontSize: '1.05rem', fontWeight: 800 }}>حجز #{res.id} - {res.customer_name}</h4>
                        <span className={`badge badge-${res.status}`}>
                          {res.status}
                        </span>
                      </div>
                      <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                        📞 <strong>الهاتف:</strong> {res.customer_phone} • 👥 <strong>عدد الأفراد:</strong> {res.guest_count}
                      </p>
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                        📅 <strong>الموعد:</strong> يوم {res.reservation_date} الساعة {res.reservation_time}
                      </p>
                      {res.special_requests && (
                        <p style={{ fontSize: '0.82rem', color: 'var(--accent-gold)', marginTop: '4px' }}>
                          💬 ملاحظة خاصة: {res.special_requests}
                        </p>
                      )}
                    </div>

                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        onClick={() => handleUpdateResStatus(res.id, 'مؤكد')}
                        className={`btn btn-sm ${res.status === 'مؤكد' ? 'btn-primary' : 'btn-secondary'}`}
                        style={{ fontSize: '0.78rem' }}
                      >
                        <Check size={14} />
                        تأكيد
                      </button>
                      <button
                        onClick={() => handleUpdateResStatus(res.id, 'مكتمل')}
                        className={`btn btn-sm ${res.status === 'مكتمل' ? 'btn-primary' : 'btn-secondary'}`}
                        style={{ fontSize: '0.78rem' }}
                      >
                        مكتمل
                      </button>
                      <button
                        onClick={() => handleUpdateResStatus(res.id, 'ملغي')}
                        className={`btn btn-sm ${res.status === 'ملغي' ? 'btn-primary' : 'btn-secondary'}`}
                        style={{ fontSize: '0.78rem', color: 'var(--status-cancel)' }}
                      >
                        إلغاء
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Add New Dish Modal */}
      {isAddModalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.65)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
            zIndex: 1200
          }}
          onClick={() => setIsAddModalOpen(false)}
        >
          <div
            className="card"
            style={{ width: '100%', maxWidth: '480px', padding: '24px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '16px' }}>
              إضافة وجبة جديدة للمنيو
            </h2>

            <form onSubmit={handleCreateDish}>
              <div className="form-group">
                <label className="form-label">القسم *</label>
                <select
                  value={newDishCat}
                  onChange={(e) => setNewDishCat(e.target.value)}
                  className="form-select"
                >
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>{c.name_ar}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">اسم الطبق بالعربي *</label>
                <input
                  type="text"
                  required
                  value={newDishName}
                  onChange={(e) => setNewDishName(e.target.value)}
                  placeholder="مثال: ريش ضاني مشوية..."
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label className="form-label">السعر بالجنيه المصري (EGP) *</label>
                <input
                  type="number"
                  step="0.5"
                  required
                  value={newDishPrice}
                  onChange={(e) => setNewDishPrice(e.target.value)}
                  placeholder="180"
                  className="form-input"
                  dir="ltr"
                  style={{ textAlign: 'right' }}
                />
              </div>

              <div className="form-group">
                <label className="form-label">الوصف والمكونات *</label>
                <textarea
                  required
                  rows="2"
                  value={newDishDesc}
                  onChange={(e) => setNewDishDesc(e.target.value)}
                  placeholder="وصف الطبق ومكوناته وخلطته..."
                  className="form-textarea"
                />
              </div>

              <div className="form-group">
                <label className="form-label">رابط صورة الطبق (URL)</label>
                <input
                  type="url"
                  value={newDishImg}
                  onChange={(e) => setNewDishImg(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="form-input"
                  dir="ltr"
                />
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  حفظ الوجبة
                </button>
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="btn btn-secondary"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
