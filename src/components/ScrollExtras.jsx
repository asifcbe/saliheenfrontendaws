import React, { useEffect, useRef, useState } from 'react';
import { FiArrowUp } from 'react-icons/fi';

/* Thin gold reading-progress bar + a back-to-top button with a progress ring. */
export default function ScrollExtras() {
  const barRef = useRef(null);
  const ringRef = useRef(null);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    let raf = null;
    const C = 2 * Math.PI * 22;
    const update = () => {
      raf = null;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      if (barRef.current) barRef.current.style.transform = `scaleX(${p})`;
      if (ringRef.current) ringRef.current.style.strokeDashoffset = String(C * (1 - p));
      setShowTop(window.scrollY > 600);
    };
    const onScroll = () => { if (raf == null) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const C = 2 * Math.PI * 22;
  return (
    <>
      <div ref={barRef} className="scroll-progress" aria-hidden="true" />
      <button
        className={`back-to-top ${showTop ? '' : 'hidden'}`}
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="Back to top"
      >
        <svg className="ring" width="48" height="48" viewBox="0 0 48 48" aria-hidden="true">
          <circle ref={ringRef} cx="24" cy="24" r="22" fill="none" stroke="var(--gold)" strokeWidth="1.5"
            strokeDasharray={C} strokeDashoffset={C} strokeLinecap="round" />
        </svg>
        <FiArrowUp size={18} />
      </button>
    </>
  );
}
