<script setup lang="ts">
// Menú lateral. Ajustes de la reunión del 25 nov 2026:
// - textos en azul y amarillo al pasar el cursor (y en la página activa);
// - sin los rótulos "Noticias" / "Nosotros" ni la búsqueda;
// - Quiénes somos de nuevo en el menú (Word del 28 nov) y Preguntas frecuentes como último ítem;
// - "Con el respaldo de" con el logo de ¡Ahora soy papá de mis papás! al lado, como en las guías.
// En el celular el mismo menú se abre como panel desde el botón ☰ de la barra superior.
const links = [
  { to: '/prensa', label: 'Prensa', icon: 'mic' },
  { to: '/libros', label: 'Libros', icon: 'bookmark' },
  { to: '/quienes-somos', label: 'Quiénes somos', icon: 'group' },
  { to: '/comuniquemonos', label: 'Comuniquémonos', icon: 'comment' },
  { to: '/preguntas-frecuentes', label: 'Preguntas frecuentes', icon: 'help' },
] as const

const menuAbierto = useState('menu-abierto', () => false)
const route = useRoute()
watch(() => route.path, () => {
  menuAbierto.value = false
})
</script>

<template>
  <div
    v-if="menuAbierto"
    class="fixed inset-0 z-40 bg-black/40 md:hidden"
    aria-hidden="true"
    @click="menuAbierto = false"
  />
  <aside
    class="w-[272px] shrink-0 bg-white shadow-[1px_0_0_#e6e6e6] md:block"
    :class="menuAbierto ? 'fixed inset-y-0 left-0 z-50 block overflow-y-auto' : 'hidden'"
  >
    <div class="sticky top-0 flex flex-col items-center py-[30px]">
      <button
        type="button"
        class="absolute right-[12px] top-[12px] p-[8px] text-[var(--color-secundario)] md:hidden"
        aria-label="Cerrar menú"
        @click="menuAbierto = false"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
      </button>

      <NuxtLink to="/" class="flex w-[272px] flex-col items-center pb-[20px]" aria-label="C.A.S.A. — Del Cuidado a Distancia">
        <img
          src="/images/brand/casa-logo.png"
          alt="C.A.S.A. Del Cuidado a Distancia"
          width="213"
          height="49"
          class="h-[49px] w-[213px] object-contain"
        />
      </NuxtLink>

      <nav class="flex w-full flex-col pt-[10px]">
        <NuxtLink
          v-for="link in links"
          :key="link.to"
          :to="link.to"
          class="flex items-center gap-[10px] px-[30px] py-[20px] text-[16px] font-semibold text-[var(--color-secundario)] transition-colors hover:text-[var(--color-primario)]"
          active-class="!text-[var(--color-primario)]"
        >
          <IconoMenu :nombre="link.icon" />
          {{ link.label }}
        </NuxtLink>
      </nav>

      <a
        href="https://ahorasoypapademispapas.com"
        target="_blank"
        rel="noopener"
        class="flex w-full items-center gap-[12px] px-[30px] py-[20px]"
      >
        <span class="text-[12px] leading-tight text-[var(--color-secundario)]">Con el respaldo de</span>
        <img
          src="/images/brand/assp-logo.png"
          alt="¡Ahora soy papá de mis papás!"
          width="50"
          height="50"
          class="size-[50px] shrink-0 object-contain"
        />
      </a>
    </div>
  </aside>
</template>
