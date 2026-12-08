import Link from 'next/link'
import type { Noticia } from '@/lib/types'
import NoticiaCard from '@/components/noticias/NoticiaCard'
import { fmtFecha } from '@/lib/contenido'

function NoticiaFila({ n }: { n: Noticia }) {
  return (
    <Link href={`/noticias/${n.slug}`} className="nt-fila">
      <img src={n.imagen_url || '/images/hinchada-lerma.jpg'} alt="" loading="lazy" decoding="async" />
      <div>
        <time className="nt-fecha" dateTime={n.fecha_publicacion}>{fmtFecha(n.fecha_publicacion)}</time>
        <h3 className="nt-fila-titulo">{n.titulo}</h3>
      </div>
    </Link>
  )
}

export default function ActualidadAntoniana({ noticias }: { noticias: Noticia[] }) {
  const [destacada, ...resto] = noticias

  return (
    <section className="nt-home" aria-labelledby="actualidad-titulo">
      <div className="nt-home-top" data-rv>
        <div>
          <p className="nt-chip">Actualidad</p>
          <h2 id="actualidad-titulo" className="ed-titulo">
            Últimas <span className="ed-celeste">noticias</span>
          </h2>
        </div>
        <Link href="/noticias" className="ed-link">Todas las noticias</Link>
      </div>

      {destacada ? (
        <div className="nt-home-grid">
          <NoticiaCard n={destacada} grande />
          {resto.length > 0 && (
            <div className="nt-home-resto">
              {/* Se muestran 3, 4 o 5 según el ancho de pantalla (editorial.css). */}
              {resto.slice(0, 5).map(n => <NoticiaFila key={n.id} n={n} />)}
            </div>
          )}
        </div>
      ) : (
        <p className="nt-vacio">Muy pronto, las novedades del club en este espacio.</p>
      )}
    </section>
  )
}
