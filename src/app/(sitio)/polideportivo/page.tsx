import type { Metadata } from 'next'
import DisciplinasPolideportivo from '@/components/DisciplinasPolideportivo'
import { getEncargados } from '@/lib/contenido'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Polideportivo - Centro Juventud Antoniana',
}

export default async function PolideportivoPage() {
  const encargados = await getEncargados()
  return (
    <section id="polideportivo" className="section">
      <h1>Nuestras Disciplinas</h1>
      <div className="polideportivo-contenido">
        <DisciplinasPolideportivo encargados={encargados} />
      </div>
    </section>
  )
}
