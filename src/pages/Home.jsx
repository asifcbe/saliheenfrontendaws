import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import Slider from 'react-slick';
import YouTube from 'react-youtube';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';
import { FiMapPin, FiPhone, FiClock, FiArrowRight, FiArrowDown, FiDroplet, FiFeather, FiSun } from 'react-icons/fi';
import API from '../utils/api';
import { getImageUrl, handleImageError } from '../utils/api';
import ProductCard from '../components/ProductCard';
import CouponTimer from '../components/CouponTimer';
import LoadingSpinner from '../components/LoadingSpinner';
import { Reveal, SplitText, CountUp, useParallax } from '../components/Reveal';
import { PerfumeBottle, AttarBottle } from '../components/BottleArt';

/* ─── A short rotation of multilingual quotes about fragrance ─── */
const QUOTES = [
  { text: 'ما أجملَ العِطرَ يُحيي الأرواحَ ويُقرِّبُ القلوب', language: 'Arabic', author: 'Al-Ghazali', englishMeaning: 'How beautiful is perfume — it revives souls and draws hearts closer', rtl: true },
  { text: 'Le parfum est la mémoire du bonheur', language: 'French', author: 'Victor Hugo', englishMeaning: 'Perfume is the memory of happiness' },
  { text: 'सुगंध वह है जो आँखें बंद होने पर भी सुनाई दे', language: 'Hindi', author: 'Kabir Das', englishMeaning: 'Fragrance is that which is felt even with the eyes closed' },
  { text: 'நறுமணம் இயற்கையின் கவிதை', language: 'Tamil', author: 'Thiruvalluvar', englishMeaning: 'Fragrance is the poetry of nature' },
  { text: 'Der Duft ist die Sprache der Erinnerung', language: 'German', author: 'Johann von Goethe', englishMeaning: 'Fragrance is the language of memory' },
];

const MARQUEE = ['Alcohol Free', 'Steam Distilled', 'Rested in Sandalwood', 'Lasts 8–12 Hours', 'Zero Synthetics', 'Crafted in Kannauj'];

const CRAFT_STEPS = [
  { icon: FiDroplet, title: 'Distilled', text: 'Petals and woods are steam-distilled slowly in traditional copper degs.' },
  { icon: FiFeather, title: 'Rested', text: 'The essence rests in pure sandalwood oil for months, unhurried by design.' },
  { icon: FiSun, title: 'Bottled', text: 'Each attar is bottled alcohol-free, true to the skin and to the earth.' },
];

