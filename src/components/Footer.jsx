import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiInstagram, FiFacebook, FiYoutube, FiMail, FiPhone, FiMapPin, FiArrowUpRight, FiShield } from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import API from '../utils/api';
import { getImageUrl } from '../utils/api';
import { Reveal } from './Reveal';

export default function Footer() {
  const [settings, setSettings] = useState({});

  useEffect(() => {
    API.get('/api/settings').then(({ data }) => setSettings(data)).catch(() => {});
  }, []);

  const policies = [
    { to: '/privacy-policy', label: 'Privacy Policy' },
    { to: '/shipping-delivery', label: 'Shipping & Delivery' },
    { to: '/refund-cancellation', label: 'Refund & Cancellation' },
    { to: '/terms-conditions', label: 'Terms & Conditions' },
    { to: '/contactus', label: 'Contact Us' }
  ];

  const quick = [
    { to: '/shop', label: 'Our Collection' },
    { to: '/shop?type=perfume', label: 'Perfumes' },
    { to: '/shop?type=attar', label: 'Attars' },
    { to: '/track-order', label: 'Track Order' },
    { to: '/login', label: 'My Account' }
  ];

  const social = [
    { href: settings.socialLinks?.instagram, icon: FiInstagram, label: 'Instagram' },
    { href: settings.socialLinks?.facebook, icon: FiFacebook, label: 'Facebook' },
    { href: settings.socialLinks?.youtube, icon: FiYoutube, label: 'YouTube' },
    { href: settings.socialLinks?.whatsapp && `https://wa.me/${settings.socialLinks.whatsapp}`, icon: FaWhatsapp, label: 'WhatsApp' }
  ].filter(s => s.href);

  const storeName = settings.storeName || 'Saliheen Perfumes';

  return (
    <footer className="site-footer">
      <div className="footer-topline" aria-hidden="true" />

      <div className="container footer-main">
        <div className="footer-grid">
          <Reveal className="footer-brand">
            {settings.logo ? (
              <img src={getImageUrl(settings.logo)} alt="Logo" className="footer-logo" />
            ) : (
              <div className="footer-wordmark">
                <span className="text-gold-shimmer">{settings.storeName || 'Saliheen'}</span>
                <small>Perfumes</small>
              </div>
            )}
            <p className="footer-tagline">{settings.storeTagline || 'The Essence of Luxury'}</p>
            {social.length > 0 && (
              <div className="footer-social">
                {social.map(({ href, icon: Icon, label }) => (
                  <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label}><Icon size={17} /></a>
                ))}
              </div>
            )}
          </Reveal>

          <Reveal delay={0.08}>
            <h4 className="footer-h">Explore</h4>
            <ul className="footer-links">
              {quick.map(l => <li key={l.to}><Link to={l.to}>{l.label}</Link></li>)}
            </ul>
          </Reveal>

          <Reveal delay={0.16}>
            <h4 className="footer-h">Policies</h4>
            <ul className="footer-links">
              {policies.map(p => <li key={p.to}><Link to={p.to}>{p.label}</Link></li>)}
            </ul>
          </Reveal>

          <Reveal delay={0.24}>
            <h4 className="footer-h">Get in touch</h4>
            <ul className="footer-contact">
              {settings.storeEmail && (
                <li><a href={`mailto:${settings.storeEmail}`}><FiMail size={14} /> {settings.storeEmail}</a></li>
              )}
              {settings.storePhone && (
                <li><a href={`tel:${settings.storePhone}`}><FiPhone size={14} /> {settings.storePhone}</a></li>
              )}
              {settings.storeAddress && (
                <li><span><FiMapPin size={14} /> {settings.storeAddress}</span></li>
              )}
            </ul>
            <Link to="/contactus" className="footer-cta">Write to us <FiArrowUpRight /></Link>
          </Reveal>
        </div>

        <Reveal variant="blur">
          <div className="footer-giant" aria-hidden="true">{storeName}</div>
        </Reveal>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} {storeName}. All rights reserved.</p>
          <div className="footer-bottom-right">
            <span className="footer-secure">
              <FiShield size={13} />
              <img src="https://razorpay.com/favicon.png" alt="Razorpay" />
              Secure payments by Razorpay
            </span>
            <div className="footer-credit">
              <a href="https://thesolocompiler.com" target="_blank" rel="noreferrer">
                Powered by <span>thesolocompiler.com</span>
              </a>
              <a href="https://thesolocompiler.com" target="_blank" rel="noreferrer" className="footer-credit-cta">
                Want a website like this? <strong>Get yours</strong> <FiArrowUpRight size={12} />
              </a>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .site-footer { position: relative; z-index: 6; background: var(--black-rich); border-top: 1px solid var(--black-border); overflow: hidden; }
        .site-footer::before {
          content: ''; position: absolute; left: 50%; top: 0; width: 900px; height: 400px; transform: translate(-50%, -60%);
          background: radial-gradient(ellipse, rgba(var(--accent-rgb),0.10), transparent 65%); pointer-events: none;
        }
        .footer-topline { height: 1px; background: linear-gradient(90deg, transparent, var(--gold), transparent); opacity: 0.6; background-size: 200% 100%; animation: goldSweep 6s linear infinite; }
        .footer-main { position: relative; padding: clamp(3.5rem, 7vw, 5rem) 1.5rem 1.75rem; }
        .footer-grid { display: grid; grid-template-columns: 1.4fr 1fr 1fr 1.2fr; gap: 2.5rem; }
        .footer-logo { height: 54px; margin-bottom: 1.1rem; }
        .footer-wordmark { display: flex; flex-direction: column; margin-bottom: 1.1rem; }
        .footer-wordmark span { font-family: var(--font-display); font-size: 1.6rem; letter-spacing: 0.08em; }
        .footer-wordmark small { font-family: var(--font-accent); font-size: 0.72rem; color: var(--text-muted); letter-spacing: 0.3em; text-transform: uppercase; }
        .footer-tagline { color: var(--text-secondary); font-family: var(--font-accent); font-style: italic; font-size: 1.05rem; line-height: 1.7; margin-bottom: 1.4rem; max-width: 280px; }
        .footer-social { display: flex; gap: 0.6rem; flex-wrap: wrap; }
        .footer-social a {
          width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center;
          color: var(--text-secondary); background: var(--black-surface); border: 1px solid var(--black-border);
          transition: all 0.45s var(--ease-out-expo);
        }
        .footer-social a:hover { color: var(--black); background: var(--gold); border-color: var(--gold); transform: translateY(-4px) rotate(-8deg); box-shadow: var(--shadow-gold); }
        .footer-h { font-family: var(--font-body); font-weight: 500; font-size: 0.68rem; letter-spacing: 0.3em; text-transform: uppercase; color: var(--gold); margin-bottom: 1.3rem; }
        .footer-links, .footer-contact { list-style: none; display: flex; flex-direction: column; gap: 0.7rem; }
        .footer-links a {
          position: relative; color: var(--text-secondary); text-decoration: none; font-size: 0.9rem;
          display: inline-flex; align-items: center; transition: color 0.3s ease, transform 0.4s var(--ease-out-expo);
        }
        .footer-links a::before { content: ''; width: 0; height: 1px; background: var(--gold); margin-right: 0; transition: width 0.4s var(--ease-out-expo), margin 0.4s var(--ease-out-expo); }
        .footer-links a:hover { color: var(--gold-pale); }
        .footer-links a:hover::before { width: 14px; margin-right: 8px; }
        .footer-contact a, .footer-contact span { display: inline-flex; align-items: flex-start; gap: 0.55rem; color: var(--text-secondary); text-decoration: none; font-size: 0.88rem; line-height: 1.6; transition: color 0.3s; word-break: break-word; }
        .footer-contact svg { color: var(--gold); margin-top: 4px; flex-shrink: 0; }
        .footer-contact a:hover { color: var(--gold-pale); }
        .footer-cta {
          display: inline-flex; align-items: center; gap: 0.4rem; margin-top: 1.3rem; padding: 0.55rem 1.1rem; border-radius: 999px;
          border: 1px solid rgba(var(--accent-rgb),0.4); color: var(--gold); text-decoration: none; font-size: 0.72rem; letter-spacing: 0.18em; text-transform: uppercase;
          transition: all 0.45s var(--ease-out-expo);
        }
        .footer-cta:hover { background: var(--gold); color: var(--black); box-shadow: var(--shadow-gold); }
        .footer-cta svg { transition: transform 0.45s var(--ease-out-expo); }
        .footer-cta:hover svg { transform: translate(3px, -3px); }

        .footer-giant {
          margin: clamp(2.5rem, 6vw, 4rem) 0 0; text-align: center; white-space: nowrap; overflow: hidden;
          font-family: var(--font-display); font-weight: 600; letter-spacing: 0.06em; line-height: 0.9;
          font-size: clamp(1.6rem, 6.4vw, 6.2rem);
          background: linear-gradient(180deg, rgba(var(--accent-rgb),0.28), rgba(var(--accent-rgb),0.02) 85%);
          -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent; color: transparent;
          user-select: none;
        }

        .footer-bottom { border-top: 1px solid var(--black-border); padding-top: 1.5rem; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 1rem; }
        .footer-bottom p, .footer-bottom a { color: var(--text-muted); font-size: 0.78rem; text-decoration: none; }
        .footer-bottom a span { color: var(--gold); }
        .footer-bottom a:hover span { text-decoration: underline; }
        .footer-bottom-right { display: flex; gap: 1.5rem; align-items: center; flex-wrap: wrap; }
        .footer-credit { display: flex; flex-direction: column; align-items: flex-end; gap: 0.25rem; }
        .footer-bottom .footer-credit-cta {
          display: inline-flex; align-items: center; gap: 0.3rem; font-size: 0.72rem; color: var(--text-secondary);
          padding: 0.3rem 0.75rem; border-radius: 999px; border: 1px solid rgba(var(--accent-rgb),0.25);
          transition: all 0.4s var(--ease-out-expo);
        }
        .footer-credit-cta strong { color: var(--gold); font-weight: 600; }
        .footer-credit-cta svg { color: var(--gold); transition: transform 0.4s var(--ease-out-expo); }
        .footer-bottom .footer-credit-cta:hover { border-color: var(--gold); background: rgba(var(--accent-rgb),0.08); color: var(--gold-pale); }
        .footer-credit-cta:hover svg { transform: translate(2px, -2px); }
        .footer-secure { display: inline-flex; align-items: center; gap: 0.5rem; color: var(--text-muted); font-size: 0.75rem; }
        .footer-secure svg { color: var(--gold); }
        .footer-secure img { height: 16px; opacity: 0.7; }

        @media (max-width: 900px) { .footer-grid { grid-template-columns: 1fr 1fr; } }
        @media (max-width: 520px) {
          .footer-grid { grid-template-columns: 1fr 1fr; gap: 2rem 1.25rem; }
          .footer-brand { grid-column: 1 / -1; }
          .footer-bottom { flex-direction: column; align-items: flex-start; }
          .footer-credit { align-items: flex-start; }
        }
      `}</style>
    </footer>
  );
}
