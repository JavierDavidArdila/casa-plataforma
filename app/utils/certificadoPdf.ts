// Certificado en PDF, generado en el navegador (pedido del 25 nov 2026: el botón debe descargar
// directo; antes abría el diálogo de impresión, que en el celular no funciona bien).
// Se dibuja en un canvas con el mismo diseño de la página /certificado/<slug> y se mete como
// JPEG en un PDF de una página escrito a mano (sin dependencias).

const AZUL = '#0078cc'
const AMARILLO = '#ffb100'
const GRIS = '#494949'
const GRIS_LINEA = '#bfbfbf'

// Proporción del diseño (1235 × 950), a 2× para que se vea nítido impreso.
const ANCHO = 2470
const ALTO = 1900

function cargarImagen(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

// La imagen en blanco (equivale al brightness(0) invert() del sello en la página).
function enBlanco(img: HTMLImageElement) {
  const c = document.createElement('canvas')
  c.width = img.naturalWidth
  c.height = img.naturalHeight
  const ctx = c.getContext('2d')!
  ctx.drawImage(img, 0, 0)
  ctx.globalCompositeOperation = 'source-in'
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, c.width, c.height)
  return c
}

type Trozo = { texto: string; negrita?: boolean }

// Una línea centrada con partes en negrita.
function lineaCentrada(ctx: CanvasRenderingContext2D, trozos: Trozo[], y: number, tam: number) {
  const fuente = (negrita?: boolean) => `${negrita ? 700 : 400} ${tam}px Cabin, Arial, sans-serif`
  const anchos = trozos.map((t) => {
    ctx.font = fuente(t.negrita)
    return ctx.measureText(t.texto).width
  })
  let x = (ANCHO - anchos.reduce((a, b) => a + b, 0)) / 2
  trozos.forEach((t, i) => {
    ctx.font = fuente(t.negrita)
    ctx.fillText(t.texto, x, y)
    x += anchos[i]!
  })
}

// Parte un texto en líneas que quepan en `max` px.
function partir(ctx: CanvasRenderingContext2D, texto: string, max: number) {
  const lineas: string[] = []
  let actual = ''
  for (const palabra of texto.split(/\s+/)) {
    const prueba = actual ? `${actual} ${palabra}` : palabra
    if (ctx.measureText(prueba).width > max && actual) {
      lineas.push(actual)
      actual = palabra
    } else {
      actual = prueba
    }
  }
  if (actual) lineas.push(actual)
  return lineas
}

export async function dibujarCertificado(nombre: string, pilar: string, logro: string) {
  await document.fonts?.ready
  const canvas = document.createElement('canvas')
  canvas.width = ANCHO
  canvas.height = ALTO
  const ctx = canvas.getContext('2d')!

  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, ANCHO, ALTO)

  // Marcos (inset 3 % de 3 px y 4 % de 1 px en el diseño).
  ctx.strokeStyle = AMARILLO
  ctx.lineWidth = 6
  ctx.strokeRect(ANCHO * 0.03, ALTO * 0.03, ANCHO * 0.94, ALTO * 0.94)
  ctx.lineWidth = 2
  ctx.strokeRect(ANCHO * 0.04, ALTO * 0.04, ANCHO * 0.92, ALTO * 0.92)

  const [logo, favicon] = await Promise.all([cargarImagen('/images/brand/casa-logo.png'), cargarImagen('/favicon-192.png')])
  const anchoLogo = ANCHO * 0.22
  ctx.drawImage(logo, ANCHO * 0.08, ALTO * 0.09, anchoLogo, (anchoLogo * logo.naturalHeight) / logo.naturalWidth)

  // Sello: círculo amarillo con borde azul y el ícono en blanco.
  const diametro = ANCHO * 0.16
  const cx = ANCHO * 0.92 - diametro / 2
  const cy = ALTO * 0.07 + diametro / 2
  ctx.beginPath()
  ctx.arc(cx, cy, diametro / 2 - 6, 0, Math.PI * 2)
  ctx.fillStyle = AMARILLO
  ctx.fill()
  ctx.lineWidth = 12
  ctx.strokeStyle = AZUL
  ctx.stroke()
  const icono = diametro * 0.62
  ctx.drawImage(enBlanco(favicon), cx - icono / 2, cy - icono / 2, icono, icono)

  ctx.textBaseline = 'alphabetic'

  // Nombre (se achica si es muy largo).
  let tamNombre = 150
  ctx.font = `600 ${tamNombre}px Cabin, Arial, sans-serif`
  while (ctx.measureText(nombre).width > ANCHO * 0.74 && tamNombre > 60) {
    tamNombre -= 6
    ctx.font = `600 ${tamNombre}px Cabin, Arial, sans-serif`
  }
  ctx.fillStyle = AZUL
  let y = ALTO * 0.38 + tamNombre
  ctx.fillText(nombre, (ANCHO - ctx.measureText(nombre).width) / 2, y)

  y += 55
  ctx.strokeStyle = GRIS_LINEA
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(ANCHO * 0.12, y)
  ctx.lineTo(ANCHO * 0.88, y)
  ctx.stroke()

  const tam = 46
  const interlinea = tam * 1.35
  ctx.fillStyle = GRIS
  y += 55 + tam
  lineaCentrada(ctx, [{ texto: 'Programa de Bienestar para cuidadores a distancia, certifica' }], y, tam)
  y += interlinea
  lineaCentrada(ctx, [{ texto: 'que en la Primera Temporada asimilaste que es ' }, { texto: pilar, negrita: true }], y, tam)
  y += interlinea
  lineaCentrada(ctx, [{ texto: 'cuando cuidas a la distancia.' }], y, tam)

  y += interlinea + 40
  ctx.font = `400 ${tam}px Cabin, Arial, sans-serif`
  for (const linea of partir(ctx, logro, ANCHO * 0.76)) {
    lineaCentrada(ctx, [{ texto: linea }], y, tam)
    y += interlinea
  }

  y += 40
  ctx.fillStyle = AMARILLO
  lineaCentrada(ctx, [{ texto: '¡Felicidades!', negrita: true }], y + 20, 66)

  return canvas
}

