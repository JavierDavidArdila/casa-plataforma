<script setup lang="ts">
import { INDICATIVOS } from '~/data/ubicaciones'

useSeoPagina({ title: 'Comparte C.A.S.A. — C.A.S.A.', description: 'Comparte C.A.S.A. con tres familiares o amigos.', indexable: false })

const { sesion, cargarSesion } = useAuth()
const verificando = ref(true)

// Ya no se piden nombre, apellido ni países de quien refiere: están en su registro (reunión del 25 nov 2026).
const form = reactive({
  comoLlegaste: '' as '' | 'clave' | 'primeros100',
  clave: '',
  aceptaDatos: false,
})
// El celular va con indicativo (índice en INDICATIVOS; Estados Unidos por defecto).
const referidos = reactive([0, 1, 2].map(() => ({ nombre: '', apellido: '', email: '', indicativo: 0, numero: '' })))

function celularCompleto(r: (typeof referidos)[number]) {
  const codigo = INDICATIVOS[r.indicativo]?.codigo ?? ''
  return `${codigo} ${r.numero.trim()}`.trim()
}

// Los tres referidos son obligatorios: se valida aquí, con un mensaje que diga cuál falta.
function validar(): string | null {
  for (const [i, r] of referidos.entries()) {
    if (!r.nombre.trim() || !r.apellido.trim() || !r.email.trim() || !r.numero.trim()) {
      return `Completa todos los datos del referido ${i + 1}. Necesitamos a tus tres referidos.`
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(r.email.trim())) return `Revisa el email del referido ${i + 1}.`
    if (r.numero.replace(/\D/g, '').length < 7) return `Revisa el celular del referido ${i + 1}.`
  }
  const correos = referidos.map((r) => r.email.trim().toLowerCase())
  if (new Set(correos).size < 3) return 'Tus tres referidos deben ser personas distintas.'
  if (!sesion.value.primeros100 && !form.comoLlegaste) return 'Cuéntanos cómo llegaste a C.A.S.A.'
  if (!form.aceptaDatos) return 'Para enviar, acepta el tratamiento de los datos de tus referidos.'
  return null
}

const enviando = ref(false)
const enviado = ref(false)
const error = ref<string | null>(null)

onMounted(async () => {
  await cargarSesion()
  verificando.value = false
  if (!sesion.value.suscrito) await navigateTo('/')
})

async function enviar() {
  error.value = validar()
  if (error.value) return
  enviando.value = true
  try {
    await $fetch('/api/referidos', {
      method: 'POST',
      body: {
        ...form,
        referidos: referidos.map((r) => ({ nombre: r.nombre, apellido: r.apellido, email: r.email, celular: celularCompleto(r) })),
      },
    })
    enviado.value = true
    await cargarSesion()
  } catch (e) {
    error.value = (e as { statusMessage?: string })?.statusMessage || 'No pudimos guardar tus referidos. Revisa el formulario e intenta de nuevo.'
  } finally {
    enviando.value = false
  }
}
</script>

