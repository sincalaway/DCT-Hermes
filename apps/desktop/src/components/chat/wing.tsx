import { type RefObject, useEffect, useRef } from 'react'

import logoPrimary from '@/assets/dct-hermes-logo.png'
import logoWhite from '@/assets/dct-hermes-logo-white.png'
import { cn } from '@/lib/utils'

// How far the pointer can pull each fringe, as a share of the wing's width.
const PULL = 0.006

/** Leans the wing's colour fringes toward the pointer: its offset from the wing's centre, over
 *  half the window, sets `--wing-pull-x/-y` for `.brand-wing` to apply. The wing sits in
 *  click-through chrome, so this listens on the window. */
function usePointerPull(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const wing = ref.current

    if (!wing) {
      return
    }

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    let frame = 0

    const rest = () => {
      cancelAnimationFrame(frame)
      delete wing.dataset.pulled
      wing.style.removeProperty('--wing-pull-x')
      wing.style.removeProperty('--wing-pull-y')
    }

    const move = ({ clientX, clientY }: PointerEvent) => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const box = wing.getBoundingClientRect()
        const reach = box.width * PULL
        const lean = (offset: number, span: number) => Math.max(-1, Math.min(1, offset / (span / 2))) * reach

        wing.dataset.pulled = ''
        wing.style.setProperty(
          '--wing-pull-x',
          `${lean(clientX - box.left - box.width / 2, window.innerWidth).toFixed(2)}px`
        )
        wing.style.setProperty(
          '--wing-pull-y',
          `${lean(clientY - box.top - box.height / 2, window.innerHeight).toFixed(2)}px`
        )
      })
    }

    // The preference can change while the wing is up, so follow it instead of reading it once.
    const follow = () => {
      if (reduced?.matches) {
        window.removeEventListener('pointermove', move)
        rest()
      } else {
        window.addEventListener('pointermove', move, { passive: true })
      }
    }

    follow()
    reduced?.addEventListener('change', follow)
    document.documentElement.addEventListener('pointerleave', rest)

    return () => {
      reduced?.removeEventListener('change', follow)
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', rest)
      rest()
    }
  }, [ref])
}

/**
 * The DCT-Hermes logo the empty chat is titled with: the full-colour mark on
 * light themes, the white mark on dark ones. Keeps the `.brand-wing` hook name
 * so existing layout rules and tests still find it.
 */
export function Wing({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  usePointerPull(ref)

  return (
    <div aria-label="DCT-Hermes" className={cn('brand-wing dct-brand-logo', className)} ref={ref} role="img">
      <img alt="" className="dark:hidden" draggable={false} src={logoPrimary} />
      <img alt="" className="hidden dark:block" draggable={false} src={logoWhite} />
    </div>
  )
}
