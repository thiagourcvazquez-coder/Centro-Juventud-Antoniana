import type { Metadata } from 'next'
import DisciplinasPolideportivo from '@/components/DisciplinasPolideportivo'
import { getEncargados, getFotosPoli } from '@/lib/contenido'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Polideportivo - Centro Juventud Antoniana',
}

export default async function PolideportivoPage() {
  const [encargados, fotos] = await Promise.all([getEncargados(), getFotosPoli()])
  return (
    <section id="polideportivo" className="section">
      <h1>Nuestras Disciplinas</h1>
      <div className="polideportivo-contenido">
        <DisciplinasPolideportivo encargados={encargados} fotos={fotos} />
      </div>
    </section>
  )
}
