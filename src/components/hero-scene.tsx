import type { CSSProperties } from 'react';

const motes = [
  { cx: 105, cy: 2, dx: -24, dur: 5.4, delay: 0.2, r: 1.8 },
  { cx: 117, cy: -2, dx: 20, dur: 6.2, delay: 1.1, r: 1.5 },
  { cx: 110, cy: 4, dx: -10, dur: 7.1, delay: 2.0, r: 2.2 },
  { cx: 122, cy: 0, dx: 26, dur: 5.8, delay: 2.9, r: 1.4 },
  { cx: 99, cy: 0, dx: -28, dur: 6.6, delay: 3.7, r: 1.7 },
  { cx: 112, cy: -4, dx: 12, dur: 6.9, delay: 4.5, r: 1.3 },
  { cx: 107, cy: 1, dx: -16, dur: 6.1, delay: 5.2, r: 1.9 },
  { cx: 115, cy: 3, dx: 15, dur: 6.7, delay: 0.7, r: 1.6 },
];

// Micro-bubbles suspended inside the liquid/water
const bubbles = [
  { cx: 82, cy: 226, r: 1.8, dy: -36, dur: 5.2, delay: 0.3 },
  { cx: 96, cy: 238, r: 1.2, dy: -44, dur: 6.1, delay: 1.5 },
  { cx: 126, cy: 232, r: 2.1, dy: -38, dur: 5.8, delay: 2.4 },
  { cx: 142, cy: 220, r: 1.4, dy: -32, dur: 6.5, delay: 0.9 },
  { cx: 104, cy: 214, r: 1.1, dy: -28, dur: 4.9, delay: 3.2 },
  { cx: 134, cy: 244, r: 1.6, dy: -46, dur: 6.8, delay: 4.0 },
];

// Denser, multi-layered smoke plumes (core dense mist + wide billowing haze)
const smokePlumes = [
  // Dense inner atomizer mist
  { cx: 110, cy: 4, rx: 11, ry: 8, dx: -14, dy: -135, scale: 3.0, dur: 5.6, delay: 0, core: true },
  { cx: 109, cy: 2, rx: 10, ry: 7, dx: 16, dy: -145, scale: 3.2, dur: 6.0, delay: 0.9, core: true },
  { cx: 111, cy: 3, rx: 12, ry: 8, dx: -6, dy: -150, scale: 3.4, dur: 5.8, delay: 1.8, core: true },
  { cx: 108, cy: 1, rx: 10, ry: 7, dx: 20, dy: -140, scale: 3.1, dur: 6.2, delay: 2.7, core: true },
  { cx: 112, cy: 4, rx: 11, ry: 8, dx: -18, dy: -148, scale: 3.3, dur: 5.9, delay: 3.6, core: true },
  { cx: 110, cy: 2, rx: 10, ry: 7, dx: 10, dy: -155, scale: 3.5, dur: 6.4, delay: 4.5, core: true },
  // Wide billowing ambient smoke clouds
  { cx: 106, cy: 0, rx: 18, ry: 12, dx: -28, dy: -175, scale: 4.4, dur: 7.4, delay: 0.4, core: false },
  { cx: 114, cy: -2, rx: 20, ry: 13, dx: 26, dy: -185, scale: 4.6, dur: 7.8, delay: 1.6, core: false },
  { cx: 110, cy: 2, rx: 22, ry: 14, dx: -12, dy: -190, scale: 4.8, dur: 8.2, delay: 2.8, core: false },
  { cx: 108, cy: -1, rx: 19, ry: 12, dx: 30, dy: -180, scale: 4.5, dur: 7.6, delay: 4.0, core: false },
  { cx: 112, cy: 1, rx: 21, ry: 13, dx: -24, dy: -188, scale: 4.7, dur: 8.0, delay: 5.2, core: false },
];

const petals = [
  { x: 10, y: 170, dx: -20, dy: -52, rot: 48, dur: 8.5, delay: 0, scale: 0.9 },
  { x: 208, y: 140, dx: 22, dy: -58, rot: -65, dur: 9.2, delay: 2.1, scale: 0.85 },
  { x: 8, y: 88, dx: -16, dy: -44, rot: 35, dur: 7.8, delay: 4.3, scale: 0.75 },
  { x: 214, y: 205, dx: 18, dy: -40, rot: -45, dur: 8.8, delay: 1.5, scale: 0.8 },
];

