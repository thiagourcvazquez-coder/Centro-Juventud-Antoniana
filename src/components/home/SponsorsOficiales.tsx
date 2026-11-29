'use client'

import { useState } from 'react'
import ContactModal from '@/components/ContactModal'

const GRUPOS = [
  { titulo: 'Sponsor Técnico Oficial', marcas: [{ n: 'Fiume Sport', logo: '/images/sponsors/fiume.png' }] },
  {
    titulo: 'Main Sponsors',
    marcas: [
      { n: 'Cerveza Salta', logo: '/images/sponsors/cerveza-salta.png', oscuro: true },
      { n: 'Banco Macro', logo: '/images/sponsors/macro.svg' },
    ],
  },
]

export default function SponsorsOficiales() {
  const [modal, setModal] = useState(false)

  return (
    <section className="sp" aria-labelledby="sponsors-titulo">
      <p className="ed-eyebrow" id="sponsors-titulo">Sponsors oficiales</p>
      <div className="sp-grupos">
        {GRUPOS.map(g => (
          <div key={g.titulo} className="sp-grupo">
            <h3>{g.titulo}</h3>
            <ul>
              {g.marcas.map(m => (
                <li key={m.n} className={'oscuro' in m ? 'sp-marca sp-oscuro' : 'sp-marca'}>
                  <img src={m.logo} alt={m.n} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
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
