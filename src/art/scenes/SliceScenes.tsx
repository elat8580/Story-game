/**
 * Layered environments for the vertical slice (interim vector paintings).
 * Box 400×500 (4:5). Layers: back (sky/far), mid (set & floor), front (framing).
 * Characters stand with their feet around y = 470.
 */
const INK = '#2b1a10';

export interface LayerSet {
  back: () => JSX.Element;
  mid: () => JSX.Element;
  front: () => JSX.Element;
}

// ------------------------------------------------------------------ Ballroom
const Ball: LayerSet = {
  back: () => (
    <g>
      <defs>
        <linearGradient id="bl-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a1838" />
          <stop offset="0.6" stopColor="#4a2848" />
          <stop offset="1" stopColor="#6a3a3e" />
        </linearGradient>
        <radialGradient id="bl-glow" cx="50%" cy="35%" r="60%">
          <stop offset="0" stopColor="#ffe6a8" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffe6a8" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="bl-glass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7fb6ff" />
          <stop offset="0.5" stopColor="#c86ad8" />
          <stop offset="1" stopColor="#ffcc66" />
        </linearGradient>
      </defs>
      <rect width={400} height={500} fill="url(#bl-wall)" />
      {/* vaulted ceiling ribs */}
      {[-1, -0.5, 0, 0.5, 1].map((k, i) => (
        <path key={i} d={`M${200 + k * 260} 0 Q${200 + k * 120} 120 200 150`} fill="none" stroke="#c9a227" strokeWidth={2} opacity={0.45} />
      ))}
      {/* stained glass windows */}
      {[110, 200, 290].map((x, i) => (
        <g key={x}>
          <path d={`M${x - 26} 290 V140 Q${x} 98 ${x + 26} 140 V290 Z`} fill="#1a1020" stroke="#c9a227" strokeWidth={3} />
          <path d={`M${x - 20} 286 V144 Q${x} 108 ${x + 20} 144 V286 Z`} fill="url(#bl-glass)" opacity={i === 1 ? 0.95 : 0.75} />
          {[170, 200, 230, 260].map((y) => (
            <path key={y} d={`M${x - 20} ${y} H${x + 20}`} stroke="#1a1020" strokeWidth={1.6} />
          ))}
          <path d={`M${x} 112 V286`} stroke="#1a1020" strokeWidth={1.6} />
          <circle cx={x} cy={150} r={8} fill="#ffe08a" opacity={0.9} stroke="#1a1020" strokeWidth={1.4} />
        </g>
      ))}
      <rect width={400} height={500} fill="url(#bl-glow)" />
    </g>
  ),
  mid: () => (
    <g>
      <defs>
        <linearGradient id="bl-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8a6a4a" />
          <stop offset="1" stopColor="#e9d3a6" />
        </linearGradient>
        <linearGradient id="bl-col" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#a8957a" />
          <stop offset="0.4" stopColor="#f4ead5" />
          <stop offset="1" stopColor="#8f7c62" />
        </linearGradient>
      </defs>
      {/* marble floor with perspective tiles and reflections */}
      <path d="M0 300 H400 V500 H0 Z" fill="url(#bl-floor)" />
      {Array.from({ length: 11 }, (_, i) => (
        <path key={i} d={`M${200 + (i - 5) * 18} 300 L${200 + (i - 5) * 120} 500`} stroke="#5a3e28" strokeWidth={0.8} opacity={0.35} />
      ))}
      {[318, 342, 372, 410, 456].map((y) => (
        <path key={y} d={`M0 ${y} H400`} stroke="#5a3e28" strokeWidth={0.8} opacity={0.3} />
      ))}
      <ellipse cx={200} cy={420} rx={120} ry={40} fill="#ffe6a8" opacity={0.18} />
      {[110, 200, 290].map((x) => (
        <path key={x} d={`M${x - 14} 304 L${x - 30} 500 H${x + 30} L${x + 14} 304 Z`} fill="#c86ad8" opacity={0.08} />
      ))}
      {/* receding columns */}
      {[
        [40, 1],
        [360, 1],
        [78, 0.7],
        [322, 0.7],
      ].map(([x, s], i) => (
        <g key={i}>
          <rect x={x - 16 * s} y={60} width={32 * s} height={240 + (1 - s) * -20} fill="url(#bl-col)" stroke={INK} strokeWidth={1.2} />
          {[0.25, 0.5, 0.75].map((f) => (
            <path key={f} d={`M${x - 16 * s + 32 * s * f} 64 V296`} stroke="#8f7c62" strokeWidth={0.8} opacity={0.6} />
          ))}
          <path d={`M${x - 22 * s} 60 h${44 * s} l${-4 * s} ${-14 * s} h${-36 * s} Z`} fill="#c9a227" stroke={INK} strokeWidth={1} />
          <rect x={x - 22 * s} y={296} width={44 * s} height={10 * s} fill="#c9a227" stroke={INK} strokeWidth={1} />
        </g>
      ))}
      {/* chandelier */}
      <g className="sc-sway" style={{ transformOrigin: '200px 0px' }}>
        <path d="M200 0 V54" stroke="#c9a227" strokeWidth={2} />
        <path d="M150 70 Q200 96 250 70" fill="none" stroke="#c9a227" strokeWidth={3} />
        <path d="M168 60 Q200 78 232 60" fill="none" stroke="#c9a227" strokeWidth={2} />
        {[150, 170, 190, 210, 230, 250].map((x, i) => (
          <g key={x}>
            <path d={`M${x} ${70 + Math.sin((i / 5) * Math.PI) * 10} v-10`} stroke="#f4ead5" strokeWidth={3} />
            <ellipse cx={x} cy={56 + Math.sin((i / 5) * Math.PI) * 10} rx={2.4} ry={4} fill="#ffd36b" className="sc-flicker" />
            <circle cx={x} cy={56 + Math.sin((i / 5) * Math.PI) * 10} r={10} fill="#ffd36b" opacity={0.18} />
            <path d={`M${x} ${74 + Math.sin((i / 5) * Math.PI) * 10} l-2 8 l2 4 l2 -4 Z`} fill="#dff3ff" opacity={0.9} />
          </g>
        ))}
      </g>
    </g>
  ),
  front: () => (
    <g>
      <defs>
        <linearGradient id="bl-velvet" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#3c0c18" />
          <stop offset="0.5" stopColor="#8a1c2c" />
          <stop offset="1" stopColor="#4a0f1c" />
        </linearGradient>
      </defs>
      <path d="M0 0 H44 Q30 120 40 240 Q24 300 16 500 H0 Z" fill="url(#bl-velvet)" stroke={INK} strokeWidth={1.4} />
      <path d="M400 0 H356 Q370 120 360 240 Q376 300 384 500 H400 Z" fill="url(#bl-velvet)" stroke={INK} strokeWidth={1.4} />
      {[14, 30, 386, 370].map((x) => (
        <path key={x} d={`M${x} 0 Q${x + (x < 200 ? 8 : -8)} 200 ${x + (x < 200 ? -4 : 4)} 500`} fill="none" stroke="#2a0810" strokeWidth={2} opacity={0.6} />
      ))}
      <path d="M0 0 H400 V24 Q300 44 200 30 T0 24 Z" fill="#6a1424" stroke={INK} strokeWidth={1.2} />
      <path d="M0 24 Q100 44 200 30 T400 24" fill="none" stroke="#e2b64e" strokeWidth={3} />
      {[38, 362].map((x) => (
        <g key={x}>
          <path d={`M${x} 230 q${x < 200 ? 12 : -12} 6 ${x < 200 ? 18 : -18} 0`} stroke="#e2b64e" strokeWidth={4} fill="none" />
          <path d={`M${x + (x < 200 ? 18 : -18)} 230 l-4 22 h8 Z`} fill="#e2b64e" stroke={INK} strokeWidth={0.8} />
        </g>
      ))}
    </g>
  ),
};

