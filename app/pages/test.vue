<script setup lang="ts">
useSeoPagina({
  title: 'Cuestionario de Bienestar — C.A.S.A.',
  description: 'Responde el Cuestionario de Bienestar y conoce cómo estás viviendo el cuidado a distancia de tus padres, con recomendaciones según tu resultado.',
})

const { sesion, cargarSesion } = useAuth()
const verificando = ref(true)
const { registrar } = useEmbudo()
const route = useRoute()

onMounted(async () => {
  await cargarSesion()
  verificando.value = false
  if (!sesion.value.autenticado) {
    await navigateTo('/registrarse')
    return
  }
  // Quien llega de Google/Facebook/Apple cuenta como inscripción completada en el embudo.
  if (typeof route.query.via === 'string') registrar('registro_ok')
  if (sesion.value.perfilCompleto) registrar('test_inicio')
})

// Paso previo para quien entró con Google/Facebook/Apple: los datos que el proveedor no comparte.
const cuidador = reactive(nuevoFormCuidador())
const aceptaComunicaciones = ref(false)
const guardandoPerfil = ref(false)
const errorPerfil = ref<string | null>(null)

async function guardarPerfil() {
  errorPerfil.value = null
  if (!cuidador.aQuienAyudas.length) {
    errorPerfil.value = 'Elige al menos una persona a quien ayudas o cuidas a distancia.'
    return
  }
  guardandoPerfil.value = true
  try {
    await $fetch('/api/perfil', { method: 'POST', body: { ...prepararDatosCuidador(cuidador), aceptaComunicaciones: aceptaComunicaciones.value } })
    sesion.value = { ...sesion.value, perfilCompleto: true }
    registrar('test_inicio')
    window.scrollTo({ top: 0 })
  } catch {
    errorPerfil.value = 'No pudimos guardar tus datos. Revisa el formulario e intenta de nuevo.'
  } finally {
    guardandoPerfil.value = false
  }
}
</script>

<template>
  <div v-if="!verificando && sesion.autenticado" class="px-[30px] py-[30px]">
    <h1 class="titulo-seccion mb-[30px] text-center">Cuestionario de Bienestar</h1>

    <form
      v-if="!sesion.perfilCompleto"
      class="mx-auto flex w-full max-w-[497px] flex-col items-center gap-[30px]"
      @submit.prevent="guardarPerfil"
    >
      <div class="flex flex-col gap-[8px] text-center text-[16px] text-[var(--color-gris-dk)]">
        <p class="text-[20px] font-bold">Hola{{ sesion.nombre ? `, ${sesion.nombre}` : '' }}. Cuéntanos sobre ti</p>
        <p>Con estos datos personalizamos tu resultado. Después siguen las preguntas del cuestionario.</p>
      </div>
      <DatosCuidador :form="cuidador" />
      <label class="flex items-start gap-[10px] self-start text-[14px] text-[var(--color-gris-dk)]">
        <input v-model="aceptaComunicaciones" type="checkbox" class="mt-[3px] size-[16px] shrink-0 accent-[var(--color-primario)]" />
        <span>Acepto envío de información sobre el contenido, publicidad y de aliados de C.A.S.A.</span>
      </label>
      <p v-if="errorPerfil" class="text-[14px] font-semibold text-[var(--color-gris-dk)]">{{ errorPerfil }}</p>
      <BotonCasa type="submit" :disabled="guardandoPerfil">{{ guardandoPerfil ? 'Guardando...' : 'Continuar al cuestionario' }}</BotonCasa>
    </form>

    <TestBienestar v-else />
  </div>
</template>
