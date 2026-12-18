// Comparación de la clave de /admin en tiempo constante (compartida por los endpoints de administración).
export function claveAdminValida(a: string, b: string) {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}
