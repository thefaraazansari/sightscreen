/** Distance a flick still travels, from its release velocity in px/s (exponential decay). */
export const project = (v: number, d = 0.99) => ((v / 1000) * d) / (1 - d)

/** Progressive resistance past a boundary. */
export const rubberband = (over: number, size: number, c = 0.55) =>
  (over * size * c) / (size + c * Math.abs(over))

/** Advance a spring by dt seconds, in 4ms substeps. Returns [position, velocity]. */
export function springStep(
  x: number,
  v: number,
  target: number,
  dt: number,
  damping = 0.8,
  response = 0.3,
): [number, number] {
  const w = (2 * Math.PI) / response
  for (let left = dt; left > 0; left -= 0.004) {
    const h = Math.min(left, 0.004)
    v += (-w * w * (x - target) - 2 * damping * w * v) * h
    x += v * h
  }
  return [x, v]
}
