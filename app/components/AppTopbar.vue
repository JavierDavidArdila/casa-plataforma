<script setup lang="ts">
const { sesion, cargarSesion, cerrarSesion } = useAuth()
const menuAbierto = useState('menu-abierto', () => false)

onMounted(() => {
  cargarSesion()
})

async function salir() {
  await cerrarSesion()
  await navigateTo('/')
}
</script>

<template>
  <header class="flex min-h-[100px] flex-wrap items-center justify-between gap-x-4 px-[16px] py-[10px] md:px-[30px]">
    <!-- La búsqueda se quitó (reunión del 25 nov 2026). En el celular, aquí va el botón del menú. -->
    <button
      type="button"
      class="flex items-center gap-[10px] p-[6px] text-[var(--color-secundario)] md:invisible"
      aria-label="Abrir menú"
      @click="menuAbierto = true"
    >
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
        <path d="M4 6h16M4 12h16M4 18h16" />
      </svg>
      <img src="/images/brand/casa-logo.png" alt="C.A.S.A." width="120" height="28" class="h-[28px] w-auto object-contain" />
    </button>

    <div class="flex flex-wrap items-center">
      <template v-if="sesion.autenticado">
        <span class="px-[12px] text-[16px] md:px-[30px] font-semibold leading-none text-[var(--color-secundario)]">
          Hola{{ sesion.nombre ? `, ${sesion.nombre}` : '' }}<template v-if="sesion.codigoUsuario"> · #{{ sesion.codigoUsuario }}</template>
        </span>
        <button type="button" class="px-[12px] py-[10px] text-[16px] hover:!text-[var(--color-primario)] md:px-[30px] font-semibold leading-none text-[var(--color-secundario)]" @click="salir">
          Salir
        </button>
      </template>
      <template v-else>
        <NuxtLink to="/iniciar-sesion" class="flex items-center gap-[10px] px-[12px] py-[10px] transition-colors hover:[&>span]:text-[var(--color-primario)] md:px-[30px]">
          <img src="/images/brand/icon-login.svg" alt="" width="38" height="38" class="size-[38px] shrink-0" />
          <span class="text-[16px] font-semibold leading-none text-[var(--color-secundario)]">Iniciar sesión</span>
        </NuxtLink>
        <NuxtLink to="/registrarse" class="flex items-center gap-[10px] px-[12px] py-[10px] transition-colors hover:[&>span]:text-[var(--color-primario)] md:px-[30px]">
          <img src="/images/brand/icon-registrarse.svg" alt="" width="38" height="38" class="size-[38px] shrink-0" />
          <span class="text-[16px] font-semibold leading-none text-[var(--color-secundario)]">Registrarse</span>
        </NuxtLink>
      </template>
    </div>
  </header>
</template>
