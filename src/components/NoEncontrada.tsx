import Link from 'next/link'

// Contenido de la página 404, con el estilo de las páginas internas.
export default function NoEncontrada() {
  return (
    <main className="pg pg-404">
      <header className="pg-head">
        <p className="ed-eyebrow">Error 404</p>
        <h1 className="ed-titulo">
          Esta página <span className="ed-serif ed-celeste">no existe</span>
        </h1>
        <p className="pg-bajada">Puede que el enlace esté mal escrito o que la página se haya movido.</p>
        <Link href="/" className="ed-btn">Volver al inicio</Link>
      </header>
    </main>
  )
}
