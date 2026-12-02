<script setup lang="ts">
// Aviso de cookies para visitantes de fuera de Colombia (EE. UU., Canadá, Europa…), pedido en la
// reunión del 25 nov 2026. La sesión usa una cookie necesaria; el embudo de visitas usa un
// identificador anónimo en el navegador. "Solo necesarias" hace que ese identificador dure solo
// la pestaña (ver useEmbudo). La decisión se guarda en localStorage ('casa-cookies').
const visible = ref(false)

onMounted(async () => {
  try {
    if (localStorage.getItem('casa-cookies')) return
  } catch {
    return
  }
  try {
    const { pais } = await $fetch<{ pais: string | null }>('/api/pais')
    // Sin país conocido (desarrollo local) no se muestra.
    visible.value = Boolean(pais && pais !== 'CO')
  } catch {
    // sin aviso si falla
  }
})

function decidir(valor: 'todas' | 'necesarias') {
  try {
    localStorage.setItem('casa-cookies', valor)
    if (valor === 'necesarias') localStorage.removeItem('casa-visitante')
  } catch {
    // navegador sin almacenamiento
  }
  visible.value = false
}
</script>

<template>
  <div
    v-if="visible"
    role="dialog"
    aria-live="polite"
    aria-label="Aviso de cookies"
    class="fixed inset-x-[12px] bottom-[12px] z-[60] mx-auto flex max-w-[760px] flex-col gap-[14px] rounded-[20px] bg-white p-[20px] text-[14px] text-[var(--color-gris-dk)] shadow-[0_6px_30px_rgba(0,0,0,0.18)] sm:flex-row sm:items-center"
  >
    <p class="flex-1 [line-height:1.4]">
      Usamos una cookie necesaria para mantener tu sesión y un identificador anónimo para medir las visitas. No usamos
      cookies de publicidad. Más información en
      <NuxtLink to="/terminos-y-condiciones" class="font-semibold text-[var(--color-secundario)] underline">Términos y condiciones</NuxtLink>.
    </p>
    <div class="flex shrink-0 flex-wrap gap-[10px]">
      <button type="button" class="rounded-[10px] border border-[var(--color-secundario)] px-[16px] py-[10px] font-bold text-[var(--color-secundario)]" @click="decidir('necesarias')">
        Solo necesarias
      </button>
      <button type="button" class="rounded-[10px] bg-[var(--color-primario)] px-[16px] py-[10px] font-bold text-white" @click="decidir('todas')">
        Aceptar
      </button>
    </div>
  </div>
</template>
