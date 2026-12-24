'use client'

import { useCallback, useSyncExternalStore } from 'react'

const EVENT = 'h1b-compass:saved'

function read(key: string) {
  // Storage can be blocked, for example in some private windows
  try { return localStorage.getItem(key) } catch { return null }
}

function subscribe(onChange: () => void) {
  window.addEventListener('storage', onChange)
  window.addEventListener(EVENT, onChange)
  return () => {
    window.removeEventListener('storage', onChange)
    window.removeEventListener(EVENT, onChange)
  }
}

// A text value kept in this browser. The server and the first render use the fallback.
export function useSaved(key: string, fallback: string) {
  const value = useSyncExternalStore(subscribe, () => read(key) ?? fallback, () => fallback)
  const save = useCallback((next: string) => {
    try { localStorage.setItem(key, next) } catch { return }
    window.dispatchEvent(new Event(EVENT))
  }, [key])
  return [value, save] as const
}
