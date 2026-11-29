'use client'

import { useState } from 'react'
import ContactModal from '@/components/ContactModal'

const SPONSORS = [
  { n: 'Fiume Sport', rol: 'Sponsor técnico oficial', logo: '/images/sponsors/fiume.png' },
  { n: 'Cerveza Salta', rol: 'Main sponsor', logo: '/images/sponsors/cerveza-salta.png' },
  { n: 'Banco Macro', rol: 'Main sponsor', logo: '/images/sponsors/macro.svg' },
]

export default function SponsorsOficiales() {
  const [modal, setModal] = useState(false)

  return (
    <section className="sp" aria-labelledby="sponsors-titulo">
      <p className="ed-eyebrow sp-eyebrow">Sponsors oficiales</p>
      <h2 id="sponsors-titulo" className="sp-titulo">Nos <span className="ed-serif ed-celeste">acompañan</span></h2>
      <ul className="sp-franja">
        {SPONSORS.map(s => (
          <li key={s.n}>
            <img src={s.logo} alt={s.n} loading="lazy" />
            <span>{s.rol}</span>
          </li>
        ))}
      </ul>
      <p className="sp-cta">
        ¿Querés publicitar en Juventud Antoniana?{' '}
        <button type="button" className="ed-link" onClick={() => setModal(true)}>
          Contactar a marketing
        </button>
      </p>
      <ContactModal abierto={modal} onCerrar={() => setModal(false)} />
    </section>
  )
}
