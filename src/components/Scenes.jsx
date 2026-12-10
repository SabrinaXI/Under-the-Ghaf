/**
 * Scenes for the "Liwa at night" look: a starry desert sky with glowing
 * line-art palms and ghaf, a cute ghaf buddy, and the oasis planet that
 * turns green as the farm saves water. All inline SVG, no image files.
 *
 * Random positions use a seeded generator so they are the same on every
 * render (no flicker, no hydration surprises).
 */

function seeded(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/* ------------------------------------------------------------------ */
/* Full-screen background: stars, milky way, glowing waves, dunes      */
/* ------------------------------------------------------------------ */

const rand = seeded(7)
const STARS = Array.from({ length: 140 }, (_, i) => ({
  x: rand() * 400,
  y: rand() * 620,
  r: 0.35 + rand() * rand() * 1.4,
  o: 0.35 + rand() * 0.65,
  twinkle: i % 9 === 0,
  delay: (rand() * 4).toFixed(2),
}))

const WAVES = Array.from({ length: 22 }, (_, k) => {
  const y = 60 + k * 2.2
  return `M -40 ${y} C 90 ${y - 70 + k * 3}, 230 ${y + 90 - k * 4}, 440 ${y - 10 + k}`
})

export function NightSky() {
  return (
    <svg
      className="night-sky"
      viewBox="0 0 400 800"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="ns-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#060a1c" />
          <stop offset="0.45" stopColor="#10173a" />
          <stop offset="0.66" stopColor="#241f42" />
          <stop offset="0.77" stopColor="#4a3346" />
          <stop offset="0.86" stopColor="#8f5f55" />
        </linearGradient>
        <radialGradient id="ns-milky" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#c9b7e6" stopOpacity="0.28" />
          <stop offset="0.6" stopColor="#8a7bb8" stopOpacity="0.1" />
          <stop offset="1" stopColor="#8a7bb8" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="ns-wave" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#4ade80" stopOpacity="0" />
          <stop offset="0.35" stopColor="#4ade80" />
          <stop offset="0.75" stopColor="#5eead4" />
          <stop offset="1" stopColor="#5eead4" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="ns-dune-rim" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#f2b98a" stopOpacity="0" />
          <stop offset="0.5" stopColor="#f2b98a" stopOpacity="0.7" />
          <stop offset="1" stopColor="#f2b98a" stopOpacity="0" />
        </linearGradient>
      </defs>

      <rect width="400" height="800" fill="url(#ns-sky)" />
      <ellipse
        cx="230"
        cy="250"
        rx="320"
        ry="70"
        transform="rotate(-38 230 250)"
        fill="url(#ns-milky)"
      />

      <g className="ns-waves" fill="none" stroke="url(#ns-wave)" strokeWidth="0.6" opacity="0.32">
        {WAVES.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>

      <g fill="#fff">
        {STARS.map((s, i) => (
          <circle
            key={i}
            cx={s.x}
            cy={s.y}
            r={s.r}
            opacity={s.o}
            className={s.twinkle ? 'twinkle' : undefined}
            style={s.twinkle ? { animationDelay: `${s.delay}s` } : undefined}
          />
        ))}
      </g>

      {/* dunes */}
      <path d="M0 660 Q 90 614 190 648 T 400 628 V 800 H 0 Z" fill="#2e1f2c" />
      <path d="M0 660 Q 90 614 190 648 T 400 628" stroke="url(#ns-dune-rim)" strokeWidth="1.1" fill="none" opacity="0.6" />
      <path d="M0 706 Q 130 664 260 696 T 400 684 V 800 H 0 Z" fill="#221722" />
      <path d="M0 706 Q 130 664 260 696 T 400 684" stroke="url(#ns-dune-rim)" strokeWidth="0.9" fill="none" opacity="0.45" />
      <path d="M0 752 Q 110 726 220 746 T 400 736 V 800 H 0 Z" fill="#170f19" />
      <path d="M0 752 Q 110 726 220 746 T 400 736" stroke="url(#ns-dune-rim)" strokeWidth="0.8" fill="none" opacity="0.3" />
    </svg>
  )
}

/* ------------------------------------------------------------------ */
/* Glowing line-art pieces                                             */
/* ------------------------------------------------------------------ */

function GlowFilter({ id, blur = 2.4 }) {
  return (
    <filter id={id} x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation={blur} result="b" />
      <feMerge>
        <feMergeNode in="b" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
  )
}

function LinePalm({ x, ground, height, scale = 1 }) {
  const top = ground - height
  const fronds = [[-40, 2], [-34, -18], [-16, -30], [4, -34], [22, -28], [38, -14], [42, 6]]
  return (
    <g transform={`translate(${x} ${top}) scale(${scale})`}>
      <path d={`M -3 2 Q -6 ${height / 2} -5 ${height}`} />
      <path d={`M 3 2 Q 4 ${height / 2} 5 ${height}`} />
      {Array.from({ length: Math.floor(height / 12) }, (_, i) => (
        <path key={i} d={`M -4 ${10 + i * 12} q 4 3 8 0`} opacity="0.6" />
      ))}
      {fronds.map(([dx, dy], i) => (
        <path key={i} d={`M 0 0 Q ${dx * 0.45} ${dy - 14} ${dx} ${dy + 8}`} />
      ))}
      <g fill="var(--dusk)" stroke="none">
        <circle cx="-4" cy="6" r="2.4" />
        <circle cx="2" cy="8" r="2.4" />
        <circle cx="6" cy="5" r="2.4" />
      </g>
    </g>
  )
}

/**
 * Home hero: a smiling ghaf and date palms drawn in glowing lines on the
 * dunes, with roots reaching down to the groundwater.
 */
export function HeroScene({ className }) {
  return (
    <svg
      className={className}
      viewBox="0 0 360 270"
      role="img"
      aria-label="A smiling ghaf tree and date palms on Al Dhafra's dunes, with roots reaching down to the groundwater"
    >
      <defs>
        <GlowFilter id="hero-glow" />
        <GlowFilter id="hero-glow-soft" blur={4} />
        <linearGradient id="hero-water" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="var(--water-glow)" stopOpacity="0" />
          <stop offset="0.5" stopColor="var(--water-glow)" />
          <stop offset="1" stopColor="var(--water-glow)" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="hero-dune" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="var(--dusk)" stopOpacity="0.1" />
          <stop offset="0.5" stopColor="var(--dusk)" />
          <stop offset="1" stopColor="var(--dusk)" stopOpacity="0.1" />
        </linearGradient>
      </defs>

      {/* moon */}
      <circle cx="300" cy="40" r="16" fill="#fdf3d8" filter="url(#hero-glow-soft)" opacity="0.95" />
      <circle cx="307" cy="35" r="14" fill="var(--night-800)" />

      {/* dunes as flowing lines */}
      <g fill="none" stroke="url(#hero-dune)" strokeLinecap="round" filter="url(#hero-glow)">
        <path d="M0 176 Q 80 148 170 170 T 360 160" strokeWidth="1.8" />
        <path d="M0 186 Q 90 160 180 182 T 360 172" strokeWidth="1" opacity="0.6" />
        <path d="M0 196 Q 100 174 200 194 T 360 186" strokeWidth="0.8" opacity="0.4" />
      </g>

      {/* groundwater */}
      <g fill="none" stroke="url(#hero-water)" strokeLinecap="round" filter="url(#hero-glow)">
        <path className="flow" d="M0 236 Q 45 228 90 236 T 180 236 T 270 236 T 360 236" strokeWidth="2" />
        <path className="flow slow" d="M0 246 Q 45 240 90 246 T 180 246 T 270 246 T 360 246" strokeWidth="1.2" opacity="0.7" />
        <path d="M0 255 Q 45 250 90 255 T 180 255 T 270 255 T 360 255" strokeWidth="0.8" opacity="0.5" />
      </g>

      {/* ghaf roots reaching the water */}
      <g fill="none" stroke="var(--trunk-glow)" strokeWidth="1.2" strokeLinecap="round" opacity="0.75" strokeDasharray="3 4">
        <path d="M108 178 q -6 26 -2 54" />
        <path d="M116 178 q 10 24 6 56" />
        <path d="M100 178 q -20 16 -26 52" />
        <path d="M122 178 q 24 14 30 50" />
      </g>

      {/* ghaf tree */}
      <g filter="url(#hero-glow)" fill="none" stroke="var(--leaf)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path
          d="M104 178 C 106 160 98 148 104 132 C 106 124 98 116 88 110 M118 178 C 116 160 122 148 118 132 C 118 124 128 116 140 112"
          stroke="var(--trunk-glow)"
        />
        <path
          d="M44 100 C 36 84 56 70 74 74 C 80 56 110 50 128 60 C 146 50 176 58 178 76 C 194 80 196 100 180 106
             C 170 116 150 112 140 108 C 124 116 100 116 86 108 C 68 114 46 112 44 100 Z"
          fill="rgba(134,239,172,0.10)"
        />
        {[56, 70, 92, 150, 166, 176].map((dx) => (
          <path key={dx} d={`M ${dx} 108 q 2 8 0 ${12 + (dx % 5)}`} strokeWidth="1.4" opacity="0.8" />
        ))}
      </g>
      {/* its face */}
      <g>
        <circle cx="102" cy="88" r="3" fill="var(--leaf)" />
        <circle cx="128" cy="88" r="3" fill="var(--leaf)" />
        <path d="M108 96 q 7 6 14 0" stroke="var(--leaf)" strokeWidth="2" fill="none" strokeLinecap="round" />
        <ellipse cx="95" cy="96" rx="4" ry="2.4" fill="var(--blush)" opacity="0.7" />
        <ellipse cx="135" cy="96" rx="4" ry="2.4" fill="var(--blush)" opacity="0.7" />
      </g>

      {/* palms */}
      <g fill="none" stroke="var(--leaf)" strokeWidth="1.8" strokeLinecap="round" filter="url(#hero-glow)">
        <LinePalm x={240} ground={168} height={96} />
        <LinePalm x={300} ground={164} height={72} scale={0.82} />
      </g>

      {/* drops falling towards the ground */}
      <g fill="var(--water-glow)" filter="url(#hero-glow)">
        <path className="drip" d="M196 92c0 0-5 6-5 9a5 5 0 0 0 10 0c0-3-5-9-5-9z" />
        <path className="drip late" d="M208 112c0 0-4 5-4 7a4 4 0 0 0 8 0c0-2-4-7-4-7z" />
      </g>
    </svg>
  )
}

/* ------------------------------------------------------------------ */
/* Ghaf buddy: the app's little mascot                                 */
/* ------------------------------------------------------------------ */

/**
 * mood: 'happy' (saving water), 'calm' (about right), 'thirsty' (needs more)
 */
export function GhafBuddy({ mood = 'calm', className }) {
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <radialGradient id="buddy-halo" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="var(--leaf)" stopOpacity="0.35" />
          <stop offset="1" stopColor="var(--leaf)" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="buddy-crown" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a7f3c4" />
          <stop offset="1" stopColor="#4fbf7f" />
        </linearGradient>
      </defs>
      <circle cx="50" cy="50" r="50" fill="url(#buddy-halo)" />
      {/* dune + water */}
      <path d="M8 82 Q 50 70 92 82" stroke="var(--dusk)" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <path d="M18 90 Q 50 84 82 90" stroke="var(--water-glow)" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      {/* trunk */}
      <path d="M45 78 C 46 68 44 62 47 56 L 53 56 C 56 62 54 68 55 78 Z" fill="var(--trunk-glow)" />
      {/* crown */}
      <path
        d="M16 44 C 12 32 26 22 38 26 C 44 16 60 16 66 26 C 78 22 90 32 84 44 C 86 54 74 60 64 56
           C 56 62 44 62 36 56 C 26 60 14 54 16 44 Z"
        fill="url(#buddy-crown)"
      />
      <ellipse cx="36" cy="30" rx="8" ry="3.5" fill="#ffffff" opacity="0.35" />
      {/* face */}
      {mood === 'happy' && (
        <g stroke="var(--night-900)" strokeWidth="2.4" fill="none" strokeLinecap="round">
          <path d="M37 42 q 4 -5 8 0" />
          <path d="M55 42 q 4 -5 8 0" />
          <path d="M43 48 q 7 7 14 0" />
        </g>
      )}
      {mood === 'calm' && (
        <g>
          <circle cx="41" cy="41" r="2.8" fill="var(--night-900)" />
          <circle cx="59" cy="41" r="2.8" fill="var(--night-900)" />
          <path d="M45 48 q 5 4 10 0" stroke="var(--night-900)" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        </g>
      )}
      {mood === 'thirsty' && (
        <g>
          <circle cx="41" cy="42" r="2.6" fill="var(--night-900)" />
          <circle cx="59" cy="42" r="2.6" fill="var(--night-900)" />
          <ellipse cx="50" cy="50" rx="3" ry="3.4" fill="var(--night-900)" />
          <path d="M70 30c0 0-3 4-3 6a3 3 0 0 0 6 0c0-2-3-6-3-6z" fill="var(--water-glow)" />
        </g>
      )}
      <ellipse cx="33" cy="48" rx="4" ry="2.4" fill="var(--blush)" opacity="0.8" />
      <ellipse cx="67" cy="48" rx="4" ry="2.4" fill="var(--blush)" opacity="0.8" />
    </svg>
  )
}

/* ------------------------------------------------------------------ */
/* Oasis planet: grows palms as you save water                         */
/* ------------------------------------------------------------------ */

const MAX_SPROUTS = 120
const GOLDEN_ANGLE = 2.399963
const SPROUTS = Array.from({ length: MAX_SPROUTS }, (_, i) => {
  // Sunflower spiral fills the disc evenly; shrink near the rim for a 3D feel.
  const r = 78 * Math.sqrt((i + 0.5) / MAX_SPROUTS)
  const a = i * GOLDEN_ANGLE
  const edge = r / 78
  return {
    x: 120 + r * Math.cos(a),
    y: 120 + r * Math.sin(a),
    s: 1 - 0.5 * edge * edge,
  }
})
// Show them in a random-looking order so the planet greens evenly.
const SPROUT_ORDER = (() => {
  const r = seeded(21)
  const idx = SPROUTS.map((_, i) => i)
  for (let i = idx.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1))
    ;[idx[i], idx[j]] = [idx[j], idx[i]]
  }
  return idx
})()

