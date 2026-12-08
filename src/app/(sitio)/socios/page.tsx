import Link from 'next/link'
import { fmtPesos, getCategoriasSocios, getNoticias } from '@/lib/contenido'
import NoticiasSeccion from '@/components/noticias/NoticiasSeccion'
import { GLOBALFAN_REGISTRO } from '@/lib/globalfan'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Socios | Centro Juventud Antoniana',
  description: 'Categorías de socios, cuotas y beneficios. Asociate online en Globalfan.',
}

const COMPARATIVA: [string, string, string][] = [
  ['Acceso al Estadio Fray Honorato Pistoia', 'Incluido / Preferencial', 'Entrada general'],
  ['Prioridad en la compra y canje de entradas', 'Prioridad exclusiva', 'Sujeto a remanente'],
  ['Descuentos en la tienda oficial del club', 'Precios diferenciales / Descuentos', 'Precio de lista'],
  ['Descuento en Comercios Adheridos (+25 locales)', 'Hasta 20% OFF', 'No disponible'],
  ['Acceso a instalaciones y Polideportivo', 'Tarifa bonificada', 'Tarifa plena'],
  ['Participación en sorteos y experiencias', 'Sí', 'No'],
  ['Voto en asambleas (según antigüedad)', 'Sí', 'No'],
]

function CtaGlobalfan() {
  return (
    <a href={GLOBALFAN_REGISTRO} target="_blank" rel="noopener noreferrer" className="ed-btn ed-btn-gold">
      Asociate online en Globalfan
    </a>
  )
}

export default async function SociosPage() {
  const [categorias, noticias] = await Promise.all([getCategoriasSocios(), getNoticias(12, 'Socios')])

  return (
    <main className="pg">
      <header className="pg-head">
        <p className="ed-eyebrow">Socios</p>
        <h1 className="ed-titulo">Hacete <span className="ed-serif ed-celeste">socio</span> del Santo</h1>
        <p className="pg-bajada">Sumate a la comunidad antoniana. El alta se hace online en Globalfan.</p>
        <CtaGlobalfan />
      </header>

      <section className="so-cats" aria-label="Categorías de socios">
        {categorias.map(c => (
          <article key={c.id} className="so-cat">
            <div className="so-cat-top">
              <h2>{c.nombre}</h2>
            </div>
            <p className="so-precio">
              {fmtPesos(c.precio_mensual)} <small>/ mes</small>
            </p>
            {c.descripcion && <p className="so-desc">{c.descripcion}</p>}
            <ul>
              {c.beneficios.map(b => <li key={b}>{b}</li>)}
            </ul>
          </article>
        ))}
      </section>
      <div className="so-nota">
        <p>Derechos, obligaciones y categorías de socio según el estatuto del club.</p>
        <Link href="/estatuto" className="ed-btn">Leer el estatuto</Link>
      </div>

      {noticias.length > 0 && <NoticiasSeccion titulo="para socios" noticias={noticias} />}

      <section className="so-comp" aria-labelledby="comp-titulo">
        <h2 id="comp-titulo" className="ed-titulo">Socio vs. <span className="ed-serif ed-celeste">no socio</span></h2>
        <div className="so-tabla-wrap">
          <table className="so-tabla">
            <thead>
              <tr><th scope="col">Beneficio</th><th scope="col">Socio CJA</th><th scope="col">No Socio</th></tr>
            </thead>
            <tbody>
              {COMPARATIVA.map(([b, si, no]) => (
                <tr key={b}><th scope="row">{b}</th><td data-label="Socio CJA"><b>{si}</b></td><td data-label="No socio">{no}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="so-final">
        <CtaGlobalfan />
      </div>
    </main>
  )
}