// PDF mínimo de una página con una imagen JPEG a página completa.
export function pdfDesdeJpeg(jpeg: Uint8Array, anchoPx: number, altoPx: number) {
  const anchoPt = 842
  const altoPt = Math.round((anchoPt * altoPx) / anchoPx)
  const enc = new TextEncoder()
  const partes: Uint8Array[] = []
  const desplazamientos: number[] = []
  let largo = 0
  const agregar = (p: Uint8Array | string) => {
    const bytes = typeof p === 'string' ? enc.encode(p) : p
    partes.push(bytes)
    largo += bytes.length
  }
  const objeto = (n: number, cuerpo: (string | Uint8Array)[]) => {
    desplazamientos[n] = largo
    agregar(`${n} 0 obj\n`)
    cuerpo.forEach(agregar)
    agregar('\nendobj\n')
  }

  const contenido = `q ${anchoPt} 0 0 ${altoPt} 0 0 cm /Im1 Do Q`
  agregar('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n')
  objeto(1, ['<< /Type /Catalog /Pages 2 0 R >>'])
  objeto(2, ['<< /Type /Pages /Kids [3 0 R] /Count 1 >>'])
  objeto(3, [`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${anchoPt} ${altoPt}] /Resources << /XObject << /Im1 4 0 R >> >> /Contents 5 0 R >>`])
  objeto(4, [
    `<< /Type /XObject /Subtype /Image /Width ${anchoPx} /Height ${altoPx} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`,
    jpeg,
    '\nendstream',
  ])
  objeto(5, [`<< /Length ${contenido.length} >>\nstream\n${contenido}\nendstream`])

  const inicioXref = largo
  let xref = 'xref\n0 6\n0000000000 65535 f \n'
  for (let n = 1; n <= 5; n++) xref += `${String(desplazamientos[n]).padStart(10, '0')} 00000 n \n`
  agregar(xref)
  agregar(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${inicioXref}\n%%EOF\n`)

  return new Blob(partes as BlobPart[], { type: 'application/pdf' })
}

export async function descargarCertificadoPdf(nombre: string, pilar: string, logro: string, archivo: string) {
  const canvas = await dibujarCertificado(nombre, pilar, logro)
  const jpegBlob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('No se pudo generar la imagen'))), 'image/jpeg', 0.92)
  )
  const jpeg = new Uint8Array(await jpegBlob.arrayBuffer())
  guardarBlob(pdfDesdeJpeg(jpeg, canvas.width, canvas.height), archivo)
}
