'use client'

import { useState } from 'react'
import ContactModal from '@/components/ContactModal'
import { BotonEncargado } from '@/components/DisciplinasPolideportivo'
import type { Encargado } from '@/lib/polideportivo'

// Botón suelto (páginas de disciplina): WhatsApp del encargado o, si no hay teléfono, el formulario.
export default function ContactoEncargado({ encargado, asunto }: { encargado?: Encargado; asunto: string }) {
  const [abierto, setAbierto] = useState(false)
  return (
    <>
      <BotonEncargado encargado={encargado} asunto={asunto} onEmail={() => setAbierto(true)} />
      <ContactModal abierto={abierto} asunto={asunto} onCerrar={() => setAbierto(false)} />
    </>
  )
}
