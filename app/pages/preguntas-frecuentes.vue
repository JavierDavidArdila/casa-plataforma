<script setup lang="ts">
import { FAQ_INTRO, PREGUNTAS_FRECUENTES } from '~/data/preguntas-frecuentes'

useSeoPagina({
  title: 'Preguntas frecuentes sobre el cuidado a distancia — C.A.S.A.',
  description: 'Cómo cuidar a tus padres en Latinoamérica desde otro país: culpa, hermanos, desarraigo, red de apoyo y bien-estar. Respuestas de C.A.S.A.',
})

// FAQPage en JSON-LD: las mismas preguntas y respuestas visibles (Google exige que coincidan).
useHead({
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: PREGUNTAS_FRECUENTES.map((p) => ({
          '@type': 'Question',
          name: p.pregunta,
          acceptedAnswer: { '@type': 'Answer', text: p.respuesta },
        })),
      }),
    },
  ],
})
</script>

<template>
  <div>
    <section class="flex flex-col gap-[18px] px-[30px] py-[30px]">
      <h1 class="text-[36px] font-bold leading-none text-[var(--color-secundario)]">Preguntas frecuentes</h1>
      <p class="max-w-[760px] text-[16px] text-[var(--color-gris-dk)] [line-height:1.3]">{{ FAQ_INTRO }}</p>
    </section>

    <section class="flex flex-col gap-[16px] border-t border-[#dcdcdc] px-[30px] py-[40px]">
      <details
        v-for="(p, i) in PREGUNTAS_FRECUENTES"
        :key="p.pregunta"
        class="group rounded-[30px] bg-white px-[30px] py-[22px]"
        :open="i === 0"
      >
        <summary class="flex cursor-pointer list-none items-start justify-between gap-[20px] [&::-webkit-details-marker]:hidden">
          <span class="flex flex-col gap-[6px]">
            <span class="text-[12px] font-semibold uppercase tracking-wide text-[var(--color-primario)]">{{ p.tema }}</span>
            <h2 class="text-[18px] font-bold text-[var(--color-secundario)] [line-height:1.25]">{{ p.pregunta }}</h2>
          </span>
          <span class="mt-[18px] shrink-0 text-[24px] leading-none text-[var(--color-secundario)] transition-transform group-open:rotate-45" aria-hidden="true">+</span>
        </summary>
        <div class="flex flex-col items-start gap-[14px] pt-[14px]">
          <p class="text-[16px] text-[var(--color-gris-dk)] [line-height:1.45]">{{ p.respuesta }}</p>
          <NuxtLink v-if="p.enlace" :to="p.enlace.to" class="text-[16px] font-semibold text-[var(--color-secundario)] underline hover:text-[var(--color-primario)]">
            {{ p.enlace.texto }} →
          </NuxtLink>
        </div>
      </details>
    </section>

    <section class="flex flex-col items-center gap-[20px] border-t border-[#dcdcdc] px-[30px] py-[50px] text-center">
      <p class="max-w-[560px] text-[16px] text-[var(--color-gris-dk)]">¿No encontraste lo que buscabas? Escríbenos y te respondemos.</p>
      <BotonCasa to="/comuniquemonos">Comuniquémonos</BotonCasa>
    </section>
  </div>
</template>
