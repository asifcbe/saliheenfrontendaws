import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FiShoppingBag, FiArrowLeft, FiMinus, FiPlus, FiCheck, FiShield, FiTruck } from 'react-icons/fi';
import { toast } from 'react-toastify';
import API from '../utils/api';
import { getImageUrl, handleImageError } from '../utils/api';
import { useCart } from '../context/CartContext';
import LoadingSpinner from '../components/LoadingSpinner';
import ProductCard from '../components/ProductCard';
import { Reveal, SplitText } from '../components/Reveal';

export default function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMl, setSelectedMl] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [activeImg, setActiveImg] = useState(0);
  const [added, setAdded] = useState(false);
  const zoomRef = useRef(null);
  const addedTimer = useRef(null);
  const { addItem } = useCart();

  useEffect(() => {
    setLoading(true);
    setActiveImg(0);
    setQuantity(1);
    API.get(`/api/products/${id}`)
      .then(({ data }) => {
        setProduct(data);
        setSelectedMl(data.variants?.[0]?.ml);
        return API.get(`/api/products?type=${data.type}&limit=5`).then(({ data: r }) => {
          setRelated((r.products || []).filter(p => p._id !== data._id).slice(0, 4));
        }).catch(() => setRelated([]));
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => () => clearTimeout(addedTimer.current), []);

  if (loading) return <div style={{ paddingTop: '70px' }}><LoadingSpinner fullPage /></div>;
  if (!product) return (
    <div style={{ paddingTop: '70px' }}>
      <div className="pd-missing">
        <h2>Product not found</h2>
        <p>This fragrance may have been retired or moved.</p>
        <Link to="/shop" className="btn btn-outline btn-pill"><FiArrowLeft /> Back to Shop</Link>
      </div>
      <style>{`.pd-missing { text-align: center; padding: 7rem 1.5rem; display: flex; flex-direction: column; align-items: center; gap: 0.8rem; animation: pageEnter 0.8s var(--ease-out-expo) both; } .pd-missing h2 { color: var(--gold); font-weight: 400; font-size: 2rem; } .pd-missing p { color: var(--text-muted); margin-bottom: 1rem; }`}</style>
    </div>
  );

  const selectedVariant = product.variants?.find(v => v.ml === selectedMl);
  const images = product.images?.length ? product.images : [null];

  const handleAddToCart = () => {
    if (!selectedVariant) return toast.error('Please select a size');
    addItem(product, selectedMl, quantity);
    toast.success(`${product.name} (${selectedMl}ml × ${quantity}) added to cart`);
    setAdded(true);
    clearTimeout(addedTimer.current);
    addedTimer.current = setTimeout(() => setAdded(false), 1800);
  };

  const onZoomMove = (e) => {
    const node = zoomRef.current;
    if (!node) return;
    const r = node.getBoundingClientRect();
    node.style.setProperty('--zx', `${((e.clientX - r.left) / r.width) * 100}%`);
    node.style.setProperty('--zy', `${((e.clientY - r.top) / r.height) * 100}%`);
  };

  return (
    <div style={{ paddingTop: '70px' }}>
      <div className="container product-detail">
        <nav className="pd-crumbs" aria-label="Breadcrumb">
          <Link to="/">Home</Link><span>/</span>
          <Link to="/shop">Shop</Link><span>/</span>
          <Link to={`/shop?type=${product.type}`} style={{ textTransform: 'capitalize' }}>{product.type}s</Link><span>/</span>
          <span className="current">{product.name}</span>
        </nav>

        <div className="product-grid">
          {/* Gallery */}
          <div className="product-gallery">
            <div ref={zoomRef} className="pd-main" onPointerMove={onZoomMove}>
              {images.map((img, i) => (
                <img
                  key={i}
                  src={getImageUrl(img)}
                  alt={i === activeImg ? product.name : ''}
                  className={i === activeImg ? 'active' : ''}
                  onError={handleImageError}
                />
              ))}
              <span className="pd-main-frame" aria-hidden="true" />
              <span className="pd-type-chip">{product.type}</span>
            </div>
            {images.length > 1 && (
              <div className="pd-thumbs">
                {images.map((img, i) => (
                  <button key={i} onClick={() => setActiveImg(i)} className={activeImg === i ? 'active' : ''} aria-label={`Show image ${i + 1}`}>
                    <img src={getImageUrl(img)} alt="" onError={handleImageError} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div className="product-info">
            <div className="pd-badges pd-in" style={{ animationDelay: '0.05s' }}>
              <span className="badge badge-gold" style={{ textTransform: 'capitalize' }}>{product.type}</span>
              {product.category && <span className="badge badge-gold">{product.category}</span>}
              {product.featured && <span className="badge pd-featured">✦ Featured</span>}
            </div>

            <h1 className="pd-title"><SplitText text={product.name} delay={0.1} /></h1>
            <div className="pd-rule pd-in" style={{ animationDelay: '0.3s' }} />

            {product.description && (
              <p className="pd-desc pd-in" style={{ animationDelay: '0.35s' }}>{product.description}</p>
            )}

            <div className="pd-block pd-in" style={{ animationDelay: '0.45s' }}>
              <p className="pd-label">Select size</p>
              <div className="pd-sizes">
                {product.variants?.map(v => (
                  <button key={v.ml} onClick={() => setSelectedMl(v.ml)} className={`pd-size ${selectedMl === v.ml ? 'active' : ''}`} aria-pressed={selectedMl === v.ml}>
                    <span className="pd-size-ml">{v.ml}ml</span>
                    <span className="pd-size-price">₹{v.price.toLocaleString()}</span>
                    {selectedMl === v.ml && <FiCheck className="pd-size-tick" size={12} />}
                  </button>
                ))}
              </div>
            </div>

            <div className="pd-price pd-in" style={{ animationDelay: '0.55s' }}>
              <span key={`${selectedMl}-${quantity}`} className="pd-price-num">
                ₹{selectedVariant ? (selectedVariant.price * quantity).toLocaleString() : '—'}
              </span>
              {selectedMl && <span className="pd-price-for">{quantity > 1 ? `${quantity} × ${selectedMl}ml` : `for ${selectedMl}ml`}</span>}
            </div>

            <div className="product-actions pd-in" style={{ animationDelay: '0.65s' }}>
              <div className="qty-control pd-qty">
                <button onClick={() => setQuantity(q => Math.max(1, q - 1))} aria-label="Decrease quantity"><FiMinus size={14} /></button>
                <span key={quantity} className="pd-qty-num">{quantity}</span>
                <button onClick={() => setQuantity(q => q + 1)} aria-label="Increase quantity"><FiPlus size={14} /></button>
              </div>
              <button onClick={handleAddToCart} className={`btn btn-primary btn-lg btn-pill pd-add ${added ? 'is-added' : ''}`}>
                <span className="pd-add-label"><FiShoppingBag size={18} /> Add to Cart</span>
                <span className="pd-add-done"><FiCheck size={18} /> Added to Cart</span>
              </button>
            </div>

            <div className="pd-trust pd-in" style={{ animationDelay: '0.75s' }}>
              <div><FiShield /> <span>Secure payments<br /><small>Powered by Razorpay</small></span></div>
              <div><FiTruck /> <span>Track every order<br /><small><Link to="/track-order">Live order status</Link></small></span></div>
            </div>

            {product.tags?.length > 0 && (
              <div className="pd-tags pd-in" style={{ animationDelay: '0.85s' }}>
                {product.tags.map(tag => <span key={tag}>#{tag}</span>)}
              </div>
            )}

            <Link to="/shop" className="pd-back pd-in" style={{ animationDelay: '0.9s' }}><FiArrowLeft size={14} /> Back to Shop</Link>
          </div>
        </div>

        {related.length > 0 && (
          <section className="pd-related">
            <div className="pd-related-head">
              <Reveal><p className="eyebrow">You may also like</p></Reveal>
              <h2 className="display-heading" style={{ fontSize: 'clamp(1.6rem, 3vw, 2.3rem)' }}>
                <SplitText text="More" /> <em><SplitText text={`${product.type}s`} delay={0.1} style={{ textTransform: 'capitalize' }} /></em>
              </h2>
            </div>
            <div className="grid-4">
              {related.map((p, i) => (
                <Reveal key={p._id} delay={i * 0.08} style={{ height: '100%' }}>
                  <ProductCard product={p} />
                </Reveal>
              ))}
            </div>
          </section>
        )}
      </div>

      <style>{`
        .product-detail { padding: 2rem 1.5rem 5rem; }
        .pd-crumbs { display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center; margin-bottom: 2rem; font-size: 0.7rem; letter-spacing: 0.18em; text-transform: uppercase; color: var(--text-muted); animation: pageEnter 0.7s var(--ease-out-expo) both; }
        .pd-crumbs a { color: var(--text-secondary); text-decoration: none; transition: color 0.3s; }
        .pd-crumbs a:hover { color: var(--gold); }
        .pd-crumbs .current { color: var(--gold); }

        .product-grid { display: grid; grid-template-columns: 1.05fr 1fr; gap: clamp(2rem, 5vw, 4.5rem); align-items: start; }
        .product-gallery { position: sticky; top: 90px; animation: pageEnter 1s var(--ease-out-expo) 0.1s both; }
        .pd-main {
          --zx: 50%; --zy: 50%;
          position: relative; overflow: hidden; aspect-ratio: 4 / 5; border-radius: var(--radius-xl);
          background: var(--black-surface); border: 1px solid var(--black-border); cursor: zoom-in;
          box-shadow: 0 30px 70px rgba(0,0,0,0.4);
        }
        .pd-main img {
          position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover;
          opacity: 0; transform: scale(1.06); transform-origin: var(--zx) var(--zy);
          transition: opacity 0.7s ease, transform 0.9s var(--ease-out-expo);
        }
        .pd-main img.active { opacity: 1; transform: scale(1); }
        @media (hover: hover) { .pd-main:hover img.active { transform: scale(1.6); transition: opacity 0.7s ease, transform 0.4s ease-out; } }
        .pd-main-frame { position: absolute; inset: 10px; border-radius: calc(var(--radius-xl) - 4px); border: 1px solid rgba(var(--accent-rgb),0.25); pointer-events: none; }
        .pd-type-chip {
          position: absolute; left: 1.1rem; bottom: 1.1rem; padding: 0.35rem 0.85rem; border-radius: 999px;
          font-size: 0.62rem; letter-spacing: 0.25em; text-transform: uppercase; color: var(--gold-pale);
          background: color-mix(in srgb, var(--black) 55%, transparent); backdrop-filter: blur(8px); border: 1px solid rgba(var(--accent-rgb),0.35);
        }
        .pd-thumbs { display: flex; gap: 0.6rem; overflow-x: auto; padding: 1rem 0.1rem 0.25rem; }
        .pd-thumbs button {
          width: 74px; height: 74px; flex-shrink: 0; border-radius: var(--radius-lg); overflow: hidden; padding: 0; cursor: pointer;
          border: 1px solid var(--black-border); background: none; opacity: 0.55; transition: all 0.4s var(--ease-out-expo);
        }
        .pd-thumbs button:hover { opacity: 0.9; transform: translateY(-3px); }
        .pd-thumbs button.active { opacity: 1; border-color: var(--gold); box-shadow: 0 0 0 2px rgba(var(--accent-rgb),0.25), var(--shadow-gold); }
        .pd-thumbs img { width: 100%; height: 100%; object-fit: cover; }

        .pd-in { animation: pageEnter 0.9s var(--ease-out-expo) both; }
        .pd-badges { display: flex; gap: 0.45rem; flex-wrap: wrap; margin-bottom: 1.1rem; }
        .pd-badges .badge { border-radius: 999px; padding: 0.25rem 0.75rem; }
        .pd-featured { color: var(--gold-bright); border: 1px solid var(--gold); background: rgba(var(--accent-rgb),0.15); }
        .pd-title { font-family: var(--font-heading); font-weight: 400; font-size: clamp(2.2rem, 4.6vw, 3.4rem); line-height: 1.08; color: var(--gold-pale); margin-bottom: 1.2rem; letter-spacing: -0.01em; }
        .pd-rule { width: 56px; height: 1px; background: linear-gradient(90deg, var(--gold), transparent); margin-bottom: 1.5rem; }
        .pd-desc { color: var(--text-secondary); line-height: 1.85; margin-bottom: 2rem; font-family: var(--font-accent); font-size: 1.18rem; }
        .pd-block { margin-bottom: 1.75rem; }
        .pd-label { font-size: 0.68rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.25em; margin-bottom: 0.75rem; }
        .pd-sizes { display: flex; gap: 0.6rem; flex-wrap: wrap; }
        .pd-size {
          position: relative; min-width: 92px; padding: 0.75rem 1.1rem; border-radius: var(--radius-lg); cursor: pointer;
          display: flex; flex-direction: column; align-items: center; gap: 0.15rem;
          background: var(--black-surface); border: 1px solid var(--black-border); color: var(--text-secondary);
          transition: all 0.4s var(--ease-out-expo);
        }
        .pd-size:hover { border-color: rgba(var(--accent-rgb),0.55); transform: translateY(-3px); }
        .pd-size.active { background: rgba(var(--accent-rgb),0.12); border-color: var(--gold); color: var(--gold-bright); box-shadow: var(--shadow-gold); }
        .pd-size-ml { font-weight: 600; font-size: 0.95rem; }
        .pd-size-price { font-size: 0.75rem; opacity: 0.8; }
        .pd-size-tick { position: absolute; top: -7px; right: -7px; width: 20px; height: 20px; padding: 4px; border-radius: 50%; background: var(--gold); color: var(--black); animation: popIn 0.4s var(--ease-out-expo) both; }

        .pd-price { display: flex; align-items: baseline; gap: 0.7rem; margin-bottom: 1.6rem; }
        .pd-price-num { font-family: var(--font-heading); font-size: clamp(2rem, 3.6vw, 2.6rem); color: var(--gold); font-weight: 600; display: inline-block; animation: pageEnter 0.5s var(--ease-out-expo) both; }
        .pd-price-for { color: var(--text-muted); font-size: 0.85rem; }

        .product-actions { display: flex; gap: 0.9rem; align-items: center; flex-wrap: wrap; margin-bottom: 1.75rem; }
        .pd-qty { border-radius: 999px; height: 52px; }
        .pd-qty button { width: 44px; height: 100%; }
        .pd-qty-num { min-width: 44px !important; display: inline-block; text-align: center; animation: popIn 0.35s var(--ease-out-expo); }
        .pd-add { flex: 1; min-width: 220px; justify-content: center; height: 52px; }
        .pd-add > span { display: inline-flex; align-items: center; gap: 0.55rem; transition: transform 0.5s var(--ease-out-expo), opacity 0.3s ease; }
        .pd-add-done { position: absolute; inset: 0; justify-content: center; transform: translateY(120%); opacity: 0; }
        .pd-add.is-added .pd-add-label { transform: translateY(-120%); opacity: 0; }
        .pd-add.is-added .pd-add-done { transform: none; opacity: 1; }

        .pd-trust { display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; margin-bottom: 1.5rem; }
        .pd-trust > div {
          display: flex; align-items: center; gap: 0.8rem; padding: 0.9rem 1rem; border-radius: var(--radius-lg);
          background: var(--black-card); border: 1px solid var(--black-border); font-size: 0.84rem; color: var(--text-primary); line-height: 1.35;
          transition: border-color 0.3s ease;
        }
        .pd-trust > div:hover { border-color: rgba(var(--accent-rgb),0.4); }
        .pd-trust svg { color: var(--gold); flex-shrink: 0; width: 20px; height: 20px; }
        .pd-trust small { color: var(--text-muted); font-size: 0.72rem; }
        .pd-trust small a { color: var(--gold); text-decoration: none; }
        .pd-tags { display: flex; gap: 0.4rem; flex-wrap: wrap; margin-bottom: 1.5rem; }
        .pd-tags span { padding: 0.25rem 0.8rem; border-radius: 999px; background: var(--black-surface); border: 1px solid var(--black-border); color: var(--text-muted); font-size: 0.74rem; transition: all 0.3s; }
        .pd-tags span:hover { color: var(--gold); border-color: rgba(var(--accent-rgb),0.4); }
        .pd-back { display: inline-flex; align-items: center; gap: 0.45rem; color: var(--text-secondary); text-decoration: none; font-size: 0.82rem; transition: color 0.3s, gap 0.4s var(--ease-out-expo); }
        .pd-back:hover { color: var(--gold); gap: 0.75rem; }

        .pd-related { margin-top: clamp(4rem, 9vw, 6.5rem); padding-top: clamp(3rem, 6vw, 4rem); border-top: 1px solid var(--black-border); }
        .pd-related-head { display: flex; flex-direction: column; gap: 0.9rem; margin-bottom: 2.25rem; }

        @media (max-width: 900px) { .product-grid { gap: 2.5rem; } }
        @media (max-width: 768px) {
          .product-detail { padding: 1.25rem 1rem 3rem; }
          .product-grid { grid-template-columns: 1fr; gap: 1.75rem; }
          .product-gallery { position: static; }
          .pd-main { aspect-ratio: 1 / 1; }
          .pd-desc { font-size: 1.05rem; }
          .product-actions { gap: 0.75rem; }
          .pd-qty { width: 100%; justify-content: space-between; }
          .pd-add { width: 100%; min-width: 0; flex: 1 1 100%; }
          .pd-trust { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
}
