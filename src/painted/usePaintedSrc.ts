import { useEffect, useState } from 'react'

/** Resolves `/painted/<name>.webp` then `.jpg`; `null` means use the gradient fallback. */
export function usePaintedSrc(name: string | null) {
  const [src, setSrc] = useState<string | null>(null)
  useEffect(() => {
    if (!name) {
      setSrc(null)
      return
    }
    let alive = true
    const probe = (url: string) =>
      new Promise<boolean>((resolve) => {
        const img = new Image()
        img.onload = () => resolve(true)
        img.onerror = () => resolve(false)
        img.src = url
      })
    void (async () => {
      for (const ext of ['webp', 'jpg', 'jpeg', 'png'] as const) {
        const url = `/painted/${name}.${ext}`
        if (await probe(url)) {
          if (alive) setSrc(url)
          return
        }
      }
      if (alive) setSrc(null)
    })()
    return () => {
      alive = false
    }
  }, [name])
  return src
}
