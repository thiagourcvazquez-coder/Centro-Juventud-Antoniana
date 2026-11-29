import Link from 'next/link'
import type { Noticia } from '@/lib/types'
import NoticiaCard from '@/components/noticias/NoticiaCard'

export default function ActualidadAntoniana({ noticias }: { noticias: Noticia[] }) {
  const [destacada, ...resto] = noticias

  return (
    <section className="nt-home" aria-labelledby="actualidad-titulo">
      <div className="nt-home-top" data-rv>
        <div>
          <p className="ed-eyebrow">Noticias</p>
          <h2 id="actualidad-titulo" className="ed-titulo">
            Actualidad <span className="ed-serif ed-celeste">Antoniana</span>
          </h2>
        </div>
        <Link href="/noticias" className="ed-btn ed-btn-sm">
          Ver todas las noticias <span aria-hidden>→</span>
        </Link>
      </div>

      {destacada ? (
        <div className="nt-home-grid">
          <NoticiaCard n={destacada} grande />
          {resto.length > 0 && (
            <div className="nt-home-resto">
              {resto.slice(0, 4).map(n => <NoticiaCard key={n.id} n={n} />)}
            </div>
          )}
        </div>
      ) : (
        <p className="nt-vacio">Muy pronto, las novedades del club en este espacio.</p>
      )}
    </section>
  )
}
