// Email de aviso de nueva consulta. HTML con tablas y estilos en línea (lo que Gmail/Outlook respetan),
// versión de texto plano y sin trackers ni imágenes pesadas: ayuda a pasar los filtros de spam.

const SITIO = (process.env.NEXT_PUBLIC_SITE_URL || 'https://centro-juventud-antoniana.vercel.app').replace(/\/$/, '')

const esc = (s: string) =>
  s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

type Datos = { nombre: string; email: string; telefono?: string; mensaje: string; asunto?: string }

export function asuntoEmail(c: Datos) {
  return `Nueva consulta${c.asunto ? ` de ${c.asunto}` : ''} - ${c.nombre}`
}

export function textoEmail(c: Datos) {
  return [
    'Nueva consulta desde la web del Centro Juventud Antoniana',
    '',
    `Nombre: ${c.nombre}`,
    `Email: ${c.email}`,
    c.telefono ? `Teléfono: ${c.telefono}` : '',
    c.asunto ? `Asunto: ${c.asunto}` : '',
    '',
    c.mensaje,
    '',
    'Para responder, contestá este correo: la respuesta le llega directo a la persona.',
    `Todas las consultas: ${SITIO}/admin`,
  ].filter((l, i, a) => l !== '' || a[i - 1] !== '').join('\n')
}

export function htmlEmail(c: Datos) {
  const fila = (k: string, v: string) =>
    `<tr><td style="padding:6px 0;width:90px;font-size:13px;color:#5d7186;vertical-align:top">${k}</td><td style="padding:6px 0;font-size:15px;color:#0c3553;font-weight:bold">${v}</td></tr>`
  const fecha = new Date().toLocaleString('es-AR', { dateStyle: 'long', timeStyle: 'short', timeZone: 'America/Argentina/Salta' })

  return `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Nueva consulta</title></head>
<body style="margin:0;padding:0;background:#eef2f7;font-family:Arial,Helvetica,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#eef2f7;padding:28px 12px">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px;overflow:hidden">
  <tr><td style="background:#082337;padding:26px 28px" align="left">
    <table role="presentation" cellpadding="0" cellspacing="0"><tr>
      <td style="padding-right:14px"><img src="${SITIO}/images/escudo-email.png" width="52" height="52" alt="CJA" style="display:block;border:0"></td>
      <td><div style="font-size:18px;font-weight:bold;color:#ffffff;letter-spacing:1px">CENTRO JUVENTUD ANTONIANA</div>
      <div style="font-size:12px;color:#c8a174;letter-spacing:2px;margin-top:4px">NUEVA CONSULTA DESDE LA WEB</div></td>
    </tr></table>
  </td></tr>
  <tr><td style="height:4px;background:#2962FF;font-size:0;line-height:0">&nbsp;</td></tr>
  <tr><td style="padding:28px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
      ${fila('Nombre', esc(c.nombre))}
      ${fila('Email', `<a href="mailto:${esc(c.email)}" style="color:#2962FF;text-decoration:none">${esc(c.email)}</a>`)}
      ${c.telefono ? fila('Teléfono', `<a href="tel:${esc(c.telefono.replace(/[^0-9+]/g, ''))}" style="color:#2962FF;text-decoration:none">${esc(c.telefono)}</a>`) : ''}
      ${c.asunto ? fila('Asunto', esc(c.asunto)) : ''}
    </table>
    <div style="margin-top:20px;padding:18px 20px;background:#f4f7fb;border-radius:12px;font-size:15px;line-height:1.6;color:#0c3553">${esc(c.mensaje).replace(/\n/g, '<br>')}</div>
    <table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:24px"><tr>
      <td style="border-radius:999px;background:#2962FF"><a href="mailto:${esc(c.email)}?subject=${encodeURIComponent('Re: tu consulta al Centro Juventud Antoniana')}" style="display:inline-block;padding:13px 26px;font-size:14px;font-weight:bold;color:#ffffff;text-decoration:none">Responder a ${esc(c.nombre.split(' ')[0])}</a></td>
      <td style="width:10px"></td>
      <td style="border-radius:999px;background:#c8a174"><a href="${SITIO}/admin" style="display:inline-block;padding:13px 26px;font-size:14px;font-weight:bold;color:#082337;text-decoration:none">Ver en el panel</a></td>
    </tr></table>
  </td></tr>
  <tr><td style="padding:18px 28px;background:#f7f9fc;border-top:1px solid #e1e7ef;font-size:12px;line-height:1.6;color:#5d7186">
    Recibida el ${esc(fecha)} desde el formulario de contacto de ${esc(SITIO.replace(/^https?:\/\//, ''))}.<br>
    Si respondés este correo, la respuesta le llega directo a la persona.
  </td></tr>
</table>
</td></tr></table>
</body></html>`
}
