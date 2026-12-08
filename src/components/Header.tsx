'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import ContactModal from './ContactModal'
import { GLOBALFAN_TIENDA } from '@/lib/globalfan'
import { RAMAS_FUTBOL } from '@/lib/futbol'
import { DISCIPLINAS_POLI } from '@/lib/polideportivo'

type Sub = { href: string; label: string }
type Item = { href: string; label: string; img: string; externo?: boolean; sub?: Sub[] }

// Todo el polideportivo: las ramas del fútbol (el profesional está en Partidos), hockey, voley y el link a todas.
const SUB_POLI: Sub[] = [
  ...RAMAS_FUTBOL.filter(r => r.slug !== 'profesional').map(r => ({ href: `/futbol/${r.slug}`, label: r.label })),
  ...DISCIPLINAS_POLI.map(d => ({ href: `/polideportivo/${d.slug}`, label: d.label })),
  { href: '/polideportivo', label: 'Ver todas las disciplinas' },
]

const LINKS: Item[] = [
  { href: '/', label: 'Inicio', img: '/images/bienvenida/fray-tribuna-dia.jpg' },
  { href: '/noticias', label: 'Noticias', img: '/images/hinchada-lerma.jpg' },
  { href: '/partidos', label: 'Partidos', img: '/images/ascenso.jpg' },
  { href: '/socios', label: 'Socios', img: '/images/bienvenida/fray-somos-seremos.jpg' },
  { href: GLOBALFAN_TIENDA, label: 'Tienda del Santo', img: '/images/tienda/camiseta-oficial-juventud-antoniana-t-2026/4.webp', externo: true },
  { href: '/polideportivo', label: 'Polideportivo', img: '/images/futsal2.jpg', sub: SUB_POLI },
  { href: '/historia', label: 'Historia', img: '/images/plantel71.jpg' },
  { href: '/estatuto', label: 'Estatuto', img: '/estatuto/pagina-05.webp' },
]

const EXT = { target: '_blank', rel: 'noopener noreferrer' } as const

export default function Header() {
  const [menu, setMenu] = useState(false)
  const [modalAbierto, setModalAbierto] = useState(false)
  const [activo, setActivo] = useState(0)
  const [subAbierto, setSubAbierto] = useState<string | null>(null)

  useEffect(() => {
    document.body.style.overflow = menu ? 'hidden' : ''
    // Con el menú abierto el header queda arriba y se oculta el botón de WhatsApp (editorial.css).
    document.body.classList.toggle('menu-abierto', menu)
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setMenu(false)
    addEventListener('keydown', esc)
    return () => {
      document.body.style.overflow = ''
      document.body.classList.remove('menu-abierto')
      removeEventListener('keydown', esc)
    }
  }, [menu])

  const cerrar = () => { setMenu(false); setSubAbierto(null) }

  return (
    <>
      <header className="header">
        <Link href="/" className="logo" onClick={cerrar}>
          <img src="/images/escudo.png" alt="Escudo Juventud Antoniana" />
          <span>Juventud <em className="ed-serif">Antoniana</em></span>
        </Link>

        <nav className="nav-desk" aria-label="Principal">
          {LINKS.slice(1).map(l =>
            l.sub ? (
              <div key={l.href} className="nav-drop">
                <button type="button" className="nav-drop-btn" aria-haspopup="true">
                  {l.label} <span aria-hidden>▾</span>
                </button>
                <div className="nav-drop-menu">
                  {l.sub.map(r => (
                    <Link key={r.href} href={r.href}>{r.label}</Link>
                  ))}
                </div>
              </div>
            ) : l.externo ? (
              <a key={l.href} href={l.href} {...EXT}>{l.label}</a>
            ) : (
              <Link key={l.href} href={l.href}>{l.label}</Link>
            ),
          )}
          <button className="ed-btn ed-btn-sm" onClick={() => setModalAbierto(true)}>
            Contacto
          </button>
          <Link href="/socios" className="ed-btn ed-btn-sm ed-btn-gold nav-socio">Hacete socio</Link>
        </nav>

        <button
          className={`menu-btn${menu ? ' abierto' : ''}`}
          aria-label={menu ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={menu}
          onClick={() => setMenu(v => !v)}
        >
          <span>{menu ? 'Cerrar' : 'Menú'}</span>
          <i /><i />
        </button>
      </header>

      <div className={`menu-full${menu ? ' abierto' : ''}`} aria-hidden={!menu}>
        <ul>
          {LINKS.map((l, i) => {
            const props = {
              onMouseEnter: () => setActivo(i),
              tabIndex: menu ? 0 : -1,
              className: i === activo ? 'on' : '',
            }
            const contenido = (
              <>
                <small>{String(i + 1).padStart(2, '0')}</small>
                {l.label}
                {l.sub && <span aria-hidden>{subAbierto === l.href ? ' −' : ' +'}</span>}
              </>
            )
            return (
              <li key={l.href} style={{ transitionDelay: menu ? `${120 + i * 55}ms` : '0ms' }}>
                {l.sub ? (
                  <>
                    <a
                      href={l.href}
                      {...props}
                      aria-expanded={subAbierto === l.href}
                      onClick={e => {
                        e.preventDefault()
                        const abrir = subAbierto !== l.href
                        setSubAbierto(abrir ? l.href : null)
                        // Si el submenú queda abajo de la pantalla, se desliza para mostrarlo.
                        const li = e.currentTarget.parentElement
                        if (abrir) requestAnimationFrame(() => li?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }))
                      }}
                    >
                      {contenido}
                    </a>
                    {subAbierto === l.href && (
                      <div className="menu-sub">
                        {l.sub.map(r => (
                          <Link key={r.href} href={r.href} onClick={cerrar} tabIndex={menu ? 0 : -1}>
                            {r.label}
                          </Link>
                        ))}
                      </div>
                    )}
                  </>
                ) : l.externo ? (
                  <a href={l.href} {...EXT} {...props} onClick={cerrar}>{contenido}</a>
                ) : (
                  <Link href={l.href} {...props} onClick={cerrar}>{contenido}</Link>
                )}
              </li>
            )
          })}
        </ul>
        <div className="menu-prev" aria-hidden>
          {LINKS.map((l, i) => (
            <img key={l.href} src={l.img} alt="" className={i === activo ? 'on' : ''} />
          ))}
        </div>
        <button
          className="ed-btn menu-cta"
          tabIndex={menu ? 0 : -1}
          onClick={() => { cerrar(); setModalAbierto(true) }}
        >
          Contacto
        </button>
      </div>

      <ContactModal abierto={modalAbierto} onCerrar={() => setModalAbierto(false)} />
    </>
  )
}
