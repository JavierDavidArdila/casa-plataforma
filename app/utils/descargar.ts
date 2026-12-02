// Descarga directa de un archivo protegido por sesión.
//
// Antes la guía se abría con un enlace en pestaña nueva y el servidor respondía con
// Content-Disposition: attachment. En Android, Chrome le pasa esa descarga a su gestor de
// descargas, que vuelve a pedir la URL sin la cookie de sesión: de ahí el 401 en el celular
// (reunión del 25 nov 2026). Aquí la pide fetch (misma pestaña, con la cookie), y el archivo se
// guarda desde un blob, así que se descarga directo sin abrir otra pestaña.
export async function descargarArchivo(url: string, nombre: string) {
  const respuesta = await fetch(url, { credentials: 'same-origin' })
  if (!respuesta.ok) {
    throw new Error(respuesta.status === 401 ? 'Tu sesión se cerró. Vuelve a iniciar sesión.' : 'No pudimos descargar el archivo.')
  }
  guardarBlob(await respuesta.blob(), nombre)
}

export function guardarBlob(blob: Blob, nombre: string) {
  const enlace = document.createElement('a')
  const objeto = URL.createObjectURL(blob)
  enlace.href = objeto
  enlace.download = nombre
  enlace.rel = 'noopener'
  document.body.appendChild(enlace)
  enlace.click()
  enlace.remove()
  // Safari necesita que la URL siga viva un momento después del clic.
  setTimeout(() => URL.revokeObjectURL(objeto), 60_000)
}
