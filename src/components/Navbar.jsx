import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { FiShoppingBag, FiUser, FiLogOut, FiSettings, FiPackage, FiChevronDown } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import API from '../utils/api';
import { getImageUrl } from '../utils/api';

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/shop', label: 'Shop' },
  { to: '/shop?type=perfume', label: 'Perfumes' },
  { to: '/shop?type=attar', label: 'Attars' },
  { to: '/track-order', label: 'Track Order' },
  { to: '/contactus', label: 'Contact' }
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [settings, setSettings] = useState({});
  const [bump, setBump] = useState(false);
  const { user, logout, isAdmin } = useAuth();
  const { itemCount, setIsOpen } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const lastY = useRef(0);
  const prevCount = useRef(itemCount);
  const userRef = useRef(null);

  useEffect(() => {
    API.get('/api/settings').then(({ data }) => setSettings(data)).catch(() => {});
  }, []);

  /* Solid on scroll; tuck away while scrolling down, return on scroll up */
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 30);
      if (y > 320 && y > lastY.current + 4) setHidden(true);
      else if (y < lastY.current - 4 || y < 320) setHidden(false);
      lastY.current = y;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setMenuOpen(false); setUserOpen(false); }, [location]);

  /* Lock page scroll behind the mobile menu */
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [menuOpen]);

  /* Cart icon bumps whenever something is added */
  useEffect(() => {
    if (itemCount > prevCount.current) {
      setBump(true);
      const t = setTimeout(() => setBump(false), 650);
      prevCount.current = itemCount;
      return () => clearTimeout(t);
    }
    prevCount.current = itemCount;
  }, [itemCount]);

  /* Close the account menu on outside click */
  useEffect(() => {
    if (!userOpen) return;
    const onDown = (e) => { if (userRef.current && !userRef.current.contains(e.target)) setUserOpen(false); };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [userOpen]);

  const handleLogout = () => { logout(); navigate('/'); };

  const current = location.pathname + location.search;
  const isActive = (to) => (to.includes('?') ? current === to : location.pathname === to && !location.search);

  return (
    <>
      <nav className={`site-nav ${scrolled ? 'is-scrolled' : ''} ${hidden && !menuOpen ? 'is-hidden' : ''} ${menuOpen ? 'menu-open' : ''}`}>
        <div className="container nav-inner">
          <Link to="/" className="nav-logo" aria-label={settings.storeName || 'Saliheen Perfumes'}>
            {settings.logo ? (
              <img src={getImageUrl(settings.logo)} alt="Logo" />
            ) : (
              <span className="nav-wordmark">
                <span className="text-gold-shimmer">{settings.storeName || 'Saliheen'}</span>
                <small>Perfumes</small>
              </span>
            )}
          </Link>

          <div className="nav-desktop">
            {navLinks.map((link, i) => (
              <Link key={link.to} to={link.to} className={`nav-link ${isActive(link.to) ? 'active' : ''}`} style={{ animationDelay: `${0.15 + i * 0.06}s` }}>
                {link.label}
              </Link>
            ))}
          </div>

          <div className="nav-actions">
            <button onClick={() => setIsOpen(true)} className={`nav-icon-btn ${bump ? 'bump' : ''}`} aria-label={`Open cart, ${itemCount} items`}>
              <FiShoppingBag size={21} />
              {itemCount > 0 && <span key={itemCount} className="nav-badge">{itemCount}</span>}
            </button>

            {user ? (
              <div className={`user-menu ${userOpen ? 'open' : ''}`} ref={userRef}>
                <button className="user-trigger" onClick={() => setUserOpen(o => !o)} aria-expanded={userOpen}>
                  <span className="user-avatar">{user.name?.[0]?.toUpperCase() || <FiUser size={14} />}</span>
                  <span className="hide-mobile">{user.name.split(' ')[0]}</span>
                  <FiChevronDown size={14} className="hide-mobile chev" />
                </button>
                <div className="dropdown-menu">
                  <div className="dropdown-head">
                    <span>Signed in as</span>
                    <strong>{user.name}</strong>
                  </div>
                  {isAdmin ? (
                    <Link to="/admin"><FiSettings size={14} /> Admin Panel</Link>
                  ) : (
                    <Link to="/my-orders"><FiPackage size={14} /> My Orders</Link>
                  )}
                  <button onClick={handleLogout}><FiLogOut size={14} /> Logout</button>
                </div>
              </div>
            ) : (
              <Link to="/login" className="btn btn-outline btn-sm btn-pill nav-login">Login</Link>
            )}

            <button onClick={() => setMenuOpen(!menuOpen)} className={`hamburger ${menuOpen ? 'open' : ''}`} aria-label="Toggle menu" aria-expanded={menuOpen}>
              <span /><span /><span />
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile menu — full-screen sheet with staggered links */}
      <div className={`mobile-menu ${menuOpen ? 'open' : ''}`} aria-hidden={!menuOpen}>
        <div className="mobile-menu-inner">
          {navLinks.map((link, i) => (
            <Link key={link.to} to={link.to} className={isActive(link.to) ? 'active' : ''} style={{ transitionDelay: menuOpen ? `${0.08 + i * 0.05}s` : '0s' }}>
              <span className="idx">0{i + 1}</span>{link.label}
            </Link>
          ))}
          {user && !isAdmin && (
            <Link to="/my-orders" style={{ transitionDelay: menuOpen ? `${0.08 + navLinks.length * 0.05}s` : '0s' }}>
              <span className="idx"><FiPackage size={13} /></span>My Orders
            </Link>
          )}
          {!user && (
            <Link to="/login" style={{ transitionDelay: menuOpen ? `${0.08 + navLinks.length * 0.05}s` : '0s' }}>
              <span className="idx"><FiUser size={13} /></span>Login / Register
            </Link>
          )}
          <p className="mobile-menu-foot">{settings.storeTagline || 'The Essence of Luxury'}</p>
        </div>
      </div>

      <style>{`
        .site-nav {
          position: fixed; top: 0; left: 0; right: 0; z-index: 1000;
          background: color-mix(in srgb, var(--black) 55%, transparent);
          backdrop-filter: blur(14px) saturate(140%); -webkit-backdrop-filter: blur(14px) saturate(140%);
          border-bottom: 1px solid rgba(var(--accent-rgb), 0.12);
          transition: transform 0.55s var(--ease-out-expo), background 0.4s ease, box-shadow 0.4s ease, border-color 0.4s ease;
          animation: navDrop 0.9s var(--ease-out-expo) both;
        }
        @keyframes navDrop { from { transform: translateY(-100%); opacity: 0; } to { transform: none; opacity: 1; } }
        .site-nav.is-scrolled {
          background: color-mix(in srgb, var(--black) 92%, transparent);
          border-bottom-color: rgba(var(--accent-rgb), 0.28);
          box-shadow: 0 10px 40px rgba(0,0,0,0.35);
        }
        .site-nav.is-hidden { transform: translateY(-100%); }
        .site-nav.menu-open { background: var(--black); }
        .site-nav::after {
          content: ''; position: absolute; left: 0; right: 0; bottom: -1px; height: 1px;
          background: linear-gradient(90deg, transparent, var(--gold), transparent);
          opacity: 0; transition: opacity 0.4s ease;
        }
        .site-nav.is-scrolled::after { opacity: 0.6; }

        .nav-inner { display: flex; align-items: center; justify-content: space-between; height: 70px; gap: 1rem; }
        .nav-logo { display: flex; align-items: center; height: 100%; padding: 8px 0; text-decoration: none; transition: filter 0.4s ease, transform 0.4s var(--ease-out-expo); }
        .nav-logo:hover { filter: drop-shadow(0 0 12px rgba(var(--accent-rgb),0.45)); transform: scale(1.03); }
        .nav-logo img { height: 100%; width: auto; max-width: 180px; object-fit: contain; }
        .nav-wordmark { display: flex; flex-direction: column; line-height: 1; }
        .nav-wordmark > span { font-family: var(--font-display); font-size: 1.35rem; letter-spacing: 0.08em; }
        .nav-wordmark small { font-family: var(--font-accent); font-size: 0.65rem; color: var(--text-secondary); letter-spacing: 0.35em; text-transform: uppercase; margin-top: 4px; }

        .nav-desktop { display: flex; gap: 2.1rem; align-items: center; }
        .nav-link {
          position: relative; padding: 6px 0; text-decoration: none;
          color: var(--text-secondary); font-size: 0.76rem; font-weight: 500;
          letter-spacing: 0.16em; text-transform: uppercase;
          transition: color 0.3s ease; animation: pageEnter 0.8s var(--ease-out-expo) both;
        }
        .nav-link::after {
          content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: 1px;
          background: linear-gradient(90deg, transparent, var(--gold), transparent);
          transform: scaleX(0); transition: transform 0.45s var(--ease-out-expo);
        }
        .nav-link:hover { color: var(--gold-pale); }
        .nav-link:hover::after, .nav-link.active::after { transform: scaleX(1); }
        .nav-link.active { color: var(--gold); }
        .nav-link.active::before {
          content: ''; position: absolute; left: 50%; top: -6px; width: 4px; height: 4px; border-radius: 50%;
          background: var(--gold); transform: translateX(-50%); box-shadow: 0 0 8px var(--gold);
          animation: popIn 0.5s var(--ease-out-expo) both;
        }

        .nav-actions { display: flex; align-items: center; gap: 0.9rem; }
        .nav-icon-btn {
          position: relative; width: 42px; height: 42px; border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          background: transparent; border: 1px solid transparent; cursor: pointer;
          color: var(--text-primary); transition: all 0.35s var(--ease-out-expo);
        }
        .nav-icon-btn:hover { color: var(--gold); border-color: rgba(var(--accent-rgb),0.35); background: rgba(var(--accent-rgb),0.06); }
        .nav-icon-btn.bump svg { animation: bump 0.6s var(--ease-out-expo); color: var(--gold); }
        .nav-badge {
          position: absolute; top: 2px; right: 0; min-width: 18px; height: 18px; padding: 0 4px;
          background: linear-gradient(135deg, var(--gold-bright), var(--gold)); color: var(--black);
          border-radius: 999px; font-size: 0.62rem; font-weight: 700;
          display: flex; align-items: center; justify-content: center;
          box-shadow: 0 0 0 2px var(--black), 0 0 12px rgba(var(--accent-rgb),0.6);
          animation: popIn 0.45s var(--ease-out-expo) both;
        }

        .user-menu { position: relative; }
        .user-trigger {
          display: flex; align-items: center; gap: 0.5rem; background: none; border: none; cursor: pointer;
          color: var(--gold); font-size: 0.82rem; padding: 4px;
        }
        .user-avatar {
          width: 32px; height: 32px; border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          background: linear-gradient(135deg, var(--gold-dim), var(--gold)); color: var(--black);
          font-family: var(--font-display); font-weight: 700; font-size: 0.85rem;
          box-shadow: 0 0 0 1px rgba(var(--accent-rgb),0.4), 0 0 14px rgba(var(--accent-rgb),0.25);
        }
        .user-trigger .chev { transition: transform 0.35s var(--ease-out-expo); }
        .user-menu.open .chev { transform: rotate(180deg); }
        .dropdown-menu {
          position: absolute; right: 0; top: calc(100% + 12px); min-width: 210px;
          background: var(--black-card); border: 1px solid rgba(var(--accent-rgb),0.2);
          border-radius: var(--radius-lg); overflow: hidden; box-shadow: 0 24px 60px rgba(0,0,0,0.5);
          opacity: 0; transform: translateY(-8px) scale(0.97); transform-origin: top right;
          pointer-events: none; transition: opacity 0.3s ease, transform 0.4s var(--ease-out-expo);
        }
        .user-menu.open .dropdown-menu { opacity: 1; transform: none; pointer-events: auto; }
        @media (hover: hover) {
          .user-menu:hover .dropdown-menu { opacity: 1; transform: none; pointer-events: auto; }
          .user-menu:hover .chev { transform: rotate(180deg); }
        }
        .dropdown-head { padding: 0.85rem 1rem; border-bottom: 1px solid var(--black-border); display: flex; flex-direction: column; gap: 2px; }
        .dropdown-head span { font-size: 0.62rem; letter-spacing: 0.2em; text-transform: uppercase; color: var(--text-muted); }
        .dropdown-head strong { font-family: var(--font-heading); font-weight: 500; color: var(--gold-pale); font-size: 0.95rem; }
        .dropdown-menu a, .dropdown-menu button {
          display: flex; align-items: center; gap: 0.6rem; width: 100%;
          padding: 0.75rem 1rem; background: none; border: none; cursor: pointer;
          color: var(--text-secondary); text-decoration: none; font-size: 0.84rem; text-align: left;
          transition: background 0.25s ease, color 0.25s ease, padding 0.3s var(--ease-out-expo);
        }
        .dropdown-menu a:hover, .dropdown-menu button:hover { background: rgba(var(--accent-rgb),0.07); color: var(--gold); padding-left: 1.3rem; }

        .hamburger { display: none; width: 40px; height: 40px; background: none; border: none; cursor: pointer; position: relative; flex-shrink: 0; }
        .hamburger span {
          position: absolute; left: 10px; right: 10px; height: 1.5px; background: var(--gold); border-radius: 2px;
          transition: transform 0.45s var(--ease-out-expo), opacity 0.3s ease, top 0.45s var(--ease-out-expo);
        }
        .hamburger span:nth-child(1) { top: 13px; }
        .hamburger span:nth-child(2) { top: 19.5px; right: 16px; }
        .hamburger span:nth-child(3) { top: 26px; }
        .hamburger.open span:nth-child(1) { top: 19.5px; transform: rotate(45deg); }
        .hamburger.open span:nth-child(2) { opacity: 0; transform: translateX(10px); }
        .hamburger.open span:nth-child(3) { top: 19.5px; transform: rotate(-45deg); }

        .mobile-menu {
          position: fixed; inset: 70px 0 0 0; z-index: 999; background: var(--black);
          clip-path: inset(0 0 100% 0); visibility: hidden;
          transition: clip-path 0.6s var(--ease-out-expo), visibility 0s linear 0.6s;
          overflow-y: auto;
        }
        .mobile-menu.open { clip-path: inset(0 0 0 0); visibility: visible; transition: clip-path 0.6s var(--ease-out-expo), visibility 0s; }
        .mobile-menu::before {
          content: ''; position: absolute; inset: 0; pointer-events: none;
          background: radial-gradient(ellipse 80% 50% at 50% 100%, rgba(var(--accent-rgb),0.12), transparent 70%);
        }
        .mobile-menu-inner { position: relative; padding: 2rem 1.5rem 3rem; display: flex; flex-direction: column; }
        .mobile-menu a {
          display: flex; align-items: baseline; gap: 1rem; padding: 1rem 0.25rem;
          font-family: var(--font-heading); font-size: 1.6rem; color: var(--gold-pale); text-decoration: none;
          border-bottom: 1px solid var(--black-border);
          opacity: 0; transform: translateY(18px);
          transition: opacity 0.5s ease, transform 0.6s var(--ease-out-expo), color 0.3s ease;
        }
        .mobile-menu.open a { opacity: 1; transform: none; }
        .mobile-menu a.active, .mobile-menu a:hover { color: var(--gold); }
        .mobile-menu .idx { font-family: var(--font-body); font-size: 0.7rem; color: var(--gold); letter-spacing: 0.15em; min-width: 24px; display: inline-flex; }
        .mobile-menu-foot { margin-top: 2.5rem; text-align: center; font-family: var(--font-accent); font-style: italic; color: var(--text-muted); }

        @media (max-width: 1024px) { .nav-desktop { gap: 1.3rem; } .nav-link { font-size: 0.7rem; letter-spacing: 0.12em; } }
        @media (max-width: 860px) {
          .nav-desktop { display: none !important; }
          .hamburger { display: block; }
          .hide-mobile { display: none; }
        }
        @media (max-width: 480px) { .nav-login { display: none; } .nav-logo img { max-width: 140px; } }
      `}</style>
    </>
  );
}
