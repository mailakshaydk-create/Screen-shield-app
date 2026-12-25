import { useEffect, useState } from 'react'

/** Holder en tilstand fra main-processen i live: henter den først og følger derefter opdateringer. */
export function useRemote<T>(
  load: () => Promise<T>,
  subscribe: (listener: (value: T) => void) => () => void
): T | null {
  const [value, setValue] = useState<T | null>(null)
  useEffect(() => {
    let updated = false
    const unsubscribe = subscribe((next) => {
      updated = true
      setValue(next)
    })
    load()
      .then((initial) => {
        // En opdatering, der nåede frem først, er nyere end svaret.
        if (!updated) setValue(initial)
      })
      .catch((error: unknown) => console.error('Kunne ikke hente tilstand', error))
    return unsubscribe
  }, [load, subscribe])
  return value
}
