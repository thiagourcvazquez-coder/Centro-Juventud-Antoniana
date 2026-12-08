'use client'

import { useEffect, useRef, type CSSProperties } from 'react'
import Link from 'next/link'

type Item = {
  clase: string
  src: string
  alt: string
  rot: number
  bnw?: boolean
}

const ITEMS: Item[] = [
  { clase: 'bi-1', src: '/images/bienvenida/fray-tribuna-dia.jpg',       alt: 'El Fray Honorato Pistoia de día',        rot: -2.5 },
  { clase: 'bi-7', src: '/images/ascenso.jpg',                           alt: 'Festejos del Santo',           rot: 2 },
  { clase: 'bi-2', src: '/images/nacional.jpg',                          alt: 'El Nacional de clubes',        rot: -1 },
  { clase: 'bi-8', src: '/images/final.jpg',                             alt: 'La final del Nacional',        rot: 2.5 },
  { clase: 'bi-9', src: '/images/bienvenida/pistoia-1.jpg',              alt: 'Mural de Fray Honorato Pistoia', rot: -1.5 },
  { clase: 'bi-3', src: '/images/bienvenida/fray-noche-popular.jpg',     alt: 'La popular de noche en el Pistoia',     rot: 1.5 },
  { clase: 'bi-4', src: '/images/bienvenida/fray-somos-seremos.jpg',     alt: 'Somos y seremos la 1 en el Fray Honorato Pistoia', rot: -2.5 },
  { clase: 'bi-5', src: '/images/plantel71.jpg',                         alt: 'Plantel histórico de 1971',    rot: 2, bnw: true },
  { clase: 'bi-6', src: '/images/bienvenida/mural-80a9abefeea72f8f.webp', alt: 'Mural de la calle Catamarca',            rot: -1.5 },
]

// Momentos del scroll (0 a 1): las fotos se abren todas juntas al empezar a bajar
// y se van cuando entra el cierre.
const ABRIR = 0.12
const SALIDA_INI = 0.6
const SALIDA_FIN = 0.8

const clamp = (v: number) => Math.min(1, Math.max(0, v))

// Bienvenida con scroll vertical: el título se difumina hacia arriba,
// las fotos se abren de una vez con un rebote y flotan, y al final aparece el cierre.
export default function BienvenidaScroll() {
  const sectionRef = useRef<HTMLElement>(null)
  const textoRef = useRef<HTMLDivElement>(null)
  const fotosRef = useRef<HTMLDivElement>(null)
  const outroRef = useRef<HTMLDivElement>(null)
  const barRef = useRef<HTMLSpanElement>(null)
  const countRef = useRef<HTMLSpanElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const total = 3 // intro, fotos, cierre

  useEffect(() => {
    const section = sectionRef.current
    const texto = textoRef.current
    const fotos = fotosRef.current
    const outro = outroRef.current
    if (!section || !texto || !fotos || !outro) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let raf = 0
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const totalScroll = section.offsetHeight - window.innerHeight
        const p = clamp(-section.getBoundingClientRect().top / totalScroll)

        // Título: se difumina, escala y sube (0 → 25%)
        const tp = reduced ? (p > 0.25 ? 1 : 0) : clamp(p / 0.25)
        texto.style.opacity = String(1 - tp)
        texto.style.transform = `translateY(${-140 * tp}px) scale(${1 + 0.4 * tp})`
        texto.style.pointerEvents = tp > 0.5 ? 'none' : 'auto'

        // Fotos: se abren todas a la vez (la animación la hace el CSS)
        // y se desvanecen juntas cuando llega el cierre.
        section.classList.toggle('abiertas', p > ABRIR)
        const salida = reduced ? (p > SALIDA_INI ? 1 : 0) : clamp((p - SALIDA_INI) / (SALIDA_FIN - SALIDA_INI))
        fotos.style.opacity = String(1 - salida)
        fotos.style.transform = `translateY(${-50 * salida}px)`

        // Cierre: entra mientras se van las fotos
        outro.style.opacity = String(salida)
        outro.style.transform = `translateY(${40 * (1 - salida)}px)`
        outro.style.pointerEvents = salida > 0.5 ? 'auto' : 'none'

        // El video solo decodifica mientras el cierre es visible.
        const v = videoRef.current
        if (v) {
          if (salida > 0.02 && v.paused) v.play().catch(() => {})
          else if (salida <= 0.02 && !v.paused) v.pause()
        }

        if (barRef.current) barRef.current.style.transform = `scaleX(${p})`
        if (countRef.current) {
          const actual = p < ABRIR ? 1 : p < SALIDA_INI ? 2 : 3
          countRef.current.textContent = String(actual).padStart(2, '0')
        }
      })
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <section className="bienvenida" ref={sectionRef}>
      <div className="bienvenida-pin">
        {/* Título que se difumina */}
        <div className="bienvenida-texto" ref={textoRef}>
          <img
            src="/images/escudo.png"
            alt="Escudo Centro Juventud Antoniana"
            className="bienvenida-escudo"
          />
          <p className="overline">Bienvenidos al</p>
          <h2>
            Centro
            <br />
            <span className="hero-accent">Juventud Antoniana</span>
          </h2>
          <p className="bienvenida-sub">
            El único santo del país. Un club, una familia.
          </p>
          <span className="bienvenida-hint">Deslizá para conocernos</span>
        </div>

        {/* Fotos dispersas: cada una flota con su propio ritmo */}
        <div className="bienvenida-fotos" ref={fotosRef}>
          {ITEMS.map((item, i) => (
            <figure
              key={item.src}
              className={`bienvenida-item ${item.clase}${item.bnw ? ' bnw' : ''}`}
              style={{ '--rot': `${item.rot}deg` } as CSSProperties}
            >
              <img
                src={item.src}
                alt={item.alt}
                decoding="async"
                style={{ animationDuration: `${3.4 + (i % 4) * 0.4}s`, animationDelay: `${-i * 0.7}s` }}
              />
            </figure>
          ))}
        </div>

        {/* Cierre */}
        <div className="bienvenida-outro" ref={outroRef}>
          <video
            ref={videoRef}
            className="outro-video"
            src="/videos/video-1.mp4"
            preload="metadata"
            muted
            loop
            playsInline
          />
          <p className="overline">110 años</p>
          <h2>Y esto recién empieza</h2>
          <Link href="/historia" className="ed-btn ed-btn-gold">
            Conocé nuestra historia
          </Link>
        </div>

        {/* Progreso */}
        <div className="bienvenida-ui">
          <div className="bienvenida-barra">
            <span ref={barRef} />
          </div>
          <p className="bienvenida-count">
            <span ref={countRef}>01</span> / {String(total).padStart(2, '0')}
          </p>
        </div>
      </div>
    </section>
  )
}
