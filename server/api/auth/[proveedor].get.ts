// Inicio del ingreso social: guarda un estado aleatorio en una cookie y redirige al proveedor.
import { COOKIE_ESTADO_OAUTH, proveedorConfigurado, urlAutorizacion, urlRetorno, type EnvOAuth } from '../../utils/oauth'

export default defineEventHandler(async (event) => {
  const proveedor = getRouterParam(event, 'proveedor') ?? ''
  const env = (event.context.cloudflare?.env ?? {}) as EnvOAuth
  if (!proveedorConfigurado(env, proveedor)) {
    throw createError({ statusCode: 404, statusMessage: 'Proveedor no disponible' })
  }
  const estado = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join('')
  // SameSite=None: Apple vuelve con un POST desde otro sitio y una cookie "lax" no viajaría.
  setCookie(event, COOKIE_ESTADO_OAUTH, `${proveedor}:${estado}`, {
    httpOnly: true,
    secure: true,
    sameSite: 'none',
    path: '/api/auth',
    maxAge: 600,
  })
  const sitioUrl = String(useRuntimeConfig(event).public.siteUrl)
  return sendRedirect(event, urlAutorizacion(env, proveedor, estado, urlRetorno(sitioUrl, proveedor)), 302)
})
