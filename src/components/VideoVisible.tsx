'use client'

import { useEffect, useRef } from 'react'

// Video mudo en loop que solo se reproduce mientras está en pantalla.
export default function VideoVisible({ src }: { src: string }) {
  const ref = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const v = ref.current
    if (!v) return
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) v.play().catch(() => {})
      else v.pause()
    }, { rootMargin: '200px 0px' })
    io.observe(v)
    return () => io.disconnect()
  }, [])

  return <video ref={ref} src={src} muted loop playsInline preload="none" />
}