const WAVE = 'q28 -9 56 0 t56 0 t56 0 t56 0 t56 0 t56 0 t56 0 t56 0';

export default function HeroScene() {
  return (
    <svg
      viewBox="0 0 360 455"
      className="mx-auto h-full w-auto overflow-visible"
      role="img"
      aria-label="A realistic crystal glass perfume bottle with clear golden water and rising scented smoke"
    >
      <defs>
        {/* Ambient Warm Halo */}
        <radialGradient id="hs-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="var(--gold)" stopOpacity=".28" />
          <stop offset="0.6" stopColor="var(--gold)" stopOpacity=".09" />
          <stop offset="1" stopColor="var(--gold)" stopOpacity="0" />
        </radialGradient>

        {/* Caustic Light Refraction in Shadow */}
        <radialGradient id="hs-caustic" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="var(--gold)" stopOpacity=".62" />
          <stop offset="55%" stopColor="var(--gold)" stopOpacity=".22" />
          <stop offset="100%" stopColor="var(--gold)" stopOpacity="0" />
        </radialGradient>

        {/* Dense Core Smoke Gradient */}
        <radialGradient id="hs-smoke-core" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="var(--surface)" stopOpacity=".58" />
          <stop offset="38%" stopColor="var(--gold)" stopOpacity=".42" />
          <stop offset="72%" stopColor="var(--surface)" stopOpacity=".16" />
          <stop offset="100%" stopColor="var(--gold)" stopOpacity="0" />
        </radialGradient>

        {/* Wide Ambient Smoke Haze Gradient */}
        <radialGradient id="hs-smoke-haze" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="var(--gold)" stopOpacity=".30" />
          <stop offset="50%" stopColor="var(--surface)" stopOpacity=".22" />
          <stop offset="80%" stopColor="var(--gold)" stopOpacity=".08" />
          <stop offset="100%" stopColor="var(--gold)" stopOpacity="0" />
        </radialGradient>

        {/* Organic Turbulence Filter for Realistic Curling Smoke */}
        <filter id="hs-smoke-filter" x="-70%" y="-70%" width="240%" height="240%">
          <feTurbulence type="fractalNoise" baseFrequency="0.022" numOctaves="4" seed="7" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="20" xChannelSelector="R" yChannelSelector="G" result="displaced" />
          <feGaussianBlur in="displaced" stdDeviation="7" />
        </filter>

        {/* Brushed Metallic Gold Cap & Collar */}
        <linearGradient id="hs-metal-gold" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="var(--gold)" stopOpacity=".55" />
          <stop offset="18%" stopColor="var(--gold)" stopOpacity=".95" />
          <stop offset="36%" stopColor="var(--surface)" stopOpacity=".95" />
          <stop offset="54%" stopColor="var(--gold)" stopOpacity=".85" />
          <stop offset="82%" stopColor="var(--ink)" stopOpacity=".45" />
          <stop offset="100%" stopColor="var(--gold)" stopOpacity=".7" />
        </linearGradient>

        {/* Realistic Crystal Glass Body Shading (Cylindrical & Curved Wall Refraction) */}
        <linearGradient id="hs-crystal-body" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="var(--ink)" stopOpacity=".24" />
          <stop offset="5%" stopColor="var(--surface)" stopOpacity=".85" />
          <stop offset="13%" stopColor="var(--surface)" stopOpacity=".22" />
          <stop offset="28%" stopColor="var(--surface)" stopOpacity=".04" />
          <stop offset="52%" stopColor="var(--surface)" stopOpacity=".12" />
          <stop offset="76%" stopColor="var(--gold)" stopOpacity=".08" />
          <stop offset="90%" stopColor="var(--surface)" stopOpacity=".35" />
          <stop offset="95%" stopColor="var(--surface)" stopOpacity=".78" />
          <stop offset="100%" stopColor="var(--ink)" stopOpacity=".28" />
        </linearGradient>

        {/* Vertical Glass Thickness Gradient (Left/Right Wall Depth) */}
        <linearGradient id="hs-glass-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--surface)" stopOpacity=".65" />
          <stop offset="50%" stopColor="var(--gold)" stopOpacity=".22" />
          <stop offset="100%" stopColor="var(--surface)" stopOpacity=".72" />
        </linearGradient>

        {/* Heavy Solid Glass Base Refraction */}
        <linearGradient id="hs-crystal-base" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--surface)" stopOpacity=".72" />
          <stop offset="22%" stopColor="var(--gold)" stopOpacity=".46" />
          <stop offset="68%" stopColor="var(--gold)" stopOpacity=".24" />
          <stop offset="100%" stopColor="var(--ink)" stopOpacity=".36" />
        </linearGradient>

        {/* Transparent Crystal Water / Essence Liquid */}
        <linearGradient id="hs-perfume-liquid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--surface)" stopOpacity=".38" />
          <stop offset="16%" stopColor="var(--gold)" stopOpacity=".46" />
          <stop offset="65%" stopColor="var(--gold)" stopOpacity=".66" />
          <stop offset="100%" stopColor="var(--ink)" stopOpacity=".28" />
        </linearGradient>

        {/* Internal Water Light Transmission Glow */}
        <radialGradient id="hs-water-glow" cx="55%" cy="35%" r="60%">
          <stop offset="0%" stopColor="var(--surface)" stopOpacity=".52" />
          <stop offset="55%" stopColor="var(--gold)" stopOpacity=".22" />
          <stop offset="100%" stopColor="var(--gold)" stopOpacity="0" />
        </radialGradient>

        {/* Liquid Back Wave */}
        <linearGradient id="hs-perfume-liquid-back" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="var(--gold)" stopOpacity=".28" />
          <stop offset="50%" stopColor="var(--surface)" stopOpacity=".45" />
          <stop offset="100%" stopColor="var(--gold)" stopOpacity=".28" />
        </linearGradient>

        <linearGradient id="hs-glint" x1="0" x2="1">
          <stop offset="0" stopColor="var(--surface)" stopOpacity="0" />
          <stop offset=".5" stopColor="var(--surface)" stopOpacity=".72" />
          <stop offset="1" stopColor="var(--surface)" stopOpacity="0" />
        </linearGradient>

        <radialGradient id="hs-petal-grad" cx="50%" cy="25%" r="75%">
          <stop offset="0%" stopColor="var(--surface)" stopOpacity=".96" />
          <stop offset="55%" stopColor="var(--gold)" stopOpacity=".35" />
          <stop offset="100%" stopColor="var(--gold)" stopOpacity=".62" />
        </radialGradient>

        {/* Clip Paths */}
        <clipPath id="hs-outer-glass">
          <path d="M68 62h84c16 0 32 22 32 58v122c0 24-12 36-32 36H68c-20 0-32-12-32-36V120c0-36 16-58 32-58z" />
        </clipPath>
        <clipPath id="hs-inner-cavity">
          <path d="M73 71h74c12 0 25 18 25 49v109c0 16-8 23-21 23H69c-13 0-21-7-21-23V120c0-31 13-49 25-49z" />
        </clipPath>
        <clipPath id="hs-liquid-clip">
          <path d="M46 170h128v62c0 16-8 23-21 23H69c-13 0-21-7-21-23z" />
        </clipPath>
      </defs>

      {/* Ambient Glow & Pulse Rings */}
      <circle cx="180" cy="278" r="175" fill="url(#hs-glow)" />
      {[112, 144, 176].map((r, i) => (
        <circle
          key={r}
          cx="180"
          cy="278"
          r={r}
          className="hero-ring"
          style={{ animationDelay: `${i * 1.6}s` }}
        />
      ))}

      {/* Ground Shadow + Caustic Light */}
      <ellipse cx="180" cy="418" rx="102" ry="8" className="hero-shadow" />
      <ellipse cx="180" cy="418" rx="56" ry="4.5" fill="url(#hs-caustic)" className="hero-caustic" />

      {/* Main Floating Composition */}
      <g transform="translate(70 126)">
        <g className="hero-float">
          {/* 1. VOLUMETRIC REALISTIC SMOKE (Dense Core + Wide Haze) */}
          <g filter="url(#hs-smoke-filter)">
            {smokePlumes.map((p, i) => (
              <ellipse
                key={i}
                cx={p.cx}
                cy={p.cy}
                rx={p.rx}
                ry={p.ry}
                fill={p.core ? 'url(#hs-smoke-core)' : 'url(#hs-smoke-haze)'}
                className={p.core ? 'hero-smoke-core' : 'hero-smoke-haze'}
                style={
                  {
                    '--dx': `${p.dx}px`,
                    '--dy': `${p.dy}px`,
                    '--scale': p.scale,
                    '--dur': `${p.dur}s`,
                    animationDelay: `${p.delay}s`,
                  } as CSSProperties
                }
              />
            ))}
          </g>

          {/* 2. GOLDEN SCENT MOTES */}
          {motes.map((m, i) => (
            <circle
              key={i}
              cx={m.cx}
              cy={m.cy}
              r={m.r}
              className="hero-mote"
              style={
                {
                  '--dx': `${m.dx}px`,
                  '--dur': `${m.dur}s`,
                  animationDelay: `${m.delay}s`,
                } as CSSProperties
              }
            />
          ))}

          {/* 3. DRIFTING PETALS */}
          {petals.map((pt, i) => (
            <g
              key={i}
              className="hero-petal"
              style={
                {
                  '--x': `${pt.x}px`,
                  '--y': `${pt.y}px`,
                  '--dx': `${pt.dx}px`,
                  '--dy': `${pt.dy}px`,
                  '--rot': `${pt.rot}deg`,
                  '--dur': `${pt.dur}s`,
                  animationDelay: `${pt.delay}s`,
                } as CSSProperties
              }
            >
              <path
                d="M0 0 C-7 -5 -9 -14 0 -18 C9 -14 7 -5 0 0 Z"
                fill="url(#hs-petal-grad)"
                stroke="var(--surface)"
                strokeWidth="0.5"
                transform={`scale(${pt.scale})`}
              />
            </g>
          ))}

          {/* 4. METALLIC ATOMIZER & WEIGHTED CAP */}
          <rect x="104" y="6" width="12" height="8" rx="1.5" fill="url(#hs-metal-gold)" />
          <circle cx="110" cy="10" r="1.4" fill="var(--ink)" />
          <rect
            x="90"
            y="14"
            width="40"
            height="33"
            rx="4"
            fill="url(#hs-metal-gold)"
            stroke="var(--gold)"
            strokeWidth="0.8"
          />
          <line x1="91" y1="15.5" x2="129" y2="15.5" stroke="var(--surface)" strokeOpacity=".75" strokeWidth="1.2" />
          <line x1="90" y1="41" x2="130" y2="41" stroke="var(--ink)" strokeOpacity=".35" strokeWidth="1" />
          <rect
            x="80"
            y="47"
            width="60"
            height="15"
            rx="3"
            fill="url(#hs-metal-gold)"
            stroke="var(--ink)"
            strokeWidth="0.8"
            strokeOpacity=".4"
          />
          <rect x="80" y="51" width="60" height="7" fill="var(--ink)" opacity=".65" />

          {/* 5. PHOTOREALISTIC CRYSTAL GLASS BOTTLE & WATER */}
          {/* Outer Glass Silhouette */}
          <path
            d="M68 62h84c16 0 32 22 32 58v122c0 24-12 36-32 36H68c-20 0-32-12-32-36V120c0-36 16-58 32-58z"
            fill="url(#hs-crystal-body)"
          />

          {/* Glass Dip Tube (Refracted through air & water) */}
          <path
            d="M110 62 L110 174 L112 242 Q112 250 120 252"
            fill="none"
            stroke="var(--surface)"
            strokeOpacity=".68"
            strokeWidth="1.6"
            strokeLinecap="round"
          />

          {/* Animated Water / Essence Liquid inside Inner Cavity */}
          <g clipPath="url(#hs-liquid-clip)">
            {/* Back Wave Depth */}
            <path
              className="hero-wave hero-wave-back"
              d={`M-60 177 ${WAVE} V280 H-60 Z`}
              fill="url(#hs-perfume-liquid-back)"
            />
            {/* Main Transparent Water Body */}
            <path
              className="hero-wave"
              d={`M-60 174 ${WAVE} V280 H-60 Z`}
              fill="url(#hs-perfume-liquid)"
            />
            {/* Internal Water Refraction Glow */}
            <ellipse cx="116" cy="212" rx="56" ry="34" fill="url(#hs-water-glow)" />

            {/* Rising Micro-Bubbles in Water */}
            {bubbles.map((b, i) => (
              <circle
                key={i}
                cx={b.cx}
                cy={b.cy}
                r={b.r}
                fill="var(--surface)"
                fillOpacity=".55"
                stroke="var(--surface)"
                strokeWidth="0.4"
                className="hero-bubble"
                style={
                  {
                    '--dy': `${b.dy}px`,
                    '--dur': `${b.dur}s`,
                    animationDelay: `${b.delay}s`,
                  } as CSSProperties
                }
              />
            ))}

            {/* 3D Water Surface Meniscus Ring & Wave Crest */}
            <ellipse
              cx="110"
              cy="174"
              rx="62"
              ry="3.6"
              fill="var(--surface)"
              fillOpacity=".25"
              stroke="var(--surface)"
              strokeOpacity=".78"
              strokeWidth="1"
            />
            <path
              className="hero-wave"
              d={`M-60 174 ${WAVE}`}
              fill="none"
              stroke="var(--surface)"
              strokeOpacity=".85"
              strokeWidth="1.4"
            />
          </g>

          {/* Inner Glass Wall Thickness & Beveled Cavity */}
          <path
            d="M73 71h74c12 0 25 18 25 49v109c0 16-8 23-21 23H69c-13 0-21-7-21-23V120c0-31 13-49 25-49z"
            fill="none"
            stroke="url(#hs-glass-wall)"
            strokeWidth="2.2"
          />

          {/* Heavy Solid Crystal Base & Specular Glass Reflections */}
          <g clipPath="url(#hs-outer-glass)">
            {/* Thick Solid Glass Bottom Slab */}
            <path d="M36 252 H184 V280 H36 Z" fill="url(#hs-crystal-base)" />
            {/* Crisp Bottom Glass Refraction Line */}
            <line
              x1="52"
              y1="252"
              x2="168"
              y2="252"
              stroke="var(--surface)"
              strokeOpacity=".9"
              strokeWidth="1.6"
            />
            {/* Curved Vertical Glass Highlights */}
            <path
              d="M50 82 C44 96 42 110 42 124 V236 C42 248 47 256 56 261"
              fill="none"
              stroke="var(--surface)"
              strokeOpacity=".85"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
            {/* Secondary Inner Vertical Reflection Strip */}
            <path
              d="M60 92 V234"
              fill="none"
              stroke="var(--surface)"
              strokeOpacity=".32"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
            {/* Right Curved Glass Highlight */}
            <path
              d="M170 82 C176 96 178 110 178 124 V236 C178 248 173 256 164 261"
              fill="none"
              stroke="var(--surface)"
              strokeOpacity=".58"
              strokeWidth="1.9"
              strokeLinecap="round"
            />
            {/* Shoulder Crystal Bevel Highlight */}
            <path
              d="M72 66 H148"
              stroke="var(--surface)"
              strokeOpacity=".88"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            {/* Diagonal Moving Glint */}
            <rect x="-30" y="50" width="28" height="240" fill="url(#hs-glint)" className="hero-glint" />
          </g>

          {/* Outer Glass Edge Rim */}
          <path
            d="M68 62h84c16 0 32 22 32 58v122c0 24-12 36-32 36H68c-20 0-32-12-32-36V120c0-36 16-58 32-58z"
            fill="none"
            stroke="var(--gold)"
            strokeWidth="1.6"
            strokeOpacity=".85"
          />

          {/* 6. EMBOSSED GOLD PLAQUE & MONOGRAM */}
          <g>
            <circle
              cx="110"
              cy="126"
              r="24"
              fill="var(--surface)"
              fillOpacity=".32"
              stroke="url(#hs-metal-gold)"
              strokeWidth="1.8"
            />
            <circle
              cx="110"
              cy="126"
              r="20.5"
              fill="none"
              stroke="var(--surface)"
              strokeOpacity=".55"
              strokeWidth="0.7"
            />
            <text
              x="110"
              y="134"
              textAnchor="middle"
              fontFamily="var(--font-display)"
              fontSize="24"
              fill="var(--gold-ink)"
            >
              K
            </text>
          </g>
        </g>
      </g>
    </svg>
  );
}