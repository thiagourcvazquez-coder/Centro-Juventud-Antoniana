import EstatutoVisor from '@/components/EstatutoVisor'

export const metadata = {
  title: 'Estatuto | Centro Juventud Antoniana',
  description: 'Estatuto social del Centro Juventud Antoniana, reformado en 2025 y aprobado por la Inspección General de Personas Jurídicas de Salta en 2026.',
}

export default function EstatutoPage() {
  return (
    <main className="pg">
      <header className="pg-head">
        <p className="ed-eyebrow">Institucional</p>
        <h1 className="ed-titulo">Estatuto <span className="ed-serif ed-celeste">social</span></h1>
        <p className="pg-bajada">
          Reforma aprobada en la Asamblea Extraordinaria del 12 de diciembre de 2025 y por la Inspección
          General de Personas Jurídicas de Salta el 8 de junio de 2026.
        </p>
      </header>
      <EstatutoVisor />
    </main>
  )
}
