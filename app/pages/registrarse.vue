<script setup lang="ts">
useSeoPagina({
  title: 'Regístrate — C.A.S.A.',
  description: 'Regístrate en la plataforma C.A.S.A. para hacer el Cuestionario de Bienestar y acceder a los contenidos del programa.',
})

const form = reactive({
  nombre: '',
  apellido: '',
  email: '',
  aceptaComunicaciones: false,
})
const cuidador = reactive(nuevoFormCuidador())

const enviando = ref(false)
const error = ref<string | null>(null)

const { registrar } = useEmbudo()

async function enviar() {
  registrar('registro_enviado')
  error.value = null
  if (!cuidador.aQuienAyudas.length) {
    error.value = 'Elige al menos una persona a quien ayudas o cuidas a distancia.'
    return
  }
  enviando.value = true
  try {
    await $fetch('/api/lead', { method: 'POST', body: { ...form, ...prepararDatosCuidador(cuidador) } })
    registrar('registro_ok')
    await navigateTo('/test')
  } catch {
    registrar('registro_error')
    error.value = 'No pudimos guardar tus datos. Revisa el formulario e intenta de nuevo.'
  } finally {
    enviando.value = false
  }
}
</script>

<template>
  <div class="flex flex-col items-center gap-[50px] px-[30px] py-[30px]">
    <h1 class="titulo-seccion">Registrarse</h1>

    <LoginSocial titulo="Inscríbete en un clic" separador="o regístrate con tu correo" />

    <form class="flex w-full max-w-[497px] flex-col items-center gap-[50px]" @submit.prevent="enviar">
      <div class="flex w-full flex-col gap-[25px]">
        <input v-model="form.nombre" required placeholder="Nombre*" aria-label="Nombre" class="campo-casa" />
        <input v-model="form.apellido" required placeholder="Apellido*" aria-label="Apellido" class="campo-casa" />
        <input v-model="form.email" type="email" required placeholder="Email*" aria-label="Email" class="campo-casa" />
        <DatosCuidador :form="cuidador" />

        <label class="flex items-start gap-[10px] text-[14px] text-[var(--color-gris-dk)]">
          <input v-model="form.aceptaComunicaciones" type="checkbox" class="mt-[3px] size-[16px] shrink-0 accent-[var(--color-primario)]" />
          <span>Acepto envío de información sobre el contenido, publicidad y de aliados de C.A.S.A.</span>
        </label>

        <p v-if="error" class="text-[14px] font-semibold text-[var(--color-gris-dk)]">{{ error }}</p>
      </div>

      <BotonCasa type="submit" :disabled="enviando">{{ enviando ? 'Guardando...' : 'Registrarse' }}</BotonCasa>
    </form>
  </div>
</template>
