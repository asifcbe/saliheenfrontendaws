import React, { useState, useEffect, useRef, useLayoutEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { FiSearch, FiFilter, FiX, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import API from '../utils/api';
import ProductCard from '../components/ProductCard';
import { Reveal } from '../components/Reveal';

const FILTERS = [
  { value: '', label: 'All' },
  { value: 'perfume', label: 'Perfumes' },
  { value: 'attar', label: 'Attars' }
];

function SkeletonCard() {
  return (
    <div className="skeleton-card">
      <div className="skeleton" style={{ paddingTop: '118%', borderRadius: 'var(--radius-xl) var(--radius-xl) 0 0' }} />
      <div style={{ padding: '1rem' }}>
        <div className="skeleton" style={{ height: 10, width: '40%', marginBottom: 10 }} />
        <div className="skeleton" style={{ height: 16, width: '75%', marginBottom: 14 }} />
        <div className="skeleton" style={{ height: 22, width: '50%' }} />
      </div>
    </div>
  );
}

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useState('');
  const [type, setType] = useState(searchParams.get('type') || '');
  const [searchInput, setSearchInput] = useState('');
  const pillRefs = useRef({});
  const [indicator, setIndicator] = useState({ left: 0, width: 0 });

  useEffect(() => {
    setType(searchParams.get('type') || '');
  }, [searchParams]);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ page: currentPage, limit: 12 });
    if (type) params.append('type', type);
    if (search) params.append('search', search);
    API.get(`/api/products?${params}`)
      .then(({ data }) => {
        setProducts(data.products || []);
        setTotal(data.total || 0);
        setPages(data.pages || 1);
      })
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [type, search, currentPage]);

  /* Slide the gold pill under the active filter */
  useLayoutEffect(() => {
    const measure = () => {
      const el = pillRefs.current[type];
      if (el) setIndicator({ left: el.offsetLeft, width: el.offsetWidth });
    };
    measure();
    /* Re-measure when fonts load or the layout reflows */
    const ro = 'ResizeObserver' in window ? new ResizeObserver(measure) : null;
    const el = pillRefs.current[type];
    if (ro && el) ro.observe(el);
    window.addEventListener('resize', measure);
    return () => { window.removeEventListener('resize', measure); if (ro) ro.disconnect(); };
  }, [type]);

  const handleSearch = (e) => {
    e.preventDefault();
    setSearch(searchInput.trim());
    setCurrentPage(1);
  };

  const clearSearch = () => { setSearch(''); setSearchInput(''); setCurrentPage(1); };

  const handleTypeFilter = (t) => {
    setType(t);
    setCurrentPage(1);
    if (t) setSearchParams({ type: t });
    else setSearchParams({});
  };

  const goPage = (p) => {
    setCurrentPage(p);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const heading = type ? (type === 'perfume' ? 'Perfumes' : 'Attars') : 'Collection';

  return (
    <div style={{ paddingTop: '70px' }}>
      <div className="page-header">
        <div className="crumbs"><Link to="/">Home</Link><span>/</span><span>Shop</span></div>
        <h1 key={heading}>Our {heading}</h1>
        <p>{loading ? 'Gathering fragrances…' : `${total} ${total === 1 ? 'fragrance' : 'fragrances'} to discover`}</p>
      </div>

      <div className="container shop-body">
        <div className="shop-toolbar">
          <div className="shop-filters" role="tablist" aria-label="Filter by type">
            <span className="shop-filter-indicator" style={{ transform: `translateX(${indicator.left}px)`, width: indicator.width }} aria-hidden="true" />
            {FILTERS.map(f => (
              <button
                key={f.value}
                ref={el => { pillRefs.current[f.value] = el; }}
                role="tab"
                aria-selected={type === f.value}
                onClick={() => handleTypeFilter(f.value)}
                className={`shop-filter ${type === f.value ? 'active' : ''}`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSearch} className="shop-search">
            <FiSearch size={16} className="shop-search-icon" />
            <input
              value={searchInput}
              onChange={e => setSearchInput(e.target.value)}
              placeholder="Search fragrances…"
              aria-label="Search fragrances"
            />
            {(search || searchInput) && (
              <button type="button" onClick={clearSearch} className="shop-search-clear" aria-label="Clear search"><FiX size={14} /></button>
            )}
            <button type="submit" className="shop-search-go" aria-label="Search"><FiSearch size={14} /></button>
          </form>
        </div>

        {search && !loading && (
          <p className="shop-search-note">
            Showing results for <strong>“{search}”</strong> <button onClick={clearSearch}>Clear</button>
          </p>
        )}

        {loading ? (
          <div className="grid-4">
            {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : products.length === 0 ? (
          <div className="shop-empty">
            <div className="shop-empty-icon"><FiFilter size={30} /></div>
            <p className="shop-empty-title">No fragrances found</p>
            <p>Try a different filter or search term.</p>
            {(search || type) && (
              <button className="btn btn-outline btn-sm btn-pill" onClick={() => { clearSearch(); handleTypeFilter(''); }}>
                Reset filters
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="grid-4" key={`${type}-${search}-${currentPage}`}>
              {products.map((p, i) => (
                <Reveal key={p._id} delay={(i % 4) * 0.08 + Math.floor(i / 4) * 0.04} style={{ height: '100%' }}>
                  <ProductCard product={p} />
                </Reveal>
              ))}
            </div>
            {pages > 1 && (
              <nav className="shop-pages" aria-label="Pagination">
                <button disabled={currentPage === 1} onClick={() => goPage(currentPage - 1)} aria-label="Previous page"><FiChevronLeft /></button>
                {Array.from({ length: pages }, (_, i) => i + 1).map(p => (
                  <button key={p} onClick={() => goPage(p)} className={currentPage === p ? 'active' : ''} aria-current={currentPage === p ? 'page' : undefined}>
                    {p}
                  </button>
                ))}
                <button disabled={currentPage === pages} onClick={() => goPage(currentPage + 1)} aria-label="Next page"><FiChevronRight /></button>
              </nav>
            )}
          </>
        )}
      </div>

      <style>{`
        .shop-body { padding: 2.5rem 1.5rem 5rem; }
        .shop-toolbar {
          display: flex; gap: 1rem; flex-wrap: wrap; align-items: center; justify-content: space-between;
          margin-bottom: 2.25rem; padding: 0.6rem; border-radius: 999px;
          background: color-mix(in srgb, var(--black-card) 80%, transparent); border: 1px solid var(--black-border);
          position: sticky; top: 82px; z-index: 20; backdrop-filter: blur(12px);
          animation: pageEnter 0.8s var(--ease-out-expo) 0.2s both;
        }
        .shop-filters { position: relative; display: flex; gap: 0.25rem; }
        .shop-filter-indicator {
          position: absolute; top: 0; left: 0; height: 100%; border-radius: 999px;
          background: linear-gradient(160deg, var(--gold-dim), var(--gold) 40%, var(--gold-bright) 55%, var(--gold) 70%, var(--gold-dark));
          box-shadow: 0 4px 18px rgba(var(--accent-rgb),0.4);
          transition: transform 0.55s var(--ease-out-expo), width 0.55s var(--ease-out-expo);
        }
        .shop-filter {
          position: relative; z-index: 1; padding: 0.6rem 1.35rem; border-radius: 999px; border: none; background: transparent; cursor: pointer;
          font-family: var(--font-body); font-size: 0.74rem; font-weight: 500; letter-spacing: 0.14em; text-transform: uppercase;
          color: var(--text-secondary); transition: color 0.4s ease;
        }
        .shop-filter:hover { color: var(--gold-pale); }
        .shop-filter.active { color: var(--black); font-weight: 600; }

        .shop-search { position: relative; display: flex; align-items: center; }
        .shop-search-icon { position: absolute; left: 1rem; color: var(--text-muted); pointer-events: none; transition: color 0.3s; }
        .shop-search input {
          width: 240px; padding: 0.65rem 4.4rem 0.65rem 2.6rem; border-radius: 999px; outline: none;
          background: var(--black-surface); border: 1px solid var(--black-border); color: var(--text-primary);
          font-family: var(--font-body); font-size: 0.9rem;
          transition: width 0.5s var(--ease-out-expo), border-color 0.3s, box-shadow 0.3s;
        }
        .shop-search input::placeholder { color: var(--text-muted); }
        .shop-search input:focus { width: 300px; border-color: var(--gold); box-shadow: 0 0 0 3px rgba(var(--accent-rgb),0.12); }
        .shop-search:focus-within .shop-search-icon { color: var(--gold); }
        .shop-search-go, .shop-search-clear {
          position: absolute; width: 30px; height: 30px; border-radius: 50%; border: none; cursor: pointer;
          display: flex; align-items: center; justify-content: center; transition: all 0.3s ease;
        }
        .shop-search-go { right: 5px; background: var(--gold); color: var(--black); }
        .shop-search-go:hover { transform: scale(1.1); box-shadow: var(--shadow-gold); }
        .shop-search-clear { right: 38px; background: transparent; color: var(--text-muted); animation: popIn 0.3s var(--ease-out-expo); }
        .shop-search-clear:hover { color: var(--gold); }
        .shop-search-note { margin: -1rem 0 1.75rem; color: var(--text-secondary); font-size: 0.9rem; animation: pageEnter 0.5s var(--ease-out-expo) both; }
        .shop-search-note strong { color: var(--gold-pale); font-weight: 500; }
        .shop-search-note button { background: none; border: none; color: var(--gold); cursor: pointer; text-decoration: underline; margin-left: 0.4rem; font-size: 0.85rem; }

        .skeleton-card { border-radius: var(--radius-xl); border: 1px solid var(--black-border); background: var(--black-card); overflow: hidden; }

        .shop-empty { text-align: center; padding: 4.5rem 1rem; color: var(--text-muted); display: flex; flex-direction: column; align-items: center; gap: 0.5rem; animation: pageEnter 0.7s var(--ease-out-expo) both; }
        .shop-empty-icon { width: 76px; height: 76px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 1px dashed rgba(var(--accent-rgb),0.4); color: var(--gold); margin-bottom: 0.8rem; animation: floatY 4s ease-in-out infinite; }
        .shop-empty-title { font-family: var(--font-heading); font-size: 1.6rem; color: var(--gold-pale); }
        .shop-empty .btn { margin-top: 1rem; }

        .shop-pages { display: flex; gap: 0.45rem; justify-content: center; align-items: center; margin-top: 3.5rem; flex-wrap: wrap; }
        .shop-pages button {
          min-width: 42px; height: 42px; padding: 0 0.6rem; border-radius: 999px; cursor: pointer;
          display: flex; align-items: center; justify-content: center;
          background: var(--black-card); border: 1px solid var(--black-border); color: var(--text-secondary); font-size: 0.86rem;
          transition: all 0.4s var(--ease-out-expo);
        }
        .shop-pages button:hover:not(:disabled) { border-color: var(--gold); color: var(--gold); transform: translateY(-2px); }
        .shop-pages button.active { background: var(--gold); border-color: var(--gold); color: var(--black); font-weight: 600; box-shadow: var(--shadow-gold); }
        .shop-pages button:disabled { opacity: 0.35; cursor: not-allowed; }

        @media (max-width: 768px) {
          .shop-toolbar { border-radius: var(--radius-xl); position: static; }
          .shop-filters { width: 100%; justify-content: space-between; }
          .shop-filter { flex: 1; padding: 0.6rem 0.5rem; }
          .shop-search { width: 100%; }
          .shop-search input, .shop-search input:focus { width: 100%; }
        }
        @media (max-width: 480px) { .shop-body { padding: 1.25rem 1rem 3.5rem !important; } }
      `}</style>
    </div>
  );
}
