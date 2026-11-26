<script setup lang="ts">
// Botones "Continuar con Google / Facebook / Apple". Solo aparecen los proveedores que tienen
// credenciales configuradas en el Worker (ver server/utils/oauth.ts); si no hay ninguno, no se muestra nada.
withDefaults(defineProps<{ titulo?: string; separador?: string }>(), { titulo: '', separador: '' })

const { data } = await useFetch<{ proveedores: string[] }>('/api/auth/proveedores', { default: () => ({ proveedores: [] }) })
const proveedores = computed(() => data.value?.proveedores ?? [])
const route = useRoute()
const error = computed(() => (typeof route.query.error_social === 'string' ? route.query.error_social : ''))

const MENSAJES_ERROR: Record<string, string> = {
  'sin-correo': 'Tu cuenta no compartió un correo electrónico. Inténtalo con otra opción o regístrate con tu correo.',
  cancelado: 'No se completó el ingreso. Puedes intentarlo de nuevo.',
}

const BOTONES: Record<string, { texto: string; clase: string }> = {
  google: { texto: 'Continuar con Google', clase: 'bg-white text-[#1f1f1f] border border-[#747775]' },
  facebook: { texto: 'Continuar con Facebook', clase: 'bg-[#1877F2] text-white' },
  apple: { texto: 'Continuar con Apple', clase: 'bg-black text-white' },
}
</script>

<template>
  <div v-if="proveedores.length" class="flex w-full max-w-[497px] flex-col items-center gap-[20px]">
    <p v-if="titulo" class="text-center text-[18px] font-bold text-[var(--color-gris-dk)]">{{ titulo }}</p>
    <p v-if="error" class="text-center text-[14px] font-semibold text-[var(--color-gris-dk)]">
      {{ MENSAJES_ERROR[error] ?? 'No pudimos completar el ingreso. Inténtalo de nuevo o usa tu correo.' }}
    </p>
    <a
      v-for="p in proveedores"
      :key="p"
      :href="`/api/auth/${p}`"
      class="flex h-[52px] w-full items-center justify-center gap-[12px] rounded-full text-[16px] font-semibold transition-opacity hover:opacity-90"
      :class="BOTONES[p]?.clase"
    >
      <svg v-if="p === 'google'" viewBox="0 0 48 48" class="size-[22px]" aria-hidden="true">
        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
        <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
      </svg>
      <svg v-else-if="p === 'facebook'" viewBox="0 0 24 24" class="size-[22px]" fill="currentColor" aria-hidden="true">
        <path d="M24 12.07C24 5.41 18.63 0 12 0S0 5.41 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.04V9.41c0-3.02 1.8-4.7 4.54-4.7 1.31 0 2.68.24 2.68.24v2.97h-1.5c-1.5 0-1.96.93-1.96 1.89v2.26h3.33l-.53 3.49h-2.8V24C19.62 23.1 24 18.1 24 12.07z" />
      </svg>
      <svg v-else-if="p === 'apple'" viewBox="0 0 24 24" class="size-[22px]" fill="currentColor" aria-hidden="true">
        <path d="M16.37 12.78c-.02-2.3 1.88-3.4 1.96-3.46-1.07-1.56-2.73-1.78-3.32-1.8-1.41-.14-2.76.83-3.48.83-.72 0-1.83-.81-3-.79-1.55.02-2.97.9-3.77 2.28-1.6 2.78-.41 6.9 1.15 9.16.76 1.1 1.67 2.34 2.86 2.3 1.15-.05 1.58-.74 2.97-.74 1.38 0 1.77.74 2.98.72 1.23-.02 2.01-1.12 2.76-2.23.87-1.28 1.23-2.51 1.25-2.58-.03-.01-2.39-.92-2.41-3.64zM14.1 6.03c.63-.77 1.06-1.84.94-2.9-.91.04-2.01.61-2.67 1.37-.58.67-1.1 1.76-.96 2.8 1.02.08 2.06-.52 2.69-1.27z" />
      </svg>
      {{ BOTONES[p]?.texto ?? p }}
    </a>
    <div v-if="separador" class="flex w-full items-center gap-[12px] text-[14px] text-[var(--color-gris-md)]">
      <span class="h-px flex-1 bg-[#dcdcdc]" />
      {{ separador }}
      <span class="h-px flex-1 bg-[#dcdcdc]" />
    </div>
  </div>
</template>
