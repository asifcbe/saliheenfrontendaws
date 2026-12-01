import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiShoppingBag, FiEye, FiCheck } from 'react-icons/fi';
import { useCart } from '../context/CartContext';
import { getImageUrl, handleImageError } from '../utils/api';
import { toast } from 'react-toastify';
import { useTilt } from './Reveal';

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const [selectedMl, setSelectedMl] = useState(product.variants?.[0]?.ml);
  const [added, setAdded] = useState(false);
  const addedTimer = useRef(null);
  const tiltRef = useTilt(5);
  const selectedVariant = product.variants?.find(v => v.ml === selectedMl);
  const secondImage = product.images?.[1];

  useEffect(() => () => clearTimeout(addedTimer.current), []);

  const handleAddToCart = (e) => {
    e.preventDefault();
    if (!selectedVariant) return;
    addItem(product, selectedMl);
    toast.success(`${product.name} added to cart`);
    setAdded(true);
    clearTimeout(addedTimer.current);
    addedTimer.current = setTimeout(() => setAdded(false), 1600);
  };

  return (
    <div ref={tiltRef} className="product-card">
      <div className="pc-inner">
        <Link to={`/product/${product._id}`} className="pc-media" aria-label={product.name}>
          <img
            className="pc-img pc-img-main"
            src={getImageUrl(product.images?.[0])}
            alt={product.name}
            loading="lazy"
            onError={handleImageError}
          />
          {secondImage && (
            <img className="pc-img pc-img-alt" src={getImageUrl(secondImage)} alt="" loading="lazy" onError={handleImageError} />
          )}
          <span className="pc-shine" aria-hidden="true" />
          <span className="pc-vignette" aria-hidden="true" />

          <div className="pc-badges">
            <span className="badge badge-gold" style={{ textTransform: 'capitalize' }}>{product.type}</span>
            {product.featured && <span className="badge pc-featured">✦ Featured</span>}
          </div>
          <span className="pc-eye" aria-hidden="true"><FiEye size={15} /></span>
          <span className="pc-quick" aria-hidden="true">View details</span>
        </Link>

        <div className="pc-body">
          <p className="pc-category">{product.category || product.type || '\u00A0'}</p>
          <Link to={`/product/${product._id}`} className="pc-title-link">
            <h3 className="pc-title">{product.name}</h3>
          </Link>

          <div className="pc-variants">
            {product.variants?.map(v => (
              <button
                key={v.ml}
                onClick={() => setSelectedMl(v.ml)}
                className={`variant-btn ${selectedMl === v.ml ? 'active' : ''}`}
                aria-pressed={selectedMl === v.ml}
              >
                {v.ml}ml
              </button>
            ))}
          </div>

          <div className="pc-foot">
            <span key={selectedMl} className="price">
              ₹{selectedVariant?.price?.toLocaleString() || '—'}
            </span>
            <button onClick={handleAddToCart} className={`btn btn-primary btn-sm pc-add ${added ? 'is-added' : ''}`} aria-label={`Add ${product.name} to cart`}>
              <span className="pc-add-label"><FiShoppingBag size={14} /> Add</span>
              <span className="pc-add-done"><FiCheck size={15} /> Added</span>
            </button>
          </div>
        </div>
      </div>

      <style>{`
        .product-card { height: 100%; min-width: 0; perspective: 1000px; --tilt-x: 0deg; --tilt-y: 0deg; --glare-x: 50%; --glare-y: 0%; }
        .pc-inner {
          height: 100%; display: flex; flex-direction: column; position: relative; overflow: hidden;
          background: linear-gradient(170deg, var(--black-card), var(--black-surface));
          border: 1px solid var(--black-border); border-radius: var(--radius-xl);
          transform: rotateX(var(--tilt-x)) rotateY(var(--tilt-y));
          transition: transform 0.6s var(--ease-out-expo), box-shadow 0.5s ease, border-color 0.4s ease;
          transform-style: preserve-3d;
        }
        .product-card:hover .pc-inner {
          border-color: rgba(var(--accent-rgb),0.45);
          box-shadow: 0 24px 50px rgba(0,0,0,0.45), var(--shadow-gold);
          transform: translateY(-6px) rotateX(var(--tilt-x)) rotateY(var(--tilt-y));
        }
        .pc-inner::after {
          content: ''; position: absolute; inset: 0; pointer-events: none; border-radius: inherit; z-index: 3;
          background: radial-gradient(circle at var(--glare-x) var(--glare-y), rgba(var(--accent-rgb),0.14), transparent 55%);
          opacity: 0; transition: opacity 0.4s ease;
        }
        .product-card:hover .pc-inner::after { opacity: 1; }

        .pc-media { position: relative; display: block; width: 100%; aspect-ratio: 5 / 6; height: auto; flex-shrink: 0; overflow: hidden; background: var(--black-surface); }
        .pc-img { position: absolute; inset: 0; width: 100%; height: 100%; max-width: none; object-fit: cover; object-position: center; transition: transform 1.1s var(--ease-out-expo), opacity 0.7s ease; }
        .product-card:hover .pc-img-main { transform: scale(1.08); }
        .pc-img-alt { opacity: 0; transform: scale(1.06); }
        .product-card:hover .pc-img-alt { opacity: 1; transform: scale(1); }
        .pc-vignette { position: absolute; inset: 0; background: linear-gradient(to top, rgba(0,0,0,0.55), transparent 45%); opacity: 0.6; transition: opacity 0.5s ease; }
        .product-card:hover .pc-vignette { opacity: 1; }
        .pc-shine {
          position: absolute; top: 0; left: -75%; width: 50%; height: 100%; z-index: 2;
          background: linear-gradient(100deg, transparent, rgba(255,255,255,0.22), transparent);
          transform: skewX(-20deg); pointer-events: none;
        }
        .product-card:hover .pc-shine { animation: pcShine 1s var(--ease-out-expo); }
        @keyframes pcShine { to { left: 130%; } }

        .pc-badges { position: absolute; top: 0.8rem; left: 0.8rem; display: flex; gap: 0.4rem; flex-wrap: wrap; z-index: 2; }
        .pc-badges .badge { backdrop-filter: blur(6px); background: color-mix(in srgb, var(--black) 55%, transparent); border-radius: 999px; padding: 0.22rem 0.65rem; }
        .pc-featured { color: var(--gold-bright); border: 1px solid rgba(var(--accent-rgb),0.6); }
        .pc-eye {
          position: absolute; top: 0.8rem; right: 0.8rem; z-index: 2; width: 36px; height: 36px; border-radius: 50%;
          display: flex; align-items: center; justify-content: center; color: var(--gold-pale);
          background: color-mix(in srgb, var(--black) 55%, transparent); border: 1px solid rgba(var(--accent-rgb),0.3);
          backdrop-filter: blur(6px); opacity: 0; transform: translateY(-8px) scale(0.8);
          transition: opacity 0.4s ease, transform 0.5s var(--ease-out-expo);
        }
        .product-card:hover .pc-eye { opacity: 1; transform: none; }
        .pc-quick {
          position: absolute; left: 50%; bottom: 1rem; z-index: 2; transform: translate(-50%, 14px); opacity: 0;
          font-size: 0.66rem; letter-spacing: 0.25em; text-transform: uppercase; color: var(--gold-pale);
          padding: 0.45rem 1rem; border-radius: 999px; white-space: nowrap;
          border: 1px solid rgba(var(--accent-rgb),0.45); background: color-mix(in srgb, var(--black) 50%, transparent);
          backdrop-filter: blur(6px); transition: opacity 0.4s ease, transform 0.55s var(--ease-out-expo);
        }
        .product-card:hover .pc-quick { opacity: 1; transform: translate(-50%, 0); }

        .pc-body { padding: 1.1rem 1.15rem 1.2rem; display: flex; flex-direction: column; flex: 1; min-width: 0; position: relative; z-index: 4; }
        .pc-category { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; text-transform: uppercase; font-size: 0.62rem; letter-spacing: 0.25em; text-transform: uppercase; color: var(--text-muted); margin-bottom: 0.3rem; }
        .pc-title-link { text-decoration: none; }
        .pc-title {
          font-family: var(--font-heading); font-weight: 500; font-size: 1.08rem; color: var(--text-primary);
          margin-bottom: 0.7rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; transition: color 0.3s ease;
        }
        .product-card:hover .pc-title { color: var(--gold-bright); }
        .pc-variants { display: flex; gap: 0.4rem; flex-wrap: nowrap; overflow-x: auto; scrollbar-width: none; margin-bottom: 0.9rem; padding: 2px 1px; }
        .pc-variants::-webkit-scrollbar { display: none; }
        .variant-btn { flex-shrink: 0; }
        .variant-btn {
          padding: 0.25rem 0.7rem; border-radius: 999px; cursor: pointer; font-size: 0.72rem;
          background: var(--black-surface); border: 1px solid var(--black-border); color: var(--text-muted);
          transition: all 0.35s var(--ease-out-expo);
        }
        .variant-btn:hover { border-color: rgba(var(--accent-rgb),0.5); color: var(--gold); transform: translateY(-1px); }
        .variant-btn.active { background: rgba(var(--accent-rgb),0.16); border-color: var(--gold); color: var(--gold-bright); box-shadow: 0 0 12px rgba(var(--accent-rgb),0.25); }

        .pc-foot { display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; margin-top: auto; }
        .pc-foot .price { color: var(--gold); font-family: var(--font-heading); font-weight: 600; font-size: 1.2rem; animation: pageEnter 0.5s var(--ease-out-expo) both; }
        .pc-add { min-width: 86px; }
        .pc-add > span { display: inline-flex; align-items: center; gap: 0.35rem; transition: transform 0.45s var(--ease-out-expo), opacity 0.3s ease; }
        .pc-add-done { position: absolute; inset: 0; justify-content: center; transform: translateY(120%); opacity: 0; }
        .pc-add.is-added .pc-add-label { transform: translateY(-120%); opacity: 0; }
        .pc-add.is-added .pc-add-done { transform: none; opacity: 1; }

        @media (max-width: 768px) {
          .pc-media { aspect-ratio: 1 / 1; }
          .pc-title { font-size: 0.92rem; }
          .pc-body { padding: 0.8rem; }
          .pc-quick { display: none; }
        }
        @media (max-width: 480px) {
          .pc-inner { border-radius: var(--radius-lg); }
          .pc-media { aspect-ratio: 1 / 0.92; }
          .pc-title { font-size: 0.82rem; margin-bottom: 0.4rem; }
          .pc-body { padding: 0.6rem; }
          .pc-category { font-size: 0.55rem; letter-spacing: 0.15em; }
          .pc-badges { top: 0.45rem; left: 0.45rem; gap: 0.25rem; }
          .pc-badges .badge { padding: 0.12rem 0.4rem; font-size: 0.56rem; }
          .pc-eye { display: none; }
          .variant-btn { padding: 0.15rem 0.45rem; font-size: 0.64rem; }
          .pc-variants { margin-bottom: 0.6rem; }
          .pc-foot .price { font-size: 0.9rem; }
          .pc-add { min-width: 0; padding: 0.35rem 0.6rem !important; font-size: 0.68rem !important; }
        }
      `}</style>
    </div>
  );
}
