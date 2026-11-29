import Link from 'next/link'
import type { Noticia } from '@/lib/types'
import { fmtFecha } from '@/lib/contenido'

export default function NoticiaCard({ n, grande = false }: { n: Noticia; grande?: boolean }) {
  return (
    <Link href={`/noticias/${n.slug}`} className={`nt-card${grande ? ' nt-card-grande' : ''}`}>
      <div className="nt-img">
        <img src={n.imagen_url || '/images/hinchada-lerma.jpg'} alt="" loading={grande ? 'eager' : 'lazy'} />
        <span className="nt-badge">{n.categoria}</span>
      </div>
      <div className="nt-cuerpo">
        <time className="nt-fecha" dateTime={n.fecha_publicacion}>{fmtFecha(n.fecha_publicacion)}</time>
        <h3 className="nt-titulo">{n.titulo}</h3>
        {n.bajada && <p className="nt-bajada">{n.bajada}</p>}
      </div>
    </Link>
  )
}
