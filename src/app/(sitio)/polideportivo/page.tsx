import type { Metadata } from 'next'
import DisciplinasPolideportivo from '@/components/DisciplinasPolideportivo'

export const metadata: Metadata = {
  title: 'Polideportivo - Centro Juventud Antoniana',
}

export default function PolideportivoPage() {
  return (
    <section id="polideportivo" className="section">
      <h1>Nuestras Disciplinas</h1>
      <div className="polideportivo-contenido">
        <DisciplinasPolideportivo />
      </div>
    </section>
  )
}
