'use client'

import { useState } from 'react'
import ContactModal from '@/components/ContactModal'

// shortcut: sponsors como texto; reemplazar por logos cuando marketing pase los archivos.
const GRUPOS = [
  { titulo: 'Sponsor Técnico Oficial', marcas: ['Fiume Sport'], grande: true },
  { titulo: 'Main Sponsors', marcas: ['Cerveza Salta', 'Banco Macro'], grande: true },
  { titulo: 'Sponsors Institucionales y Acompañantes', marcas: ['Comercios adheridos del club'], grande: false },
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
                <li key={m} className={g.grande ? 'sp-marca sp-grande' : 'sp-marca'}>{m}</li>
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
