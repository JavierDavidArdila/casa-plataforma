// Ingreso con Google, Facebook y Apple (OAuth 2.0 / OpenID Connect, flujo "authorization code").
// Cada proveedor se activa solo cuando sus secretos existen en el Worker (`wrangler secret put ...`):
//   Google:   GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET
//   Facebook: FACEBOOK_APP_ID, FACEBOOK_APP_SECRET
//   Apple:    APPLE_CLIENT_ID (Services ID), APPLE_TEAM_ID, APPLE_KEY_ID, APPLE_PRIVATE_KEY (.p8 completo)
// URL de retorno que hay que registrar en cada consola: https://casacuidadoadistancia.com/api/auth/<proveedor>/callback

export type Proveedor = 'google' | 'facebook' | 'apple'

export interface EnvOAuth {
  GOOGLE_CLIENT_ID?: string
  GOOGLE_CLIENT_SECRET?: string
  FACEBOOK_APP_ID?: string
  FACEBOOK_APP_SECRET?: string
  APPLE_CLIENT_ID?: string
  APPLE_TEAM_ID?: string
  APPLE_KEY_ID?: string
  APPLE_PRIVATE_KEY?: string
}

export interface PerfilSocial {
  id: string
  email: string
  nombre: string
  apellido: string
}

export const COOKIE_ESTADO_OAUTH = 'casa_oauth_estado'

const ORDEN: Proveedor[] = ['google', 'facebook', 'apple']

export function proveedorConfigurado(env: EnvOAuth, p: string): p is Proveedor {
  if (p === 'google') return Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET)
  if (p === 'facebook') return Boolean(env.FACEBOOK_APP_ID && env.FACEBOOK_APP_SECRET)
  if (p === 'apple') return Boolean(env.APPLE_CLIENT_ID && env.APPLE_TEAM_ID && env.APPLE_KEY_ID && env.APPLE_PRIVATE_KEY)
  return false
}

export function proveedoresConfigurados(env: EnvOAuth): Proveedor[] {
  return ORDEN.filter((p) => proveedorConfigurado(env, p))
}

export function urlRetorno(sitioUrl: string, p: Proveedor) {
  return `${sitioUrl.replace(/\/$/, '')}/api/auth/${p}/callback`
}

export function urlAutorizacion(env: EnvOAuth, p: Proveedor, estado: string, retorno: string): string {
  if (p === 'google') {
    return `https://accounts.google.com/o/oauth2/v2/auth?${new URLSearchParams({
      client_id: env.GOOGLE_CLIENT_ID!,
      redirect_uri: retorno,
      response_type: 'code',
      scope: 'openid email profile',
      state: estado,
      prompt: 'select_account',
    })}`
  }
  if (p === 'facebook') {
    return `https://www.facebook.com/v19.0/dialog/oauth?${new URLSearchParams({
      client_id: env.FACEBOOK_APP_ID!,
      redirect_uri: retorno,
      response_type: 'code',
      scope: 'email,public_profile',
      state: estado,
    })}`
  }
  return `https://appleid.apple.com/auth/authorize?${new URLSearchParams({
    client_id: env.APPLE_CLIENT_ID!,
    redirect_uri: retorno,
    response_type: 'code',
    response_mode: 'form_post',
    scope: 'name email',
    state: estado,
  })}`
}

async function json<T>(r: Response, que: string): Promise<T> {
  if (!r.ok) throw new Error(`${que} respondió ${r.status}: ${await r.text()}`)
  return r.json() as Promise<T>
}

// Lee el payload de un JWT recibido directamente del proveedor por HTTPS (intercambio de código),
// por eso no hace falta verificar la firma.
function payloadJwt(jwt: string): Record<string, unknown> {
  const parte = jwt.split('.')[1] ?? ''
  const b64 = parte.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(parte.length / 4) * 4, '=')
  return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))))
}