/**
 * A little sand planet that sprouts palms in proportion to `percent` of
 * water saved (0–100). Inspired by planet counters that fill with trees.
 */
export function OasisPlanet({ percent = 0, className }) {
  const p = Math.max(0, Math.min(100, percent))
  const count = Math.round((p / 100) * MAX_SPROUTS)
  const shown = SPROUT_ORDER.slice(0, count)

  return (
    <svg className={className} viewBox="0 0 240 240" role="img" aria-label={`Oasis planet, ${Math.round(p)}% green`}>
      <defs>
        <radialGradient id="planet-sand" cx="0.38" cy="0.32" r="0.75">
          <stop offset="0" stopColor="#e2a873" />
          <stop offset="0.55" stopColor="#b3714a" />
          <stop offset="1" stopColor="#5e3527" />
        </radialGradient>
        <radialGradient id="planet-halo" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0.7" stopColor="var(--leaf)" stopOpacity="0.22" />
          <stop offset="1" stopColor="var(--leaf)" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="planet-shade" cx="0.72" cy="0.78" r="0.7">
          <stop offset="0" stopColor="#060a1c" stopOpacity="0.55" />
          <stop offset="0.6" stopColor="#060a1c" stopOpacity="0" />
        </radialGradient>
        <clipPath id="planet-clip">
          <circle cx="120" cy="120" r="84" />
        </clipPath>
      </defs>

      <circle cx="120" cy="120" r="118" fill="url(#planet-halo)" opacity={0.3 + p / 140} />
      <circle cx="120" cy="120" r="84" fill="url(#planet-sand)" />
      {/* dune ripples */}
      <g clipPath="url(#planet-clip)" fill="none" stroke="#f2c79a" strokeOpacity="0.18" strokeWidth="1.4">
        <path d="M30 96 Q 90 80 150 98 T 220 92" />
        <path d="M30 136 Q 100 118 160 140 T 220 132" />
        <path d="M40 172 Q 100 158 170 176" />
      </g>

      {/* sprouts */}
      <g clipPath="url(#planet-clip)">
        {shown.map((i, n) => {
          const { x, y, s } = SPROUTS[i]
          return (
            <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
              <g className="sprout" style={{ animationDelay: `${Math.min(n * 12, 900)}ms` }}>
                <path d="M0 4 L 0 -3" stroke="#7a4b2c" strokeWidth="1.6" strokeLinecap="round" />
                <g stroke={n % 3 ? '#7ee2a2' : '#4fbf7f'} strokeWidth="1.8" strokeLinecap="round" fill="none">
                  <path d="M0 -3 q -3 -3 -6 -1" />
                  <path d="M0 -3 q 3 -3 6 -1" />
                  <path d="M0 -3 q 0 -4 -1 -6" />
                </g>
              </g>
            </g>
          )
        })}
      </g>

      <circle cx="120" cy="120" r="84" fill="url(#planet-shade)" />
      <circle cx="120" cy="120" r="84" fill="none" stroke="#ffffff" strokeOpacity="0.12" />
    </svg>
  )
}