export default function Home() {
  const [landing, setLanding] = useState(null);
  const [products, setProducts] = useState([]);
  const [branches, setBranches] = useState([]);
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);
  const [activeQuote, setActiveQuote] = useState(0);
  const [activeSlide, setActiveSlide] = useState(0);
  const sliderRef = useRef(null);
  const heroRef = useRef(null);
  const craftBgRef = useParallax(0.12);

  useEffect(() => {
    Promise.all([
      API.get('/api/landing'),
      API.get('/api/products?featured=true&limit=8'),
      API.get('/api/branches'),
      API.get('/api/settings')
    ]).then(([l, p, b, s]) => {
      setLanding(l.data);
      setProducts(p.data.products || []);
      setBranches(b.data || []);
      setSettings(s.data || {});
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const interval = setInterval(() => setActiveQuote(prev => (prev + 1) % QUOTES.length), 7000);
    return () => clearInterval(interval);
  }, []);

  /* Hero glow follows the pointer */
  useEffect(() => {
    const node = heroRef.current;
    if (!node) return;
    const onMove = (e) => {
      const r = node.getBoundingClientRect();
      node.style.setProperty('--mx', `${((e.clientX - r.left) / r.width * 100).toFixed(1)}%`);
      node.style.setProperty('--my', `${((e.clientY - r.top) / r.height * 100).toFixed(1)}%`);
    };
    node.addEventListener('pointermove', onMove);
    return () => node.removeEventListener('pointermove', onMove);
  }, [loading]);

  if (loading) return <div style={{ paddingTop: '70px' }}><LoadingSpinner fullPage /></div>;

  const slides = landing?.carouselImages || [];
  const carouselSettings = {
    dots: false, arrows: false, infinite: true, speed: 1200, slidesToShow: 1, slidesToScroll: 1,
    autoplay: true, autoplaySpeed: 5500, pauseOnHover: true, fade: true,
    beforeChange: (_, next) => setActiveSlide(next)
  };

  const title = landing?.heroTitle || settings?.storeName || 'Saliheen Perfumes';
  const titleWords = title.split(' ');
  const titleHead = titleWords.length > 1 ? titleWords.slice(0, -1).join(' ') : title;
  const titleTail = titleWords.length > 1 ? titleWords[titleWords.length - 1] : '';
  const tagline = landing?.heroSubtitle || settings?.storeTagline || 'The Essence of Luxury';

  const galleryImages = products.flatMap(p => (p.images || []).slice(0, 1).map(img => ({ img, name: p.name, id: p._id }))).slice(0, 4);

  return (
    <div className="home" style={{ paddingTop: '70px' }}>

      {/* ═══════════ HERO ═══════════ */}
      <section ref={heroRef} className="hero">
        <div className="hero-glow" aria-hidden="true" />
        <div className="hero-grid-lines" aria-hidden="true" />
        <div className="scent-wisps" aria-hidden="true">
          {[1, 2, 3, 4, 5].map(n => <span key={n} className={`wisp wisp-${n}`} />)}
        </div>

        <div className="container hero-inner">
          <div className="hero-copy">
            <p className="eyebrow hero-anim" style={{ animationDelay: '0.1s' }}>Alcohol-free · Handcrafted</p>
            <h1 className="hero-title">
              <SplitText text={titleHead} delay={0.25} />
              {titleTail && (
                <span className="hero-title-tail">
                  <SplitText text={titleTail} delay={0.25 + titleWords.length * 0.07} wordClassName="text-gold-shimmer" />
                </span>
              )}
            </h1>
            <p className="hero-tagline hero-anim" style={{ animationDelay: '0.65s' }}>{tagline}</p>
            <div className="hero-ctas hero-anim" style={{ animationDelay: '0.8s' }}>
              <Link to="/shop" className="btn btn-primary btn-lg btn-pill">
                Shop Now <FiArrowRight className="btn-arrow" />
              </Link>
              <Link to="/shop?type=attar" className="btn btn-outline btn-lg btn-pill">Explore Attars</Link>
            </div>
            <div className="hero-stats hero-anim" style={{ animationDelay: '0.95s' }}>
              <div><strong>8–12h</strong><span>Longevity</span></div>
              <i aria-hidden="true" />
              <div><strong>0%</strong><span>Alcohol</span></div>
              <i aria-hidden="true" />
              <div><strong>Pure</strong><span>Sandalwood base</span></div>
            </div>
          </div>

          <div className="hero-visual">
            <svg className="hero-ring" viewBox="0 0 400 400" aria-hidden="true">
              <defs>
                <path id="ringPath" d="M200,200 m-170,0 a170,170 0 1,1 340,0 a170,170 0 1,1 -340,0" />
              </defs>
              <circle cx="200" cy="200" r="190" fill="none" stroke="rgba(var(--accent-rgb),0.25)" strokeDasharray="2 8" />
              <text fontFamily="Cinzel, serif" fontSize="11" letterSpacing="7" fill="var(--gold)" fillOpacity="0.7">
                <textPath href="#ringPath">THE ESSENCE OF LUXURY ✦ PERFUMES & ATTARS ✦ SALIHEEN ✦</textPath>
              </text>
            </svg>

            <div className="hero-arch">
              {slides.length > 0 ? (
                <>
                  <Slider ref={sliderRef} {...carouselSettings}>
                    {slides.map((img, i) => (
                      <div key={i}>
                        <div className="hero-slide">
                          <img
                            src={getImageUrl(img.url)} alt={img.alt || `Saliheen collection ${i + 1}`}
                            className={activeSlide === i ? 'ken-burns' : ''}
                            onError={handleImageError}
                          />
                        </div>
                      </div>
                    ))}
                  </Slider>
                  <div className="hero-arch-shade" aria-hidden="true" />
                </>
              ) : (
                <div className="hero-arch-empty"><PerfumeBottle className="hero-bottle-svg" /></div>
              )}
            </div>

            <div className="hero-float hero-float-a" aria-hidden="true">
              <span className="dot" /> Rested for months
            </div>
            <div className="hero-float hero-float-b" aria-hidden="true">
              ✦ Copper-deg distilled
            </div>

            {slides.length > 1 && (
              <div className="hero-dots">
                {slides.map((_, i) => (
                  <button
                    key={i}
                    className={activeSlide === i ? 'active' : ''}
                    onClick={() => sliderRef.current?.slickGoTo(i)}
                    aria-label={`Go to slide ${i + 1}`}
                  />
                ))}
                <span>{String(activeSlide + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}</span>
              </div>
            )}
          </div>
        </div>

        <a href="#discover" className="hero-scroll" aria-label="Scroll down">
          <span>Scroll</span>
          <FiArrowDown size={14} />
        </a>
      </section>

      {/* ═══════════ MARQUEE ═══════════ */}
      <div className="marquee" id="discover" aria-hidden="true">
        <div className="marquee-track">
          {[...MARQUEE, ...MARQUEE, ...MARQUEE, ...MARQUEE].map((m, i) => (
            <span className="marquee-item" key={i}>{m}<span className="star">✦</span></span>
          ))}
        </div>
      </div>

      <div className="container"><CouponTimer /></div>

      {/* ═══════════ SHOP BY CATEGORY ═══════════ */}
      <section className="home-section">
        <div className="container">
          <div className="section-head">
            <Reveal><p className="eyebrow eyebrow-both">Two Traditions</p></Reveal>
            <h2 className="display-heading"><SplitText text="Find your" /> <em><SplitText text="signature" delay={0.15} /></em></h2>
          </div>
          <div className="cat-grid">
            {[
              { to: '/shop?type=perfume', name: 'Perfumes', blurb: 'Modern sprays with a bright, airy trail.', Art: PerfumeBottle, kind: 'perfume' },
              { to: '/shop?type=attar', name: 'Attars', blurb: 'Concentrated oils, alcohol-free and intimate.', Art: AttarBottle, kind: 'attar' },
            ].map((c, i) => (
              <Reveal key={c.name} variant={i === 0 ? 'left' : 'right'} delay={i * 0.1}>
                <Link to={c.to} className="cat-tile">
                  <div className={`cat-tile-glow cat-tile-glow-${c.kind}`} aria-hidden="true" />
                  <div className={`cat-tile-art cat-tile-art-${c.kind}`} aria-hidden="true"><c.Art /></div>
                  <div className="cat-tile-shade" />
                  <div className="cat-tile-body">
                    <span className="cat-num">0{i + 1}</span>
                    <h3>{c.name}</h3>
                    <p>{c.blurb}</p>
                    <span className="cat-cta">Explore <FiArrowRight /></span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════ FEATURED PRODUCTS ═══════════ */}
      {products.length > 0 && (
        <section className="home-section" style={{ paddingTop: 0 }}>
          <div className="container">
            <div className="section-head section-head-split">
              <div>
                <Reveal><p className="eyebrow">Curated Selection</p></Reveal>
                <h2 className="display-heading"><SplitText text="Signature" /> <em><SplitText text="Fragrances" delay={0.12} /></em></h2>
              </div>
              <Reveal variant="fade" delay={0.2}>
                <Link to="/shop" className="link-underline">View the full collection <span className="arrow">→</span></Link>
              </Reveal>
            </div>
            <div className="grid-4">
              {products.map((p, i) => (
                <Reveal key={p._id} delay={(i % 4) * 0.09} style={{ height: '100%' }}>
                  <ProductCard product={p} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ═══════════ THE CRAFT ═══════════ */}
      <section className="craft">
        <div className="craft-bg">
          <div ref={craftBgRef} className="craft-bg-layer">
            {landing?.historyImage ? (
              <img src={getImageUrl(landing.historyImage)} alt="" onError={handleImageError} />
            ) : (
              <div className="craft-bg-fallback" />
            )}
          </div>
          <div className="craft-bg-shade" />
        </div>

        <div className="container craft-inner">
          <div className="craft-copy">
            <Reveal><p className="eyebrow">Since Kannauj, India</p></Reveal>
            <h2 className="display-heading" style={{ margin: '1.4rem 0 1.5rem' }}>
              <SplitText text="A craft carried" /> <em><SplitText text="through centuries" delay={0.2} /></em>
            </h2>
            <Reveal delay={0.15}>
              <p className="craft-lede">
                Every attar is steam-distilled in copper degs and rested in pure sandalwood oil for months — a technique unchanged since the 10th century, unhurried by design.
              </p>
            </Reveal>
            <Reveal delay={0.25}>
              <Link to="/shop?type=attar" className="link-underline">Discover our attars <span className="arrow">→</span></Link>
            </Reveal>
          </div>

          <ol className="craft-steps">
            {CRAFT_STEPS.map((s, i) => (
              <Reveal as="li" key={s.title} variant="right" delay={0.1 + i * 0.15}>
                <span className="craft-step-icon"><s.icon size={18} /></span>
                <div>
                  <span className="craft-step-num">Step 0{i + 1}</span>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* ═══════════ WHY ATTAR — statement + counters ═══════════ */}
      <section className="home-section why">
        <div className="container">
          <Reveal variant="blur">
            <p className="why-statement">
              Alcohol-free and true to the skin — a single drop lingers <em>8 to 12 hours</em>, with zero synthetics and nothing the earth cannot take back.
            </p>
          </Reveal>
          <div className="why-stats">
            {[
              { node: <CountUp end={12} suffix="h" />, label: 'Lingers up to' },
              { node: <CountUp end={0} suffix="%" />, label: 'Alcohol' },
              { node: <CountUp end={10} suffix="th" />, label: 'Century technique' },
              { node: <CountUp end={0} />, label: 'Synthetics' },
            ].map((s, i) => (
              <Reveal key={s.label} delay={i * 0.1} variant="scale" className="why-stat">
                <strong>{s.node}</strong>
                <span>{s.label}</span>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════ MISHAP BOTTLE + QUOTES ═══════════ */}
      <section className="mishap-row">
        <div className="scent-wisps" aria-hidden="true">
          {[1, 2, 3, 4, 5].map(n => <span key={n} className={`wisp wisp-${n}`} />)}
        </div>
        <div className="mishap-inner container">
          <div className="mishap-bottle" aria-hidden="true">
            <svg width="72" height="86" viewBox="0 0 34 40" fill="none">
              <g className="mishap-cloud">
                <circle cx="26" cy="6" r="4.2" fill="var(--gold-bright)" fillOpacity="0.65" />
                <circle cx="31" cy="3" r="2.6" fill="var(--gold-bright)" fillOpacity="0.55" />
                <circle cx="22" cy="1.5" r="2.4" fill="var(--gold-bright)" fillOpacity="0.5" />
              </g>
              <rect x="19" y="9" width="4" height="6" rx="1.5" fill="var(--gold-dark)" />
              <rect x="14" y="6" width="7" height="5" rx="2.5" fill="var(--gold)" />
              <rect x="11" y="12" width="12" height="6" rx="2" fill="var(--gold-dark)" />
              <g className="mishap-body">
                <path d="M9 18 h16 a2 2 0 0 1 2 2 v15 a3 3 0 0 1 -3 3 H10 a3 3 0 0 1 -3 -3 V20 a2 2 0 0 1 2 -2 Z" fill="var(--gold-pale)" fillOpacity="0.14" stroke="var(--gold)" strokeWidth="1.4" />
                <path d="M8.3 27 h17.4 v7.7 a3 3 0 0 1 -3 3 H11.3 a3 3 0 0 1 -3 -3 Z" fill="var(--gold)" fillOpacity="0.5" />
                <g className="face face-content">
                  <path d="M12.5 24.5 q1.3 -1.3 2.6 0" stroke="var(--black)" strokeWidth="1.1" strokeLinecap="round" fill="none" />
                  <path d="M18 24.5 q1.3 -1.3 2.6 0" stroke="var(--black)" strokeWidth="1.1" strokeLinecap="round" fill="none" />
                  <path d="M14.5 28 q2.5 2 5 0" stroke="var(--black)" strokeWidth="1.1" strokeLinecap="round" fill="none" />
                </g>
                <g className="face face-delighted">
                  <path d="M11.8 24.6 q1.4 -1.8 2.8 0" stroke="var(--black)" strokeWidth="1.1" strokeLinecap="round" fill="none" />
                  <path d="M17.4 24.6 q1.4 -1.8 2.8 0" stroke="var(--black)" strokeWidth="1.1" strokeLinecap="round" fill="none" />
                  <path d="M13.5 27.6 q3 3 8 0" stroke="var(--black)" strokeWidth="1.3" strokeLinecap="round" fill="none" />
                </g>
                <g className="face face-smug">
                  <path d="M12.2 24.5 q1.3 -1.3 2.6 0" stroke="var(--black)" strokeWidth="1.1" strokeLinecap="round" fill="none" />
                  <path d="M17.6 23.1 q1.5 -0.9 3 0.1" stroke="var(--black)" strokeWidth="1.1" strokeLinecap="round" fill="none" />
                  <path d="M13.5 27.6 q2 2.2 6.5 0.3" stroke="var(--black)" strokeWidth="1.2" strokeLinecap="round" fill="none" />
                </g>
                <circle cx="11.5" cy="27" r="1" fill="var(--gold-bright)" fillOpacity="0.6" />
                <circle cx="21.5" cy="27" r="1" fill="var(--gold-bright)" fillOpacity="0.6" />
              </g>
            </svg>
          </div>

          <Reveal>
            <div className="quote-stage">
              {QUOTES.map((q, i) => (
                <div key={i} className={`quote ${activeQuote === i ? 'active' : ''}`} aria-hidden={activeQuote !== i}>
                  <p className="quote-text" style={{ direction: q.rtl ? 'rtl' : 'ltr' }}>"{q.text}"</p>
                  <p className="quote-meta">
                    "{q.englishMeaning}" <span>— {q.language}, {q.author}</span>
                  </p>
                </div>
              ))}
            </div>
            <div className="quote-dots">
              {QUOTES.map((_, i) => (
                <button key={i} className={activeQuote === i ? 'active' : ''} onClick={() => setActiveQuote(i)} aria-label={`Show quote ${i + 1}`} />
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ═══════════ GALLERY ═══════════ */}
      {galleryImages.length >= 3 && (
        <section className="home-section">
          <div className="container">
            <div className="gallery-grid">
              {galleryImages.map((g, i) => (
                <Reveal key={g.id} delay={(i % 4) * 0.1} variant="scale">
                  <Link to={`/product/${g.id}`} className="gallery-item">
                    <img src={getImageUrl(g.img)} alt={g.name} onError={handleImageError} loading="lazy" />
                    <span className="gallery-cap">{g.name} <FiArrowRight /></span>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ═══════════ VIDEO ═══════════ */}
      {landing?.youtubeVideoId && (
        <section className="home-section">
          <div className="container">
            <div className="section-head">
              <Reveal><p className="eyebrow eyebrow-both">{landing.youtubeTitle || 'Our Story'}</p></Reveal>
            </div>
            <Reveal variant="scale">
              <div className="video-frame">
                <div style={{ position: 'relative', paddingTop: '56.25%' }}>
                  <div style={{ position: 'absolute', inset: 0 }}>
                    <YouTube videoId={landing.youtubeVideoId} opts={{ width: '100%', height: '100%', playerVars: { modestbranding: 1 } }} style={{ width: '100%', height: '100%' }} />
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* ═══════════ BRANCHES ═══════════ */}
      {branches.length > 0 && (
        <section className="home-section">
          <div className="container">
            <div className="section-head">
              <Reveal><p className="eyebrow eyebrow-both">Find Us</p></Reveal>
              <h2 className="display-heading"><SplitText text="Visit a" /> <em><SplitText text="Saliheen store" delay={0.12} /></em></h2>
            </div>
            <div className="branch-grid">
              {branches.map((branch, i) => (
                <Reveal key={branch._id} delay={(i % 3) * 0.1}>
                  <div className="branch-card">
                    <div className="branch-card-top">
                      <span className="branch-pin"><FiMapPin size={16} /></span>
                      {branch.isComingSoon && <span className="badge badge-warning">Coming Soon</span>}
                    </div>
                    <h3>{branch.name}</h3>
                    <p className="branch-addr">{branch.address}</p>
                    <div className="branch-meta">
                      {branch.phone && <a href={`tel:${branch.phone}`}><FiPhone size={12} /> {branch.phone}</a>}
                      {branch.timings && <span><FiClock size={12} /> {branch.timings}</span>}
                    </div>
                    {branch.googleMapLink && !branch.isComingSoon && (
                      <a href={branch.googleMapLink} target="_blank" rel="noreferrer" className="link-underline branch-dir">
                        Get directions <span className="arrow">→</span>
                      </a>
                    )}
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ═══════════ CTA ═══════════ */}
      <section className="home-section">
        <div className="container">
          <Reveal variant="scale">
            <div className="cta-panel">
              <div className="cta-panel-inner">
                <p className="eyebrow eyebrow-both">Your Ritual Awaits</p>
                <h2 className="display-heading">Discover your <em>signature scent</em></h2>
                <p className="cta-sub">From bright sprays to deep, slow-rested attars — find the one that feels like you.</p>
                <Link to="/shop" className="btn btn-primary btn-lg btn-pill">Shop the Collection <FiArrowRight className="btn-arrow" /></Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <style>{`
        /* ── Section rhythm ── */
        .home-section { padding: clamp(4.5rem, 9vw, 7.5rem) 0; position: relative; }
        .section-head { text-align: center; margin-bottom: clamp(2.5rem, 5vw, 3.75rem); display: flex; flex-direction: column; align-items: center; gap: 1rem; }
        .section-head-split { flex-direction: row; justify-content: space-between; align-items: flex-end; text-align: left; }
        .section-head-split > div { display: flex; flex-direction: column; gap: 1rem; }

        /* ── Hero ── */
        .hero {
          position: relative; overflow: hidden; --mx: 70%; --my: 40%;
          min-height: min(calc(100vh - 70px), 900px); display: flex; align-items: center;
          padding: clamp(2.5rem, 6vw, 4rem) 0 clamp(4.5rem, 8vw, 6rem);
          background:
            radial-gradient(ellipse 60% 70% at 85% 40%, rgba(var(--accent-rgb),0.10), transparent 70%),
            linear-gradient(180deg, var(--black) 0%, var(--black-rich) 100%);
        }
        .hero-glow {
          position: absolute; inset: 0; pointer-events: none;
          background: radial-gradient(600px circle at var(--mx) var(--my), rgba(var(--accent-rgb),0.12), transparent 60%);
          transition: background 0.2s linear;
        }
        .hero-grid-lines {
          position: absolute; inset: 0; pointer-events: none; opacity: 0.35;
          background-image: linear-gradient(rgba(var(--accent-rgb),0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(var(--accent-rgb),0.06) 1px, transparent 1px);
          background-size: 80px 80px;
          -webkit-mask-image: radial-gradient(ellipse 70% 60% at 50% 40%, #000, transparent 75%);
                  mask-image: radial-gradient(ellipse 70% 60% at 50% 40%, #000, transparent 75%);
        }
        .hero-inner { position: relative; display: grid; grid-template-columns: 1.05fr 1fr; gap: clamp(2rem, 5vw, 5rem); align-items: center; width: 100%; }
        .hero-anim { animation: pageEnter 1s var(--ease-out-expo) both; }
        .hero-title {
          font-family: var(--font-heading); font-weight: 400; color: var(--gold-pale);
          font-size: clamp(2.8rem, 6.6vw, 5.6rem); line-height: 1.02; letter-spacing: -0.02em;
          margin: 1.4rem 0 1.4rem;
        }
        .hero-title-tail { display: block; font-style: italic; }
        .hero-tagline { font-family: var(--font-accent); font-style: italic; color: var(--text-secondary); font-size: clamp(1.15rem, 2vw, 1.5rem); max-width: 460px; margin-bottom: 2.2rem; }
        .hero-ctas { display: flex; gap: 0.9rem; flex-wrap: wrap; margin-bottom: 2.8rem; }
        .hero-stats { display: flex; align-items: center; gap: 1.6rem; flex-wrap: wrap; }
        .hero-stats > div { display: flex; flex-direction: column; gap: 2px; }
        .hero-stats strong { font-family: var(--font-heading); font-weight: 500; font-size: 1.45rem; color: var(--gold); }
        .hero-stats span { font-size: 0.66rem; letter-spacing: 0.2em; text-transform: uppercase; color: var(--text-muted); }
        .hero-stats i { width: 1px; height: 34px; background: linear-gradient(transparent, rgba(var(--accent-rgb),0.45), transparent); }

        .hero-visual { position: relative; display: flex; justify-content: center; align-items: center; aspect-ratio: 1 / 1.08; max-height: 640px; animation: heroVisualIn 1.4s var(--ease-out-expo) 0.2s both; }
        @keyframes heroVisualIn { from { opacity: 0; transform: scale(0.9) translateY(30px); } to { opacity: 1; transform: none; } }
        .hero-ring { position: absolute; width: 100%; height: 100%; animation: rotateSlow 50s linear infinite; }
        .hero-arch {
          position: relative; width: 68%; aspect-ratio: 3 / 4.1; overflow: hidden;
          border-radius: 999px 999px 18px 18px;
          border: 1px solid rgba(var(--accent-rgb),0.45);
          box-shadow: 0 40px 90px rgba(0,0,0,0.55), 0 0 60px rgba(var(--accent-rgb),0.15), inset 0 0 0 6px color-mix(in srgb, var(--black) 60%, transparent);
          background: var(--black-surface);
        }
        .hero-arch::after {
          content: ''; position: absolute; inset: 8px; pointer-events: none; z-index: 2;
          border-radius: 999px 999px 12px 12px; border: 1px solid rgba(var(--accent-rgb),0.25);
        }
        .hero-arch .slick-slider, .hero-arch .slick-list, .hero-arch .slick-track, .hero-arch .slick-slide, .hero-arch .slick-slide > div, .hero-arch .slick-slide > div > div { height: 100%; }
        .hero-slide { position: relative; height: 100%; overflow: hidden; }
        .hero-arch .slick-slider { position: absolute; inset: 0; }
        .hero-slide img { width: 100%; height: 100%; object-fit: cover; display: block; }
        .hero-arch-shade { position: absolute; inset: 0; z-index: 1; pointer-events: none; background: linear-gradient(to top, rgba(0,0,0,0.45), transparent 40%); }
        .hero-arch-empty { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; background: radial-gradient(circle at 50% 60%, rgba(var(--accent-rgb),0.18), transparent 65%); }
        .hero-bottle-svg { width: 62%; animation: floatY 6s ease-in-out infinite; filter: drop-shadow(0 20px 40px rgba(var(--accent-rgb),0.25)); }

        .ken-burns { animation: kenBurns 7s cubic-bezier(0.25,0.1,0.25,1) both; }
        @keyframes kenBurns { from { transform: scale(1.12); } to { transform: scale(1); } }

        .hero-float {
          position: absolute; z-index: 3; display: inline-flex; align-items: center; gap: 0.5rem;
          padding: 0.6rem 1rem; border-radius: 999px; white-space: nowrap;
          font-size: 0.68rem; letter-spacing: 0.16em; text-transform: uppercase; color: var(--gold-pale);
          background: color-mix(in srgb, var(--black-card) 75%, transparent); backdrop-filter: blur(10px);
          border: 1px solid rgba(var(--accent-rgb),0.35); box-shadow: 0 14px 40px rgba(0,0,0,0.4);
        }
        .hero-float .dot { width: 7px; height: 7px; border-radius: 50%; background: var(--gold); box-shadow: 0 0 10px var(--gold); animation: pulseGlow 1.8s ease-in-out infinite; }
        .hero-float-a { left: 0; top: 22%; animation: fadeOnly 1s ease 1.1s both, floatY 6s ease-in-out 1.1s infinite; }
        .hero-float-b { right: 0; bottom: 20%; animation: fadeOnly 1s ease 1.3s both, floatY 7s ease-in-out 1.3s infinite; }

        .hero-dots { position: absolute; bottom: -0.5rem; left: 50%; transform: translateX(-50%); display: flex; align-items: center; gap: 6px; z-index: 3; }
        .hero-dots button { width: 10px; height: 2px; padding: 0; border: none; cursor: pointer; background: rgba(var(--accent-rgb),0.35); transition: all 0.5s var(--ease-out-expo); }
        .hero-dots button.active { width: 30px; background: var(--gold); box-shadow: 0 0 8px rgba(var(--accent-rgb),0.7); }
        .hero-dots span { margin-left: 0.6rem; font-size: 0.65rem; letter-spacing: 0.15em; color: var(--text-muted); }

        .hero-scroll {
          position: absolute; left: 50%; bottom: 1.4rem; transform: translateX(-50%);
          display: flex; flex-direction: column; align-items: center; gap: 0.4rem; text-decoration: none;
          color: var(--text-muted); font-size: 0.6rem; letter-spacing: 0.35em; text-transform: uppercase;
          animation: pageEnter 1s var(--ease-out-expo) 1.5s both;
        }
        .hero-scroll svg { color: var(--gold); animation: floatY 2s ease-in-out infinite; }
        .hero-scroll:hover { color: var(--gold); }

        /* ── Scent wisps (shared keyframes in globals.css) ── */
        .scent-wisps { position: absolute; inset: 0; pointer-events: none; overflow: hidden; }
        .scent-wisps .wisp {
          position: absolute; bottom: -10%; width: 90px; height: 90px; border-radius: 50%;
          background: radial-gradient(circle, rgba(var(--accent-rgb),0.5) 0%, rgba(var(--accent-rgb),0.14) 45%, transparent 72%);
          filter: blur(6px); opacity: 0; animation: wispRise 9s ease-in infinite;
        }
        .scent-wisps .wisp-1 { left: 10%; width: 70px;  height: 70px;  animation-delay: 0s;   animation-duration: 8s; }
        .scent-wisps .wisp-2 { left: 30%; width: 110px; height: 110px; animation-delay: 1.6s; animation-duration: 10s; }
        .scent-wisps .wisp-3 { left: 50%; width: 80px;  height: 80px;  animation-delay: 3.2s; animation-duration: 9s; }
        .scent-wisps .wisp-4 { left: 70%; width: 60px;  height: 60px;  animation-delay: 4.8s; animation-duration: 7.5s; }
        .scent-wisps .wisp-5 { left: 88%; width: 55px;  height: 55px;  animation-delay: 2.4s; animation-duration: 8.5s; }

        /* ── Category tiles ── */
        .cat-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; }
        .cat-tile {
          position: relative; display: block; overflow: hidden; text-decoration: none;
          aspect-ratio: 16 / 11; border-radius: var(--radius-xl);
          border: 1px solid var(--black-border); background: linear-gradient(150deg, var(--black-card), var(--black-rich));
          transition: border-color 0.5s ease, box-shadow 0.5s ease, transform 0.6s var(--ease-out-expo);
        }
        .cat-tile:hover { border-color: rgba(var(--accent-rgb),0.5); box-shadow: 0 30px 60px rgba(0,0,0,0.45), var(--shadow-gold); transform: translateY(-6px); }
        .cat-tile-art {
          position: absolute; right: 2%; top: 50%; width: 42%; max-width: 270px; transform: translateY(-50%);
          transition: transform 1s var(--ease-out-expo), filter 0.6s ease;
          filter: drop-shadow(0 18px 36px rgba(var(--accent-rgb),0.22));
        }
        .cat-tile-art .bottle-art { width: 100%; display: block; animation: floatY 6s ease-in-out infinite; }
        .cat-tile-art-attar .bottle-art { animation-delay: -3s; }
        .cat-tile-art-attar { width: 36%; max-width: 230px; right: 4%; }
        .cat-tile:hover .cat-tile-art { transform: translateY(-50%) scale(1.07); filter: drop-shadow(0 24px 48px rgba(var(--accent-rgb),0.4)); }
        .cat-tile:hover .cat-tile-art-perfume { transform: translateY(-50%) rotate(-5deg) scale(1.07); }
        .cat-tile:hover .cat-tile-art-attar { transform: translateY(-50%) rotate(4deg) scale(1.07); }
        .cat-tile-glow {
          position: absolute; right: -6%; top: 50%; width: 60%; aspect-ratio: 1; transform: translateY(-50%); border-radius: 50%;
          background: radial-gradient(circle, rgba(var(--accent-rgb),0.16), transparent 65%);
          animation: pulseGlow 5s ease-in-out infinite; pointer-events: none;
        }
        .cat-tile-glow-attar { animation-delay: -2.5s; }
        .cat-tile-shade { position: absolute; inset: 0; background: linear-gradient(90deg, color-mix(in srgb, var(--black) 85%, transparent) 0%, color-mix(in srgb, var(--black) 30%, transparent) 60%, transparent 100%); }
        .cat-tile-body { position: absolute; left: clamp(1.4rem, 3vw, 2.5rem); bottom: clamp(1.4rem, 3vw, 2.5rem); right: 40%; }
        .cat-num { font-family: var(--font-display); font-size: 0.72rem; color: var(--gold); letter-spacing: 0.3em; }
        .cat-tile h3 { font-family: var(--font-heading); font-weight: 400; font-size: clamp(1.9rem, 3.6vw, 2.9rem); color: var(--gold-pale); margin: 0.4rem 0 0.5rem; transition: color 0.4s ease; }
        .cat-tile:hover h3 { color: var(--gold-bright); }
        .cat-tile p { color: var(--text-secondary); font-family: var(--font-accent); font-style: italic; font-size: 1.05rem; margin-bottom: 1.1rem; }
        .cat-cta { display: inline-flex; align-items: center; gap: 0.5rem; font-size: 0.7rem; letter-spacing: 0.25em; text-transform: uppercase; color: var(--gold); }
        .cat-cta svg { transition: transform 0.45s var(--ease-out-expo); }
        .cat-tile:hover .cat-cta svg { transform: translateX(6px); }

        /* ── Craft ── */
        .craft { position: relative; overflow: hidden; padding: clamp(5rem, 11vw, 9rem) 0; }
        .craft-bg { position: absolute; inset: 0; overflow: hidden; }
        .craft-bg-layer { position: absolute; inset: -10% 0; will-change: transform; }
        .craft-bg-layer img { width: 100%; height: 100%; object-fit: cover; }
        .craft-bg-fallback {
          width: 100%; height: 100%;
          background:
            radial-gradient(ellipse 40% 60% at 80% 50%, rgba(var(--accent-rgb),0.14), transparent 70%),
            repeating-linear-gradient(115deg, rgba(var(--accent-rgb),0.035) 0 2px, transparent 2px 22px),
            linear-gradient(160deg, var(--black-rich), var(--black));
        }
        .craft-bg-shade { position: absolute; inset: 0; background: linear-gradient(90deg, var(--black) 0%, color-mix(in srgb, var(--black) 80%, transparent) 45%, color-mix(in srgb, var(--black) 35%, transparent) 100%); }
        .craft-inner { position: relative; display: grid; grid-template-columns: 1.1fr 1fr; gap: clamp(2.5rem, 6vw, 6rem); align-items: center; }
        .craft-lede { color: var(--text-secondary); font-family: var(--font-accent); font-size: 1.22rem; line-height: 1.85; font-style: italic; margin-bottom: 2rem; max-width: 520px; }
        .craft-steps { list-style: none; display: flex; flex-direction: column; gap: 1rem; position: relative; }
        .craft-steps::before { content: ''; position: absolute; left: 27px; top: 28px; bottom: 28px; width: 1px; background: linear-gradient(var(--gold), transparent); opacity: 0.4; }
        .craft-steps li {
          position: relative; display: flex; gap: 1.2rem; align-items: flex-start;
          padding: 1.3rem 1.4rem; border-radius: var(--radius-xl);
          background: color-mix(in srgb, var(--black-card) 70%, transparent); backdrop-filter: blur(8px);
          border: 1px solid rgba(var(--accent-rgb),0.14);
          transition: border-color 0.4s ease, transform 0.5s var(--ease-out-expo), background 0.4s ease;
        }
        .craft-steps li:hover { border-color: rgba(var(--accent-rgb),0.45); transform: translateX(8px); }
        .craft-step-icon {
          flex-shrink: 0; width: 30px; height: 30px; margin-top: 2px; border-radius: 50%;
          display: flex; align-items: center; justify-content: center; color: var(--black);
          background: linear-gradient(135deg, var(--gold-bright), var(--gold-dark));
          box-shadow: 0 0 18px rgba(var(--accent-rgb),0.45);
        }
        .craft-step-num { font-size: 0.6rem; letter-spacing: 0.3em; text-transform: uppercase; color: var(--text-muted); }
        .craft-steps h3 { font-family: var(--font-heading); font-weight: 500; color: var(--gold-pale); font-size: 1.25rem; margin: 0.15rem 0 0.35rem; }
        .craft-steps p { color: var(--text-secondary); font-size: 0.9rem; line-height: 1.7; }

        /* ── Why / counters ── */
        .why-statement {
          font-family: var(--font-heading); font-weight: 400; text-align: center;
          font-size: clamp(1.6rem, 3.6vw, 2.6rem); color: var(--gold-pale); line-height: 1.45;
          max-width: 820px; margin: 0 auto clamp(3rem, 6vw, 4.5rem);
        }
        .why-statement em { color: var(--gold); font-style: italic; }
        .why-stats { display: grid; grid-template-columns: repeat(4, 1fr); border-top: 1px solid var(--black-border); border-bottom: 1px solid var(--black-border); }
        .why-stat { display: flex; flex-direction: column; align-items: center; gap: 0.35rem; padding: 2rem 1rem; position: relative; }
        .why-stat + .why-stat::before { content: ''; position: absolute; left: 0; top: 25%; bottom: 25%; width: 1px; background: linear-gradient(transparent, rgba(var(--accent-rgb),0.4), transparent); }
        .why-stat strong { font-family: var(--font-heading); font-weight: 400; font-size: clamp(2.2rem, 4.5vw, 3.4rem); color: var(--gold); line-height: 1; }
        .why-stat > span { font-size: 0.66rem; letter-spacing: 0.25em; text-transform: uppercase; color: var(--text-muted); text-align: center; }

        /* ── Mishap row ── */
        .mishap-row { position: relative; overflow: hidden; background: var(--black-rich); border-top: 1px solid var(--black-border); border-bottom: 1px solid var(--black-border); }
        .mishap-row::before { content: ''; position: absolute; inset: 0; background: radial-gradient(ellipse 60% 90% at 50% 50%, rgba(var(--accent-rgb),0.08), transparent 70%); }
        .mishap-inner { position: relative; max-width: 900px; margin: 0 auto; padding: 3.5rem 1.5rem; display: flex; flex-direction: column; align-items: center; text-align: center; gap: 1.6rem; }
        .quote-stage { position: relative; max-width: 660px; min-height: 130px; margin: 0 auto; display: grid; }
        .quote { grid-area: 1 / 1; opacity: 0; transform: translateY(12px); filter: blur(6px); transition: opacity 1s ease, transform 1s var(--ease-out-expo), filter 1s ease; pointer-events: none; }
        .quote.active { opacity: 1; transform: none; filter: none; pointer-events: auto; }
        .quote-text { font-family: var(--font-accent); font-size: clamp(1.2rem, 2.4vw, 1.65rem); color: var(--gold-pale); font-style: italic; line-height: 1.5; margin-bottom: 0.7rem; }
        .quote-meta { color: var(--text-muted); font-size: 0.8rem; font-family: var(--font-accent); font-style: italic; }
        .quote-meta span { color: var(--gold-dim); text-transform: uppercase; letter-spacing: 0.08em; font-style: normal; font-size: 0.64rem; }
        .quote-dots { display: flex; gap: 8px; justify-content: center; margin-top: 1.2rem; }
        .quote-dots button { width: 6px; height: 6px; border-radius: 50%; border: none; padding: 0; cursor: pointer; background: rgba(var(--accent-rgb),0.3); transition: all 0.5s var(--ease-out-expo); }
        .quote-dots button.active { width: 22px; border-radius: 4px; background: var(--gold); }

        .mishap-bottle { animation: mishapBob 7s ease-in-out infinite; transform-origin: bottom center; }
        @keyframes mishapBob {
          0%, 8%, 42%, 100% { transform: translateY(0) rotate(0deg); }
          11%  { transform: translateY(0) scaleY(0.86); }
          16%, 20%, 24% { transform: translateY(-2px) rotate(-6deg); }
          18%, 22%      { transform: translateY(-2px) rotate(6deg); }
          28%  { transform: translateY(0) rotate(0deg); }
          58%  { transform: translateY(-3px) rotate(-3deg); }
          64%  { transform: translateY(0) rotate(2deg); }
          68%  { transform: translateY(0) rotate(0deg); }
        }
        .mishap-cloud { opacity: 0; animation: mishapCloud 7s ease-out infinite; }
        @keyframes mishapCloud {
          0%, 9%   { opacity: 0; transform: scale(0.3); }
          13%      { opacity: 0.95; transform: scale(1); }
          30%      { opacity: 0; transform: scale(1.7) translateY(-10px); }
          100%     { opacity: 0; }
        }
        .face { opacity: 0; }
        .face-content   { animation: mishapFaceContent 7s ease-in-out infinite; }
        .face-delighted { animation: mishapFaceDelighted 7s ease-in-out infinite; }
        .face-smug      { animation: mishapFaceSmug 7s ease-in-out infinite; }
        @keyframes mishapFaceContent { 0%, 10%, 96%, 100% { opacity: 1; } 13%, 94% { opacity: 0; } }
        @keyframes mishapFaceDelighted { 0%, 13%, 42%, 100% { opacity: 0; } 16%, 38% { opacity: 1; } }
        @keyframes mishapFaceSmug { 0%, 44%, 76%, 100% { opacity: 0; } 48%, 72% { opacity: 1; } }

        /* ── Gallery ── */
        .gallery-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1rem; }
        .gallery-item { position: relative; display: block; overflow: hidden; aspect-ratio: 3 / 4; border-radius: var(--radius-xl); border: 1px solid var(--black-border); }
        .gallery-item img { width: 100%; height: 100%; object-fit: cover; transition: transform 1.2s var(--ease-out-expo), filter 0.6s ease; filter: saturate(0.85); }
        .gallery-item:hover img { transform: scale(1.08); filter: saturate(1.1); }
        .gallery-cap {
          position: absolute; left: 1rem; right: 1rem; bottom: 1rem; display: flex; justify-content: space-between; align-items: center;
          color: var(--gold-pale); font-family: var(--font-heading); font-size: 1rem;
          opacity: 0; transform: translateY(12px); transition: all 0.5s var(--ease-out-expo);
          text-shadow: 0 2px 12px rgba(0,0,0,0.8);
        }
        .gallery-item::after { content: ''; position: absolute; inset: 0; background: linear-gradient(to top, rgba(0,0,0,0.6), transparent 50%); opacity: 0; transition: opacity 0.5s ease; }
        .gallery-item:hover::after { opacity: 1; }
        .gallery-item:hover .gallery-cap { opacity: 1; transform: none; z-index: 1; }

        .video-frame { max-width: 880px; margin: 0 auto; overflow: hidden; border-radius: var(--radius-xl); border: 1px solid rgba(var(--accent-rgb),0.3); box-shadow: 0 40px 90px rgba(0,0,0,0.5), var(--shadow-gold); }

        /* ── Branches ── */
        .branch-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(270px, 1fr)); gap: 1.25rem; }
        .branch-card {
          height: 100%; padding: 1.6rem; border-radius: var(--radius-xl); position: relative; overflow: hidden;
          background: linear-gradient(160deg, var(--black-card), var(--black-surface)); border: 1px solid var(--black-border);
          transition: transform 0.5s var(--ease-out-expo), border-color 0.4s ease, box-shadow 0.4s ease;
        }
        .branch-card:hover { transform: translateY(-5px); border-color: rgba(var(--accent-rgb),0.45); box-shadow: var(--shadow-gold); }
        .branch-card-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.1rem; }
        .branch-pin { width: 38px; height: 38px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: var(--gold); border: 1px solid rgba(var(--accent-rgb),0.35); background: rgba(var(--accent-rgb),0.08); }
        .branch-card:hover .branch-pin { animation: bump 0.6s var(--ease-out-expo); }
        .branch-card h3 { font-family: var(--font-heading); font-weight: 500; color: var(--gold-pale); font-size: 1.2rem; margin-bottom: 0.4rem; }
        .branch-addr { color: var(--text-secondary); font-size: 0.88rem; line-height: 1.65; margin-bottom: 0.8rem; }
        .branch-meta { display: flex; flex-direction: column; gap: 0.35rem; margin-bottom: 1rem; }
        .branch-meta a, .branch-meta span { display: inline-flex; align-items: center; gap: 0.4rem; color: var(--text-muted); font-size: 0.8rem; text-decoration: none; }
        .branch-meta a:hover { color: var(--gold); }
        .branch-dir { font-size: 0.95rem; }

        /* ── CTA panel with rotating gold border ── */
        .cta-panel { position: relative; border-radius: calc(var(--radius-xl) + 8px); padding: 1px; overflow: hidden; isolation: isolate; }
        .cta-panel::before {
          content: ''; position: absolute; inset: -60%; z-index: -1;
          background: conic-gradient(from 0deg, transparent 0deg, var(--gold) 60deg, transparent 120deg, transparent 180deg, var(--gold-bright) 240deg, transparent 300deg);
          animation: rotateSlow 8s linear infinite;
        }
        .cta-panel-inner {
          position: relative; border-radius: calc(var(--radius-xl) + 7px); text-align: center;
          padding: clamp(3.5rem, 8vw, 6rem) clamp(1.5rem, 5vw, 4rem);
          background: radial-gradient(ellipse 60% 80% at 50% 0%, rgba(var(--accent-rgb),0.12), transparent 70%), var(--black-rich);
          display: flex; flex-direction: column; align-items: center; gap: 1.2rem;
        }
        .cta-sub { color: var(--text-secondary); font-family: var(--font-accent); font-style: italic; font-size: 1.15rem; max-width: 520px; margin-bottom: 0.8rem; }

        /* ── Responsive ── */
        @media (max-width: 1024px) {
          .hero-inner { grid-template-columns: 1fr 0.9fr; }
          .why-stats { grid-template-columns: repeat(2, 1fr); }
          .why-stat:nth-child(3)::before { display: none; }
        }
        @media (max-width: 860px) {
          .hero { min-height: auto; }
          .hero-inner { grid-template-columns: 1fr; text-align: center; }
          .hero-copy { display: flex; flex-direction: column; align-items: center; order: 2; }
          .hero-visual { order: 1; width: min(440px, 92%); margin: 0 auto; }
          .hero-ctas, .hero-stats { justify-content: center; }
          .hero-tagline { margin-left: auto; margin-right: auto; }
          .hero-scroll { display: none; }
          .craft-inner { grid-template-columns: 1fr; }
          .craft-bg-shade { background: color-mix(in srgb, var(--black) 82%, transparent); }
          .section-head-split { flex-direction: column; align-items: center; text-align: center; }
          .section-head-split > div { align-items: center; }
        }
        @media (max-width: 640px) {
          .cat-grid { grid-template-columns: 1fr; }
          .cat-tile { aspect-ratio: 16 / 10; }
          .gallery-grid { grid-template-columns: repeat(2, 1fr); }
          .hero-float { font-size: 0.58rem; padding: 0.45rem 0.75rem; }
          .hero-float-a { left: -2%; }
          .hero-float-b { right: -2%; }
          .hero-stats { gap: 1rem; }
          .hero-stats strong { font-size: 1.15rem; }
          .hero-ctas .btn { flex: 1 1 100%; }
        }
        @media (max-width: 480px) {
          .why-stat { padding: 1.4rem 0.5rem; }
          .marquee-item { font-size: 0.68rem; padding: 0.85rem 0.8rem; gap: 1.6rem; }
        }
        @media (prefers-reduced-motion: reduce) {
          .ken-burns, .hero-ring, .hero-bottle-svg, .cta-panel::before { animation: none !important; }
          .scent-wisps .wisp { animation: none; opacity: 0; }
          .mishap-bottle, .mishap-cloud { animation: none; }
          .face { animation: none; opacity: 0; }
          .face-content { opacity: 1; }
        }
      `}</style>
    </div>
  );
}
