import { notFound } from 'next/navigation'
import { DISCIPLINAS_POLI } from '@/lib/polideportivo'
import { getEncargados, getNoticias } from '@/lib/contenido'
import NoticiasSeccion from '@/components/noticias/NoticiasSeccion'
import ContactoEncargado from '@/components/ContactoEncargado'

type Props = { params: Promise<{ disciplina: string }> }

const buscar = (slug: string) => DISCIPLINAS_POLI.find(d => d.slug === slug)

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: Props) {
  const d = buscar((await params).disciplina)
  return { title: `${d?.label ?? 'Polideportivo'} | Centro Juventud Antoniana`, description: d?.bajada }
}

export default async function DisciplinaPage({ params }: Props) {
  const d = buscar((await params).disciplina)
  if (!d) notFound()

  // La categoría de la noticia en el admin coincide con el nombre de la disciplina.
  const [noticias, encargados] = await Promise.all([getNoticias(12, d.label), getEncargados()])

  return (
    <main className="pg">
      <header className="pg-head">
        <p className="ed-eyebrow">Polideportivo</p>
        <h1 className="ed-titulo">{d.label}</h1>
        <p className="pg-bajada">{d.bajada}</p>
        <div className="poli-contacto">
          <ContactoEncargado encargado={encargados.find(e => e.clave === d.slug)} asunto={d.label} />
        </div>
      </header>
      <img className="fb-img" src={d.img} alt={d.label} />
      {noticias.length > 0 ? (
        <NoticiasSeccion titulo={d.label} noticias={noticias} />
      ) : (
        <p className="nt-vacio">Pronto vas a encontrar acá las noticias de {d.label}.</p>
      )}
    </main>
  )
}
