<script setup lang="ts">
useSeoPagina({
  title: 'C.A.S.A. — Del Cuidado a Distancia',
  description: 'El primer Programa de Bienestar para cuidadores a distancia: Cuestionario de Bienestar, videos y acompañamiento para quienes cuidan a sus padres desde lejos.',
})

// Datos estructurados (Organization + WebSite) con la URL canónica de la raíz.
const sitioUrl = String(useRuntimeConfig().public.siteUrl).replace(/\/$/, '')
useHead({
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Organization',
            '@id': `${sitioUrl}/#organizacion`,
            name: 'C.A.S.A. — Del Cuidado a Distancia',
            url: `${sitioUrl}/`,
            logo: `${sitioUrl}/images/brand/casa-logo.png`,
          },
          {
            '@type': 'WebSite',
            '@id': `${sitioUrl}/#sitio`,
            url: `${sitioUrl}/`,
            name: 'C.A.S.A. — Del Cuidado a Distancia',
            inLanguage: 'es-CO',
            publisher: { '@id': `${sitioUrl}/#organizacion` },
          },
        ],
      }),
    },
  ],
})

import { VIDEOS } from '~/data/videos'
import { EDICION_COLOMBIA, EDICION_USA } from '~/data/libro'
import { PRENSA } from '~/data/prensa'

// Servido desde R2 (bucket casa-videos) por server/routes/videos; no es un asset del build.
const urlVideoBienvenida = '/videos/bienvenida.mp4?v=3'
const reproduciendo = ref(false)
const videoEl = ref<HTMLVideoElement | null>(null)

function precargar() {
  if (videoEl.value && videoEl.value.preload !== 'auto') videoEl.value.preload = 'auto'
}

const { registrar } = useEmbudo()

function reproducir() {
  reproduciendo.value = true
  registrar('video_bienvenida')
  videoEl.value?.play().catch(() => {})
}

const videosTemporada1 = VIDEOS.map((video, i) => ({
  titulo: `Contenido ${i + 1}. ${video.titulo.toUpperCase()}`,
  descripcion: video.texto,
  boton: `${video.disponible ? 'Ve a' : 'Pronto'} ${video.titulo.toUpperCase()}`,
  to: video.disponible ? `/contenidos/${video.slug}` : undefined,
  disponible: video.disponible,
  imagen: video.imagen,
}))
</script>

