import { SEATS, STANDS, stadium } from '../stadiums/current'
import { useStadium } from '../store/useStadium'
import { Collapse } from './Collapse'
import { PanelToggle } from './PanelToggle'
import { TINTED } from './styles'

const n = (x: number) => x.toLocaleString(stadium.numberLocale)
const total = (i: number) => SEATS[i].total.reduce((a, b) => a + b, 0)

/** Stand order in the list: stadiums.json `listOrder` by name, any stand it leaves out last. */
const ORDER = [
  ...stadium.listOrder.map((nm) => STANDS.findIndex((s) => s.name === nm)).filter((i) => i >= 0),
  ...STANDS.map((s) => s.id).filter((i) => !stadium.listOrder.includes(STANDS[i].name)),
]

function Overview() {
  const hovered = useStadium((s) => s.hoveredStand)
  const { hoverStand, focusStand } = useStadium.getState()
  const cap = STANDS.reduce((a, s) => a + total(s.id), 0)
  return (
    <>
      <p className="px-1.5 text-sm leading-relaxed text-mute">
        <b className="text-ink">{n(cap)}</b> seats across {STANDS.length} stands. Hover a stand to
        preview, click to open it.
      </p>
      <ul className="flex flex-col gap-1.5 overflow-y-auto">
        {ORDER.map((id) => STANDS[id]).map((s) => (
          <li key={s.id}>
            <button
              onMouseEnter={() => hoverStand(s.id)}
              onMouseLeave={() => hoverStand(null)}
              onClick={() => focusStand(s.id)}
              className={`w-full cursor-pointer rounded-2xl px-3 py-3 text-left text-ink transition active:scale-[.97] ${hovered === s.id ? 'bg-accent/20' : 'bg-ink/5 hover:bg-accent/10'}`}
            >
              <div className="flex items-center justify-between gap-2 text-sm font-medium">
                <span className="flex items-center gap-2">
                  <i className="size-2.5 rounded-full" style={{ background: s.color }} />
                  {s.name}
                </span>
                <span className="text-xs text-mute">{n(total(s.id))} seats</span>
              </div>
            </button>
          </li>
        ))}
      </ul>
    </>
  )
}

function StandDetail() {
  const block = useStadium((st) => st.activeBlock)
  const { backToStadium, backToStand } = useStadium.getState()
  return (
    <>
      <button onClick={block ? backToStand : backToStadium} className={TINTED}>
        {block ? 'Choose different block' : 'Choose different stand'}
      </button>
    </>
  )
}

export function SidePanel() {
  const mode = useStadium((s) => s.mode)
  const active = useStadium((s) => s.activeStand)
  // the collapse chevron only exists in the overview; the stand and block views always show their card
  const open = useStadium((s) => s.panelOpen || s.mode !== 'overview')
  if (mode === 'seat') return null
  return (
    <aside className="glass materialize pointer-events-auto absolute inset-x-2 bottom-2 flex max-h-[34vh] flex-col overflow-y-auto rounded-[28px] p-3 md:inset-x-auto md:top-20 md:bottom-auto md:left-4 md:max-h-[calc(100dvh-6rem)] md:w-96">
      <Collapse
        open={open}
        draggable={mode === 'overview'}
        header={
          <div className="px-1.5">
            {mode === 'stand' && active !== null && (
              <h2 className="mb-1.5 flex items-center gap-2 text-lg font-semibold tracking-tight">
                <i className="size-3 rounded-full" style={{ background: STANDS[active].color }} />
                {STANDS[active].name}
                <span className="ml-auto text-xs font-medium text-mute">
                  {n(total(active))} seats
                </span>
              </h2>
            )}
            <div className="flex items-center justify-between gap-3">
              {mode === 'overview' ? (
                <h1 className="text-accent">
                  <span
                    className="text-xl tracking-[-0.01em] md:text-2xl"
                    style={{ fontFamily: "'DM Serif Display', serif" }}
                  >
                    {stadium.shortName ?? stadium.name}
                  </span>
                  <span className="ml-2 text-xs font-semibold tracking-wide uppercase">
                    {stadium.city}
                  </span>
                </h1>
              ) : (
                <h1 className="text-xs font-semibold tracking-wide text-accent uppercase">
                  {stadium.shortName ?? stadium.name} · {stadium.city}
                </h1>
              )}
              {mode === 'overview' && <PanelToggle flip />}
            </div>
          </div>
        }
      >
        <div key={`${mode}-${active}`} className="materialize flex flex-col gap-3.5 pt-3.5">
          {mode === 'stand' && active !== null ? <StandDetail /> : <Overview />}
        </div>
      </Collapse>
    </aside>
  )
}
