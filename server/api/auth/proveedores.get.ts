// Proveedores de ingreso social con credenciales configuradas (los botones de LoginSocial.vue).
import { proveedoresConfigurados, type EnvOAuth } from '../../utils/oauth'

export default defineEventHandler((event) => {
  const env = (event.context.cloudflare?.env ?? {}) as EnvOAuth
  return { proveedores: proveedoresConfigurados(env) }
})
