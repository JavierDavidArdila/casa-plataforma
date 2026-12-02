<script setup lang="ts">
import { TERMINOS, TERMINOS_VERSION } from '~/data/terminos'

useSeoPagina({
  title: 'Términos y condiciones — C.A.S.A.',
  description: 'Términos y condiciones del programa C.A.S.A., ofrecido por Cuidar es 360 S.A.S. (Colombia): acceso, pagos, reembolsos, datos personales y propiedad intelectual.',
})
</script>

<template>
  <div class="flex max-w-[900px] flex-col gap-[28px] px-[30px] py-[30px] text-[16px] text-[var(--color-gris-dk)] [line-height:1.5]">
    <div class="flex flex-col gap-[10px]">
      <h1 class="text-[36px] font-bold leading-none text-[var(--color-secundario)]">Términos y condiciones</h1>
      <p class="text-[14px] text-[var(--color-tinta-suave)]">{{ TERMINOS_VERSION }}</p>
    </div>
    <section v-for="seccion in TERMINOS" :key="seccion.titulo" class="flex flex-col gap-[10px]">
      <h2 class="text-[20px] font-bold leading-tight text-[var(--color-secundario)]">{{ seccion.titulo }}</h2>
      <p v-for="parrafo in seccion.parrafos" :key="parrafo">{{ parrafo }}</p>
    </section>
    <p>
      ¿Dudas o reclamaciones? Escríbenos en
      <NuxtLink to="/comuniquemonos" class="font-semibold text-[var(--color-secundario)] underline">Comuniquémonos</NuxtLink>.
    </p>
  </div>
</template>