// ------------------------------------------------------------------ Garden
const Garden: LayerSet = {
  back: () => (
    <g>
      <defs>
        <linearGradient id="gd-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9cc9e6" />
          <stop offset="0.6" stopColor="#f6dcae" />
          <stop offset="1" stopColor="#f4c58a" />
        </linearGradient>
        <radialGradient id="gd-sun" cx="78%" cy="18%" r="45%">
          <stop offset="0" stopColor="#fff6d0" stopOpacity="0.95" />
          <stop offset="1" stopColor="#fff6d0" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width={400} height={500} fill="url(#gd-sky)" />
      <rect width={400} height={500} fill="url(#gd-sun)" />
      {/* distant castle */}
      <g fill="#a9a6b8" opacity={0.75}>
        <path d="M250 250 V170 h10 v-10 h8 v10 h10 V250 Z M290 250 V150 l12 -18 l12 18 V250 Z M320 250 V190 h24 V250 Z" />
        <path d="M296 132 l6 -16 l6 16 Z" fill="#8a6a7a" />
      </g>
      {/* far tree line */}
      <path d="M0 260 Q30 210 70 236 Q110 196 150 232 Q200 200 240 240 Q290 210 330 238 Q370 206 400 230 V280 H0 Z" fill="#6f9a6a" />
      <path d="M0 274 Q60 248 120 266 Q200 246 280 268 Q340 250 400 262 V290 H0 Z" fill="#4f8250" />
    </g>
  ),
  mid: () => (
    <g>
      <defs>
        <linearGradient id="gd-lawn" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5f9e5a" />
          <stop offset="1" stopColor="#3f7a3d" />
        </linearGradient>
        <linearGradient id="gd-stone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d9cbb0" />
          <stop offset="1" stopColor="#b8a586" />
        </linearGradient>
        <linearGradient id="gd-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#bfe6ff" />
          <stop offset="1" stopColor="#6fb3e8" />
        </linearGradient>
      </defs>
      <path d="M0 286 H400 V500 H0 Z" fill="url(#gd-lawn)" />
      {/* stone path in perspective */}
      <path d="M182 286 L218 286 L320 500 L80 500 Z" fill="url(#gd-stone)" />
      {[300, 322, 350, 386, 432, 490].map((y, i) => (
        <path key={y} d={`M${200 - (y - 270) * 0.56} ${y} H${200 + (y - 270) * 0.56}`} stroke="#8a7a5a" strokeWidth={0.8} opacity={0.6 - i * 0.05} />
      ))}
      {/* fountain */}
      <ellipse cx={200} cy={300} rx={46} ry={10} fill="#a89574" stroke={INK} strokeWidth={1} />
      <ellipse cx={200} cy={298} rx={40} ry={7} fill="url(#gd-water)" />
      <path d="M194 298 V258 h12 V298" fill="#d9cbb0" stroke={INK} strokeWidth={1} />
      <ellipse cx={200} cy={258} rx={18} ry={5} fill="#d9cbb0" stroke={INK} strokeWidth={1} />
      <g className="sc-water" fill="none" stroke="#e8f6ff" strokeWidth={1.4} opacity={0.85}>
        <path d="M200 252 Q186 236 176 296" />
        <path d="M200 252 Q214 236 224 296" />
        <path d="M200 252 V230" />
      </g>
      {/* rose arch */}
      <path d="M120 470 V250 Q200 150 280 250 V470" fill="none" stroke="#6b4a2e" strokeWidth={7} />
      <path d="M120 470 V250 Q200 150 280 250 V470" fill="none" stroke="#3f7a3d" strokeWidth={10} strokeDasharray="5 9" opacity={0.9} />
      {Array.from({ length: 16 }, (_, i) => {
        const t = i / 15;
        const a = Math.PI * (1 - t);
        const x = 200 + Math.cos(a) * 80;
        const y = 250 - Math.sin(a) * 80 + (t < 0.1 || t > 0.9 ? 40 : 0);
        return <circle key={i} cx={x} cy={y} r={5.5} fill={i % 3 ? '#d8465e' : '#f2a6b8'} stroke={INK} strokeWidth={0.6} />;
      })}
      {/* hedges & flower beds */}
      {[
        [0, 330, 90],
        [310, 330, 90],
      ].map(([x, y, w], i) => (
        <g key={i}>
          <rect x={x} y={y} width={w} height={40} rx={18} fill="#3f6e3a" stroke={INK} strokeWidth={1} />
          {Array.from({ length: 6 }, (_, j) => (
            <circle key={j} cx={x + 10 + j * 14} cy={y + 8 + (j % 2) * 8} r={3.6} fill={j % 2 ? '#f6e27a' : '#d8465e'} />
          ))}
        </g>
      ))}
    </g>
  ),
  front: () => (
    <g>
      {[
        [0, 440, 1],
        [400, 450, -1],
      ].map(([x, y, d], i) => (
        <g key={i}>
          <ellipse cx={x} cy={y} rx={90} ry={70} fill="#2f5e2e" stroke={INK} strokeWidth={1.2} />
          {Array.from({ length: 9 }, (_, j) => (
            <g key={j} transform={`translate(${x + d * (12 + (j * 23) % 70)} ${y - 40 + ((j * 37) % 70)})`}>
              <circle r={8} fill={j % 2 ? '#d8465e' : '#f2a6b8'} stroke={INK} strokeWidth={0.7} />
              <path d="M-5 0 Q0 -6 5 0 M-3 3 Q1 -2 4 3" fill="none" stroke="#8e2236" strokeWidth={0.9} />
            </g>
          ))}
        </g>
      ))}
      <path d="M0 0 Q80 40 60 90 Q30 70 0 80 Z" fill="#3f7a3d" opacity={0.9} />
      <path d="M400 0 Q330 30 350 70 Q380 50 400 60 Z" fill="#3f7a3d" opacity={0.9} />
    </g>
  ),
};

