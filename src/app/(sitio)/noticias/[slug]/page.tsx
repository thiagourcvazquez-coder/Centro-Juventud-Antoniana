import Link from 'next/link'
import { notFound } from 'next/navigation'
import { fmtFecha, getNoticia } from '@/lib/contenido'
import SponsorsOficiales from '@/components/home/SponsorsOficiales'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props) {
  const n = await getNoticia((await params).slug)
  return {
    title: n ? `${n.titulo} | Centro Juventud Antoniana` : 'Noticia | Centro Juventud Antoniana',
    description: n?.bajada ?? undefined,
  }
}

export default async function NoticiaPage({ params }: Props) {
  const n = await getNoticia((await params).slug)
  if (!n) notFound()

  return (
    <main className="pg">
      <article className="nt-art">
        <Link href="/noticias" className="ed-link">Volver a noticias</Link>
        <p className="nt-art-meta">
          <span className="nt-badge">{n.categoria}</span>
          <time dateTime={n.fecha_publicacion}>{fmtFecha(n.fecha_publicacion)}</time>
        </p>
        <h1 className="nt-art-titulo">{n.titulo}</h1>
        {n.bajada && <p className="nt-art-bajada">{n.bajada}</p>}
        {n.imagen_url && <img className="nt-art-img" src={n.imagen_url} alt="" />}
        <div className="nt-art-cuerpo">
          {n.contenido.split(/\n\s*\n/).map((p, i) => <p key={i}>{p}</p>)}
        </div>
      </article>
      <SponsorsOficiales />
    </main>
  )
}
