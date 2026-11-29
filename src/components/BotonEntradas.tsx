import { ENTRADAS_HABILITADAS, GLOBALFAN_ENTRADAS } from '@/lib/globalfan'

// Se muestra solo cuando ENTRADAS_HABILITADAS = true (inicio de competencia oficial).
export default function BotonEntradas() {
  if (!ENTRADAS_HABILITADAS) return null
  return (
    <div className="entradas-cta">
      <a href={GLOBALFAN_ENTRADAS} target="_blank" rel="noopener noreferrer" className="ed-btn ed-btn-gold">
        Comprar entradas en Globalfan <span aria-hidden="true">↗</span>
      </a>
    </div>
  )
}