function base64url(datos: ArrayBuffer | Uint8Array | string): string {
  const bytes = typeof datos === 'string' ? new TextEncoder().encode(datos) : new Uint8Array(datos)
  let s = ''
  for (const b of bytes) s += String.fromCharCode(b)
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

// Apple no usa un client_secret fijo: es un JWT ES256 firmado con la llave .p8 (válido hasta 6 meses).
async function secretoApple(env: EnvOAuth): Promise<string> {
  const pem = env.APPLE_PRIVATE_KEY!.replace(/\\n/g, '\n').replace(/-----[^-]+-----/g, '').replace(/\s+/g, '')
  const der = Uint8Array.from(atob(pem), (c) => c.charCodeAt(0))
  const llave = await crypto.subtle.importKey('pkcs8', der, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign'])
  const ahora = Math.floor(Date.now() / 1000)
  const cabecera = base64url(JSON.stringify({ alg: 'ES256', kid: env.APPLE_KEY_ID }))
  const cuerpo = base64url(
    JSON.stringify({ iss: env.APPLE_TEAM_ID, iat: ahora, exp: ahora + 300, aud: 'https://appleid.apple.com', sub: env.APPLE_CLIENT_ID })
  )
  const firma = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, llave, new TextEncoder().encode(`${cabecera}.${cuerpo}`))
  return `${cabecera}.${cuerpo}.${base64url(firma)}`
}

/**
 * Cambia el código de autorización por el perfil del usuario.
 * `usuarioApple` es el campo `user` que Apple manda (solo la primera vez) con el nombre.
 */
export async function obtenerPerfil(
  env: EnvOAuth,
  p: Proveedor,
  codigo: string,
  retorno: string,
  usuarioApple?: string
): Promise<PerfilSocial | null> {
  if (p === 'google') {
    const token = await json<{ access_token: string }>(
      await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          code: codigo,
          client_id: env.GOOGLE_CLIENT_ID!,
          client_secret: env.GOOGLE_CLIENT_SECRET!,
          redirect_uri: retorno,
          grant_type: 'authorization_code',
        }),
      }),
      'Google token'
    )
    const u = await json<{ sub: string; email?: string; email_verified?: boolean; given_name?: string; family_name?: string; name?: string }>(
      await fetch('https://openidconnect.googleapis.com/v1/userinfo', { headers: { Authorization: `Bearer ${token.access_token}` } }),
      'Google userinfo'
    )
    if (!u.email || u.email_verified === false) return null
    return { id: u.sub, email: u.email, nombre: u.given_name ?? u.name ?? '', apellido: u.family_name ?? '' }
  }

  if (p === 'facebook') {
    const token = await json<{ access_token: string }>(
      await fetch(
        `https://graph.facebook.com/v19.0/oauth/access_token?${new URLSearchParams({
          client_id: env.FACEBOOK_APP_ID!,
          client_secret: env.FACEBOOK_APP_SECRET!,
          redirect_uri: retorno,
          code: codigo,
        })}`
      ),
      'Facebook token'
    )
    const u = await json<{ id: string; email?: string; first_name?: string; last_name?: string }>(
      await fetch(
        `https://graph.facebook.com/v19.0/me?${new URLSearchParams({ fields: 'id,email,first_name,last_name', access_token: token.access_token })}`
      ),
      'Facebook perfil'
    )
    if (!u.email) return null
    return { id: u.id, email: u.email, nombre: u.first_name ?? '', apellido: u.last_name ?? '' }
  }

  const token = await json<{ id_token: string }>(
    await fetch('https://appleid.apple.com/auth/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code: codigo,
        client_id: env.APPLE_CLIENT_ID!,
        client_secret: await secretoApple(env),
        redirect_uri: retorno,
        grant_type: 'authorization_code',
      }),
    }),
    'Apple token'
  )
  const datos = payloadJwt(token.id_token)
  const email = typeof datos.email === 'string' ? datos.email : ''
  if (!email) return null
  let nombre = ''
  let apellido = ''
  try {
    const u = usuarioApple ? (JSON.parse(usuarioApple) as { name?: { firstName?: string; lastName?: string } }) : null
    nombre = u?.name?.firstName ?? ''
    apellido = u?.name?.lastName ?? ''
  } catch {
    // Apple solo manda el nombre la primera vez; sin él seguimos con el correo.
  }
  return { id: String(datos.sub ?? ''), email, nombre, apellido }
}
