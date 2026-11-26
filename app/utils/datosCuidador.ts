import { OTRA_CIUDAD } from '~/data/ubicaciones'

// Datos del cuidador que pide el registro (todo salvo nombre, apellido y email). Se usan en
// /registrarse y, para quien entra con Google/Facebook/Apple, como primer paso del Cuestionario.
export function nuevoFormCuidador() {
  return {
    edad: '',
    fechaNacimiento: '',
    genero: '',
    indicativo: '+1',
    movil: '',
    empresa: '',
    paisOrigen: '',
    paisResidencia: '',
    ciudad: '',
    estadoOtro: '',
    ciudadOtra: '',
    paisOtro: '',
    aQuienAyudas: [] as string[],
    haceCuantoVivesFuera: '',
    aniosCuidando: '',
  }
}

export type FormCuidador = ReturnType<typeof nuevoFormCuidador>

// Convierte el formulario al formato que guardan /api/lead y /api/perfil.
export function prepararDatosCuidador(form: FormCuidador) {
  const { indicativo, movil, estadoOtro, ciudadOtra, paisOtro, ciudad, paisResidencia, aQuienAyudas, ...resto } = form
  const numero = movil.replace(/[^\d]/g, '').replace(/^0+/, '')
  // Canadá / EE. UU.: ciudad de la lista o "Estado: Ciudad" digitado. Otro: país y ciudad digitados.
  const esOtroPais = paisResidencia === 'Otro'
  const ciudadFinal = esOtroPais ? ciudadOtra.trim() : ciudad === OTRA_CIUDAD ? `${estadoOtro.trim()}: ${ciudadOtra.trim()}` : ciudad
  return {
    ...resto,
    movil: `${indicativo} ${numero}`,
    paisResidencia: esOtroPais ? paisOtro.trim() : paisResidencia,
    ciudad: ciudadFinal,
    aQuienAyudas: aQuienAyudas.join(', '),
  }
}
