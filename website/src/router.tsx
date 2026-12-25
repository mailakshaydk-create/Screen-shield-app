import {
  useLayoutEffect,
  useRef,
  useSyncExternalStore,
  type AnchorHTMLAttributes,
  type MouseEvent
} from 'react'
import { pageFromPath, type Page } from './pages'

const NAVIGATE = 'screenshield:navigate'

function subscribe(onChange: () => void): () => void {
  window.addEventListener('popstate', onChange)
  window.addEventListener(NAVIGATE, onChange)
  return () => {
    window.removeEventListener('popstate', onChange)
    window.removeEventListener(NAVIGATE, onChange)
  }
}

export const usePage = (): Page =>
  useSyncExternalStore(subscribe, () => pageFromPath(window.location.pathname))

/** Ved sideskift: til toppen eller til #afsnittet, og fokus flyttes for skærmlæsere. */
export function usePageScroll(page: Page): void {
  const previous = useRef(page)
  useLayoutEffect(() => {
    if (previous.current === page) return
    previous.current = page
    const target = document.getElementById(window.location.hash.slice(1))
    if (target) target.scrollIntoView({ behavior: 'instant' })
    else window.scrollTo({ top: 0, behavior: 'instant' })
    document.getElementById('content')?.focus({ preventScroll: true })
  }, [page])
}

/** Internt link. Skifter side uden genindlæsning og opfører sig ellers som et almindeligt link. */
export function Link({ href, onClick, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  const navigate = (event: MouseEvent<HTMLAnchorElement>): void => {
    onClick?.(event)
    if (event.defaultPrevented || event.button !== 0) return
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const samePage = pageFromPath(new URL(href, window.location.href).pathname) === pageFromPath(window.location.pathname)
    // Et #afsnit på samme side klarer browseren selv.
    if (samePage && href.includes('#')) return
    event.preventDefault()
    if (samePage) {
      window.scrollTo({ top: 0 })
      return
    }
    window.history.pushState(null, '', href)
    window.dispatchEvent(new Event(NAVIGATE))
  }
  return <a href={href} onClick={navigate} {...rest} />
}
