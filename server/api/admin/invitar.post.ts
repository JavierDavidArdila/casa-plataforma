// /admin → Referidos → "Enviar invitación". Protegido con ADMIN_CLAVE en la cabecera X-Admin-Clave,
// igual que /api/admin/respuestas. Cuerpo: { ids: number[], reenviar?: boolean } o { pendientes: true }.
import { invitarReferidos } from '../../utils/invitaciones'
import { claveAdminValida } from '../../utils/admin'
import type { EnvCorreo } from '../../utils/correo'

interface EnvAdmin extends EnvCorreo {
  DB: D1Database
  ADMIN_CLAVE?: string
}

export default defineEventHandler(async (event) => {
  const env = event.context.cloudflare?.env as EnvAdmin | undefined
  setResponseHeader(event, 'Cache-Control', 'no-store')
  if (!env?.DB) throw createError({ statusCode: 500, statusMessage: 'Base de datos no disponible' })
  if (!env.ADMIN_CLAVE) throw createError({ statusCode: 503, statusMessage: 'Falta ADMIN_CLAVE.' })
  if (!claveAdminValida(getRequestHeader(event, 'x-admin-clave') ?? '', env.ADMIN_CLAVE)) {
    throw createError({ statusCode: 401, statusMessage: 'Clave incorrecta' })
  }

  const body = await readBody<{ ids?: number[]; pendientes?: boolean; reenviar?: boolean }>(event)
  let ids = Array.isArray(body?.ids) ? body.ids : []
  if (body?.pendientes) {
    const { results } = await env.DB.prepare('SELECT id FROM referidos WHERE invitado_en IS NULL ORDER BY id').all<{ id: number }>()
    ids = results.map((f) => f.id)
  }
  if (!ids.length) throw createError({ statusCode: 400, statusMessage: 'No hay referidos para invitar.' })

  return invitarReferidos(env, String(useRuntimeConfig(event).public.siteUrl), ids, { reenviar: body?.reenviar === true })
})
