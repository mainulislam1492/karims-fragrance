import type { CSSProperties } from 'react';

const WAVE = 'q28 -4 56 0 t56 0 t56 0 t56 0 t56 0 t56 0 t56 0 t56 0';
const ROCK = 'M0 640 V556 Q34 534 78 540 T150 516 T205 496 Q212 481 232 480 H368 Q388 481 396 494 T450 514 T520 530 Q570 528 600 546 V640 Z';

const puffs = [
  { cx: 90, cy: 120, r: 150, warm: true, dx: 60, dy: 30, dur: 30 },
  { cx: 520, cy: 90, r: 140, warm: true, dx: -50, dy: 40, dur: 34 },
  { cx: 300, cy: 200, r: 170, warm: false, dx: 30, dy: -40, dur: 28 },
  { cx: 70, cy: 420, r: 130, warm: false, dx: 50, dy: -30, dur: 32 },
  { cx: 540, cy: 400, r: 140, warm: false, dx: -40, dy: -50, dur: 26 },
  { cx: 420, cy: 280, r: 110, warm: true, dx: -30, dy: -30, dur: 36 },
];
const curlsA = [
  { d: 'M110 640 C40 520 230 480 170 380 S50 250 170 170 S250 70 200 -20', c: '#eef4f8', w: 34, o: 0.34 },
  { d: 'M300 540 C230 450 390 410 325 320 S240 230 320 150', c: '#f3e2c4', w: 26, o: 0.3 },
  { d: 'M220 210 C150 150 70 200 100 265 C130 320 210 295 195 245 C186 212 135 222 143 250', c: '#f6fafc', w: 22, o: 0.38 },
];
const curlsB = [
  { d: 'M490 650 C560 530 400 480 455 385 S570 280 470 190 S380 90 440 -10', c: '#e7f1f8', w: 34, o: 0.34 },
  { d: 'M395 190 C455 120 540 150 520 215 C500 270 425 250 435 205 C442 172 488 178 484 208', c: '#f5e6cc', w: 22, o: 0.4 },
  { d: 'M340 60 C380 20 430 40 420 80 C412 108 370 100 374 76', c: '#ffffff', w: 14, o: 0.4 },
];

