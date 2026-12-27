import React from 'react';

export default function Avatar({ src, username = 'U', size = 40 }) {
  const initial = (username || 'U').charAt(0).toUpperCase();
  if (src) {
    return (
      <img
        src={src}
        alt={username}
        style={{
          width: size,
          height: size,
          borderRadius: '50%',
          objectFit: 'cover',
          border: '2px solid #2e2e38',
          flexShrink: 0
        }}
      />
    );
  }
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        background: 'linear-gradient(135deg, #e11d48, #881337)',
        color: '#fff',
        fontWeight: 700,
        fontSize: Math.max(12, Math.floor(size * 0.42)),
        display: 'grid',
        placeItems: 'center',
        flexShrink: 0
      }}
    >
      {initial}
    </div>
  );
}
