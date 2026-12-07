import type { Noticia } from '@/lib/types'
import NoticiaCard from './NoticiaCard'

// Noticias propias de una sección (rama de fútbol o socios), cargadas desde el admin con esa categoría.
export default function NoticiasSeccion({ titulo, noticias }: { titulo: string; noticias: Noticia[] }) {
  return (
    <section className="nt-seccion" aria-label={`Noticias de ${titulo}`}>
      <h2 className="ed-titulo nt-seccion-titulo">
        Noticias <span className="ed-serif ed-celeste">{titulo}</span>
      </h2>
      <div className="nt-lista">
        {noticias.map(n => <NoticiaCard key={n.id} n={n} />)}
      </div>
    </section>
  )
}
