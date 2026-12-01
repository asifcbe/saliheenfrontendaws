import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiX, FiTrash2, FiShoppingBag, FiArrowRight, FiLock } from 'react-icons/fi';
import { useCart } from '../context/CartContext';
import { getImageUrl, handleImageError } from '../utils/api';

export default function CartSidebar() {
  const { items, removeItem, updateQty, subtotal, isOpen, setIsOpen, itemCount } = useCart();
  const navigate = useNavigate();

  const handleCheckout = () => {
    setIsOpen(false);
    navigate('/checkout');
  };

  /* Esc closes the drawer */
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => { if (e.key === 'Escape') setIsOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, setIsOpen]);

  return (
    <>
      <div className={`cart-overlay ${isOpen ? 'open' : ''}`} onClick={() => setIsOpen(false)} aria-hidden="true" />
      <aside className={`cart-drawer ${isOpen ? 'open' : ''}`} aria-hidden={!isOpen} aria-label="Shopping cart">
        <div className="cart-head">
          <div className="cart-head-title">
            <span className="cart-head-icon"><FiShoppingBag size={17} /></span>
            <h3>Your Cart</h3>
            {itemCount > 0 && <span key={itemCount} className="cart-count">{itemCount}</span>}
          </div>
          <button onClick={() => setIsOpen(false)} className="cart-close" aria-label="Close cart">
            <FiX size={20} />
          </button>
        </div>

        <div className="cart-body">
          {items.length === 0 ? (
            <div className="cart-empty">
              <div className="cart-empty-icon"><FiShoppingBag size={34} /></div>
              <p className="cart-empty-title">Your cart is empty</p>
              <p className="cart-empty-sub">Add some fragrances to get started</p>
              <button className="btn btn-outline btn-sm btn-pill" onClick={() => { setIsOpen(false); navigate('/shop'); }}>
                Browse the collection <FiArrowRight className="btn-arrow" />
              </button>
            </div>
          ) : (
            <ul className="cart-items">
              {items.map((item, i) => (
                <li key={item.key} className="cart-item" style={{ animationDelay: isOpen ? `${0.1 + i * 0.06}s` : '0s' }}>
                  <img src={getImageUrl(item.image)} alt={item.name} onError={handleImageError} />
                  <div className="cart-item-info">
                    <p className="cart-item-name">{item.name}</p>
                    <p className="cart-item-meta">{item.type} • {item.ml}ml</p>
                    <div className="cart-item-row">
                      <div className="qty-control cart-qty">
                        <button onClick={() => updateQty(item.key, item.quantity - 1)} aria-label="Decrease quantity">−</button>
                        <span key={item.quantity} className="cart-qty-num">{item.quantity}</span>
                        <button onClick={() => updateQty(item.key, item.quantity + 1)} aria-label="Increase quantity">+</button>
                      </div>
                      <span className="cart-item-price">₹{(item.price * item.quantity).toLocaleString()}</span>
                    </div>
                  </div>
                  <button onClick={() => removeItem(item.key)} className="cart-remove" aria-label={`Remove ${item.name}`}>
                    <FiTrash2 size={14} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="cart-foot">
            <div className="cart-subtotal">
              <span>Subtotal</span>
              <strong key={subtotal}>₹{subtotal.toLocaleString()}</strong>
            </div>
            <p className="cart-note">Shipping & any COD charges are calculated at checkout.</p>
            <button onClick={handleCheckout} className="btn btn-primary btn-lg btn-pill cart-checkout">
              Proceed to Checkout <FiArrowRight className="btn-arrow" />
            </button>
            <p className="cart-secure"><FiLock size={11} /> Secure checkout</p>
          </div>
        )}
      </aside>

      <style>{`
        .cart-overlay {
          position: fixed; inset: 0; z-index: 1100; background: rgba(0,0,0,0.6);
          backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px);
          opacity: 0; visibility: hidden; transition: opacity 0.45s ease, visibility 0s linear 0.45s;
        }
        .cart-overlay.open { opacity: 1; visibility: visible; transition: opacity 0.45s ease, visibility 0s; }
        .cart-drawer {
          position: fixed; top: 0; right: 0; bottom: 0; z-index: 1200; width: 100%; max-width: 430px;
          display: flex; flex-direction: column;
          background: linear-gradient(180deg, var(--black-rich), var(--black));
          border-left: 1px solid rgba(var(--accent-rgb),0.2);
          box-shadow: -30px 0 80px rgba(0,0,0,0.5);
          transform: translateX(105%); transition: transform 0.6s var(--ease-out-expo);
          visibility: hidden;
        }
        .cart-drawer.open { transform: none; visibility: visible; }
        .cart-drawer:not(.open) { transition: transform 0.5s var(--ease-out-expo), visibility 0s linear 0.5s; }
        .cart-drawer::before { content: ''; position: absolute; left: -1px; top: 10%; bottom: 10%; width: 1px; background: linear-gradient(transparent, var(--gold), transparent); opacity: 0.6; }

        .cart-head { display: flex; align-items: center; justify-content: space-between; padding: 1.3rem 1.5rem; border-bottom: 1px solid var(--black-border); }
        .cart-head-title { display: flex; align-items: center; gap: 0.7rem; }
        .cart-head-icon { width: 34px; height: 34px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: var(--gold); background: rgba(var(--accent-rgb),0.1); border: 1px solid rgba(var(--accent-rgb),0.3); }
        .cart-head h3 { font-family: var(--font-heading); font-weight: 500; color: var(--gold-pale); font-size: 1.2rem; }
        .cart-count { min-width: 22px; height: 22px; padding: 0 6px; border-radius: 999px; display: inline-flex; align-items: center; justify-content: center; font-size: 0.7rem; font-weight: 700; color: var(--black); background: var(--gold); animation: popIn 0.45s var(--ease-out-expo) both; }
        .cart-close { width: 38px; height: 38px; border-radius: 50%; border: 1px solid var(--black-border); background: transparent; color: var(--text-secondary); cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.45s var(--ease-out-expo); }
        .cart-close:hover { color: var(--gold); border-color: var(--gold); transform: rotate(90deg); }

        .cart-body { flex: 1; overflow-y: auto; padding: 1.1rem; }
        .cart-items { list-style: none; display: flex; flex-direction: column; gap: 0.8rem; }
        .cart-drawer.open .cart-item { animation: slideInRight 0.6s var(--ease-out-expo) both; }
        .cart-item {
          position: relative; display: flex; gap: 0.95rem; align-items: flex-start; padding: 0.85rem;
          background: var(--black-card); border: 1px solid var(--black-border); border-radius: var(--radius-lg);
          transition: border-color 0.3s ease, transform 0.4s var(--ease-out-expo);
        }
        .cart-item:hover { border-color: rgba(var(--accent-rgb),0.35); }
        .cart-item img { width: 68px; height: 68px; object-fit: cover; border-radius: var(--radius-lg); border: 1px solid var(--black-border); flex-shrink: 0; }
        .cart-item-info { flex: 1; min-width: 0; }
        .cart-item-name { font-family: var(--font-heading); font-size: 0.98rem; color: var(--text-primary); margin-bottom: 0.15rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; padding-right: 1.5rem; }
        .cart-item-meta { font-size: 0.72rem; color: var(--text-muted); margin-bottom: 0.55rem; text-transform: capitalize; letter-spacing: 0.04em; }
        .cart-item-row { display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; }
        .cart-qty { border-radius: 999px; }
        .cart-qty button { width: 28px; height: 28px; }
        .cart-qty-num { min-width: 30px !important; font-size: 0.82rem !important; display: inline-block; animation: popIn 0.35s var(--ease-out-expo); }
        .cart-item-price { color: var(--gold); font-weight: 600; font-size: 0.95rem; }
        .cart-remove { position: absolute; top: 0.6rem; right: 0.6rem; background: none; border: none; cursor: pointer; color: var(--text-muted); padding: 4px; border-radius: 50%; transition: color 0.3s, background 0.3s, transform 0.4s var(--ease-out-expo); }
        .cart-remove:hover { color: #e74c3c; background: rgba(231,76,60,0.1); transform: rotate(-12deg) scale(1.1); }

        .cart-empty { text-align: center; padding: 3.5rem 1rem; display: flex; flex-direction: column; align-items: center; }
        .cart-empty-icon { width: 86px; height: 86px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: var(--gold); border: 1px dashed rgba(var(--accent-rgb),0.4); margin-bottom: 1.4rem; animation: floatY 4s ease-in-out infinite; background: radial-gradient(circle, rgba(var(--accent-rgb),0.1), transparent 70%); }
        .cart-empty-title { font-family: var(--font-heading); font-size: 1.3rem; color: var(--gold-pale); margin-bottom: 0.35rem; }
        .cart-empty-sub { font-size: 0.86rem; color: var(--text-muted); margin-bottom: 1.6rem; }

        .cart-foot { padding: 1.3rem 1.4rem 1.2rem; border-top: 1px solid var(--black-border); background: var(--black-surface); }
        .cart-subtotal { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 0.3rem; }
        .cart-subtotal span { color: var(--text-secondary); font-size: 0.8rem; letter-spacing: 0.2em; text-transform: uppercase; }
        .cart-subtotal strong { font-family: var(--font-heading); color: var(--gold); font-size: 1.5rem; font-weight: 600; animation: pageEnter 0.5s var(--ease-out-expo) both; }
        .cart-note { font-size: 0.74rem; color: var(--text-muted); margin-bottom: 1rem; }
        .cart-checkout { width: 100%; justify-content: center; }
        .cart-secure { display: flex; align-items: center; justify-content: center; gap: 0.35rem; margin-top: 0.75rem; font-size: 0.68rem; letter-spacing: 0.15em; text-transform: uppercase; color: var(--text-muted); }
      `}</style>
    </>
  );
}
