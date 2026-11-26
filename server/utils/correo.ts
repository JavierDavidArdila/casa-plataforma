import { CERTIFICADOS } from '#shared/utils/certificado'

// Correos transaccionales. Con el secreto RESEND_API_KEY salen por Resend (el dominio
// casacuidadoadistancia.com ya tiene sus registros DNS); sin él, se intenta el binding `EMAIL`
// de Cloudflare Email Service, que solo funciona si el dominio está habilitado allí.
// Si el envío falla, se registra en el log sin bloquear al usuario.
const REMITENTE = { email: 'casa@casacuidadoadistancia.com', name: 'C.A.S.A. — Del Cuidado a Distancia' }
const RESPONDER_A = 'fernando@ahorasoypapademispapas.com'

export interface EnvCorreo {
  EMAIL?: SendEmail
  RESEND_API_KEY?: string
}

interface Mensaje {
  to: string
  cc?: string
  replyTo: string
  subject: string
  html: string
  text: string
}

async function enviar(env: EnvCorreo, m: Mensaje) {
  if (env.RESEND_API_KEY) {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: `${REMITENTE.name} <${REMITENTE.email}>`,
        to: [m.to],
        cc: m.cc ? [m.cc] : undefined,
        reply_to: m.replyTo,
        subject: m.subject,
        html: m.html,
        text: m.text,
      }),
    })
    if (!r.ok) throw new Error(`Resend respondió ${r.status}: ${await r.text()}`)
    return
  }
  if (!env.EMAIL) throw new Error('No hay RESEND_API_KEY ni binding EMAIL')
  await env.EMAIL.send({ from: REMITENTE, ...m })
}

function escapar(texto: string) {
  return texto.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)
}

export async function enviarFelicitacionContenido(
  env: EnvCorreo,
  datos: { para: string; nombre: string; slug: string; sitioUrl: string }
): Promise<boolean> {
  const certificado = CERTIFICADOS[datos.slug]
  if (!certificado) return false

  const enlace = `${datos.sitioUrl.replace(/\/$/, '')}/certificado/${datos.slug}`
  const nombre = escapar(datos.nombre || 'Hola')
  const texto = [
    `¡FELICITACIONES, ${datos.nombre}!`,
    '',
    ...certificado.correo.flatMap((p) => [p, '']),
    certificado.siguiente,
    '',
    `Mira y descarga tu certificado: ${enlace}`,
    '',
    'Comenzaste la Primera Temporada.',
    'Esta es tu C.A.S.A.',
  ].join('\n')

  const html = `<!doctype html><html lang="es"><body style="margin:0;background:#f2f2f2;font-family:Arial,Helvetica,sans-serif;color:#494949">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f2f2f2;padding:30px 0"><tr><td align="center">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:20px;border:2px solid #ffb100">
<tr><td style="padding:30px 30px 10px;text-align:center">
<img src="${datos.sitioUrl.replace(/\/$/, '')}/images/brand/casa-logo.png" alt="C.A.S.A." width="200" style="width:200px;height:auto">
</td></tr>
<tr><td style="padding:10px 40px;text-align:center">
<p style="font-size:28px;font-weight:bold;color:#ffb100;margin:10px 0">¡FELICITACIONES, ${nombre}!</p>
${certificado.correo.map((p) => `<p style="font-size:16px;line-height:1.5;margin:10px 0">${escapar(p)}</p>`).join('\n')}
<p style="font-size:16px;line-height:1.5;margin:10px 0">${escapar(certificado.siguiente)}</p>
<p style="margin:25px 0"><a href="${enlace}" style="background:#ffb100;color:#ffffff;text-decoration:none;font-weight:bold;padding:14px 28px;border-radius:10px;display:inline-block">Ver mi certificado</a></p>
<p style="font-size:16px;font-weight:bold;margin:10px 0 0">Comenzaste la Primera Temporada.</p>
<p style="font-size:16px;font-weight:bold;color:#0078cc;margin:4px 0 30px">Esta es tu C.A.S.A.</p>
</td></tr>
</table>
<p style="font-size:12px;color:#8a8a8a;margin:15px 0">® Todos los derechos reservados por Cuidar es 360 SAS</p>
</td></tr></table></body></html>`

  try {
    await enviar(env, {
      to: datos.para,
      cc: RESPONDER_A,
      replyTo: RESPONDER_A,
      subject: `¡Felicitaciones! Terminaste ${certificado.pilar} en C.A.S.A.`,
      html,
      text: texto,
    })
    return true
  } catch (e) {
    console.error('No se pudo enviar el correo de felicitación:', e)
    return false
  }
}

export async function enviarRecuperacionClave(
  env: EnvCorreo,
  datos: { para: string; nombre: string; enlace: string; sitioUrl: string; usuario: string }
): Promise<boolean> {
  const nombre = escapar(datos.nombre || 'Hola')
  const texto = [
    `Hola, ${datos.nombre || ''}`.trim(),
    '',
    'Recibimos una solicitud para cambiar la contraseña de tu cuenta en C.A.S.A.',
    `Tu usuario para iniciar sesión es: ${datos.usuario}`,
    '',
    `Crea una contraseña nueva aquí (el enlace vence en 1 hora y sirve una sola vez): ${datos.enlace}`,
    '',
    'Si no fuiste tú, ignora este correo: tu contraseña actual sigue funcionando.',
    '',
    'Esta es tu C.A.S.A.',
  ].join('\n')

  const html = `<!doctype html><html lang="es"><body style="margin:0;background:#f2f2f2;font-family:Arial,Helvetica,sans-serif;color:#494949">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f2f2f2;padding:30px 0"><tr><td align="center">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:20px;border:2px solid #ffb100">
<tr><td style="padding:30px 30px 10px;text-align:center">
<img src="${datos.sitioUrl.replace(/\/$/, '')}/images/brand/casa-logo.png" alt="C.A.S.A." width="200" style="width:200px;height:auto">
</td></tr>
<tr><td style="padding:10px 40px;text-align:center">
<p style="font-size:22px;font-weight:bold;color:#0078cc;margin:10px 0">Hola, ${nombre}</p>
<p style="font-size:16px;line-height:1.5;margin:10px 0">Recibimos una solicitud para cambiar la contraseña de tu cuenta en C.A.S.A.</p>
<p style="font-size:16px;line-height:1.5;margin:10px 0">Tu usuario para iniciar sesión es: <strong>${escapar(datos.usuario)}</strong></p>
<p style="margin:25px 0"><a href="${datos.enlace}" style="background:#ffb100;color:#ffffff;text-decoration:none;font-weight:bold;padding:14px 28px;border-radius:10px;display:inline-block">Crear contraseña nueva</a></p>
<p style="font-size:14px;line-height:1.5;margin:10px 0">El enlace vence en 1 hora y sirve una sola vez.</p>
<p style="font-size:14px;line-height:1.5;margin:10px 0 30px">Si no fuiste tú, ignora este correo: tu contraseña actual sigue funcionando.</p>
</td></tr>
</table>
<p style="font-size:12px;color:#8a8a8a;margin:15px 0">® Todos los derechos reservados por Cuidar es 360 SAS</p>
</td></tr></table></body></html>`

  try {
    await enviar(env, {
      to: datos.para,
      replyTo: RESPONDER_A,
      subject: 'Cambia tu contraseña de C.A.S.A.',
      html,
      text: texto,
    })
    return true
  } catch (e) {
    console.error('No se pudo enviar el correo de recuperación de contraseña:', e)
    return false
  }
}
