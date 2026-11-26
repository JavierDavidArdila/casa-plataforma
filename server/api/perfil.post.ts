// Datos del cuidador para quien entró con Google/Facebook/Apple: se piden en el primer paso del
// Cuestionario de Bienestar (los mismos campos de /registrarse salvo nombre, apellido y correo).
import { COOKIE_SESION, obtenerUsuarioDeSesion } from '../utils/auth'

interface CloudflareEnv {
  DB: D1Database
}

const texto = (v: unknown, max = 200) => (typeof v === 'string' || typeof v === 'number' ? String(v).trim().slice(0, max) : '')

export default defineEventHandler(async (event) => {
  const env = event.context.cloudflare?.env as CloudflareEnv | undefined
  if (!env?.DB) throw createError({ statusCode: 500, statusMessage: 'Base de datos no disponible' })
  const usuario = await obtenerUsuarioDeSesion(env.DB, getCookie(event, COOKIE_SESION))
  if (!usuario) throw createError({ statusCode: 401, statusMessage: 'Sesión no encontrada' })

  const b = (await readBody<Record<string, unknown>>(event)) ?? {}
  const datos = {
    fechaNacimiento: texto(b.fechaNacimiento, 20),
    genero: texto(b.genero),
    movil: texto(b.movil, 40),
    empresa: texto(b.empresa),
    paisOrigen: texto(b.paisOrigen),
    paisResidencia: texto(b.paisResidencia),
    ciudad: texto(b.ciudad),
    aQuienAyudas: texto(b.aQuienAyudas, 500),
    haceCuantoVivesFuera: texto(b.haceCuantoVivesFuera, 10),
    aniosCuidando: texto(b.aniosCuidando, 10),
  }
  if (!datos.paisOrigen || !datos.paisResidencia || !datos.aQuienAyudas) {
    throw createError({ statusCode: 400, statusMessage: 'Completa los campos obligatorios' })
  }
  const acepta = b.aceptaComunicaciones === true ? 1 : 0

  await env.DB.prepare(
    `UPDATE usuarios SET edad = ?, fecha_nacimiento = ?, genero = ?, movil = ?, empresa = ?, pais_origen = ?,
       pais_residencia = ?, ciudad = ?, a_quien_ayudas = ?, hace_cuanto_vives_fuera = ?, anios_cuidando = ?,
       acepta_comunicaciones = ?, acepta_comunicaciones_en = ? WHERE id = ?`
  )
    .bind(
      Number(b.edad) || null,
      datos.fechaNacimiento,
      datos.genero,
      datos.movil,
      datos.empresa,
      datos.paisOrigen,
      datos.paisResidencia,
      datos.ciudad,
      datos.aQuienAyudas,
      datos.haceCuantoVivesFuera,
      datos.aniosCuidando,
      acepta,
      acepta ? new Date().toISOString() : null,
      usuario.id
    )
    .run()

  return { ok: true }
})
