/** Sky layers shared by the opening veil and the landing page. */

const STARS = Array.from({ length: 80 }, (_, i) => ({
  x: (i * 61.803) % 100,
  y: (i * i * 7.31 + i * 3.7) % 70, // quadratic term stops the stars lining up
  r: 0.8 + ((i * 13) % 10) / 8,
  d: (i % 7) * 0.6,
}))

export function Stars() {
  return STARS.map((st, i) => (
    <i
      key={i}
      className="absolute rounded-full bg-white"
      style={{
        left: `${st.x}%`,
        top: `${st.y}%`,
        width: st.r,
        height: st.r,
        animation: `twinkle 3.4s ease-in-out ${st.d}s infinite alternate`,
      }}
    />
  ))
}

/** Soft fractal-noise cloud layer, drifting slowly. */
export function Clouds({
  seed,
  freq,
  opacity,
  top,
  duration,
  scale,
  rgb,
}: {
  rgb: string
  seed: number
  freq: string
  opacity: number
  top: string
  duration: number
  scale: number
}) {
  const id = `cloud${seed}`
  return (
    <div
      className="absolute -inset-x-1/4 h-[70%]"
      style={{
        top,
        opacity,
        maskImage: 'linear-gradient(to bottom, transparent, black 30%, black 70%, transparent)',
        WebkitMaskImage:
          'linear-gradient(to bottom, transparent, black 30%, black 70%, transparent)',
        animation: `sky-drift ${duration}s linear infinite alternate`,
      }}
    >
      <svg width="100%" height="100%" preserveAspectRatio="none">
        <filter id={id} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency={freq} numOctaves="5" seed={seed} />
          <feColorMatrix
            type="matrix"
            values={`${rgb
              .split(' ')
              .map((c) => `0 0 0 0 ${c}`)
              .join('  ')}  0 0 0 ${scale} ${-scale * 0.52}`}
          />
        </filter>
        <rect width="100%" height="100%" filter={`url(#${id})`} />
      </svg>
    </div>
  )
}
