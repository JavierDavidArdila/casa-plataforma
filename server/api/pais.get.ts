// País del visitante según Cloudflare (request.cf.country o la cabecera CF-IPCountry).
// Lo usa el aviso de cookies, que solo se muestra fuera de Colombia (reunión del 25 nov 2026).
export default defineEventHandler((event) => {
  const cf = (event.context.cloudflare?.request as { cf?: { country?: string } } | undefined)?.cf
  const pais = (cf?.country || getRequestHeader(event, 'cf-ipcountry') || '').toUpperCase()
  setResponseHeader(event, 'Cache-Control', 'private, no-store')
  return { pais: /^[A-Z]{2}$/.test(pais) ? pais : null }
})