// ------------------------------------------------------------------ Cathedral (wedding)
const Wedding: LayerSet = {
  back: () => (
    <g>
      <defs>
        <linearGradient id="wd-nave" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4a3a52" />
          <stop offset="0.6" stopColor="#8a7468" />
          <stop offset="1" stopColor="#c9b48a" />
        </linearGradient>
        <radialGradient id="wd-rose" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#fff2c0" />
          <stop offset="0.5" stopColor="#e88fb0" />
          <stop offset="1" stopColor="#5a6ad8" />
        </radialGradient>
        <linearGradient id="wd-shaft" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff4c8" stopOpacity="0.55" />
          <stop offset="1" stopColor="#fff4c8" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width={400} height={500} fill="url(#wd-nave)" />
      <path d="M120 300 V120 L200 40 L280 120 V300 Z" fill="#3a2c40" stroke="#c9a227" strokeWidth={2} />
      <circle cx={200} cy={130} r={46} fill="url(#wd-rose)" stroke="#2a1d14" strokeWidth={3} />
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} d={`M200 130 L${200 + Math.cos((i / 12) * Math.PI * 2) * 46} ${130 + Math.sin((i / 12) * Math.PI * 2) * 46}`} stroke="#2a1d14" strokeWidth={1.6} />
      ))}
      <circle cx={200} cy={130} r={14} fill="#fff2c0" stroke="#2a1d14" strokeWidth={2} />
      {[150, 250].map((x) => (
        <g key={x}>
          <path d={`M${x - 12} 300 V200 Q${x} 180 ${x + 12} 200 V300 Z`} fill="#7fb6ff" opacity={0.7} stroke="#2a1d14" strokeWidth={2} />
          <path d={`M${x - 12} 240 H${x + 12} M${x} 186 V300`} stroke="#2a1d14" strokeWidth={1.4} />
        </g>
      ))}
      <path d="M170 150 L120 500 H280 L230 150 Z" fill="url(#wd-shaft)" className="sc-shaft" />
    </g>
  ),
  mid: () => (
    <g>
      <defs>
        <linearGradient id="wd-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a89574" />
          <stop offset="1" stopColor="#e9dcc0" />
        </linearGradient>
        <linearGradient id="wd-pillar" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8a7a68" />
          <stop offset="0.45" stopColor="#e9dcc8" />
          <stop offset="1" stopColor="#7a6a58" />
        </linearGradient>
      </defs>
      <path d="M0 300 H400 V500 H0 Z" fill="url(#wd-floor)" />
      {/* aisle carpet */}
      <path d="M186 300 H214 L270 500 H130 Z" fill="#a3222f" />
      <path d="M190 300 L140 500 M210 300 L260 500" stroke="#e2b64e" strokeWidth={2} />
      {/* altar */}
      <rect x={160} y={276} width={80} height={26} fill="#f4ead5" stroke={INK} strokeWidth={1.2} />
      <path d="M160 276 h80 l-6 -6 h-68 Z" fill="#e2b64e" stroke={INK} strokeWidth={0.8} />
      {[170, 186, 214, 230].map((x) => (
        <g key={x}>
          <rect x={x - 2} y={252} width={4} height={18} fill="#fffaf0" stroke={INK} strokeWidth={0.5} />
          <ellipse cx={x} cy={249} rx={2} ry={3.6} fill="#ffd36b" className="sc-flicker" />
          <circle cx={x} cy={249} r={9} fill="#ffd36b" opacity={0.2} />
        </g>
      ))}
      {/* pews */}
      {[
        [330, 1],
        [372, 1.25],
        [430, 1.6],
      ].map(([y, s], i) => (
        <g key={i}>
          <rect x={200 - 30 * s - 90 * s} y={y} width={90 * s} height={14 * s} fill="#6b4226" stroke={INK} strokeWidth={0.9} />
          <rect x={200 + 30 * s} y={y} width={90 * s} height={14 * s} fill="#6b4226" stroke={INK} strokeWidth={0.9} />
          <circle cx={200 - 30 * s} cy={y} r={6 * s} fill="#f6b3c2" stroke={INK} strokeWidth={0.5} />
          <circle cx={200 + 30 * s} cy={y} r={6 * s} fill="#f6b3c2" stroke={INK} strokeWidth={0.5} />
        </g>
      ))}
      {/* pillars */}
      {[
        [34, 1],
        [366, 1],
        [96, 0.65],
        [304, 0.65],
      ].map(([x, s], i) => (
        <g key={i}>
          <rect x={x - 18 * s} y={0} width={36 * s} height={304} fill="url(#wd-pillar)" stroke={INK} strokeWidth={1.1} />
          <path d={`M${x - 18 * s} ${70 * s + 40} Q${x} ${30 * s + 40} ${x + 18 * s} ${70 * s + 40}`} fill="none" stroke="#7a6a58" strokeWidth={1} />
        </g>
      ))}
    </g>
  ),
  front: () => (
    <g>
      {/* hanging floral garland */}
      <path d="M0 40 Q100 110 200 70 T400 40" fill="none" stroke="#4f8a3f" strokeWidth={6} />
      {Array.from({ length: 17 }, (_, i) => {
        const x = i * 25;
        const y = 40 + Math.sin((i / 16) * Math.PI * 2) * 22 + 22;
        return <circle key={i} cx={x} cy={y} r={7} fill={i % 3 === 0 ? '#fffaf0' : i % 3 === 1 ? '#f2a6b8' : '#d8465e'} stroke={INK} strokeWidth={0.6} />;
      })}
      {/* candle stands */}
      {[22, 378].map((x) => (
        <g key={x}>
          <rect x={x - 3} y={330} width={6} height={170} fill="#c9a227" stroke={INK} strokeWidth={0.8} />
          <rect x={x - 5} y={314} width={10} height={18} fill="#fffaf0" stroke={INK} strokeWidth={0.6} />
          <ellipse cx={x} cy={309} rx={3} ry={6} fill="#ffd36b" className="sc-flicker" />
          <circle cx={x} cy={309} r={16} fill="#ffd36b" opacity={0.2} />
        </g>
      ))}
    </g>
  ),
};

