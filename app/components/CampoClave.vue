<script setup lang="ts">
// Campo de contraseña con el ícono de ojo para ver lo que se escribe (reunión del 25 nov 2026).
const valor = defineModel<string>({ required: true })
defineOptions({ inheritAttrs: false })
const visible = ref(false)
</script>

<template>
  <div class="relative w-full">
    <input v-model="valor" v-bind="$attrs" :type="visible ? 'text' : 'password'" class="campo-casa !pr-[52px]" />
    <button
      type="button"
      class="absolute right-[14px] top-1/2 -translate-y-1/2 p-[4px] text-[var(--color-gris-md)] hover:text-[var(--color-secundario)]"
      :aria-label="visible ? 'Ocultar contraseña' : 'Mostrar contraseña'"
      :aria-pressed="visible"
      @click="visible = !visible"
    >
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
        <circle cx="12" cy="12" r="3" />
        <path v-if="visible" d="M3 3l18 18" />
      </svg>
    </button>
  </div>
</template>
