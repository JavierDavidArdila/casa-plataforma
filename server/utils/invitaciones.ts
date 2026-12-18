// Envía la invitación por correo a referidos y deja constancia en `referidos.invitado_en`
// (migrations/0012_invitacion_referidos.sql). La usan el formulario de referidos (envío automático)
// y /admin (botón "Enviar invitación").
import { enviarInvitacionReferido, type EnvCorreo } from './correo'

export interface ResultadoInvitaciones {
  enviadas: number
  fallidas: number
  omitidas: number
  errores: { id: number; email: string; error: string }[]
}

interface FilaReferido {
  id: number
  nombre: string
  email: string
  invitado_en: string | null
  refiere_nombre: string | null
  refiere_apellido: string | null
}

export async function invitarReferidos(
  env: EnvCorreo & { DB: D1Database },
  sitioUrl: string,
  ids: number[],
  opciones: { reenviar?: boolean } = {}
): Promise<ResultadoInvitaciones> {
  const r: ResultadoInvitaciones = { enviadas: 0, fallidas: 0, omitidas: 0, errores: [] }
  const unicos = [...new Set(ids.map(Number).filter((n) => Number.isInteger(n) && n > 0))].slice(0, 200)
  if (!unicos.length) return r

  const { results } = await env.DB.prepare(
    `SELECT r.id, r.nombre, r.email, r.invitado_en, u.nombre AS refiere_nombre, u.apellido AS refiere_apellido
     FROM referidos r LEFT JOIN usuarios u ON u.id = r.usuario_id
     WHERE r.id IN (${unicos.map(() => '?').join(',')})`
  )
    .bind(...unicos)
    .all<FilaReferido>()

  for (const f of results) {
    if (f.invitado_en && !opciones.reenviar) {
      r.omitidas++
      continue
    }
    const refiere = [f.refiere_nombre, f.refiere_apellido].map((s) => (s ?? '').trim()).filter(Boolean).join(' ')
    const envio = await enviarInvitacionReferido(env, { para: f.email, nombre: f.nombre, refiere, sitioUrl })
    if (envio.ok) {
      r.enviadas++
      await env.DB.prepare("UPDATE referidos SET invitado_en = datetime('now'), invitacion_error = NULL WHERE id = ?").bind(f.id).run()
    } else {
      r.fallidas++
      r.errores.push({ id: f.id, email: f.email, error: envio.error })
      await env.DB.prepare('UPDATE referidos SET invitacion_error = ? WHERE id = ?').bind(envio.error, f.id).run()
    }
  }
  return r
}