// ------------------------------------------------------------------ Village
const house = (x: number, y: number, w: number, roof: string, s = 1) => (
  <g key={`${x}-${y}`}>
    <path d={`M${x} ${y} h${w} v${-60 * s} h${-w} Z`} fill="#efe1c4" stroke={INK} strokeWidth={1} />
    {[0.2, 0.5, 0.8].map((f) => (
      <path key={f} d={`M${x + w * f - 8 * s} ${y - 60 * s} V${y}`} stroke="#6b4a2e" strokeWidth={3 * s} opacity={0.75} />
    ))}
    <path d={`M${x} ${y - 30 * s} H${x + w}`} stroke="#6b4a2e" strokeWidth={3 * s} opacity={0.75} />
    <path d={`M${x - 8 * s} ${y - 58 * s} L${x + w / 2} ${y - 100 * s} L${x + w + 8 * s} ${y - 58 * s} Z`} fill={roof} stroke={INK} strokeWidth={1} />
    {Array.from({ length: 5 }, (_, i) => (
      <path key={i} d={`M${x - 4 * s + i * (w / 4)} ${y - 60 * s} l${w / 8} ${-16 * s}`} stroke="#3a2414" strokeWidth={0.8} opacity={0.5} />
    ))}
    <rect x={x + w / 2 - 8 * s} y={y - 26 * s} width={16 * s} height={26 * s} rx={7 * s} fill="#5a3b22" stroke={INK} strokeWidth={0.8} />
    <rect x={x + 8 * s} y={y - 50 * s} width={14 * s} height={12 * s} fill="#f6d77c" stroke={INK} strokeWidth={0.8} />
    <path d={`M${x + w - 20 * s} ${y - 96 * s} v-18 h8 v14`} fill="#8a6a4a" stroke={INK} strokeWidth={0.8} />
  </g>
);
const Village: LayerSet = {
  back: () => (
    <g>
      <defs>
        <linearGradient id="vl-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8fc1e3" />
          <stop offset="1" stopColor="#f3e2bb" />
        </linearGradient>
      </defs>
      <rect width={400} height={500} fill="url(#vl-sky)" />
      {[[80, 70, 1], [300, 50, 1.3]].map(([x, y, s], i) => (
        <g key={i} fill="#fffaf0" opacity={0.9}>
          <ellipse cx={x} cy={y} rx={34 * s} ry={12 * s} />
          <ellipse cx={x - 18 * s} cy={y + 4} rx={20 * s} ry={9 * s} />
          <ellipse cx={x + 20 * s} cy={y + 3} rx={22 * s} ry={9 * s} />
        </g>
      ))}
      <path d="M0 250 Q80 190 170 230 Q260 180 400 220 V300 H0 Z" fill="#9bb87a" />
      <path d="M0 268 Q100 236 200 258 Q300 232 400 252 V300 H0 Z" fill="#7aa060" />
      <path d="M260 200 v-30 l10 -14 l10 14 v30 Z" fill="#b5a99a" opacity={0.8} />
    </g>
  ),
  mid: () => (
    <g>
      <path d="M0 290 H400 V500 H0 Z" fill="#8fae62" />
      <path d="M180 290 H222 Q260 400 330 500 H70 Q150 400 180 290 Z" fill="#d9c08a" />
      {[310, 340, 380, 430, 480].map((y) => (
        <path key={y} d={`M${200 - (y - 270) * 0.6} ${y} q${(y - 270) * 0.6} 6 ${(y - 270) * 1.2} 0`} fill="none" stroke="#b89a62" strokeWidth={1} opacity={0.6} />
      ))}
      {house(18, 300, 110, '#b5643c', 1.15)}
      {house(274, 300, 110, '#8a4a3a', 1.15)}
      {house(150, 286, 60, '#9a6a4a', 0.6)}
      <path d="M140 300 h12 v-60 q-6 -24 -30 -18 q-20 -20 -40 4 q-14 18 6 34 Z" fill="#4f8250" opacity={0} />
      <g>
        <rect x={232} y={300} width={6} height={18} fill="#6b4226" />
        <ellipse cx={235} cy={286} rx={20} ry={22} fill="#4f8250" stroke={INK} strokeWidth={0.8} />
      </g>
      {Array.from({ length: 10 }, (_, i) => (
        <circle key={i} cx={20 + i * 40} cy={320 + (i % 3) * 6} r={3} fill={i % 2 ? '#f6e27a' : '#e0603a'} />
      ))}
    </g>
  ),
  front: () => (
    <g>
      <path d="M0 420 h40 v80 h-40 Z M0 440 h60 M0 470 h60" stroke="#6b4a2e" strokeWidth={5} />
      <path d="M400 430 q-30 -40 -10 -70 q20 10 10 70 Z" fill="#3f7a3d" />
      <path d="M0 360 q20 -30 40 -20 q-10 30 -40 40 Z" fill="#3f7a3d" />
    </g>
  ),
};

export const SLICE_SCENES: Record<string, LayerSet> = { ball: Ball, garden: Garden, wedding: Wedding, village: Village };
