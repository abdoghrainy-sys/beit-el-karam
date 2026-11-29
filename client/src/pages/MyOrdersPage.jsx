import React, { useState, useEffect } from 'react';
import { Package, Clock, RefreshCw, ChevronDown, ChevronUp, MapPin } from 'lucide-react';
import { api } from '../services/api';
import { formatPrice, formatDate } from '../utils/formatters';
import { LoadingSpinner, ErrorMessage } from '../components/common/LoadingSpinner';

export function MyOrdersPage({ onNavigate }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedOrderId, setExpandedOrderId] = useState(null);
  const [orderDetails, setOrderDetails] = useState({});

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.orders.getAll();
      setOrders(data.data || []);
    } catch (err) {
      setError(err.message || 'حدث خطأ أثناء جلب طلباتك');
    } finally {
      setLoading(false);
    }
  };

  const toggleExpand = async (orderId) => {
    if (expandedOrderId === orderId) {
      setExpandedOrderId(null);
      return;
    }

    setExpandedOrderId(orderId);

    if (!orderDetails[orderId]) {
      try {
        const details = await api.orders.getById(orderId);
        setOrderDetails(prev => ({ ...prev, [orderId]: details.data }));
      } catch (err) {
        console.error('Failed to fetch order details:', err);
      }
    }
  };

  return (
    <div className="container" style={{ padding: '32px 16px 60px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--text-primary)' }}>طلباتي السابقة</h1>
          <p className="subheading">تابع مراحل إعداد وتوصيل وجباتك خطوة بخطوة</p>
        </div>
        <button onClick={fetchOrders} className="btn btn-secondary btn-sm">
          <RefreshCw size={16} />
          <span>تحديث</span>
        </button>
      </div>

      {loading ? (
        <LoadingSpinner message="جاري جلب سجل طلباتك..." />
      ) : error ? (
        <ErrorMessage message={error} onRetry={fetchOrders} />
      ) : orders.length === 0 ? (
        <div className="card" style={{ padding: '60px 20px', textAlign: 'center' }}>
          <Package size={48} color="var(--text-muted)" style={{ margin: '0 auto 16px' }} />
          <h2 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: '8px' }}>لا توجد طلبات سابقة</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '20px', fontSize: '0.95rem' }}>
            لم تقم بطلب أي وجبات حتى الآن. تذوق أشهى مأكولاتنا اليوم!
          </p>
          <button onClick={() => onNavigate('menu')} className="btn btn-primary">
            تصفح قائمة الطعام
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {orders.map(order => {
            const isExpanded = expandedOrderId === order.id;
            const details = orderDetails[order.id];

            return (
              <div key={order.id} className="card" style={{ padding: '20px' }}>
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '12px',
                    cursor: 'pointer'
                  }}
                  onClick={() => toggleExpand(order.id)}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div
                      style={{
                        width: '42px',
                        height: '42px',
                        borderRadius: 'var(--radius-md)',
                        backgroundColor: 'var(--bg-muted)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'var(--accent)'
                      }}
                    >
                      <Package size={22} />
                    </div>
                    <div>
                      <h3 style={{ fontSize: '1.05rem', fontWeight: 800 }}>
                        طلب رقم #{order.id}
                      </h3>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {formatDate(order.created_at)}
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    {/* Status Badge */}
                    <span className={`badge badge-${order.status.replace(/\s+/g, '_')}`}>
                      {order.status}
                    </span>

                    {/* Total Price */}
                    <span style={{ fontSize: '1.15rem', fontWeight: 900, color: 'var(--accent)' }}>
                      {formatPrice(order.total_price)}
                    </span>

                    {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                  </div>
                </div>

                {/* Expanded Details */}
                {isExpanded && (
                  <div
                    style={{
                      borderTop: '1px solid var(--border)',
                      marginTop: '16px',
                      paddingTop: '16px'
                    }}
                  >
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', marginBottom: '16px', fontSize: '0.88rem' }}>
                      <div>
                        <span style={{ color: 'var(--text-muted)' }}>نوع الطلب: </span>
                        <strong>{order.order_type === 'delivery' ? 'توصيل للمنزل' : 'استلام من المطعم'}</strong>
                      </div>
                      <div>
                        <span style={{ color: 'var(--text-muted)' }}>رقم التواصل: </span>
                        <strong>{order.customer_phone}</strong>
                      </div>
                      {order.delivery_address && (
                        <div style={{ gridColumn: '1 / -1' }}>
                          <span style={{ color: 'var(--text-muted)' }}>العنوان: </span>
                          <span>{order.delivery_address}</span>
                        </div>
                      )}
                      {order.notes && (
                        <div style={{ gridColumn: '1 / -1', color: 'var(--text-secondary)' }}>
                          <span style={{ color: 'var(--text-muted)' }}>ملاحظات: </span>
                          <em>{order.notes}</em>
                        </div>
                      )}
                    </div>

                    {/* Order Line Items */}
                    {details ? (
                      <div
                        style={{
                          backgroundColor: 'var(--bg-muted)',
                          padding: '12px',
                          borderRadius: 'var(--radius-md)'
                        }}
                      >
                        <h4 style={{ fontSize: '0.9rem', fontWeight: 800, marginBottom: '8px' }}>
                          الوجبات المطلوبة:
                        </h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          {details.items?.map(item => (
                            <div
                              key={item.id}
                              style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                fontSize: '0.85rem'
                              }}
                            >
                              <span>
                                {item.name_ar} (x{item.quantity})
                              </span>
                              <span style={{ fontWeight: 700 }}>
                                {formatPrice(item.subtotal)}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>جاري تحميل الأصناف...</p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
