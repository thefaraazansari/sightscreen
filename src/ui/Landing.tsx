import { useEffect, useRef, useState } from 'react'
import { stadiums } from '../stadiums/catalog'
import { AusFlag, Flag } from './Flags'
import { Clouds, Stars } from './Sky'

const STADIUMS = Object.values(stadiums)
const FONT = { fontFamily: "'DM Serif Display', serif" }

/** A real link, so keyboard, middle-click and focus work. The page reloads so only this stadium's code loads. */
const href = (slug: string) => {
  const q = new URLSearchParams(location.search)
  q.set('stadium', slug)
  q.set('view', 'day')
  return `${import.meta.env.BASE_URL}?${q}`
}

const still =
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

const texCache: Record<string, HTMLCanvasElement> = {}
const TAU = Math.PI * 2

function starPath(g: CanvasRenderingContext2D, cx: number, cy: number, r: number, n: number) {
  g.beginPath()
  for (let k = 0; k < n * 2; k++) {
    const a = (k * Math.PI) / n - Math.PI / 2
    const rr = k % 2 ? r * 0.42 : r
    g[k ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * rr, cy + Math.sin(a) * rr)
  }
  g.fill()
}

/** One stroke of several segments, each [x1, y1, x2, y2]. */
function lines(g: CanvasRenderingContext2D, color: string, w: number, segs: number[][]) {
  g.strokeStyle = color
  g.lineWidth = w
  g.beginPath()
  for (const [x1, y1, x2, y2] of segs) {
    g.moveTo(x1, y1)
    g.lineTo(x2, y2)
  }
  g.stroke()
}

/** The flat flag, drawn once; the page then bends it like cloth. */
function flagTexture(au: boolean) {
  const key = au ? 'au' : 'in'
  if (texCache[key]) return texCache[key]
  const W = au ? 2000 : 1800
  const H = au ? 1000 : 1200
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const g = c.getContext('2d')!
  if (au) {
    g.fillStyle = '#00247d'
    g.fillRect(0, 0, W, H)
    g.save()
    g.beginPath()
    g.rect(0, 0, W / 2, H / 2)
    g.clip()
    const diag = [
      [0, 0, W / 2, H / 2],
      [W / 2, 0, 0, H / 2],
    ]
    const cross = [
      [W / 4, 0, W / 4, H / 2],
      [0, H / 4, W / 2, H / 4],
    ]
    lines(g, '#fff', H * 0.1, diag)
    lines(g, '#c8102e', H * 0.04, diag)
    lines(g, '#fff', H * 0.17, cross)
    lines(g, '#c8102e', H * 0.1, cross)
    g.restore()
    g.fillStyle = '#fff'
    // [x, y, radius, points]: Commonwealth star, four Southern Cross stars, the small fifth
    for (const [x, y, r, n] of [
      [0.25, 0.75, 0.14, 7],
      [0.75, 0.12, 0.075, 7],
      [0.75, 0.82, 0.075, 7],
      [0.63, 0.42, 0.075, 7],
      [0.87, 0.35, 0.075, 7],
      [0.81, 0.58, 0.035, 5],
    ])
      starPath(g, W * x, H * y, H * r, n)
  } else {
    ;['#ff9933', '#fff', '#138808'].forEach((col, i) => {
      g.fillStyle = col
      g.fillRect(0, (i * H) / 3, W, H / 3)
    })
    g.translate(W / 2, H / 2)
    const r = H * 0.15
    g.fillStyle = '#000080'
    g.beginPath()
    g.arc(0, 0, r * 0.18, 0, TAU)
    g.fill()
    g.beginPath()
    g.arc(0, 0, r, 0, TAU)
    g.strokeStyle = '#000080'
    g.lineWidth = r * 0.12
    g.stroke()
    const spokes = Array.from({ length: 24 }, (_, k) => {
      const [cos, sin] = [Math.cos((k * TAU) / 24), Math.sin((k * TAU) / 24)]
      return [cos * r * 0.18, sin * r * 0.18, cos * r, sin * r]
    })
    lines(g, '#000080', r * 0.05, spokes)
  }
  return (texCache[key] = c)
}

