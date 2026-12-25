import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { MIN_SHIELD_SIZE } from '@shared/constants'
import { moveRect, rectFromPoints, resizeRect, type Corner } from '@shared/geometry'
import { textsFor } from '@shared/i18n'
import type { OverlayState, Rect, Shield, Size } from '@shared/types'
import type { ScreenShieldApi } from '../../preload/api'
import { ShieldSurface, type ShieldLook } from '../components/shield-surface'

const NOTICE_MS = 4000
/** Et klik uden reelt træk skal ikke skabe et skjold. */
const MIN_DRAG = 8

const CORNERS: Record<Corner, string> = {
  nw: '-top-1.5 -left-1.5 cursor-nwse-resize',
  ne: '-top-1.5 -right-1.5 cursor-nesw-resize',
  sw: '-bottom-1.5 -left-1.5 cursor-nesw-resize',
  se: '-right-1.5 -bottom-1.5 cursor-nwse-resize'
}

type Gesture = { startX: number; startY: number; pointerId: number } & (
  | { kind: 'draw' }
  | { kind: 'move'; shield: Shield }
  | { kind: 'resize'; shield: Shield; corner: Corner }
)

interface Draft {
  id: string | null
  rect: Rect
}

const viewport = (): Size => ({ width: window.innerWidth, height: window.innerHeight })

function rectFor(gesture: Gesture, x: number, y: number): Rect {
  const dx = x - gesture.startX
  const dy = y - gesture.startY
  switch (gesture.kind) {
    case 'draw':
      return rectFromPoints({ x: gesture.startX, y: gesture.startY }, { x, y })
    case 'move':
      return moveRect(gesture.shield, dx, dy, viewport())
    case 'resize':
      return resizeRect(gesture.shield, gesture.corner, dx, dy, viewport(), MIN_SHIELD_SIZE)
  }
}

interface Props {
  state: OverlayState
  api: ScreenShieldApi['overlay']
}

export function OverlayView({ state, api }: Props) {
  const { editing } = state
  const t = textsFor(state.locale)
  const gesture = useRef<Gesture | null>(null)
  const [draft, setDraft] = useState<Draft | null>(null)
  const [limitNotice, setLimitNotice] = useState(false)

  const cancelGesture = () => {
    gesture.current = null
    setDraft(null)
  }

  useEffect(() => {
    if (!editing) {
      cancelGesture()
      setLimitNotice(false)
      return
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') void api.exitEdit()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [editing, api])

  useEffect(() => {
    if (!limitNotice) return
    const timer = setTimeout(() => setLimitNotice(false), NOTICE_MS)
    return () => clearTimeout(timer)
  }, [limitNotice])

  const begin = (
    event: PointerEvent,
    action: { kind: 'draw' } | { kind: 'move'; shield: Shield } | { kind: 'resize'; shield: Shield; corner: Corner }
  ) => {
    if (!editing || event.button !== 0 || gesture.current) return
    event.stopPropagation()
    if (action.kind === 'draw' && !state.canAddShield) {
      setLimitNotice(true)
      return
    }
    // Trækket fortsætter, selv om musen forlader elementet.
    event.currentTarget.setPointerCapture(event.pointerId)
    gesture.current = {
      ...action,
      startX: event.clientX,
      startY: event.clientY,
      pointerId: event.pointerId
    }
  }

  const onPointerMove = (event: PointerEvent) => {
    const active = gesture.current
    if (!active || active.pointerId !== event.pointerId) return
    const rect = rectFor(active, event.clientX, event.clientY)
    const id = active.kind === 'draw' ? null : active.shield.id
    setDraft({ id, rect })
    // Systemsløringen er et OS-vindue og skal følge med under trækket.
    if (id && state.effectiveStyle === 'native') void api.updateShield(id, rect)
  }

  const onPointerUp = async (event: PointerEvent) => {
    const active = gesture.current
    if (!active || active.pointerId !== event.pointerId) return
    gesture.current = null
    const rect = rectFor(active, event.clientX, event.clientY)
    try {
      if (active.kind !== 'draw') {
        await api.updateShield(active.shield.id, rect)
      } else if (Math.max(rect.width, rect.height) >= MIN_DRAG) {
        const result = await api.createShield(rect)
        if (result === 'limit') setLimitNotice(true)
      }
    } finally {
      // Kladden bliver stående, til main har svaret, så skjoldet ikke hopper tilbage.
      if (!gesture.current) setDraft(null)
    }
  }

  const look: ShieldLook = {
    style: state.effectiveStyle,
    tintColor: state.tintColor,
    tintStrength: state.tintStrength,
    label: state.label
  }
  const notice = limitNotice
    ? t.overlay.freeLimit
    : state.nativeFallback
      ? t.overlay.nativeFallback
      : null

  return (
    <div
      className={`fixed inset-0 ${editing ? 'cursor-crosshair bg-black/15' : ''}`}
      onPointerDown={(event) => begin(event, { kind: 'draw' })}
      onPointerMove={onPointerMove}
      onPointerUp={(event) => void onPointerUp(event)}
      onPointerCancel={cancelGesture}
    >
      {(state.visible || editing) &&
        state.shields.map((shield) => {
          const rect = draft?.id === shield.id ? draft.rect : shield
          return (
            <div
              key={shield.id}
              data-shield
              className={`absolute ${editing ? 'cursor-move outline-2 outline-signal' : ''}`}
              style={{ left: rect.x, top: rect.y, width: rect.width, height: rect.height }}
              onPointerDown={(event) => begin(event, { kind: 'move', shield })}
            >
              <ShieldSurface look={look} />
              {editing && (
                <>
                  <button
                    type="button"
                    aria-label={t.overlay.removeShield}
                    title={t.overlay.removeShield}
                    className="absolute top-2 right-2 grid size-6 cursor-pointer place-items-center rounded-full bg-ink text-white hover:bg-danger"
                    onPointerDown={(event) => event.stopPropagation()}
                    onClick={() => void api.removeShield(shield.id)}
                  >
                    <svg viewBox="0 0 12 12" className="size-3" aria-hidden="true">
                      <path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
                    </svg>
                  </button>
                  {(Object.keys(CORNERS) as Corner[]).map((corner) => (
                    <div
                      key={corner}
                      title={t.overlay.resizeShield}
                      className={`absolute size-3.5 rounded-sm border-2 border-ink bg-signal ${CORNERS[corner]}`}
                      onPointerDown={(event) => begin(event, { kind: 'resize', shield, corner })}
                    />
                  ))}
                </>
              )}
            </div>
          )
        })}

      {editing && draft?.id === null && (
        <div
          className="pointer-events-none absolute border-2 border-dashed border-signal bg-white/40"
          style={{
            left: draft.rect.x,
            top: draft.rect.y,
            width: draft.rect.width,
            height: draft.rect.height
          }}
        />
      )}

      {editing && (
        <>
          <div className="pointer-events-none absolute inset-0 border-4 border-signal" />
          <div className="pointer-events-none absolute inset-x-0 top-12 flex flex-col items-center gap-2 px-6 text-center">
            <p className="rounded-lg bg-ink px-4 py-2 text-white">
              {t.overlay.help}{' '}
              <span className="text-white/75">{t.overlay.helpHotkey(state.hotkeyLabel)}</span>
            </p>
            {notice && (
              <p role="status" className="rounded-lg bg-signal px-4 py-2 font-medium text-ink">
                {notice}
              </p>
            )}
          </div>
        </>
      )}
    </div>
  )
}
