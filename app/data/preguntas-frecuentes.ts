// Preguntas frecuentes (Word "CASA_Textos_y_FAQ_Optimizados_28Nov2026", Fernando, 28 nov 2026).
// Van como texto visible y sin sesión, con su FAQPage en JSON-LD (pedido de SEO/IA del mismo Word).
// `enlace` agrega un vínculo cruzado al final de la respuesta.
export interface PreguntaFrecuente {
  tema: string
  pregunta: string
  respuesta: string
  enlace?: { to: string; texto: string }
}

export const FAQ_INTRO =
  'Respuestas breves para orientarte sobre el cuidado a distancia y sobre C.A.S.A. No sustituyen los videos ni las herramientas descargables del programa.'

export const PREGUNTAS_FRECUENTES: PreguntaFrecuente[] = [
  {
    tema: 'Orientación',
    pregunta: '¿Cómo cuidar a mis padres en Latinoamérica si vivo en Estados Unidos o en otro país?',
    respuesta:
      'La distancia cambia la manera de estar presentes, pero no el amor ni el compromiso con nuestros padres. Escucharlos cuidadosamente, interesarnos por sus necesidades y mantener un contacto cercano son buenos puntos de partida. También es importante trabajar en equipo con quienes están cerca de ellos y acordar cómo podemos ayudar desde el exterior. Cuidar a distancia no significa hacerlo todo: significa encontrar juntos una forma de acompañar con respeto, cariño y organización.',
  },
  {
    tema: 'Herramientas',
    pregunta: '¿Qué herramientas necesito para cuidar a mis padres desde otro país?',
    respuesta:
      'Cuidar a distancia requiere algo más que llamadas y videollamadas. Ayudan una comunicación constante, un directorio de contactos, información importante organizada y acuerdos claros con familiares o cuidadores cercanos. Tan importante como esas herramientas es la empatía: escuchar a quien cuida presencialmente y cuidar también tu propio bien-estar. C.A.S.A. se enfoca especialmente en los desafíos emocionales de este camino. Puedes comenzar con nuestro Cuestionario de Bienestar.',
    enlace: { to: '/test', texto: 'Hacer el Cuestionario de Bienestar' },
  },
  {
    tema: 'Conflictos familiares',
    pregunta: '¿Cómo repartir responsabilidades con mis hermanos si ellos están en Latinoamérica y yo vivo en el extranjero?',
    respuesta:
      'El cuidado funciona mejor cuando todos aportan según sus posibilidades, sin suponer que quien vive cerca debe hacerlo todo. Conviene conversar sobre las necesidades de nuestros padres y distribuir tareas concretas: acompañamiento, citas médicas, alimentación, transporte, gestiones, gastos o apoyo emocional. Un hermano puede ser mejor organizando y otro acompañando. Lo importante es acordar responsabilidades justas, escucharse y revisarlas periódicamente. La distancia no impide participar; exige una manera diferente de hacerlo.',
  },
  {
    tema: 'Culpa',
    pregunta: '¿Cómo manejar la culpa por haber emigrado y dejar a mis padres en mi país de origen?',
    respuesta:
      'Emigrar suele responder a una búsqueda legítima de oportunidades, seguridad o crecimiento. Aun así, es natural sentir culpa cuando nuestros padres envejecen lejos de nosotros. En lugar de juzgarte por la distancia, pregúntate cómo puedes estar presente hoy: escuchar, acompañar, organizar apoyo y contribuir dentro de tus posibilidades. No siempre podemos estar físicamente cerca, pero sí construir otras formas de querernos y cuidarnos. La distancia también puede fortalecer nuestros vínculos.',
  },
  {
    tema: 'Desarraigo',
    pregunta: '¿Cómo enfrentar la tristeza de estar lejos de mis padres?',
    respuesta:
      'Extrañar a los padres, la familia y la vida que dejamos atrás es una parte humana de emigrar. El desarraigo no significa perder nuestras raíces: algunas costumbres y vínculos permanecen, mientras otros se transforman con la vida en el nuevo país. Date permiso de sentir tristeza y, al mismo tiempo, reconocer lo que has construido con esfuerzo. Mantener pequeños rituales de contacto y compartir recuerdos puede acercarnos. No se trata de elegir entre dos vidas, sino de encontrar un lugar para lo mejor de ambas.',
  },
  {
    tema: 'Organización',
    pregunta: '¿Qué hago si mis padres necesitan ayuda y no tienen a nadie cerca?',
    respuesta:
      'Aunque parezca difícil, es posible comenzar a construir una red de apoyo desde la distancia. Piensa en tres círculos alrededor del cuidador principal: el MICRO, más cercano (familia); uno intermedio, MEDIO (amistades y personas de confianza como los vecinos del mismo edificio o de las casas vecinas, el cerrajero, el plomero, los mensajeros y los comercios cercanos a los que los padres son asiduos, como farmacias, tiendas, cafeterías o restaurantes), y otro más amplio, MACRO (servicios de salud, organizaciones, iglesia y comunidad). Prepara un directorio con contactos, acuerda quién podría ayudar en una urgencia y mantén comunicación con esa red. También existen recursos tecnológicos, siempre respetando la autonomía y el consentimiento de tus padres. En el libro ¡Ahora soy papá de mis papás! desarrollamos con más detalle este enfoque en el capítulo V.',
    enlace: { to: '/libros', texto: 'Conoce los libros' },
  },
  {
    tema: 'Bien-estar',
    pregunta: '¿Cómo saber si cuidar a distancia está afectando mi bienestar emocional?',
    respuesta:
      'Si cuidar desde lejos te genera preocupación constante, dificultades para descansar, tensión familiar o presión económica, vale la pena mirar cómo te estás sintiendo. Para ayudarte a reconocer tu situación creamos el Cuestionario de Bienestar C.A.S.A., que explora aspectos emocionales, familiares y prácticos del cuidado a distancia. Sus resultados son orientativos y no constituyen un diagnóstico clínico. Responderlo puede ser un primer paso para identificar qué necesitas organizar, conversar o cambiar para cuidar sin descuidarte.',
    enlace: { to: '/test', texto: 'Hacer el Cuestionario de Bienestar' },
  },
  {
    tema: 'Servicios',
    pregunta: '¿Dónde encuentro un programa en español para aprender a cuidar a distancia?',
    respuesta:
      'C.A.S.A., creado por el equipo de ¡Ahora soy papá de mis papás!, es un programa de bien-estar en español para cuidadores familiares a distancia. Sus cuatro pilares —Comprender, Acompañar, Sostener y Aliviar— abordan la culpa, los conflictos familiares, el estrés y otras emociones que aparecen al cuidar desde otro país. A través de contenidos audiovisuales y actividades prácticas, busca ayudarte a acompañar a tus seres queridos sin dejarte a ti en último lugar. Conócelo en www.casacuidadoadistancia.com.',
    enlace: { to: '/registrarse', texto: 'Inscríbete en C.A.S.A.' },
  },
]
