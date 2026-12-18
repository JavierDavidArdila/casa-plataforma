// Formulario de referidos (al terminar SOSTENER): tres referidos y cómo llegó a C.A.S.A.
// Desde el 1 dic 2026 (reunión del 25 nov) ya no se piden nombre, apellido ni países de quien
// refiere: se toman de su registro. Los tres referidos son obligatorios, el celular lleva
// indicativo y hay que aceptar el tratamiento de datos. A los primeros 100 no se les pregunta
// cómo llegaron: se sabe por `acceso_gratis`. Desde el 18 dic 2026 a cada referido le llega una invitación
// por correo (server/utils/invitaciones.ts); si el envío falla, el formulario igual queda guardado.
// Un usuario tiene un solo envío: si vuelve a enviar, reemplaza el anterior.

import { pareceCodigoAcceso, formatearCodigoAcceso, normalizarCodigoAcceso } from '../../shared/utils/codigo-acceso'
import { COOKIE_SESION, obtenerUsuarioDeSesion } from '../utils/auth'
import { invitarReferidos } from '../utils/invitaciones'
import type { EnvCorreo } from '../utils/correo'

interface CloudflareEnv extends EnvCorreo {
  DB: D1Database
}

interface Persona {
  nombre?: string
  apellido?: string
  email?: string
  celular?: string
}

interface CuerpoReferidos {
  referidos?: Persona[]
  comoLlegaste?: string
  clave?: string
  aceptaDatos?: boolean
}

const limpio = (v: unknown, max = 200) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default defineEventHandler(async (event) => {
  const body = await readBody<CuerpoReferidos>(event)

  const env = event.context.cloudflare?.env as CloudflareEnv | undefined
  if (!env?.DB) throw createError({ statusCode: 500, statusMessage: 'Base de datos no disponible' })

  const usuario = await obtenerUsuarioDeSesion(env.DB, getCookie(event, COOKIE_SESION))
  if (!usuario) throw createError({ statusCode: 401, statusMessage: 'Sesión no encontrada' })
  if (!usuario.suscrito) throw createError({ statusCode: 403, statusMessage: 'Activa tu suscripción para continuar' })

  const faltan = createError({ statusCode: 400, statusMessage: 'Todos los campos son obligatorios' })

  const nombre = limpio(usuario.nombre)
  const apellido = limpio(usuario.apellido)
  const paisOrigen = limpio(usuario.pais_origen) || null
  const paisResidencia = limpio(usuario.pais_residencia) || null

  if (body?.aceptaDatos !== true) {
    throw createError({ statusCode: 400, statusMessage: 'Para enviar, acepta el tratamiento de los datos de tus referidos.' })
  }

  const lista = Array.isArray(body?.referidos) ? body.referidos : []
  if (lista.length !== 3) throw faltan
  const referidos = lista.map((p) => ({
    nombre: limpio(p?.nombre),
    apellido: limpio(p?.apellido),
    email: limpio(p?.email).toLowerCase(),
    celular: limpio(p?.celular, 40),
  }))
  if (referidos.some((r) => !r.nombre || !r.apellido || !r.email || !r.celular)) {
    throw createError({ statusCode: 400, statusMessage: 'Completa los datos de tus tres referidos.' })
  }
  // Celular con indicativo: "+57 3001234567" (o sin "+" si eligieron "Otro país"), mínimo 7 dígitos.
  if (referidos.some((r) => r.celular.replace(/\D/g, '').length < 7)) {
    throw createError({ statusCode: 400, statusMessage: 'Revisa los celulares de tus referidos.' })
  }
  if (new Set(referidos.map((r) => r.email)).size < 3) {
    throw createError({ statusCode: 400, statusMessage: 'Tus tres referidos deben ser personas distintas.' })
  }
  if (referidos.some((r) => !EMAIL.test(r.email))) {
    throw createError({ statusCode: 400, statusMessage: 'Revisa los emails de tus referidos' })
  }

  const comoLlegaste = usuario.acceso_gratis ? 'primeros100' : body?.comoLlegaste
  if (comoLlegaste !== 'clave' && comoLlegaste !== 'primeros100') {
    throw createError({ statusCode: 400, statusMessage: 'Cuéntanos cómo llegaste a C.A.S.A.' })
  }
  let clave: string | null = null
  if (comoLlegaste === 'clave' && !usuario.acceso_gratis) {
    if (!body?.clave || !pareceCodigoAcceso(body.clave)) {
      throw createError({ statusCode: 400, statusMessage: 'La clave no es válida. Revisa que esté escrita igual que en la tarjeta.' })
    }
    clave = formatearCodigoAcceso(normalizarCodigoAcceso(body.clave))
  }

  const db = env.DB
  await db.prepare('DELETE FROM referidos WHERE usuario_id = ?').bind(usuario.id).run()
  await db.prepare('DELETE FROM referidos_envios WHERE usuario_id = ?').bind(usuario.id).run()
  const envio = await db
    .prepare(
      `INSERT INTO referidos_envios (usuario_id, nombre, apellido, pais_origen, pais_residencia, como_llegaste, clave_acceso)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .bind(usuario.id, nombre, apellido, paisOrigen, paisResidencia, comoLlegaste, clave)
    .run()
  const envioId = Number(envio.meta.last_row_id)
  await db.batch(
    referidos.map((r, i) =>
      db
        .prepare('INSERT INTO referidos (envio_id, usuario_id, posicion, nombre, apellido, email, celular) VALUES (?, ?, ?, ?, ?, ?, ?)')
        .bind(envioId, usuario.id, i + 1, r.nombre, r.apellido, r.email, r.celular)
    )
  )

  // Invitación por correo a los tres referidos. No bloquea: si falla, queda el error para verlo en /admin.
  let invitaciones = 0
  try {
    const { results } = await db.prepare('SELECT id FROM referidos WHERE envio_id = ?').bind(envioId).all<{ id: number }>()
    const r = await invitarReferidos(env, String(useRuntimeConfig(event).public.siteUrl), results.map((f) => f.id))
    invitaciones = r.enviadas
  } catch (e) {
    console.error('Error enviando las invitaciones a los referidos (¿falta migrations/0012?):', e)
  }

  return { ok: true, invitaciones }
})
