'use client'

import { useState } from 'react'
import ImageSlider from '@/components/ImageSlider'
import ContactModal from '@/components/ContactModal'
import { estiloFoto, linkWhatsApp, type Encargado, type FotoPoli } from '@/lib/polideportivo'

type Disciplina = {
  clave: string
  titulo: string
  Tag: 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
  itemClass: string
  boxClass: string
  imagenes: { src: string; alt: string }[]
}

const DISCIPLINAS: Disciplina[] = [
  {
    clave: 'futbol', titulo: 'Futbol Masculino y Femenino', Tag: 'h2', itemClass: 'slider-item', boxClass: 'polideportivo-box',
    imagenes: [
      { src: '/images/futbol.jpg', alt: 'Futbol Masculino' },
      { src: '/images/futbol2.jpg', alt: 'Futbol Masculino' },
      { src: '/images/femenino.webp', alt: 'Futbol Femenino' },
      { src: '/images/femenino2.webp', alt: 'Futbol Femenino' },
    ],
  },
  {
    clave: 'escuela', titulo: 'Escuela de Futbol', Tag: 'h3', itemClass: 'slider-inferiores', boxClass: 'inferiores-box',
    imagenes: [
      { src: '/images/inferiores3.jpg', alt: 'Escuela de Futbol' },
      { src: '/images/inferiores4.jpg', alt: 'Escuela de Futbol' },
      { src: '/images/inferiores.jpg', alt: 'Escuela de Futbol' },
      { src: '/images/inferiores2.jpg', alt: 'Escuela de Futbol' },
    ],
  },
  {
    clave: 'voley', titulo: 'Voley', Tag: 'h4', itemClass: 'slider-voley', boxClass: 'voley-box',
    imagenes: [
      { src: '/images/voley1.jpg', alt: 'Voley' },
      { src: '/images/voley2.jpg', alt: 'Voley' },
      { src: '/images/voley3.jpg', alt: 'Voley' },
      { src: '/images/voley4.jpg', alt: 'Voley' },
    ],
  },
  {
    clave: 'hockey', titulo: 'Hockey', Tag: 'h5', itemClass: 'slider-hockey', boxClass: 'hockey-box',
    imagenes: [
      { src: '/images/hockey1.jpg', alt: 'Hockey' },
      { src: '/images/hockey2.jpg', alt: 'Hockey' },
      { src: '/images/hockey3.jpg', alt: 'Hockey' },
      { src: '/images/hockey4.jpg', alt: 'Hockey' },
    ],
  },
  {
    clave: 'futsal', titulo: 'Futsal', Tag: 'h6', itemClass: 'slider-futsal', boxClass: 'futsal-box',
    imagenes: [
      { src: '/images/futsal.jpg', alt: 'Futsal' },
      { src: '/images/futsal2.jpg', alt: 'Futsal' },
      { src: '/images/futsal3.jpg', alt: 'Futsal' },
      { src: '/images/futsal4.jpg', alt: 'Futsal' },
    ],
  },
]

// Disciplinas del polideportivo, cada una con botón para escribirle al encargado.
// Las fotos salen del panel con su encuadre; si la tabla no responde (fotos null) quedan las de siempre.
export default function DisciplinasPolideportivo({ encargados, fotos }: { encargados: Encargado[]; fotos: FotoPoli[] | null }) {
  const [asunto, setAsunto] = useState<string | null>(null)

  return (
    <>
      {DISCIPLINAS.map(({ clave, titulo, Tag, itemClass, boxClass, imagenes }) => {
        const deDisciplina = fotos
          ? fotos.filter(f => f.disciplina === clave).map(f => ({ src: f.url, alt: titulo, style: estiloFoto(f) }))
          : imagenes
        return (
          <div key={titulo} className="poli-disciplina">
            <Tag>{titulo}</Tag>
            {deDisciplina.length > 0 && <ImageSlider itemClass={itemClass} boxClass={boxClass} imagenes={deDisciplina} />}
            <div className="poli-contacto">
              <BotonEncargado encargado={encargados.find(e => e.clave === clave)} asunto={titulo} onEmail={() => setAsunto(titulo)} />
            </div>
          </div>
        )
      })}
      <ContactModal abierto={asunto !== null} asunto={asunto ?? undefined} onCerrar={() => setAsunto(null)} />
    </>
  )
}

// WhatsApp del encargado; si no tiene teléfono cargado, queda el formulario por email.
export function BotonEncargado({ encargado, asunto, onEmail }: { encargado?: Encargado; asunto: string; onEmail: () => void }) {
  if (!encargado?.telefono) {
    return <button type="button" className="ed-link" onClick={onEmail}>Contactar al encargado</button>
  }
  return (
    <a className="ed-link" href={linkWhatsApp(encargado, asunto)} target="_blank" rel="noopener noreferrer">
      Escribile a {encargado.nombre.split(' ')[0]} por WhatsApp
    </a>
  )
}
