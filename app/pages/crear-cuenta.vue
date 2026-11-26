<script setup lang="ts">
import { REGLAS_CLAVE, claveValida } from '#shared/utils/clave'

useSeoPagina({ title: 'Crear cuenta — C.A.S.A.', description: 'Crea tu cuenta en la plataforma C.A.S.A.', indexable: false })

const password = ref('')
const confirmar = ref('')
const reglas = computed(() => REGLAS_CLAVE.map((r) => ({ ...r, ok: r.cumple(password.value) })))
const enviando = ref(false)
const error = ref<string | null>(null)

// Quien entró con Google/Facebook/Apple no crea contraseña: se activa su acceso directamente.
const { sesion, cargarSesion } = useAuth()
const activandoSocial = ref(false)
onMounted(async () => {
  await cargarSesion()
  if (!sesion.value.proveedor) return
  activandoSocial.value = true
  try {
    await $fetch('/api/cuenta', { method: 'POST', body: {} })
    useEmbudo().registrar('cuenta_ok')
    await navigateTo('/pago')
  } catch {
    activandoSocial.value = false
    error.value = 'No pudimos activar tu acceso. Si no has hecho el cuestionario, empieza por ahí.'
  }
})

async function crear() {
  error.value = null
  if (!claveValida(password.value)) {
    error.value = 'La contraseña no cumple con las condiciones mínimas.'
    return
  }
  if (password.value !== confirmar.value) {
    error.value = 'Las contraseñas no coinciden.'
    return
  }
  enviando.value = true
  try {
    await $fetch('/api/cuenta', { method: 'POST', body: { password: password.value } })
    useEmbudo().registrar('cuenta_ok')
    // Dentro del cupo gratuito la suscripción ya queda activa; /pago muestra el código de usuario.
    await navigateTo('/pago')
  } catch {
    error.value = 'No pudimos crear tu cuenta. Si no has hecho el cuestionario, empieza por ahí.'
  } finally {
    enviando.value = false
  }
}
</script>

<template>
  <div class="flex flex-col items-center gap-[30px] px-[30px] py-[30px]">
    <h1 class="titulo-seccion">Crea tu cuenta</h1>
    <p class="max-w-[497px] text-center text-[16px] text-[var(--color-gris-dk)]">
      Con esto podrás iniciar sesión más adelante. El siguiente paso es activar tu suscripción (los primeros 100 inscritos entran sin costo).
    </p>

    <p v-if="activandoSocial" class="text-[16px] font-semibold text-[var(--color-gris-dk)]">Activando tu acceso...</p>
    <p v-else-if="sesion.proveedor && error" class="text-[16px] font-semibold text-[var(--color-gris-dk)]">{{ error }}</p>
    <form v-else-if="!sesion.proveedor" class="flex w-full max-w-[497px] flex-col items-center gap-[30px]" @submit.prevent="crear">
      <div class="flex w-full flex-col gap-[25px]">
        <input v-model="password" type="password" required placeholder="Contraseña" aria-label="Contraseña" class="campo-casa" />
        <ul class="flex flex-col gap-1 px-2 text-[14px]" aria-label="Condiciones de la contraseña">
          <li v-for="regla in reglas" :key="regla.id" :class="regla.ok ? 'text-[#2f9e5b]' : 'text-[var(--color-gris-dk)]'">
            {{ regla.ok ? '✓' : '•' }} {{ regla.texto }}
          </li>
        </ul>
        <input v-model="confirmar" type="password" required placeholder="Confirmar contraseña" aria-label="Confirmar contraseña" class="campo-casa" />
        <p v-if="error" class="text-[14px] font-semibold text-[var(--color-gris-dk)]">{{ error }}</p>
      </div>
      <BotonCasa type="submit" :disabled="enviando">{{ enviando ? 'Creando...' : 'Continuar' }}</BotonCasa>
    </form>
  </div>
</template>
