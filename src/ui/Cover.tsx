import { stadium } from '../stadiums/current'
import { Flag, AusFlag } from './Flags'
import { useStadium } from '../store/useStadium'
import { LoadingPill } from './Loading'
import { Clouds, Stars } from './Sky'

const THEMES = {
  day: {
    bg: 'linear-gradient(180deg, #6fa9e4 0%, #a6cdf0 45%, #e4f0fb 100%)',
    glow: 'rgb(255 252 235 / 0.7)',
    cloud: '1 1 1',
    stars: false,
    cloudOp: 1,
  },
  evening: {
    bg: 'linear-gradient(180deg, #30181f 0%, #5e2c36 28%, #b5524a 56%, #ff9f55 84%, #ffc383 100%)',
    glow: 'rgb(255 170 90 / 0.55)',
    cloud: '1 0.78 0.62',
    stars: false,
    cloudOp: 0.8,
  },
  night: {
    bg: 'linear-gradient(180deg, #020611 0%, #081730 50%, #14305c 100%)',
    glow: 'rgb(120 150 230 / 0.28)',
    cloud: '0.45 0.55 0.8',
    stars: true,
    cloudOp: 0.55,
  },
} as const

/** Opening veil: a bright sky of drifting cloud and blur that hides the scene while it loads, then lifts away. */
export function Cover() {
  const ready = useStadium((s) => s.ready)
  const time = useStadium((s) => s.time)
  const th = THEMES[time]
  return (
    <div
      aria-hidden={ready}
      data-time={time}
      className="pointer-events-none absolute inset-0 z-50 overflow-hidden"
      style={{
        background: th.bg,
        backdropFilter: ready ? 'blur(0px)' : 'blur(28px)',
        opacity: ready ? 0 : 1,
        transform: ready ? 'scale(1.12)' : 'scale(1)',
        transition:
          'opacity 1.5s ease-in-out, backdrop-filter 1.5s ease-in-out, transform 2s ease-out',
      }}
    >
      <div
        className="absolute -top-[10%] left-1/2 size-[70vmax] -translate-x-1/2 rounded-full"
        style={{ background: 'radial-gradient(closest-side, ' + th.glow + ', transparent)' }}
      />
      {th.stars && <Stars />}
      <Clouds
        rgb={th.cloud}
        seed={4}
        freq="0.0045 0.009"
        opacity={0.6 * th.cloudOp}
        top="-5%"
        duration={70}
        scale={2.2}
      />
      <Clouds
        rgb={th.cloud}
        seed={9}
        freq="0.007 0.014"
        opacity={0.45 * th.cloudOp}
        top="35%"
        duration={50}
        scale={2}
      />
      <div
        className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-4 text-center short:gap-2"
        style={{ opacity: ready ? 0 : 1, transition: 'opacity 0.8s' }}
      >
        <div className="glass materialize flex w-full max-w-md flex-col items-center rounded-[2.5rem] px-6 py-8 sm:max-w-xl sm:px-12 sm:py-10 short:py-4">
          {stadium.flag === 'au' ? (
            <AusFlag className="w-24 sm:w-32 short:w-16" />
          ) : (
            <Flag className="w-20 sm:w-28 short:w-14" />
          )}
          <h1
            className="mt-6 text-3xl leading-[1.1] tracking-[-0.015em] text-balance sm:text-5xl short:mt-3 short:text-2xl"
            style={{ fontFamily: "'DM Serif Display', serif" }}
          >
            {stadium.name}
          </h1>
          <p className="mt-3 text-xs font-semibold tracking-[0.3em] pl-[0.3em] text-mute uppercase sm:text-sm short:mt-1 short:text-xs">
            {stadium.city}
          </p>
        </div>
        <div className="materialize flex w-full justify-center" style={{ animationDelay: '120ms' }}>
          <LoadingPill />
        </div>
      </div>
    </div>
  )
}
