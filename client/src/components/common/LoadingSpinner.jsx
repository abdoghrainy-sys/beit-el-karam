import React from 'react';

export function LoadingSpinner({ message = 'جاري التحميل...' }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '48px 16px', gap: '16px' }}>
      <div
        style={{
          width: '42px',
          height: '42px',
          border: '4px solid var(--border)',
          borderTopColor: 'var(--accent)',
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite'
        }}
      />
      <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', fontWeight: 600 }}>{message}</p>
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

export function ErrorMessage({ message, onRetry }) {
  return (
    <div
      style={{
        padding: '24px',
        backgroundColor: 'var(--bg-card)',
        border: '1px solid var(--status-cancel)',
        borderRadius: 'var(--radius-md)',
        textAlign: 'center',
        margin: '24px 0'
      }}
    >
      <p style={{ color: 'var(--status-cancel)', fontWeight: 700, marginBottom: '12px', fontSize: '1rem' }}>
        ⚠️ {message || 'حدث خطأ أثناء تحميل البيانات'}
      </p>
      {onRetry && (
        <button onClick={onRetry} className="btn btn-secondary btn-sm">
          🔄 إعادة المحاولة
        </button>
      )}
    </div>
  );
}
