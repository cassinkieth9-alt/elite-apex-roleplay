import React from 'react';

export default function LoadingSpinner({ label = 'Loading...' }) {
  return (
    <div style={{ padding: '40px 16px', textAlign: 'center', color: 'var(--text-muted)' }}>
      <div
        style={{
          width: 32,
          height: 32,
          margin: '0 auto 10px',
          border: '3px solid var(--border-strong)',
          borderTopColor: 'var(--accent)',
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite'
        }}
      />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      <div className="small">{label}</div>
    </div>
  );
}
