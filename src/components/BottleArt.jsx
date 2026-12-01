import React, { useId } from 'react';

/* Animated illustrations for the two product families.
   Colours come only from theme variables, so every admin theme stays intact.
   Every loop ends on its resting frame, so reduced-motion users see a still bottle. */

const safeId = (id) => id.replace(/[^a-zA-Z0-9_-]/g, '');

/* ─── Perfume: a spray flacon whose pump presses and releases a mist ─── */
export function PerfumeBottle({ className = '' }) {
  const uid = safeId(useId());
  const glass = `pfGlass${uid}`, liquid = `pfLiquid${uid}`, clip = `pfClip${uid}`;
  return (
    <svg viewBox="0 0 200 260" className={`bottle-art perfume-art ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={glass} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--gold-pale)" stopOpacity="0.24" />
          <stop offset="100%" stopColor="var(--gold)" stopOpacity="0.06" />
        </linearGradient>
        <linearGradient id={liquid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--gold-bright)" stopOpacity="0.85" />
          <stop offset="100%" stopColor="var(--gold-dark)" stopOpacity="0.95" />
        </linearGradient>
        <clipPath id={clip}>
          <path d="M50 76 Q50 66 60 66 H140 Q150 66 150 76 V222 Q150 238 134 238 H66 Q50 238 50 222 Z" />
        </clipPath>
      </defs>

      {/* Mist bursting from the nozzle */}
      <g className="pf-mist">
        {[
          { r: 5, dx: -46, dy: -10, d: 0 },
          { r: 3.5, dx: -60, dy: 6, d: 0.04 },
          { r: 4, dx: -38, dy: -24, d: 0.08 },
          { r: 2.5, dx: -70, dy: -16, d: 0.02 },
          { r: 3, dx: -52, dy: 18, d: 0.1 },
          { r: 2, dx: -78, dy: 2, d: 0.06 },
          { r: 6, dx: -30, dy: -4, d: 0.12 },
        ].map((p, i) => (
          <circle key={i} cx="70" cy="34" r={p.r} className="pf-mist-dot"
            style={{ '--dx': `${p.dx}px`, '--dy': `${p.dy}px`, animationDelay: `${p.d}s` }} />
        ))}
      </g>

      {/* Pump actuator + nozzle (this presses down) */}
      <g className="pf-pump">
        <rect x="84" y="20" width="32" height="24" rx="5" fill="var(--gold)" />
        <rect x="86" y="22" width="6" height="20" rx="3" fill="var(--gold-bright)" fillOpacity="0.6" />
        <rect x="72" y="30" width="14" height="7" rx="2.5" fill="var(--gold-dark)" />
        <rect x="94" y="44" width="12" height="16" fill="var(--gold-dark)" />
      </g>

      {/* Collar */}
      <rect x="76" y="52" width="48" height="16" rx="4" fill="var(--gold-dark)" />
      <rect x="76" y="56" width="48" height="2" fill="var(--gold-bright)" fillOpacity="0.5" />

      {/* Glass body */}
      <path d="M48 76 Q48 64 60 64 H140 Q152 64 152 76 V222 Q152 240 134 240 H66 Q48 240 48 222 Z"
        fill={`url(#${glass})`} stroke="var(--gold)" strokeWidth="2" />
      <g clipPath={`url(#${clip})`}>
        <path className="pf-liquid" d="M20 142 Q55 130 90 142 T160 142 T230 142 V270 H20 Z" fill={`url(#${liquid})`} />
        {[{ x: 78, d: 0 }, { x: 118, d: 1.3 }, { x: 98, d: 2.4 }, { x: 132, d: 0.7 }].map((b, i) => (
          <circle key={i} cx={b.x} cy="228" r="2.2" className="pf-bubble" style={{ animationDelay: `${b.d}s` }} />
        ))}
      </g>
      <line x1="100" y1="66" x2="100" y2="232" stroke="var(--gold-pale)" strokeOpacity="0.25" strokeWidth="1.5" />
      <path d="M62 84 V206" stroke="var(--gold-pale)" strokeOpacity="0.35" strokeWidth="5" strokeLinecap="round" className="pf-shine" />
      <rect x="66" y="98" width="68" height="34" rx="3" fill="var(--black)" fillOpacity="0.35" stroke="var(--gold)" strokeOpacity="0.5" />
      <text x="100" y="120" textAnchor="middle" fontFamily="Cinzel, serif" fontSize="12" letterSpacing="2.5" fill="var(--gold-pale)">SALIHEEN</text>

      <style>{`
        .perfume-art .pf-pump { animation: pfPress 3.6s var(--ease-out-expo, ease) infinite; transform-box: view-box; }
        @keyframes pfPress {
          0%, 12%, 100% { transform: translateY(0); }
          16%           { transform: translateY(7px); }
          26%           { transform: translateY(0); }
        }
        .perfume-art .pf-mist-dot { fill: var(--gold-bright); opacity: 0; animation: pfMist 3.6s ease-out infinite; transform-box: fill-box; transform-origin: center; }
        @keyframes pfMist {
          0%, 15%  { opacity: 0; transform: translate(0, 0) scale(0.3); }
          19%      { opacity: 0.85; }
          55%      { opacity: 0; transform: translate(var(--dx), var(--dy)) scale(1.9); }
          100%     { opacity: 0; transform: translate(var(--dx), var(--dy)) scale(1.9); }
        }
        .perfume-art .pf-liquid { animation: pfSway 5s ease-in-out infinite; }
        @keyframes pfSway { 0%, 100% { transform: translateX(0); } 50% { transform: translateX(-70px); } }
        .perfume-art .pf-bubble { fill: var(--gold-pale); opacity: 0; animation: pfBubble 3.4s ease-in infinite; transform-box: fill-box; }
        @keyframes pfBubble {
          0%   { opacity: 0; transform: translateY(0); }
          15%  { opacity: 0.7; }
          80%  { opacity: 0.4; transform: translateY(-78px) translateX(3px); }
          100% { opacity: 0; transform: translateY(-84px); }
        }
        .perfume-art .pf-shine { animation: pfShine 4s ease-in-out infinite; }
        @keyframes pfShine { 0%, 100% { stroke-opacity: 0.35; } 50% { stroke-opacity: 0.6; } }
      `}</style>
    </svg>
  );
}

/* ─── Attar: a faceted cut-glass bottle; the dome stopper lifts on its glass
       dauber, a drop of oil gathers, falls back in and ripples the surface ─── */
export function AttarBottle({ className = '' }) {
  const uid = safeId(useId());
  const glass = `atGlass${uid}`, liquid = `atLiquid${uid}`, clip = `atClip${uid}`, dome = `atDome${uid}`;
  const body = 'M100 96 L138 112 L156 158 L140 210 L100 232 L60 210 L44 158 L62 112 Z';
  return (
    <svg viewBox="0 -54 200 314" className={`bottle-art attar-art ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={glass} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--gold-pale)" stopOpacity="0.26" />
          <stop offset="100%" stopColor="var(--gold)" stopOpacity="0.05" />
        </linearGradient>
        <linearGradient id={liquid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--gold-bright)" stopOpacity="0.9" />
          <stop offset="100%" stopColor="var(--gold-dark)" stopOpacity="1" />
        </linearGradient>
        <linearGradient id={dome} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="var(--gold-dark)" />
          <stop offset="45%" stopColor="var(--gold-bright)" />
          <stop offset="100%" stopColor="var(--gold-dark)" />
        </linearGradient>
        <clipPath id={clip}><path d={body} /></clipPath>
      </defs>

      {/* Stopper: finial, onion dome, collar and the long glass dauber (lifts as one) */}
      <g className="at-stopper">
        <line x1="100" y1="70" x2="100" y2="122" stroke="var(--gold-pale)" strokeOpacity="0.55" strokeWidth="3" strokeLinecap="round" />
        <circle cx="100" cy="123" r="2.4" fill="var(--gold-bright)" />
        <circle cx="100" cy="14" r="4" fill="var(--gold-bright)" />
        <path d="M100 18 C 80 32, 72 48, 84 62 H116 C128 48,120 32,100 18 Z" fill={`url(#${dome})`} stroke="var(--gold-dark)" strokeWidth="1" />
        <path d="M100 22 C 92 34, 90 48, 94 60" stroke="var(--gold-pale)" strokeOpacity="0.5" strokeWidth="1.5" fill="none" />
        <rect x="84" y="60" width="32" height="9" rx="2" fill="var(--gold)" />
        <rect x="84" y="63" width="32" height="1.6" fill="var(--gold-dark)" />
      </g>

      {/* Neck + filigree band */}
      <rect x="89" y="69" width="22" height="29" rx="2" fill={`url(#${glass})`} stroke="var(--gold)" strokeWidth="1.5" />
      <rect x="86" y="88" width="28" height="8" rx="3" fill="var(--gold)" />
      {[90, 96, 102, 108].map(x => <circle key={x} cx={x + 1} cy="92" r="1.3" fill="var(--gold-dark)" />)}

      {/* Faceted body */}
      <path d={body} fill={`url(#${glass})`} stroke="var(--gold)" strokeWidth="2" strokeLinejoin="round" />
      <g clipPath={`url(#${clip})`}>
        <path className="at-liquid" d="M10 150 Q45 140 80 150 T150 150 T220 150 T290 150 V260 H10 Z" fill={`url(#${liquid})`} />
        <ellipse className="at-ripple" cx="100" cy="150" rx="18" ry="3.5" fill="none" stroke="var(--gold-pale)" strokeWidth="1.2" />
      </g>
      <g stroke="var(--gold-pale)" strokeOpacity="0.28" strokeWidth="1" fill="none">
        <path d="M100 122 L126 158 L100 200 L74 158 Z" />
        <path d="M62 112 L74 158 L60 210 M138 112 L126 158 L140 210 M44 158 H74 M126 158 H156 M100 96 V122 M100 200 V232" />
      </g>
      <path d="M58 124 L50 156" stroke="var(--gold-pale)" strokeOpacity="0.45" strokeWidth="4" strokeLinecap="round" />

      {/* Base */}
      <rect x="78" y="230" width="44" height="9" rx="3" fill="var(--gold)" />
      <rect x="70" y="237" width="60" height="6" rx="3" fill="var(--gold-dark)" />

      {/* Drop of oil that gathers on the dauber tip and falls back in */}
      <path className="at-drop" d="M100 61 C 95.5 68, 95.5 72, 100 72 C 104.5 72, 104.5 68, 100 61 Z" fill="var(--gold-bright)" />

      {/* Facet glints */}
      {[{ x: 126, y: 124, d: 0 }, { x: 72, y: 186, d: 1.4 }, { x: 140, y: 172, d: 2.6 }, { x: 100, y: 108, d: 3.6 }].map((g, i) => (
        <path key={i} className="at-glint" style={{ animationDelay: `${g.d}s` }}
          d={`M${g.x} ${g.y - 7} L${g.x + 1.6} ${g.y - 1.6} L${g.x + 7} ${g.y} L${g.x + 1.6} ${g.y + 1.6} L${g.x} ${g.y + 7} L${g.x - 1.6} ${g.y + 1.6} L${g.x - 7} ${g.y} L${g.x - 1.6} ${g.y - 1.6} Z`}
          fill="var(--gold-pale)" />
      ))}

      <style>{`
        .attar-art .at-stopper { animation: atLift 6s cubic-bezier(0.65,0,0.35,1) infinite; }
        @keyframes atLift {
          0%, 14%, 78%, 100% { transform: translateY(0); }
          30%, 60%           { transform: translateY(-62px); }
        }
        .attar-art .at-drop { opacity: 0; transform-box: fill-box; transform-origin: 50% 0%; animation: atDrop 6s ease-in infinite; }
        @keyframes atDrop {
          0%, 32%  { opacity: 0; transform: translateY(0) scale(0.2); }
          40%      { opacity: 1; transform: translateY(0) scale(1); }
          45%      { opacity: 1; transform: translateY(3px) scale(0.9, 1.25); }
          53%      { opacity: 1; transform: translateY(76px) scale(0.85, 1.3); }
          55%      { opacity: 0; transform: translateY(79px) scale(0.5); }
          100%     { opacity: 0; transform: translateY(79px) scale(0.5); }
        }
        .attar-art .at-ripple { opacity: 0; transform-box: fill-box; transform-origin: center; animation: atRipple 6s ease-out infinite; }
        @keyframes atRipple {
          0%, 53% { opacity: 0; transform: scale(0.1); }
          56%     { opacity: 0.9; transform: scale(0.35); }
          72%     { opacity: 0; transform: scale(1.6); }
          100%    { opacity: 0; transform: scale(1.6); }
        }
        .attar-art .at-liquid { animation: atSway 7s ease-in-out infinite; }
        @keyframes atSway { 0%, 100% { transform: translateX(0); } 50% { transform: translateX(-70px); } }
        .attar-art .at-glint { opacity: 0; transform-box: fill-box; transform-origin: center; animation: atGlint 4.8s ease-in-out infinite; }
        @keyframes atGlint {
          0%, 70%, 100% { opacity: 0; transform: scale(0.2) rotate(0deg); }
          80%           { opacity: 1; transform: scale(1) rotate(45deg); }
          90%           { opacity: 0; transform: scale(0.4) rotate(90deg); }
        }
      `}</style>
    </svg>
  );
}