/** The hovered stadium's flag as a page background: a cloth that flies from a pole on the left, tilted,
 * drawn column by column. Each column is lifted by travelling waves that grow away from the pole, and lit by
 * the slope of the wave, so the folds catch light and shadow like real cloth. */
function WavingFlag({ show, au }: { show: boolean; au: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const cv = ref.current
    const g = cv?.getContext('2d')
    if (!cv || !g) return
    const tex = flagTexture(au)
    let raf = 0
    let last = 0
    const draw = (t: number) => {
      last = t
      const w = cv.width
      const h = cv.height
      const asp = tex.width / tex.height
      const Wf = Math.max(w, h * asp) * 1.5
      const Hf = Wf / asp
      const A = h * 0.06
      const wave = (u: number) =>
        A *
        (0.2 + 0.8 * u) *
        (0.62 * Math.sin(u * 15 - t * 2.1) + 0.28 * Math.sin(u * 28 - t * 3.3 + 1.3))
      g.setTransform(1, 0, 0, 1, 0, 0)
      g.clearRect(0, 0, w, h)
      g.translate(w / 2, h / 2)
      g.rotate((-12 * Math.PI) / 180)
      g.translate(-Wf / 2, 0)
      const step = 3
      for (let x = 0; x < Wf; x += step) {
        const u = x / Wf
        const y = wave(u)
        const slope = (wave(u + step / Wf) - y) / step
        g.drawImage(
          tex,
          u * tex.width,
          0,
          (step * tex.width) / Wf + 1,
          tex.height,
          x,
          y - Hf / 2,
          step + 1,
          Hf,
        )
        const sh = Math.max(-0.4, Math.min(0.4, -slope * 2.4))
        g.fillStyle = sh > 0 ? `rgba(255,255,255,${sh * 0.55})` : `rgba(0,0,0,${-sh * 0.9})`
        g.fillRect(x, y - Hf / 2, step + 1, Hf)
      }
    }
    const size = () => {
      cv.width = Math.round(innerWidth * 0.7)
      cv.height = Math.round(innerHeight * 0.7)
      draw(last)
    }
    size()
    addEventListener('resize', size)
    const loop = (now: number) => {
      draw(now / 1000)
      raf = requestAnimationFrame(loop)
    }
    if (show && !still) raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('resize', size)
    }
  }, [show, au])
  return (
    <canvas
      ref={ref}
      aria-hidden
      className="pointer-events-none absolute inset-0 size-full blur-[1.5px] transition-opacity duration-700"
      style={{ opacity: show ? 1 : 0 }}
    />
  )
}

/** One floodlight: a lamp glow in a top corner and its beam, sweeping very slowly. */
function Floodlight({ right = false }: { right?: boolean }) {
  return (
    <div className={`absolute top-0 size-0 ${right ? 'right-[4%] -scale-x-100' : 'left-[4%]'}`}>
      <div
        className="absolute -left-[60vmax] -top-[60vmax] size-[120vmax] rounded-full"
        style={{
          background:
            'conic-gradient(from 112deg, transparent, rgb(190 215 255 / 0.2) 14deg, transparent 30deg)',
          maskImage: 'radial-gradient(closest-side, black, transparent)',
          animation: `beam ${right ? 17 : 13}s ease-in-out infinite alternate`,
        }}
      />
      <div className="absolute -left-40 -top-40 size-80 rounded-full bg-[radial-gradient(closest-side,rgb(225_238_255/0.55),transparent)]" />
    </div>
  )
}

/** Match-night dusk: stars, drifting cloud, floodlights and the glow of the city on the horizon. */
function Backdrop() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <Stars />
      <Clouds
        rgb="0.95 0.6 0.65"
        seed={9}
        freq="0.005 0.012"
        opacity={0.35}
        top="35%"
        duration={60}
        scale={2}
      />
      <Floodlight />
      <Floodlight right />
      <div className="absolute inset-x-[-20%] bottom-[-35%] h-[75%] bg-[radial-gradient(closest-side,rgb(255_196_120/0.75),transparent)]" />
    </div>
  )
}

const EASE = 'ease-[cubic-bezier(.32,.72,0,1)]'

