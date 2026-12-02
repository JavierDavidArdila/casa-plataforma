// Prensa de C.A.S.A. Desde el Word del 28 nov 2026 (Fernando) son estas cuatro entrevistas,
// en el orden en que las envió. La de Al Punto (Univision, cUYoAXlBMWU) pasó a la web de
// ¡Ahora soy papá de mis papás!, igual que RCN, Blu Radio y el resto de la lista "PARA WEB DE ASPP".
// Una entrada sin `url` se muestra como "Próximamente".
export interface EntradaPrensa {
  titulo: string
  descripcion: string
  imagen?: string
  url?: string
}

export const PRENSA_INTRO = 'Aquí puedes ver o escuchar las principales entrevistas de los medios a que hemos sido invitados.'

export const PRENSA: EntradaPrensa[] = [
  {
    titulo: 'Jorge Ramos: Así veo las cosas',
    descripcion: 'Jorge Ramos y Fernando Roca. Dos cuidadores que hablan de cuidar a la distancia y mucho más.',
    imagen: '/images/prensa/jorge-ramos-asi-veo-las-cosas.jpg',
    url: 'https://www.youtube.com/watch?v=AkI8sjxRYkM',
  },
  {
    titulo: 'Noticias Telemundo',
    descripcion: '¡Ahora soy papá de mis papás!, versión Norteamérica: Fernando Roca con Miguel Santiesteban.',
    imagen: '/images/prensa/telemundo-ahora.jpg',
    url: 'https://www.youtube.com/watch?v=c7yt2mtZS84',
  },
  {
    titulo: 'Press Tour Planeta: Despierta América',
    descripcion:
      'Iniciamos en Despierta América de Univisión con dos cuidadores excepcionales de sus padres: Raúl Martínez González y Karla Martínez, con quienes compartimos cómo cuidarlos de cerca y a la distancia, cómo cuidarnos y tener todos envejecimiento activo.',
    imagen: '/images/prensa/press-tour-planeta.jpg',
    url: 'https://www.youtube.com/watch?v=JZkixA1zt94',
  },
  {
    titulo: 'VIX: A Esta Hora',
    descripcion: 'Elián Zidán invitó a Fernando Roca a hablar de cómo cuidar a los padres desde la distancia cuando envejecen.',
    imagen: '/images/prensa/vix-a-esta-hora.jpg',
    url: 'https://www.youtube.com/watch?v=sOeQ3xMBkzA',
  },
]
