// Retorno del ingreso social (GET en Google y Facebook, POST form_post en Apple).
// Busca al usuario por correo (si ya se había inscrito con formulario, entra a esa misma cuenta) o lo crea,
// abre la sesión y lo manda al siguiente paso: contenidos si ya está suscrito, activar acceso si ya hizo
// el Cuestionario, o el Cuestionario (que empieza pidiendo los datos que no trae el proveedor).
import { COOKIE_SESION, crearSesion } from '../../../utils/auth'
import { COOKIE_ESTADO_OAUTH, obtenerPerfil, proveedorConfigurado, urlRetorno, type EnvOAuth } from '../../../utils/oauth'

interface CloudflareEnv extends EnvOAuth {
  DB: D1Database
}

export default defineEventHandler(async (event) => {
  const proveedor = getRouterParam(event, 'proveedor') ?? ''
  const env = event.context.cloudflare?.env as CloudflareEnv | undefined
  const volver = (motivo: string) => sendRedirect(event, `/registrarse?error_social=${motivo}`, 302)
  if (!env?.DB || !proveedorConfigurado(env, proveedor)) return volver('error')

  const datos: Record<string, string | undefined> =
    event.method === 'POST' ? await readBody(event) : (getQuery(event) as Record<string, string | undefined>)

  const cookie = getCookie(event, COOKIE_ESTADO_OAUTH) ?? ''
  deleteCookie(event, COOKIE_ESTADO_OAUTH, { path: '/api/auth', secure: true, sameSite: 'none' })
  if (datos.error) return volver('cancelado')
  if (!datos.code || !datos.state || cookie !== `${proveedor}:${datos.state}`) return volver('error')

  let perfil
  try {
    const sitioUrl = String(useRuntimeConfig(event).public.siteUrl)
    perfil = await obtenerPerfil(env, proveedor, datos.code, urlRetorno(sitioUrl, proveedor), datos.user)
  } catch (e) {
    console.error(`Ingreso con ${proveedor} falló:`, e)
    return volver('error')
  }
  if (!perfil) return volver('sin-correo')

  const email = perfil.email.trim().toLowerCase()
  const existente = await env.DB.prepare('SELECT id, suscrito FROM usuarios WHERE lower(email) = ?')
    .bind(email)
    .first<{ id: number; suscrito: number }>()

  let usuarioId: number
  let suscrito = false
  if (existente) {
    usuarioId = existente.id
    suscrito = Boolean(existente.suscrito)
    await env.DB.prepare(
      `UPDATE usuarios SET proveedor_login = COALESCE(proveedor_login, ?), proveedor_id = COALESCE(proveedor_id, ?),
         nombre = CASE WHEN nombre IS NULL OR nombre = '' THEN ? ELSE nombre END,
         apellido = CASE WHEN apellido IS NULL OR apellido = '' THEN ? ELSE apellido END
       WHERE id = ?`
    )
      .bind(proveedor, perfil.id, perfil.nombre, perfil.apellido, usuarioId)
      .run()
  } else {
    const r = await env.DB.prepare(
      `INSERT INTO usuarios (nombre, apellido, email, proveedor_login, proveedor_id, acepta_comunicaciones) VALUES (?, ?, ?, ?, ?, 0)`
    )
      .bind(perfil.nombre || email.split('@')[0], perfil.apellido, email, proveedor, perfil.id)
      .run()
    usuarioId = Number(r.meta.last_row_id)
  }

  const token = await crearSesion(env.DB, usuarioId)
  setCookie(event, COOKIE_SESION, token, { httpOnly: true, secure: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 90 })

  let destino = '/test'
  if (suscrito) destino = '/contenidos/comprender'
  else {
    const hizoTest = await env.DB.prepare('SELECT 1 AS ok FROM respuestas_test WHERE usuario_id = ? LIMIT 1').bind(usuarioId).first()
    if (hizoTest) destino = '/crear-cuenta'
  }
  return sendRedirect(event, `${destino}${destino.includes('?') ? '&' : '?'}via=${proveedor}`, 302)
})
