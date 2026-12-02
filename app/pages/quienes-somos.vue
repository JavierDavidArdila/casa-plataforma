<script setup lang="ts">
// Quiénes somos (Word "CASA_Textos_y_FAQ_Optimizados_28Nov2026", sección 3): vuelve al menú y
// se enlaza desde el Home con "Conoce más". Fotos: solo hay la de Fernando; las demás usan el avatar.
useSeoPagina({
  title: 'Quiénes somos — C.A.S.A.',
  imagen: '/images/figma/hero-quienes-somos.jpg',
  description:
    'C.A.S.A. nace de ¡Ahora soy papá de mis papás!, la iniciativa de Fernando Roca Correa para acompañar a las familias que cuidan a sus padres mayores, también desde lejos.',
})

const equipo = [
  {
    nombre: 'Fernando Roca Correa',
    descripcion: 'Cuidador, conferencista, mentor familiar, autor de ¡Ahora soy papá de mis papás! y creador del programa C.A.S.A.',
    foto: '/images/equipo/fernando-roca.jpg',
  },
  { nombre: 'Luz María Arbeláez', descripcion: 'Psicóloga y comunicadora. Asesora científica del programa C.A.S.A.' },
  { nombre: 'Oscar Javier Ávila', descripcion: 'Diseñador gráfico encargado de crear la imagen del proyecto.' },
  { nombre: 'Alejandra Sánchez', descripcion: 'Diseñadora interactiva, creó las animaciones y el material gráfico del programa.' },
]
</script>

<template>
  <div>
    <HeroCasa imagen="/images/figma/hero-quienes-somos.jpg" alt="Quiénes somos" />

    <section class="flex max-w-[900px] flex-col gap-[16px] px-[30px] pb-[40px] text-[16px] text-[var(--color-gris-dk)] [line-height:1.5]">
      <h1 class="text-[36px] font-bold leading-none text-[var(--color-secundario)]">Quiénes somos</h1>
      <h2 class="text-[24px] font-bold leading-tight text-[var(--color-secundario)]">Una experiencia de cuidado que se convirtió en un propósito</h2>
      <p>
        C.A.S.A. nace del trabajo de ¡Ahora soy papá de mis papás!, una iniciativa creada por Fernando Roca Correa para
        acompañar a las familias que asumen el cuidado de sus padres mayores. Su origen combina la experiencia personal de
        cuidar durante más de 12 años a su madre y a su suegra, ambas con Alzheimer, con el aprendizaje de profesionales de
        la salud y del cuidado, y las historias de familias que viven el desafío de acompañar desde lejos.
      </p>
      <p>
        Fernando es autor de ¡Ahora soy papá de mis papás! y de su edición …a la distancia, concebida especialmente a partir
        de las experiencias de personas que emigraron y acompañan la vejez de sus padres desde Estados Unidos y Canadá. Esta
        última edición cuenta con prólogo del periodista Jorge Ramos. Ambos libros y C.A.S.A. forman parte de un mismo
        propósito: transformar la manera de cuidar, empezando por el bien-estar de quien cuida.
      </p>
    </section>

    <section class="flex flex-col gap-[16px] border-t border-[#dcdcdc] px-[30px] py-[40px] text-[16px] text-[var(--color-gris-dk)] [line-height:1.5]">
      <h2 class="text-[24px] font-bold leading-tight text-[var(--color-secundario)]">Experiencia y equipo</h2>
      <p class="max-w-[900px]">
        Fernando Roca Correa cursó el Diplomado Internacional en Nueva Longevidad de la Universidad CMUCH, dirigido por el
        Dr. Diego Bernardini. Ha trabajado en temas de economía del cuidado y nueva longevidad, y comparte orientaciones para
        las familias a través de su sección «La Píldora del Cuidado» en Blu Radio y de entrevistas en medios nacionales e
        internacionales.
      </p>
      <p class="max-w-[900px]">
        El equipo cuenta también con la psicóloga y comunicadora Luz María Arbeláez, con más de 20 años de experiencia en
        terapia, asesoría a empresas y acompañamiento del duelo. Este trabajo integra conocimiento profesional con una mirada
        cercana a la realidad cotidiana de las familias cuidadoras.
      </p>
      <div class="grid gap-[30px] pt-[10px] sm:grid-cols-2 xl:grid-cols-4">
        <ProfileCard v-for="persona in equipo" :key="persona.nombre" :nombre="persona.nombre" :descripcion="persona.descripcion" :foto="persona.foto" />
      </div>
      <p>
        Y otro grupo importante de profesionales del desarrollo interactivo y la producción audiovisual, como
        <strong>David Ángel</strong> y <strong>Andrés Hernández</strong>.
      </p>
    </section>

    <section class="flex flex-col items-start gap-[16px] border-t border-[#dcdcdc] px-[30px] py-[40px] text-[16px] text-[var(--color-gris-dk)] [line-height:1.5]">
      <h2 class="text-[24px] font-bold leading-tight text-[var(--color-secundario)]">La conversación continúa</h2>
      <p class="max-w-[900px]">
        En nuestros libros y espacios de orientación abordamos preguntas que muchas familias se hacen: ¿cómo repartir las
        responsabilidades?, ¿qué hacer cuando aparece el Alzheimer?, ¿cómo resolver desacuerdos entre hermanos?, ¿cómo cuidar
        sin dejar de vivir? Queremos que nadie sienta que debe encontrar todas las respuestas a solas.
      </p>
      <div class="flex flex-wrap gap-[16px]">
        <BotonCasa to="/libros">Conoce los libros</BotonCasa>
        <BotonCasa to="/preguntas-frecuentes">Preguntas frecuentes</BotonCasa>
      </div>
    </section>
  </div>
</template>
