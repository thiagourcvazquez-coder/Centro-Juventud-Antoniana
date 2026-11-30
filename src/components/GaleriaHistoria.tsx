'use client'

import { useCallback, useEffect, useState } from 'react'

const FOTOS = [
  { src: '/images/nacional.jpg', alt: 'El Bautismo Santo en el Nacional' },
  { src: '/images/ascenso.jpg', alt: 'Ascenso' },
  { src: '/images/ascenso2.jpg', alt: 'Ascenso 2' },
  { src: '/images/hinchada-lerma.jpg', alt: 'Hinchada La Lerma' },
  { src: '/images/44-partidos-invictos.jpg', alt: '44 Partidos Invictos' },
  { src: '/images/plantel99.png', alt: 'Plantel 99' },
  { src: '/images/plantel71.jpg', alt: 'Plantel 71' },
  { src: '/images/lalerma.jpg', alt: 'La Lerma' },
  { src: '/images/plantel98.jpg', alt: 'Plantel 98' },
  { src: '/images/final.jpg', alt: 'La Final' },
]

const Chevron = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
)

// Tira de fotos con scroll infinito (duplicadas para el loop) + carrusel ampliado.
export default function GaleriaHistoria() {
  const [actual, setActual] = useState<number | null>(null)
  const total = FOTOS.length

  const mover = useCallback(
    (paso: number) => setActual(i => (i === null ? i : (i + paso + total) % total)),
    [total],
  )

  useEffect(() => {
    if (actual === null) return
    const tecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActual(null)
      if (e.key === 'ArrowRight') mover(1)
      if (e.key === 'ArrowLeft') mover(-1)
    }
    document.body.style.overflow = 'hidden'
    addEventListener('keydown', tecla)
    return () => {
      document.body.style.overflow = ''
      removeEventListener('keydown', tecla)
    }
  }, [actual, mover])

  const foto = actual === null ? null : FOTOS[actual]

  return (
    <>
      <div className="fotos-outer">
        <div className="fotos-track">
          {[...FOTOS, ...FOTOS].map((f, i) => (
            <div className="foto-slide" key={`${f.src}-${i}`}>
              <img src={f.src} alt={f.alt} onClick={() => setActual(i % total)} />
            </div>
          ))}
        </div>
      </div>

      {foto && (
        <div
          className="lightbox-overlay abierto galeria-lb"
          role="dialog"
          aria-modal="true"
          aria-label={foto.alt}
          onClick={e => e.target === e.currentTarget && setActual(null)}
        >
          <button type="button" className="glb-cerrar" aria-label="Cerrar" onClick={() => setActual(null)}>
            <Chevron d="M6 6l12 12M18 6 6 18" />
          </button>
          <button type="button" className="glb-nav glb-prev" aria-label="Foto anterior" onClick={() => mover(-1)}>
            <Chevron d="M15 5l-7 7 7 7" />
          </button>
          <figure className="glb-figura">
            <img key={foto.src} id="lightbox-img" src={foto.src} alt={foto.alt} />
            <figcaption>
              <span>{foto.alt}</span>
              <span>{actual! + 1} / {total}</span>
            </figcaption>
          </figure>
          <button type="button" className="glb-nav glb-next" aria-label="Foto siguiente" onClick={() => mover(1)}>
            <Chevron d="M9 5l7 7-7 7" />
          </button>
          <div className="glb-miniaturas">
            {FOTOS.map((f, i) => (
              <button
                type="button"
                key={f.src}
                className={i === actual ? 'on' : ''}
                aria-label={`Ver ${f.alt}`}
                onClick={() => setActual(i)}
              >
                <img src={f.src} alt="" />
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  )
}
