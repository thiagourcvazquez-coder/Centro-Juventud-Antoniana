import { getNoticias } from '@/lib/contenido'
import NoticiaCard from '@/components/noticias/NoticiaCard'
import SponsorsOficiales from '@/components/home/SponsorsOficiales'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Noticias | Centro Juventud Antoniana',
  description: 'Actualidad institucional, deportiva y social del Centro Juventud Antoniana.',
}

export default async function NoticiasPage() {
  const noticias = await getNoticias()

  return (
    <main className="pg">
      <header className="pg-head">
        <p className="ed-eyebrow">Noticias</p>
        <h1 className="ed-titulo">Actualidad <span className="ed-serif ed-celeste">Antoniana</span></h1>
      </header>
      {noticias.length ? (
        <div className="nt-lista">
          {noticias.map(n => <NoticiaCard key={n.id} n={n} />)}
        </div>
      ) : (
        <p className="nt-vacio">Todavía no hay noticias publicadas.</p>
      )}
      <SponsorsOficiales />
    </main>
  )
}
