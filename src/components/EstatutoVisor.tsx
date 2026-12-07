'use client'

import { useEffect, useRef, useState } from 'react'

// Visor del estatuto: las páginas escaneadas como imágenes (andan en cualquier celular,
// a diferencia de un PDF embebido) con barra fija de navegación y descarga.

const TOTAL = 25
const PDF = '/estatuto/estatuto-centro-juventud-antoniana-2026.pdf'
const SECCIONES = [
  { label: 'Resolución de aprobación', pagina: 1 },
  { label: 'Estatuto social', pagina: 5 },
]
const src = (n: number) => `/estatuto/pagina-${String(n).padStart(2, '0')}.webp`

export default function EstatutoVisor() {
  const [actual, setActual] = useState(1)
  const paginas = useRef<(HTMLElement | null)[]>([])

  useEffect(() => {
    const io = new IntersectionObserver(
      entradas => {
        for (const e of entradas) if (e.isIntersecting) setActual(Number((e.target as HTMLElement).dataset.n))
      },
      { rootMargin: '-45% 0px -45% 0px' },
    )
    paginas.current.forEach(p => p && io.observe(p))
    return () => io.disconnect()
  }, [])

  const ir = (n: number) =>
    paginas.current[Math.min(TOTAL, Math.max(1, n)) - 1]?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  return (
    <div className="ev">
      <div className="ev-top">
        <div className="ev-secciones">
          {SECCIONES.map(s => (
            <button
              key={s.pagina}
              className={`ev-btn${actual >= s.pagina && (s.pagina !== 1 || actual < 5) ? ' activo' : ''}`}
              onClick={() => ir(s.pagina)}
            >
              {s.label}
            </button>
          ))}
        </div>
        <a className="ev-btn ev-btn-gold" href={PDF} download>Descargar PDF</a>
      </div>
      <div className="ev-barra">
        <button className="ev-btn" onClick={() => ir(actual - 1)} disabled={actual === 1}>Anterior</button>
        <span className="ev-contador">Página {actual} de {TOTAL}</span>
        <button className="ev-btn" onClick={() => ir(actual + 1)} disabled={actual === TOTAL}>Siguiente</button>
      </div>
      <div className="ev-hojas">
        {Array.from({ length: TOTAL }, (_, i) => i + 1).map(n => (
          <figure key={n} className="ev-hoja" data-n={n} ref={el => { paginas.current[n - 1] = el }}>
            <img src={src(n)} alt={`Página ${n} del estatuto`} width={1227} height={1782} loading={n <= 2 ? 'eager' : 'lazy'} />
          </figure>
        ))}
      </div>
    </div>
  )
}
