import { CricketLine } from './CricketLine'

/** Glass capsule with a spinner and the cycling cricket line; fixed width so it never jumps. */
export function LoadingPill() {
  return (
    <div
      role="status"
      className="glass flex w-72 max-w-full items-center justify-center gap-2.5 rounded-full px-5 py-2.5 text-sm font-semibold"
    >
      <i
        aria-hidden
        className="size-4 shrink-0 animate-spin rounded-full border-2 border-accent/30 border-t-accent"
      />
      <span>
        <CricketLine />
      </span>
    </div>
  )
}

/** Shown while the stadium scene loads. */
export function Loading() {
  return (
    <div className="absolute inset-0 grid place-items-center px-4">
      <LoadingPill />
    </div>
  )
}
