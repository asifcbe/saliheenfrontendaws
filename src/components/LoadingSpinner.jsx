import React from 'react';

export default function LoadingSpinner({ fullPage = false, label = 'Saliheen' }) {
  return (
    <div className="loading-overlay" style={fullPage ? { minHeight: '60vh' } : undefined}>
      <div className="brand-loader" role="status" aria-label="Loading">
        <div className="brand-loader-ring" />
        <span className="brand-loader-text">{label}</span>
      </div>
    </div>
  );
}
