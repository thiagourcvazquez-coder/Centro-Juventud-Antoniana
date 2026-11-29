import Link from 'next/link'
import type { CategoriaSocio } from '@/lib/types'
import { fmtPesos } from '@/lib/contenido'
import { GLOBALFAN_REGISTRO } from '@/lib/globalfan'

// Bloque de membresía en la home: cuotas vigentes y acceso al alta.
export default function HaceteSocio({ categorias }: { categorias: CategoriaSocio[] }) {
  return (
    <section className="hs" aria-labelledby="hs-titulo">
      <div className="hs-copy" data-rv>
        <p className="ed-eyebrow">Socios</p>
        <h2 id="hs-titulo" className="ed-titulo">
          Hacete <span className="ed-serif ed-celeste">socio</span>
        </h2>
        <p className="hs-p">Sumate a la familia antoniana: prioridad en entradas, descuentos y voz en la vida del club.</p>
        <div className="hs-ctas">
          <a href={GLOBALFAN_REGISTRO} target="_blank" rel="noopener noreferrer" className="ed-btn ed-btn-gold">
            Asociate ahora
          </a>
          <Link href="/socios" className="ed-link">Todos los planes</Link>
        </div>
      </div>
      <ul className="hs-cuotas" data-rv>
        {categorias.map(c => (
          <li key={c.id}>
            <span>{c.nombre}</span>
            <b>{fmtPesos(c.precio_mensual)}<small> / mes</small></b>
          </li>
        ))}
      </ul>
    </section>
  )
}