/** Landing page: two postcards, each a zoomed shot of the real 3D stadium. Fits one screen, never scrolls. */
export default function Landing() {
  // the flag of the card being hovered or focused takes over the page background
  const [hot, setHot] = useState<'in' | 'au' | null>(null)
  const au = hot === 'au'
  const off = () => setHot(null)
  return (
    <div
      className={`relative flex h-svh flex-col justify-center gap-4 overflow-hidden px-4 py-5 transition-colors duration-700 md:gap-8 md:px-8 md:py-8 short:gap-3 short:py-3 ${au ? 'text-white' : 'text-[#fff1e0]'}`}
      style={{
        background:
          'linear-gradient(180deg, #030716 0%, #101c46 34%, #3d2a63 60%, #a8486a 82%, #f58a52 100%)',
      }}
    >
      <Backdrop />
      <WavingFlag show={hot === 'in'} au={false} />
      <WavingFlag show={au} au />

      {/* its own glass surface, so the title stays readable over either flag */}
      <header
        data-time="night"
        className="glass materialize relative mx-auto shrink-0 rounded-full px-8 py-3 md:px-10 md:py-4 short:px-6 short:py-2"
      >
        <h1
          className="text-2xl leading-none tracking-[-0.02em] md:text-3xl short:text-xl"
          style={FONT}
        >
          Sight<span className="text-[#ffb066]">Screen</span>
        </h1>
      </header>
      <ul className="relative mx-auto grid min-h-0 w-full max-w-6xl flex-1 grid-rows-2 gap-4 md:gap-8 landscape:max-h-[34rem] landscape:grid-cols-2 landscape:grid-rows-1">
        {STADIUMS.map((s, i) => {
          const F = s.flag === 'au' ? AusFlag : Flag
          const flag = s.flag === 'au' ? 'au' : 'in'
          const on = () => setHot(flag)
          return (
            <li
              key={s.slug}
              className="materialize min-h-0"
              style={{ animationDelay: `${80 * (i + 1)}ms` }}
              onPointerEnter={on}
              onPointerLeave={off}
              onFocus={on}
              onBlur={off}
            >
              <a
                href={href(s.slug)}
                className={`group relative block size-full overflow-hidden rounded-[2rem] bg-[#14305c] text-white shadow-xl ring-1 ring-white/30 transition duration-500 ${EASE} hover:-translate-y-1.5 hover:shadow-2xl focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-white active:scale-[.98] active:duration-100`}
              >
                <img
                  src={`${import.meta.env.BASE_URL}previews/${s.slug}.jpg`}
                  alt={`${s.name} in 3D from above`}
                  width={1324}
                  height={1000}
                  className={`absolute inset-0 size-full object-cover object-center brightness-[1.18] transition-transform duration-700 ${EASE} group-hover:scale-105`}
                />
                <div
                  data-time="night"
                  className="glass absolute inset-x-2 bottom-2 flex items-center gap-2.5 rounded-3xl p-2.5 md:inset-x-3 md:bottom-3 md:p-3 xl:gap-4 xl:p-4 short:p-2"
                >
                  <F className="h-7 w-auto shrink-0 xl:h-10 short:h-7" />
                  <div className="min-w-0 flex-1">
                    <h2
                      className="text-base leading-5 text-balance xl:text-2xl xl:leading-8 short:text-base short:leading-5"
                      style={FONT}
                    >
                      {s.name}
                    </h2>
                    <p className="text-xs font-medium text-mute xl:text-sm short:text-xs">
                      {s.city} · {s.stands.length} stands
                    </p>
                  </div>
                  <span
                    aria-hidden
                    className="grid size-8 shrink-0 xl:size-9 place-items-center rounded-full bg-white/15 transition-colors group-hover:bg-white group-hover:text-[#0d2547]"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="size-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="m9 6 6 6-6 6" />
                    </svg>
                  </span>
                </div>
              </a>
            </li>
          )
        })}
      </ul>
      <p
        data-time="night"
        className="glass materialize relative mx-auto flex shrink-0 items-center gap-2.5 rounded-full px-4 py-2 text-xs font-semibold md:text-sm short:py-1 short:text-xs"
        style={{ animationDelay: '240ms' }}
      >
        <i aria-hidden className="size-2 animate-pulse rounded-full bg-[#ffb066]" />
        More stadiums coming soon
      </p>
    </div>
  )
}
