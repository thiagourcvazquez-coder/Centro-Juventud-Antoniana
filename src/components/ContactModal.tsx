'use client'

import { useEffect, useRef, useState } from 'react'
import { useToast } from '@/context/ToastContext'

export default function ContactModal({
  abierto,
  onCerrar,
  asunto,
}: {
  abierto: boolean
  onCerrar: () => void
  asunto?: string
}) {
  const { mostrarToast } = useToast()
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState('')
  const abiertoEn = useRef(0)

  useEffect(() => {
    if (abierto) {
      abiertoEn.current = Date.now()
      setError('')
    }
  }, [abierto])

  // Con el formulario abierto la página de atrás no se mueve (clase y no style, para no pisar el bloqueo del menú).
  useEffect(() => {
    if (!abierto) return
    document.body.classList.add('modal-abierto')
    return () => document.body.classList.remove('modal-abierto')
  }, [abierto])

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (enviando) return
    const form = e.currentTarget
    const datos = new FormData(form)
    setEnviando(true)
    setError('')
    try {
      const res = await fetch('/api/contacto', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre: datos.get('nombre'),
          email: datos.get('email'),
          telefono: datos.get('telefono') || undefined,
          mensaje: datos.get('mensaje'),
          asunto,
          sitio: datos.get('sitio') || undefined,
          t: Date.now() - abiertoEn.current,
        }),
      })
      const r = await res.json().catch(() => ({ ok: false }))
      if (!r.ok) throw new Error(r.error || 'No pudimos enviar tu consulta. Probá de nuevo.')
      form.reset()
      mostrarToast('Mensaje enviado correctamente')
      onCerrar()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No pudimos enviar tu consulta. Probá de nuevo.')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div
      className={`modal-overlay${abierto ? ' abierto' : ''}`}
      onClick={e => {
        if (e.target === e.currentTarget) onCerrar()
      }}
    >
      <div className="modal-box">
        <h2>{asunto ? `Contacto: ${asunto}` : '¡Contactate con nosotros!'}</h2>
        <form onSubmit={enviar}>
          <label>
            Nombre
            <input type="text" name="nombre" placeholder="Tu nombre" required minLength={2} maxLength={80} />
          </label>
          <label>
            Correo Electrónico
            <input type="email" name="email" placeholder="Tu correo electrónico" required maxLength={120} />
          </label>
          <label>
            <span>Teléfono <span className="opcional">(opcional)</span></span>
            <input type="tel" name="telefono" placeholder="Ej: 387 1234567" maxLength={30} autoComplete="tel" inputMode="tel" />
          </label>
          <label>
            Mensaje
            <textarea name="mensaje" placeholder="Escribí tu mensaje" required minLength={5} maxLength={3000} />
          </label>
          {/* Campo trampa para bots: oculto para personas y lectores de pantalla */}
          <input type="text" name="sitio" tabIndex={-1} autoComplete="off" aria-hidden="true" className="campo-trampa" />
          {error && <p className="form-error" role="alert">{error}</p>}
          <button type="submit" className="btn-enviar" disabled={enviando}>
            {enviando ? 'Enviando' : 'Enviar'}
          </button>
        </form>
        <button className="btn-cerrar-modal" onClick={onCerrar}>
          Cerrar
        </button>
      </div>
    </div>
  )
}
