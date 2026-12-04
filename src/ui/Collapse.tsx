import { type PointerEvent, type ReactNode, useEffect, useRef } from 'react'
import { useStadium } from '../store/useStadium'
import { project, rubberband, springStep } from './spring'

const TAP = 6 // px of travel below which a press on the grabber is a tap

/** A panel body that collapses under its header. On phones the grabber drags it 1:1, and a flick
 * carries its velocity into a spring. */
export function Collapse({
  open,
  draggable,
  header,
  children,
}: {
  open: boolean
  draggable: boolean
  header: ReactNode
  children: ReactNode
}) {
  const wrap = useRef<HTMLDivElement>(null)
  const raf = useRef(0)
  const drag = useRef<{ y: number; h: number; full: number; trail: [number, number][] } | null>(
    null,
  )
  useEffect(() => () => cancelAnimationFrame(raf.current), [])

  const setHeight = (h: number) => {
    wrap.current!.style.gridTemplateRows = `${Math.max(0, h)}px`
  }
  /** Hand the height back to the classes without replaying the CSS transition. */
  const release = () => {
    const el = wrap.current!
    el.style.gridTemplateRows = ''
    void el.offsetHeight
    el.style.transition = ''
  }

  const down = (e: PointerEvent<HTMLDivElement>) => {
    const el = wrap.current!
    const panel = el.parentElement!
    cancelAnimationFrame(raf.current) // grabbing mid-flight starts from the on-screen height
    e.currentTarget.setPointerCapture(e.pointerId)
    const h = el.getBoundingClientRect().height
    const max = parseFloat(getComputedStyle(panel).maxHeight) || Infinity
    const full = Math.min(el.firstElementChild!.scrollHeight, max - (panel.offsetHeight - h))
    panel.scrollTop = 0
    el.style.transition = 'none'
    setHeight(h)
    drag.current = { y: e.clientY, h, full, trail: [[e.timeStamp, e.clientY]] }
  }
  const move = (e: PointerEvent) => {
    const d = drag.current
    if (!d) return
    d.trail = [...d.trail.filter(([t]) => e.timeStamp - t < 100), [e.timeStamp, e.clientY]]
    const raw = d.h + d.y - e.clientY
    setHeight(raw > d.full ? d.full + rubberband(raw - d.full, d.full) : raw)
  }
  const up = (e: PointerEvent) => {
    const d = drag.current
    if (!d) return
    drag.current = null
    const state = useStadium.getState()
    if (Math.abs(e.clientY - d.y) < TAP && d.trail.length < 4) {
      release()
      state.togglePanel()
      return
    }
    const [t0, y0] = d.trail.find(([t]) => e.timeStamp - t < 100) ?? [e.timeStamp, e.clientY]
    let v = e.timeStamp > t0 ? ((y0 - e.clientY) / (e.timeStamp - t0)) * 1000 : 0
    let h = wrap.current!.getBoundingClientRect().height
    const next = h + project(v) > d.full / 2
    const target = next ? d.full : 0
    if (next !== state.panelOpen) state.togglePanel()
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return release()
    let last = performance.now()
    const frame = (now: number) => {
      ;[h, v] = springStep(h, v, target, Math.min((now - last) / 1000, 0.032))
      last = now
      if (Math.abs(h - target) < 0.5 && Math.abs(v) < 5) return release()
      setHeight(h)
      raf.current = requestAnimationFrame(frame)
    }
    raf.current = requestAnimationFrame(frame)
  }

  return (
    <>
      {draggable && (
        // pointer-only shortcut: the PanelToggle button is the keyboard and screen reader control
        <div
          aria-hidden
          data-grabber
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          className="-mt-3 flex shrink-0 cursor-grab touch-none justify-center py-3 md:hidden"
        >
          <i className="h-1.5 w-10 rounded-full bg-ink/30" />
        </div>
      )}
      {header}
      <div
        ref={wrap}
        className={`grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(.32,.72,0,1)] ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
      >
        <div className="min-h-0 overflow-hidden">{children}</div>
      </div>
    </>
  )
}
