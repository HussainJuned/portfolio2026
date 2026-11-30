import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  FiChevronLeft,
  FiChevronRight,
  FiX,
  FiZoomIn,
  FiZoomOut,
} from 'react-icons/fi'

const MIN = 1
const MAX = 4
const clamp = (n: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, n))

/**
 * Full-screen image viewer for a project's gallery: previous / next (buttons, arrow keys,
 * swipe), zoom (buttons, + / -, mouse wheel, double-click or double-tap, pinch) and drag to look
 * around a zoomed image. Esc, the close button or a click on the backdrop closes it.
 */
export function Lightbox({
  images,
  start,
  title,
  onClose,
}: {
  images: string[]
  start: number
  title: string
  onClose: () => void
}) {
  const [index, setIndex] = useState(start)
  const [scale, setScale] = useState(1)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const closeButton = useRef<HTMLButtonElement>(null)
  // Pointers on the image: one drags (or swipes), two pinch.
  const pointers = useRef(new Map<number, { x: number; y: number }>())
  const gesture = useRef<{
    startX: number
    startY: number
    startOffset: { x: number; y: number }
    pinchDist?: number
    pinchScale?: number
  } | null>(null)
  const lastTap = useRef(0)
  /** A finger or the mouse is on the image: follow it without the smoothing animation. */
  const [dragging, setDragging] = useState(false)

  const count = images.length
  const go = useCallback(
    (by: number) => {
      setIndex((i) => (i + by + count) % count)
      setScale(1)
      setOffset({ x: 0, y: 0 })
    },
    [count],
  )
  const zoom = useCallback((to: number) => {
    const next = clamp(to, MIN, MAX)
    setScale(next)
    if (next === 1) setOffset({ x: 0, y: 0 })
  }, [])

  // Keyboard, no page scrolling behind, focus inside and back where it was afterwards.
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeButton.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowRight') go(1)
      else if (e.key === 'ArrowLeft') go(-1)
      else if (e.key === '+' || e.key === '=')
        setScale((s) => clamp(s * 1.5, MIN, MAX))
      else if (e.key === '-') zoom(scale / 1.5)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
      before?.focus()
    }
  }, [go, onClose, scale, zoom])

  // The next and previous images load in the background, so moving on is instant.
  useEffect(() => {
    for (const i of [index + 1, index - 1])
      new Image().src = images[(i + count) % count]
  }, [index, images, count])

  function onPointerDown(e: React.PointerEvent) {
    ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
    setDragging(true)
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    const pts = [...pointers.current.values()]
    if (pts.length === 2) {
      const [a, b] = pts
      gesture.current = {
        startX: 0,
        startY: 0,
        startOffset: offset,
        pinchDist: Math.hypot(a.x - b.x, a.y - b.y),
        pinchScale: scale,
      }
    } else {
      gesture.current = {
        startX: e.clientX,
        startY: e.clientY,
        startOffset: offset,
      }
    }
  }

  function onPointerMove(e: React.PointerEvent) {
    if (!pointers.current.has(e.pointerId) || !gesture.current) return
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    const g = gesture.current
    const pts = [...pointers.current.values()]
    if (pts.length === 2 && g.pinchDist && g.pinchScale) {
      const [a, b] = pts
      zoom((g.pinchScale * Math.hypot(a.x - b.x, a.y - b.y)) / g.pinchDist)
    } else if (scale > 1) {
      setOffset({
        x: g.startOffset.x + e.clientX - g.startX,
        y: g.startOffset.y + e.clientY - g.startY,
      })
    }
  }

  function onPointerUp(e: React.PointerEvent) {
    const g = gesture.current
    const wasPinch = pointers.current.size === 2
    pointers.current.delete(e.pointerId)
    if (pointers.current.size > 0) return
    gesture.current = null
    setDragging(false)
    if (!g || wasPinch) return
    const dx = e.clientX - g.startX
    const dy = e.clientY - g.startY
    // A swipe (not zoomed): next or previous.
    if (scale === 1 && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy))
      return go(dx < 0 ? 1 : -1)
    // A tap: two in quick succession zoom in or back out.
    if (Math.abs(dx) < 8 && Math.abs(dy) < 8) {
      const now = Date.now()
      if (now - lastTap.current < 300) {
        zoom(scale > 1 ? 1 : 2.5)
        lastTap.current = 0
      } else lastTap.current = now
    }
  }

  const button =
    'flex size-11 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur transition-colors hover:bg-white/25 disabled:opacity-30'

  // Rendered straight into <body>, above the sticky navbar and everything else on the page.
  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${title}: image ${index + 1} of ${count}`}
      className="fixed inset-0 z-[100] flex flex-col bg-black"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="flex items-center justify-between gap-3 p-3 text-sm text-white/80">
        <span className="tabular-nums">
          {index + 1} / {count}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className={button}
            onClick={() => zoom(scale / 1.5)}
            disabled={scale <= MIN}
            aria-label="Zoom out"
          >
            <FiZoomOut className="size-5" aria-hidden />
          </button>
          <button
            type="button"
            className={button}
            onClick={() => zoom(scale * 1.5)}
            disabled={scale >= MAX}
            aria-label="Zoom in"
          >
            <FiZoomIn className="size-5" aria-hidden />
          </button>
          <button
            ref={closeButton}
            type="button"
            className={button}
            onClick={onClose}
            aria-label="Close"
          >
            <FiX className="size-5" aria-hidden />
          </button>
        </div>
      </div>

      <div
        className="relative flex min-h-0 flex-1 touch-none items-center justify-center overflow-hidden select-none"
        onClick={(e) =>
          e.target === e.currentTarget && scale === 1 && onClose()
        }
        onWheel={(e) => zoom(scale * (e.deltaY < 0 ? 1.15 : 1 / 1.15))}
      >
        <img
          src={images[index]}
          alt={`${title} screenshot ${index + 1}`}
          draggable={false}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          className={`max-h-full max-w-full object-contain ${scale > 1 ? 'cursor-grab active:cursor-grabbing' : 'cursor-zoom-in'} ${dragging ? '' : 'transition-transform duration-150'}`}
          style={{
            transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})`,
          }}
        />

        {count > 1 && (
          <>
            <button
              type="button"
              className={`${button} absolute top-1/2 left-3 -translate-y-1/2`}
              onClick={() => go(-1)}
              aria-label="Previous image"
            >
              <FiChevronLeft className="size-6" aria-hidden />
            </button>
            <button
              type="button"
              className={`${button} absolute top-1/2 right-3 -translate-y-1/2`}
              onClick={() => go(1)}
              aria-label="Next image"
            >
              <FiChevronRight className="size-6" aria-hidden />
            </button>
          </>
        )}
      </div>

      <p className="p-3 text-center text-xs text-white/50">
        Swipe or use ← → · double-tap, pinch or scroll to zoom · Esc to close
      </p>
    </div>,
    document.body,
  )
}
