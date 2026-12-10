import { NextResponse } from 'next/server'
import { z } from 'zod'
import { createAdminClient } from '@/lib/supabase/admin'
import { asuntoEmail, htmlEmail, textoEmail } from '@/lib/emailConsulta'

// Formulario de contacto: valida, filtra spam, guarda en `consultas` y avisa por email (Resend).
// El guardado en Supabase es la fuente de verdad: si el email falla, la consulta igual queda en el admin.

const Consulta = z.object({
  nombre: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(120),
  telefono: z.string().trim().max(30).regex(/^[0-9+()\-\s]*$/).optional(),
  mensaje: z.string().trim().min(5).max(3000),
  asunto: z.string().trim().max(80).optional(),
  sitio: z.string().max(500).optional(), // campo trampa: los humanos no lo ven
  t: z.number().int().optional(), // ms desde que se abrió el formulario
})

const MIN_MS = 3000 // nadie escribe una consulta en menos de 3 segundos
const MAX_LINKS = 2
const VENTANA_MS = 10 * 60 * 1000
const MAX_POR_VENTANA = 5

// shortcut: límite por IP en memoria de cada instancia; pasar a Supabase/KV si hay abuso real.
const envios = new Map<string, number[]>()

function limitado(ip: string) {
  const ahora = Date.now()
  // Que el mapa no crezca sin límite si llegan muchas IPs distintas.
  if (envios.size > 5000) for (const [k, v] of envios) if (!v.some(t => ahora - t < VENTANA_MS)) envios.delete(k)
  const lista = (envios.get(ip) ?? []).filter(t => ahora - t < VENTANA_MS)
  lista.push(ahora)
  envios.set(ip, lista)
  return lista.length > MAX_POR_VENTANA
}

async function enviarEmail(c: z.infer<typeof Consulta>) {
  const key = process.env.RESEND_API_KEY
  const destino = process.env.CONTACTO_EMAIL
  if (!key || !destino) return false
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: process.env.CONTACTO_FROM ?? 'Centro Juventud Antoniana <onboarding@resend.dev>',
      to: [destino],
      reply_to: c.email,
      subject: asuntoEmail(c),
      html: htmlEmail(c),
      text: textoEmail(c),
    }),
    signal: AbortSignal.timeout(8000),
  })
  if (!res.ok) console.error('[contacto] Resend respondió', res.status, await res.text())
  return res.ok
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null)
  const parsed = Consulta.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: 'Revisá los datos del formulario.' }, { status: 400 })
  }
  const c = parsed.data

  // Bots: campo trampa completo o envío instantáneo. Respondemos ok para no darles pistas.
  if (c.sitio || (c.t !== undefined && c.t < MIN_MS)) return NextResponse.json({ ok: true })

  if ((c.mensaje.match(/https?:\/\/|www\./gi) ?? []).length > MAX_LINKS) {
    return NextResponse.json({ ok: false, error: 'El mensaje tiene demasiados links.' }, { status: 400 })
  }

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'desconocida'
  if (limitado(ip)) {
    return NextResponse.json({ ok: false, error: 'Demasiados envíos seguidos. Probá en unos minutos.' }, { status: 429 })
  }

  const sb = createAdminClient()
  const { data, error } = await sb
    .from('consultas')
    .insert({ nombre: c.nombre, email: c.email, telefono: c.telefono || null, mensaje: c.mensaje, asunto: c.asunto || null })
    .select('id')
    .single()
  if (error) {
    console.error('[contacto] no se pudo guardar:', error)
    return NextResponse.json({ ok: false, error: 'No pudimos enviar tu consulta. Probá de nuevo.' }, { status: 500 })
  }

  const enviado = await enviarEmail(c).catch(err => {
    console.error('[contacto] email falló:', err)
    return false
  })
  if (enviado) await sb.from('consultas').update({ email_enviado: true }).eq('id', data.id)

  return NextResponse.json({ ok: true })
}