<template>
  <div v-if="!verificando && sesion.suscrito" class="flex flex-col items-center gap-[30px] px-[30px] py-[30px]">
    <template v-if="enviado">
      <h1 class="titulo-seccion">Gracias por compartir bienestar con ellos</h1>
      <p class="max-w-[497px] text-center text-[16px] text-[var(--color-gris-dk)]">
        Seguro te lo agradecerán. Ya puedes ver ALIVIAR, el último contenido de la Primera Temporada de C.A.S.A.
        <strong>Esta es tu C.A.S.A.</strong>
      </p>
      <BotonCasa to="/contenidos/aliviar">Ir a Aliviar</BotonCasa>
    </template>

    <template v-else>
      <h1 class="titulo-seccion">¡Felicitaciones!</h1>
      <div class="flex max-w-[497px] flex-col gap-[12px] text-center text-[16px] text-[var(--color-gris-dk)]">
        <p>Vemos que ya llegaste a SOSTENER, el tercer contenido de C.A.S.A. en su Primera Temporada.</p>
        <p>Estás a punto de cerrar con el cuarto pilar: ALIVIAR.</p>
        <p>
          Y si has llegado hasta acá, es porque seguro te ha aportado a tu bienestar emocional y a cuidar a la distancia con
          nuevas herramientas. Por ello queremos pedirte si le puedes compartir estos beneficios a tres familiares o amigos que
          estén viviendo una situación similar. Seguro te lo agradecerán.
        </p>
      </div>

      <form class="flex w-full max-w-[497px] flex-col items-center gap-[30px]" novalidate @submit.prevent="enviar">
        <div class="flex w-full flex-col gap-[25px]">
          <p class="px-[20px] text-[16px] font-bold text-[var(--color-gris-dk)]">Tus tres referidos son:</p>
          <fieldset v-for="(r, i) in referidos" :key="i" class="flex flex-col gap-[15px] rounded-[30px] bg-white p-[25px]">
            <legend class="etiqueta-casa px-[8px]">Referido {{ i + 1 }}</legend>
            <input v-model="r.nombre" required placeholder="Nombre*" :aria-label="`Referido ${i + 1}: nombre`" class="campo-casa" />
            <input v-model="r.apellido" required placeholder="Apellido*" :aria-label="`Referido ${i + 1}: apellido`" class="campo-casa" />
            <input v-model="r.email" type="email" required placeholder="Email*" :aria-label="`Referido ${i + 1}: email`" class="campo-casa" />
            <div class="flex gap-[10px]">
              <select v-model.number="r.indicativo" :aria-label="`Referido ${i + 1}: país del celular`" class="campo-casa !w-[130px] shrink-0">
                <option v-for="(op, j) in INDICATIVOS" :key="op.pais" :value="j">{{ op.bandera }} {{ op.codigo || op.pais }}</option>
              </select>
              <input v-model="r.numero" type="tel" inputmode="tel" autocomplete="off" required placeholder="Celular*" :aria-label="`Referido ${i + 1}: celular`" class="campo-casa min-w-0 flex-1" />
            </div>
          </fieldset>

          <p v-if="sesion.primeros100" class="px-[20px] text-[16px] font-bold text-[var(--color-secundario)]">
            ¡Eres uno de los 100 primeros inscritos de C.A.S.A.!
          </p>
          <fieldset v-else class="flex flex-col gap-[12px] px-[20px]">
            <legend class="etiqueta-casa mb-[8px]">Antes de enviar, confírmanos cómo llegaste a C.A.S.A.*</legend>
            <label class="flex cursor-pointer items-center gap-[10px] text-[16px] text-[var(--color-gris-dk)]">
              <input v-model="form.comoLlegaste" type="radio" name="como" value="clave" class="accent-[var(--color-primario)]" />
              Con una clave de Periodista / Invitado Especial
            </label>
            <input
              v-if="form.comoLlegaste === 'clave'"
              v-model="form.clave"
              required
              placeholder="Tu clave (XXXX-XXXX-XXXX)"
              aria-label="Clave de Periodista o Invitado Especial"
              autocomplete="off"
              class="campo-casa"
            />
            <label class="flex cursor-pointer items-center gap-[10px] text-[16px] text-[var(--color-gris-dk)]">
              <input v-model="form.comoLlegaste" type="radio" name="como" value="primeros100" class="accent-[var(--color-primario)]" />
              ¡Soy uno de los 100 primeros inscritos!
            </label>
          </fieldset>

          <label class="flex items-start gap-[10px] px-[20px] text-[14px] text-[var(--color-gris-dk)]">
            <input v-model="form.aceptaDatos" type="checkbox" required class="mt-[3px] size-[16px] shrink-0 accent-[var(--color-primario)]" />
            <span>
              Confirmo que mis referidos están de acuerdo en recibir información de C.A.S.A. y acepto el tratamiento de sus
              datos personales según los
              <NuxtLink to="/terminos-y-condiciones" target="_blank" class="font-semibold text-[var(--color-secundario)] underline">Términos y condiciones</NuxtLink>.*
            </span>
          </label>

          <p v-if="error" class="text-[14px] font-semibold text-[#c0392b]">{{ error }}</p>
        </div>
        <BotonCasa type="submit" :disabled="enviando">{{ enviando ? 'Enviando...' : 'Enviar' }}</BotonCasa>
      </form>
    </template>
  </div>
</template>
