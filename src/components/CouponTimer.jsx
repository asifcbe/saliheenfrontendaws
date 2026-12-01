import React, { useState, useEffect } from 'react';
import { FiClock, FiTag, FiCopy, FiCheck } from 'react-icons/fi';
import API from '../utils/api';

export default function CouponTimer() {
  const [coupon, setCoupon] = useState(null);
  const [timeLeft, setTimeLeft] = useState({});
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    API.get('/api/coupons/expiring').then(({ data }) => setCoupon(data)).catch(() => {});
  }, []);

  useEffect(() => {
    if (!coupon?.expiryDate) return;
    const calc = () => {
      const diff = new Date(coupon.expiryDate) - new Date();
      if (diff <= 0) { setCoupon(null); return; }
      setTimeLeft({
        days: Math.floor(diff / 86400000),
        hours: Math.floor((diff % 86400000) / 3600000),
        minutes: Math.floor((diff % 3600000) / 60000),
        seconds: Math.floor((diff % 60000) / 1000)
      });
    };
    calc();
    const timer = setInterval(calc, 1000);
    return () => clearInterval(timer);
  }, [coupon]);

  if (!coupon) return null;

  const pad = (n) => String(n).padStart(2, '0');

  const copy = () => {
    navigator.clipboard?.writeText(coupon.code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }).catch(() => {});
  };

  return (
    <div className="coupon">
      <div className="coupon-left">
        <span className="coupon-label"><FiTag size={13} /> Limited Time Offer</span>
        {coupon.description && <p className="coupon-desc">{coupon.description}</p>}
        <button className={`coupon-code ${copied ? 'copied' : ''}`} onClick={copy} aria-label={`Copy coupon code ${coupon.code}`}>
          <span>{coupon.code}</span>
          {copied ? <FiCheck size={15} /> : <FiCopy size={14} />}
          <em>{copied ? 'Copied!' : 'Tap to copy'}</em>
        </button>
      </div>

      <div className="coupon-right">
        <span className="coupon-exp"><FiClock size={12} /> Expires in</span>
        <div className="coupon-clock">
          {[
            { value: timeLeft.days, label: 'Days' },
            { value: timeLeft.hours, label: 'Hrs' },
            { value: timeLeft.minutes, label: 'Min' },
            { value: timeLeft.seconds, label: 'Sec' }
          ].map(({ value, label }) => (
            <div key={label} className="coupon-unit">
              <div className="coupon-digit"><span key={value}>{pad(value || 0)}</span></div>
              <small>{label}</small>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        .coupon {
          position: relative; overflow: hidden; margin: 2.5rem auto 0; max-width: 860px;
          display: flex; align-items: center; justify-content: space-between; gap: 1.5rem; flex-wrap: wrap;
          padding: 1.5rem 2rem; border-radius: var(--radius-xl);
          background: linear-gradient(120deg, rgba(var(--accent-rgb),0.12), var(--black-card) 45%, rgba(var(--accent-rgb),0.08));
          border: 1px solid rgba(var(--accent-rgb),0.4);
          box-shadow: 0 0 40px rgba(var(--accent-rgb),0.12);
          animation: pageEnter 0.9s var(--ease-out-expo) both;
        }
        .coupon::after {
          content: ''; position: absolute; top: 0; left: -40%; width: 30%; height: 100%; pointer-events: none;
          background: linear-gradient(100deg, transparent, rgba(255,255,255,0.08), transparent); transform: skewX(-20deg);
          animation: couponSheen 5s ease-in-out infinite;
        }
        @keyframes couponSheen { 0%, 60% { left: -40%; } 100% { left: 140%; } }
        .coupon-left { display: flex; flex-direction: column; gap: 0.5rem; align-items: flex-start; }
        .coupon-label { display: inline-flex; align-items: center; gap: 0.45rem; font-family: var(--font-heading); color: var(--gold); font-size: 1.15rem; }
        .coupon-desc { color: var(--text-secondary); font-size: 0.88rem; }
        .coupon-code {
          display: inline-flex; align-items: center; gap: 0.6rem; cursor: pointer; position: relative;
          padding: 0.5rem 1.1rem; border-radius: var(--radius-lg); border: 1px dashed var(--gold);
          background: rgba(var(--accent-rgb),0.1); color: var(--gold-bright); transition: all 0.35s var(--ease-out-expo);
        }
        .coupon-code span { font-weight: 700; letter-spacing: 0.18em; font-size: 1.15rem; }
        .coupon-code em { font-style: normal; font-size: 0.6rem; letter-spacing: 0.15em; text-transform: uppercase; color: var(--text-muted); }
        .coupon-code:hover { background: rgba(var(--accent-rgb),0.18); transform: translateY(-2px); box-shadow: var(--shadow-gold); }
        .coupon-code.copied { border-style: solid; }
        .coupon-code.copied em { color: var(--gold); }
        .coupon-right { display: flex; flex-direction: column; align-items: center; gap: 0.5rem; }
        .coupon-exp { display: inline-flex; align-items: center; gap: 0.35rem; color: var(--text-muted); font-size: 0.68rem; letter-spacing: 0.2em; text-transform: uppercase; }
        .coupon-clock { display: flex; gap: 0.55rem; }
        .coupon-unit { text-align: center; }
        .coupon-digit {
          width: 56px; height: 56px; border-radius: var(--radius-lg); overflow: hidden;
          display: flex; align-items: center; justify-content: center;
          background: var(--black-surface); border: 1px solid rgba(var(--accent-rgb),0.35);
          font-family: var(--font-heading); font-size: 1.5rem; font-weight: 600; color: var(--gold);
          box-shadow: inset 0 -10px 20px rgba(0,0,0,0.2);
        }
        .coupon-digit span { display: inline-block; animation: digitIn 0.45s var(--ease-out-expo) both; }
        @keyframes digitIn { from { transform: translateY(-60%); opacity: 0; } to { transform: none; opacity: 1; } }
        .coupon-unit small { display: block; font-size: 0.6rem; color: var(--text-muted); margin-top: 0.3rem; text-transform: uppercase; letter-spacing: 0.15em; }
        @media (max-width: 640px) {
          .coupon { flex-direction: column; text-align: center; padding: 1.4rem 1.1rem; }
          .coupon-left { align-items: center; }
          .coupon-digit { width: 48px; height: 48px; font-size: 1.25rem; }
        }
      `}</style>
    </div>
  );
}
