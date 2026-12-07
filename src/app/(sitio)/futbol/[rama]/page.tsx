import { notFound } from 'next/navigation'
import { getStatsData } from '@/lib/stats'
import PartidosView from '@/components/partidos/PartidosView'
import BotonEntradas from '@/components/BotonEntradas'
import { RAMAS_FUTBOL } from '@/lib/futbol'
import { getNoticias } from '@/lib/contenido'
import NoticiasSeccion from '@/components/noticias/NoticiasSeccion'

type Props = { params: Promise<{ rama: string }> }

const buscar = (slug: string) => RAMAS_FUTBOL.find(r => r.slug === slug)

// Profesional muestra resultados en vivo.
export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: Props) {
  const r = buscar((await params).rama)
  return { title: `${r?.label ?? 'Fútbol'} | Centro Juventud Antoniana`, description: r?.bajada }
}

export default async function FutbolPage({ params }: Props) {
  const r = buscar((await params).rama)
  if (!r) notFound()

  // La categoría de la noticia en el admin coincide con el nombre de la rama.
  const noticias = await getNoticias(12, r.label)

  // Fútbol Profesional reutiliza la vista de /partidos (Federal A).
  if (r.slug === 'profesional') {
    const data = await getStatsData()
    return (
      <>
        <BotonEntradas />
        <PartidosView data={data} />
        {noticias.length > 0 && (
          <section className="pg pg-continua">
            <NoticiasSeccion titulo={r.label} noticias={noticias} />
          </section>
        )}
      </>
    )
  }

  return (
    <main className="pg">
      <header className="pg-head">
        <p className="ed-eyebrow">Fútbol</p>
        <h1 className="ed-titulo">{r.label}</h1>
        <p className="pg-bajada">{r.bajada}</p>
      </header>
      <img className="fb-img" src={r.img} alt={r.label} />
      {noticias.length > 0 ? (
        <NoticiasSeccion titulo={r.label} noticias={noticias} />
      ) : (
        <p className="nt-vacio">Pronto vas a encontrar acá noticias, plantel y competencia de {r.label}.</p>
      )}
    </main>
  )
}
