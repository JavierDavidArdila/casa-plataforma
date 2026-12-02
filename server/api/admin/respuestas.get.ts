// Reporte de administración (reunión del 25 nov 2026: "un enlace para ver las respuestas del
// cuestionario"). Protegido con el secreto ADMIN_CLAVE del Worker, que viaja en la cabecera
// X-Admin-Clave (nunca en la URL, para que no quede en historiales ni logs).
interface EnvAdmin {
  DB: D1Database
  ADMIN_CLAVE?: string
}

function igualSeguro(a: string, b: string) {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

const CONSULTAS = {
  cuestionario: `SELECT r.creado_en AS fecha, u.nombre, u.apellido, u.email, u.pais_origen, u.pais_residencia, u.ciudad,
      r.resultado, r.puntaje_iecd, r.pilar_principal, r.anios_cuidando, r.mayor_aporte, r.interlocutores, r.comunicacion,
      r.p5, r.p6, r.p7, r.p8, r.p9, r.naturaleza_relacion, r.p11, r.p12, r.p13, r.p14, r.p15
    FROM respuestas_test r LEFT JOIN usuarios u ON u.id = r.usuario_id
    ORDER BY r.id DESC LIMIT 2000`,
  preguntas: `SELECT c.creado_en AS fecha, u.nombre, u.apellido, u.email, c.video AS contenido,
      c.que_sirvio, c.que_profundizar, c.otro_tema
    FROM comparte_respuestas c LEFT JOIN usuarios u ON u.id = c.usuario_id
    ORDER BY c.id DESC LIMIT 2000`,
  referidos: `SELECT e.creado_en AS fecha, u.nombre AS refiere_nombre, u.apellido AS refiere_apellido, u.email AS refiere_email,
      e.como_llegaste, e.clave_acceso, r.posicion, r.nombre, r.apellido, r.email, r.celular
    FROM referidos r JOIN referidos_envios e ON e.id = r.envio_id LEFT JOIN usuarios u ON u.id = r.usuario_id
    ORDER BY e.id DESC, r.posicion LIMIT 3000`,
  opiniones: `SELECT o.*, u.nombre, u.email FROM opiniones_acceso o LEFT JOIN usuarios u ON u.id = o.usuario_id
    ORDER BY o.id DESC LIMIT 2000`,
  usuarios: `SELECT id, creado_en AS fecha, nombre, apellido, email, movil, pais_origen, pais_residencia, ciudad,
      a_quien_ayudas, suscrito, acceso_gratis, codigo_usuario, acepta_comunicaciones
    FROM usuarios ORDER BY id DESC LIMIT 5000`,
} as const

export default defineEventHandler(async (event) => {
  const env = event.context.cloudflare?.env as EnvAdmin | undefined
  setResponseHeader(event, 'Cache-Control', 'no-store')
  setResponseHeader(event, 'X-Robots-Tag', 'noindex')
  if (!env?.ADMIN_CLAVE) throw createError({ statusCode: 503, statusMessage: 'El reporte no está configurado (falta ADMIN_CLAVE).' })
  const clave = getRequestHeader(event, 'x-admin-clave') ?? ''
  if (!igualSeguro(clave, env.ADMIN_CLAVE)) throw createError({ statusCode: 401, statusMessage: 'Clave incorrecta' })

  const tabla = String(getQuery(event).tabla ?? 'cuestionario') as keyof typeof CONSULTAS
  if (!(tabla in CONSULTAS)) throw createError({ statusCode: 400, statusMessage: 'Tabla desconocida' })
  try {
    const { results } = await env.DB.prepare(CONSULTAS[tabla]).all<Record<string, unknown>>()
    return { tabla, filas: results }
  } catch (e) {
    throw createError({ statusCode: 500, statusMessage: `No se pudo leer ${tabla}: ${(e as Error).message}` })
  }
})