<template>
  <div>
    <!-- Hero -->
    <!-- Reunión del 25 nov 2026: video más pequeño y texto al lado, en dos columnas (en el celular,
         el video arriba y el texto debajo). Texto de bienvenida del Word del 28 nov: el título va
         grande y el resto en letra más pequeña, como sugirió el cliente para que no se vea tan largo. -->
    <section class="grid items-start gap-[30px] px-[30px] py-[30px] lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:px-[50px]">
      <div class="relative flex aspect-video min-w-0 items-center justify-center overflow-hidden rounded-[30px] lg:sticky lg:top-[20px]">
        <!-- El <video> vive siempre en la página (solo metadatos hasta el clic) para que, al
             tocar play, el arranque sea inmediato; al acercar el puntero se pide que precargue. -->
        <video
          ref="videoEl"
          :src="urlVideoBienvenida"
          poster="/images/bienvenida-poster.jpg"
          class="absolute inset-0 size-full bg-black object-contain"
          :controls="reproduciendo"
          playsinline
          preload="metadata"
        />
        <template v-if="!reproduciendo">
          <div class="pointer-events-none absolute inset-0 bg-black/20" />
          <button
            type="button"
            aria-label="Reproducir video de bienvenida"
            class="relative text-white"
            @pointerenter="precargar"
            @focus="precargar"
            @touchstart.passive="precargar"
            @click="reproducir"
          >
            <svg width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round">
              <circle cx="20" cy="20" r="18" />
              <path d="m16.5 13 11 7-11 7Z" />
            </svg>
          </button>
        </template>
      </div>

      <div class="flex min-w-0 flex-col items-start gap-[12px] text-[15px] text-[var(--color-gris-dk)] [line-height:1.4]">
        <h1 class="text-[36px] font-bold leading-none text-[var(--color-secundario)]">Bienvenidos a C.A.S.A.</h1>
        <p class="text-[18px] font-bold text-[var(--color-secundario)] [line-height:1.25]">Bien-estar para quienes cuidan a sus padres a distancia.</p>
        <p>
          C.A.S.A. es el primer programa de bien-estar en español creado para quienes viven en el extranjero, lejos de sus
          padres o familiares mayores en Latinoamérica.
        </p>
        <p>
          Un programa pensado para cuidadores familiares a distancia que desean seguir presentes en la vida de sus seres
          queridos, acompañarlos y cuidarlos, sin descuidar su propia vida.
        </p>
        <p>
          A través de nuestros cuatro pilares de la psicología del cuidado: Comprender, Acompañar, Sostener y Aliviar, te
          ayudamos a afrontar la culpa, los conflictos familiares, el estrés y los desafíos emocionales de cuidar desde otro país.
        </p>
        <p class="font-bold text-[var(--color-secundario)]">Porque amar y cuidar a la distancia sí es posible.</p>
        <p>Descubre ahora cómo te sientes frente al cuidado a distancia respondiendo nuestro Cuestionario de Bienestar C.A.S.A.</p>
        <p class="font-bold">Vive y cuida en bien-estar. Esta es tu C.A.S.A.</p>
        <BotonCasa to="/test">Hacer cuestionario de bienestar</BotonCasa>
      </div>
    </section>

    <!-- Primera temporada -->
    <section class="flex flex-col gap-[18px] border-t border-[#dcdcdc] px-[30px] py-[50px]">
      <h2 class="text-[24px] font-bold leading-none text-[var(--color-secundario)]">Primera Temporada</h2>
      <p class="text-[16px] text-[var(--color-gris-dk)] [line-height:1.3]">
        Cuatro pilares del bienestar, cuatro capítulos con contenido (video capacitación + archivo ejercicio descargable +
        apoyo por canal de WhatsApp), uno por cada pilar del cuidado a distancia: Comprender, Aprender, Sostener y
        Aliviar. <strong>¡Inicia ya con el primero: Comprender!</strong>
      </p>
      <div class="grid items-stretch gap-[30px] sm:grid-cols-2 2xl:grid-cols-4">
        <div v-for="video in videosTemporada1" :key="video.titulo" class="flex">
          <VideoCard :titulo="video.titulo" :descripcion="video.descripcion" :imagen="video.imagen" :to="video.to" :deshabilitado="!video.disponible" :texto-boton="video.boton" completa />
        </div>
      </div>
    </section>

    <!-- Prensa -->
    <section class="flex flex-col gap-[18px] border-t border-[#dcdcdc] px-[30px] py-[50px]">
      <h2 class="text-[24px] font-bold leading-none text-[var(--color-secundario)]">Prensa</h2>
      <div class="grid items-stretch gap-[40px] sm:grid-cols-2 2xl:grid-cols-4">
        <div v-for="entrada in PRENSA" :key="entrada.titulo" class="flex">
          <VideoCard
            :titulo="entrada.titulo"
            :descripcion="entrada.descripcion"
            :imagen="entrada.imagen"
            :href="entrada.url"
            :to="entrada.url ? undefined : '/prensa'"
            texto-boton="Ver entrevista"
            completa
          />
        </div>
      </div>
    </section>

    <!-- Libros -->
    <section class="flex flex-col gap-[18px] border-t border-[#dcdcdc] px-[30px] py-[50px]">
      <h2 class="text-[24px] font-bold leading-none text-[var(--color-secundario)]">Libros</h2>
      <div class="grid gap-[40px] md:grid-cols-2">
        <div class="flex items-center gap-[30px] overflow-hidden rounded-[30px] bg-white p-[30px]">
          <div class="h-[212px] w-[178px] shrink-0">
            <img src="/images/libros/colombia-latinoamerica-card.jpg" alt="Colombia y Latinoamérica" class="size-full object-cover" loading="lazy" />
          </div>
          <div class="flex min-w-0 flex-1 flex-col items-start gap-[15px]">
            <p class="text-[16px] font-bold leading-none text-[var(--color-gris-dk)]">Colombia y Latinoamérica</p>
            <p class="text-[16px] text-[var(--color-gris-dk)] [line-height:1.2]">{{ EDICION_COLOMBIA.resumen }}</p>
            <BotonCasa to="/libros">Conoce más</BotonCasa>
          </div>
        </div>
        <div class="flex items-center gap-[30px] overflow-hidden rounded-[30px] bg-white p-[30px]">
          <div class="h-[212px] w-[178px] shrink-0">
            <img src="/images/libros/estados-unidos-canada-card.jpg" alt="Estados Unidos y Canadá" class="size-full object-cover" loading="lazy" />
          </div>
          <div class="flex min-w-0 flex-1 flex-col items-start gap-[15px]">
            <p class="text-[16px] font-bold leading-none text-[var(--color-gris-dk)]">Estados Unidos y Canadá</p>
            <p class="text-[16px] text-[var(--color-gris-dk)] [line-height:1.2]">{{ EDICION_USA.resumen }}</p>
            <BotonCasa to="/libros">Conoce más</BotonCasa>
          </div>
        </div>
      </div>
    </section>

    <!-- Quiénes somos -->
    <section class="grid gap-[30px] border-t border-[#dcdcdc] p-[30px] lg:grid-cols-[minmax(0,634px)_minmax(0,395px)] lg:justify-between">
      <img src="/images/quienes-somos-portada.jpg" alt="Luz María Arbeláez y Fernando Roca Correa conversando en el set de C.A.S.A." class="h-[405px] w-full rounded-[30px] object-cover" loading="lazy" />
      <div class="flex flex-col items-start justify-center gap-[14px] py-6 text-[16px] text-[var(--color-gris-dk)] [line-height:1.3]">
        <h2 class="text-[24px] font-bold leading-none text-[var(--color-secundario)]">Quiénes somos</h2>
        <p>
          Somos los creadores de la metodología de cuidado emocional a distancia C.A.S.A. para quienes cuidan a lo lejos,
          con sus pilares: Comprender, Aprender, Sostener y Aliviar.
        </p>
        <p>Los creadores y productores de la plataforma virtual de educación que inicia su Primera Temporada son:</p>
        <ul class="flex flex-col gap-[8px]">
          <li><strong>Fernando Roca Correa.</strong> Cuidador, conferencista, mentor familiar, autor de ¡Ahora soy papá de mis papás! y creador del programa C.A.S.A.</li>
          <li><strong>Luz Maria Arbelaez.</strong> Psicóloga y comunicadora. Asesora científica del programa.</li>
          <li><strong>Oscar Javier Avila.</strong> Diseñador gráfico encargado de crear la imagen del proyecto.</li>
          <li><strong>Alejandra Sánchez.</strong> Diseñadora interactiva, creó las animaciones y el material gráfico del programa.</li>
        </ul>
        <p>Y otro grupo importante de profesionales del desarrollo interactivo y la producción audiovisual, como <strong>David Ángel</strong> y <strong>Andrés Hernández</strong>.</p>
        <BotonCasa to="/quienes-somos">Conoce más</BotonCasa>
      </div>
    </section>

    <!-- Regístrate -->
    <section class="flex flex-col items-center gap-[20px] border-t border-[#dcdcdc] px-[30px] py-[60px] text-center">
      <h2 class="text-[24px] font-bold leading-none text-[var(--color-secundario)]">Regístrate</h2>
      <p class="max-w-[520px] text-[16px] text-[var(--color-gris-dk)] [line-height:1.2]">
        Cuéntanos un poco de ti, haz el Cuestionario de Bienestar y recibe contenidos pensados para quienes cuidan a
        sus padres a distancia.
      </p>
      <BotonCasa to="/registrarse">Registrarme</BotonCasa>
    </section>
  </div>
</template>
