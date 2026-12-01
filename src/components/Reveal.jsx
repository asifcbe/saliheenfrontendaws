import React, { useEffect, useRef, useState } from 'react';

/* Shared motion toolkit for the storefront.
   Every effect here respects prefers-reduced-motion via the CSS in globals.css. */

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Fires once when the element first scrolls into view. */
export function useInView({ threshold = 0.15, rootMargin = '0px 0px -60px 0px', once = true } = {}) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (!('IntersectionObserver' in window)) { setInView(true); return; }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setInView(true);
        if (once) observer.disconnect();
      } else if (!once) {
        setInView(false);
      }
    }, { threshold, rootMargin });
    observer.observe(node);
    return () => observer.disconnect();
  }, [threshold, rootMargin, once]);

  return [ref, inView];
}

/* Scroll reveal wrapper.
   variant: up | down | left | right | scale | blur | fade */
export function Reveal({ children, delay = 0, variant = 'up', duration, as: Tag = 'div', className = '', style = {}, ...rest }) {
  const [ref, inView] = useInView();
  return (
    <Tag
      ref={ref}
      className={`reveal reveal-${variant} ${inView ? 'is-visible' : ''} ${className}`}
      style={{ ...style, transitionDelay: `${delay}s`, ...(duration ? { transitionDuration: `${duration}s` } : {}) }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

/* Splits a heading into words that rise into place one after another. */
export function SplitText({ text = '', className = '', wordClassName = '', style = {}, delay = 0, stagger = 0.07, as: Tag = 'span' }) {
  const [ref, inView] = useInView({ threshold: 0.2, rootMargin: '0px' });
  const words = String(text).split(' ');
  return (
    <Tag ref={ref} className={`split-text ${inView ? 'is-visible' : ''} ${className}`} style={style} aria-label={text}>
      {words.map((w, i) => (
        <span className="split-word-mask" key={i} aria-hidden="true">
          <span className={`split-word ${wordClassName}`} style={{ transitionDelay: `${delay + i * stagger}s` }}>{w}</span>
          {i < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </Tag>
  );
}

/* Counts up to `end` the first time it is visible. */
export function CountUp({ end, duration = 1800, prefix = '', suffix = '', decimals = 0 }) {
  const [ref, inView] = useInView({ threshold: 0.4 });
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!inView) return;
    if (prefersReducedMotion()) { setValue(end); return; }
    let raf;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(end * eased);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, end, duration]);

  return <span ref={ref}>{prefix}{value.toFixed(decimals)}{suffix}</span>;
}

/* Subtle 3D tilt that follows the pointer (desktop pointers only). */
export function useTilt(max = 6) {
  const ref = useRef(null);
  useEffect(() => {
    const node = ref.current;
    if (!node || prefersReducedMotion()) return;
    if (window.matchMedia && !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const onMove = (e) => {
      const r = node.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      node.style.setProperty('--tilt-x', `${(-y * max).toFixed(2)}deg`);
      node.style.setProperty('--tilt-y', `${(x * max).toFixed(2)}deg`);
      node.style.setProperty('--glare-x', `${((x + 0.5) * 100).toFixed(1)}%`);
      node.style.setProperty('--glare-y', `${((y + 0.5) * 100).toFixed(1)}%`);
    };
    const onLeave = () => {
      node.style.setProperty('--tilt-x', '0deg');
      node.style.setProperty('--tilt-y', '0deg');
    };
    node.addEventListener('pointermove', onMove);
    node.addEventListener('pointerleave', onLeave);
    return () => {
      node.removeEventListener('pointermove', onMove);
      node.removeEventListener('pointerleave', onLeave);
    };
  }, [max]);
  return ref;
}

/* Vertical parallax offset for a background layer. */
export function useParallax(speed = 0.15) {
  const ref = useRef(null);
  useEffect(() => {
    const node = ref.current;
    if (!node || prefersReducedMotion()) return;
    let raf = null;
    const update = () => {
      raf = null;
      const r = node.parentElement.getBoundingClientRect();
      const offset = (r.top + r.height / 2 - window.innerHeight / 2) * -speed;
      node.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0) scale(1.15)`;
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
  }, [speed]);
  return ref;
}

export default Reveal;