export default function HeroStage() {
  return (
    <div className="relative mx-auto aspect-[15/16] w-full max-w-[520px] overflow-hidden rounded-[2rem] border border-line shadow-2xl">
      <svg viewBox="0 0 600 640" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" role="img"
        aria-label="A clear glass perfume bottle with a black and gold cap standing on dark rock, surrounded by drifting smoke">
        <defs>
          <linearGradient id="st-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#8a6a45" /><stop offset=".45" stopColor="#4d4a4a" /><stop offset="1" stopColor="#1b2a38" />
          </linearGradient>
          <radialGradient id="st-light" cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#cfe6f4" stopOpacity=".55" /><stop offset="1" stopColor="#cfe6f4" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="st-warm" cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#d6a86a" stopOpacity=".5" /><stop offset="1" stopColor="#d6a86a" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="st-puff-warm" cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#f1dcb8" stopOpacity=".5" /><stop offset="1" stopColor="#f1dcb8" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="st-puff-cool" cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#d8ecf7" stopOpacity=".45" /><stop offset="1" stopColor="#d8ecf7" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="st-cap" x1="0" x2="1">
            <stop offset="0" stopColor="#050505" /><stop offset=".3" stopColor="#262626" /><stop offset=".6" stopColor="#0c0c0c" /><stop offset="1" stopColor="#030303" />
          </linearGradient>
          <linearGradient id="st-gold" x1="0" x2="1">
            <stop offset="0" stopColor="#7a5514" /><stop offset=".35" stopColor="#f0d484" /><stop offset=".6" stopColor="#c99a38" /><stop offset="1" stopColor="#6a470f" />
          </linearGradient>
          <linearGradient id="st-wall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity=".85" /><stop offset="1" stopColor="#fff" stopOpacity=".05" />
          </linearGradient>
          <linearGradient id="st-base" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity=".45" /><stop offset="1" stopColor="#fff" stopOpacity=".1" />
          </linearGradient>
          <linearGradient id="st-liq" gradientUnits="userSpaceOnUse" x1="0" y1="308" x2="0" y2="448">
            <stop offset="0" stopColor="var(--hl-1)" /><stop offset=".5" stopColor="var(--hl-2)" /><stop offset="1" stopColor="var(--hl-3)" />
          </linearGradient>
          <linearGradient id="st-liq-edge" x1="0" x2="1">
            <stop offset="0" stopColor="#0b2a40" stopOpacity=".35" /><stop offset=".16" stopColor="#0b2a40" stopOpacity="0" />
            <stop offset=".84" stopColor="#0b2a40" stopOpacity="0" /><stop offset="1" stopColor="#0b2a40" stopOpacity=".35" />
          </linearGradient>
          <radialGradient id="st-caustic" cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#fff" stopOpacity=".6" /><stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="st-glint" x1="0" x2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".5" stopColor="#fff" stopOpacity=".45" /><stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="st-rockshade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".75" />
          </linearGradient>
          <radialGradient id="st-vig" cx="50%" cy="48%" r="70%">
            <stop offset=".55" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".5" />
          </radialGradient>

          <filter id="st-smoke" x="-30%" y="-30%" width="160%" height="160%">
            <feTurbulence type="fractalNoise" baseFrequency="0.012 0.02" numOctaves="3" seed="4" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="60" xChannelSelector="R" yChannelSelector="G" result="d" />
            <feGaussianBlur in="d" stdDeviation="5" />
          </filter>
          <filter id="st-rock" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="4" seed="7" result="n" />
            <feDiffuseLighting in="n" lightingColor="#8a7a68" surfaceScale="3" result="l"><feDistantLight azimuth="235" elevation="55" /></feDiffuseLighting>
            <feComposite in="l" in2="SourceGraphic" operator="in" />
          </filter>
          <filter id="st-soft" x="-20%" y="-200%" width="140%" height="500%"><feGaussianBlur stdDeviation="4" /></filter>
          <filter id="st-mistblur" x="-20%" y="-100%" width="140%" height="300%"><feGaussianBlur stdDeviation="14" /></filter>

          <clipPath id="st-cavity"><rect x="224" y="298" width="152" height="150" rx="22" /></clipPath>
          <clipPath id="st-body"><rect x="210" y="278" width="180" height="200" rx="16" /></clipPath>
        </defs>

        {/* backdrop */}
        <rect width="600" height="640" fill="url(#st-bg)" />
        <rect width="600" height="640" fill="url(#st-light)" />
        <circle cx="90" cy="90" r="260" fill="url(#st-warm)" />
        {puffs.map((p, i) => (
          <circle key={i} cx={p.cx} cy={p.cy} r={p.r} fill={p.warm ? 'url(#st-puff-warm)' : 'url(#st-puff-cool)'} className="st-drift"
            style={{ '--dx': `${p.dx}px`, '--dy': `${p.dy}px`, '--dur': `${p.dur}s` } as CSSProperties} />
        ))}

        {/* swirling smoke behind the bottle */}
        <g className="st-sway-a"><g filter="url(#st-smoke)">
          {curlsA.map((c, i) => <path key={i} d={c.d} fill="none" stroke={c.c} strokeWidth={c.w} strokeOpacity={c.o} strokeLinecap="round" />)}
        </g></g>
        <g className="st-sway-b"><g filter="url(#st-smoke)">
          {curlsB.map((c, i) => <path key={i} d={c.d} fill="none" stroke={c.c} strokeWidth={c.w} strokeOpacity={c.o} strokeLinecap="round" />)}
        </g></g>

        {/* rock */}
        <path d={ROCK} fill="#6b5d50" filter="url(#st-rock)" />
        <path d={ROCK} fill="url(#st-rockshade)" />
        <path d={ROCK} fill="none" stroke="#e5c98f" strokeOpacity=".3" strokeWidth="1.5" />
        <ellipse cx="300" cy="480" rx="105" ry="7" fill="#000" opacity=".55" filter="url(#st-soft)" />

        {/* bottle: glass body */}
        <rect x="210" y="278" width="180" height="200" rx="16" fill="#e8f4fb" fillOpacity=".1" />
        <rect x="212" y="446" width="176" height="32" rx="10" fill="url(#st-base)" />
        <ellipse cx="300" cy="462" rx="70" ry="7" fill="var(--hl-2)" opacity=".35" />

        {/* liquid */}
        <g clipPath="url(#st-cavity)">
          <rect x="224" y="312" width="152" height="140" fill="url(#st-liq)" />
          <path className="hero-wave hero-wave-back" d={`M150 308 ${WAVE} V460 H150 Z`} fill="url(#st-liq)" opacity=".55" />
          <path className="hero-wave" d={`M150 312 ${WAVE} V460 H150 Z`} fill="url(#st-liq)" />
          <ellipse cx="300" cy="312" rx="70" ry="2.5" fill="#fff" opacity=".55" />
          <rect x="224" y="298" width="152" height="150" fill="url(#st-liq-edge)" />
          <ellipse className="hero-caustic" cx="300" cy="430" rx="58" ry="12" fill="url(#st-caustic)" />
        </g>
        <rect x="224" y="298" width="152" height="150" rx="22" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="1.4" />

        {/* glass reflections */}
        <g clipPath="url(#st-body)">
          <rect x="212" y="284" width="9" height="188" rx="4.5" fill="url(#st-wall)" />
          <rect x="223" y="300" width="2" height="140" fill="#fff" opacity=".35" />
          <rect x="379" y="290" width="7" height="180" rx="3.5" fill="url(#st-wall)" opacity=".35" />
          <rect x="214" y="446" width="172" height="2" fill="#fff" opacity=".5" />
          <path d="M218 300 C220 288 232 284 246 284" fill="none" stroke="#fff" strokeOpacity=".6" strokeWidth="2" strokeLinecap="round" />
          <rect x="150" y="270" width="30" height="220" fill="url(#st-glint)" className="hero-glint" />
        </g>
        <rect x="210" y="278" width="180" height="200" rx="16" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="1.6" />

        {/* neck and cap */}
        <rect x="272" y="258" width="56" height="24" fill="#fff" fillOpacity=".12" stroke="#fff" strokeOpacity=".35" />
        <ellipse cx="300" cy="286" rx="52" ry="7" fill="#fff" fillOpacity=".12" stroke="#fff" strokeOpacity=".6" />
        <rect x="262" y="156" width="76" height="102" rx="3" fill="url(#st-cap)" />
        <rect x="262" y="156" width="5" height="102" fill="url(#st-gold)" />
        <rect x="333" y="156" width="5" height="102" fill="url(#st-gold)" />
        <rect x="262" y="252" width="76" height="6" fill="url(#st-gold)" />
        <rect x="262" y="154" width="76" height="3" fill="url(#st-gold)" />
        <rect x="280" y="164" width="7" height="84" rx="3.5" fill="#fff" opacity=".1" />

        {/* low mist in front */}
        <ellipse className="st-mist" cx="300" cy="500" rx="320" ry="40" fill="#e9f1f6" opacity=".22" filter="url(#st-mistblur)" />
        <ellipse className="st-mist st-mist-b" cx="380" cy="524" rx="260" ry="30" fill="#f1dcb8" opacity=".16" filter="url(#st-mistblur)" />
        <rect width="600" height="640" fill="url(#st-vig)" />
      </svg>
    </div>
  );
}