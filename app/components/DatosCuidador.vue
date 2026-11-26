<script setup lang="ts">
// Campos del cuidador (edad, contacto, país, a quién cuida...). Los usa /registrarse y, para quien
// entra con Google/Facebook/Apple, el primer paso del Cuestionario de Bienestar.
import {
  ANIOS_1_A_50, CIUDADES_CANADA, CIUDADES_USA, GENEROS, OTRA_CIUDAD, PAISES_ORIGEN, PAISES_RESIDENCIA, PERSONAS_CUIDADAS,
} from '~/data/ubicaciones'
import type { FormCuidador } from '~/utils/datosCuidador'

const props = defineProps<{ form: FormCuidador }>()
const form = props.form

const ciudades = computed(() => (form.paisResidencia === 'Canadá' ? CIUDADES_CANADA : CIUDADES_USA))
const pideEstadoYCiudad = computed(() => form.ciudad === OTRA_CIUDAD)
watch(() => form.paisResidencia, () => {
  form.ciudad = ''
})

function alternarPersona(persona: string) {
  const i = form.aQuienAyudas.indexOf(persona)
  if (i === -1) form.aQuienAyudas.push(persona)
  else form.aQuienAyudas.splice(i, 1)
}

// Indicativo del teléfono: necesario para poder escribirles por WhatsApp.
const indicativos = [
  { valor: '+1', etiqueta: '+1 EE. UU. y Canadá' },
  { valor: '+57', etiqueta: '+57 Colombia' },
  { valor: '+52', etiqueta: '+52 México' },
  { valor: '+54', etiqueta: '+54 Argentina' },
  { valor: '+591', etiqueta: '+591 Bolivia' },
  { valor: '+55', etiqueta: '+55 Brasil' },
  { valor: '+56', etiqueta: '+56 Chile' },
  { valor: '+506', etiqueta: '+506 Costa Rica' },
  { valor: '+53', etiqueta: '+53 Cuba' },
  { valor: '+593', etiqueta: '+593 Ecuador' },
  { valor: '+503', etiqueta: '+503 El Salvador' },
  { valor: '+34', etiqueta: '+34 España' },
  { valor: '+502', etiqueta: '+502 Guatemala' },
  { valor: '+504', etiqueta: '+504 Honduras' },
  { valor: '+505', etiqueta: '+505 Nicaragua' },
  { valor: '+507', etiqueta: '+507 Panamá' },
  { valor: '+595', etiqueta: '+595 Paraguay' },
  { valor: '+51', etiqueta: '+51 Perú' },
  { valor: '+1787', etiqueta: '+1 Puerto Rico' },
  { valor: '+1809', etiqueta: '+1 Rep. Dominicana' },
  { valor: '+598', etiqueta: '+598 Uruguay' },
  { valor: '+58', etiqueta: '+58 Venezuela' },
]
</script>

<template>
  <div class="flex w-full flex-col gap-[25px]">
    <input v-model="form.edad" type="number" min="1" max="120" inputmode="numeric" required placeholder="Edad* (escribe el número)" aria-label="Edad" class="campo-casa" />
    <label class="flex flex-col gap-[8px]">
      <span class="px-[20px] text-[14px] text-[var(--color-secundario)]">Fecha de nacimiento* (selecciona en el calendario)</span>
      <input v-model="form.fechaNacimiento" type="date" required aria-label="Fecha de nacimiento" class="campo-casa" />
    </label>
    <select v-model="form.genero" required aria-label="Género" class="campo-casa" :class="{ vacio: !form.genero }">
      <option value="" disabled>Género*</option>
      <option v-for="g in GENEROS" :key="g" :value="g">{{ g }}</option>
    </select>
    <div class="flex gap-[10px]">
      <select v-model="form.indicativo" aria-label="Indicativo del país" class="campo-casa !w-[190px] shrink-0 !pl-[14px] !pr-[36px] !text-[13px]">
        <option v-for="i in indicativos" :key="i.etiqueta" :value="i.valor">{{ i.etiqueta }}</option>
      </select>
      <input v-model="form.movil" type="tel" inputmode="tel" required placeholder="Teléfono móvil*" aria-label="Teléfono móvil (sin indicativo)" class="campo-casa min-w-0 flex-1" />
    </div>
    <input v-model="form.empresa" placeholder="Empresa (opcional)" aria-label="Empresa (opcional)" class="campo-casa" />

    <select v-model="form.paisOrigen" required aria-label="País de origen" class="campo-casa" :class="{ vacio: !form.paisOrigen }">
      <option value="" disabled>País de origen*</option>
      <option v-for="pais in PAISES_ORIGEN" :key="pais" :value="pais">{{ pais }}</option>
    </select>
    <select v-model="form.paisResidencia" required aria-label="País de residencia" class="campo-casa" :class="{ vacio: !form.paisResidencia }">
      <option value="" disabled>País de residencia*</option>
      <option v-for="pais in PAISES_RESIDENCIA" :key="pais" :value="pais">{{ pais === 'Otro' ? 'Otro, cuál' : pais }}</option>
    </select>

    <template v-if="form.paisResidencia === 'Otro'">
      <input v-model="form.paisOtro" required placeholder="País*" aria-label="País de residencia (otro)" class="campo-casa" />
      <input v-model="form.ciudadOtra" required placeholder="Ciudad*" aria-label="Ciudad" class="campo-casa" />
    </template>
    <template v-else-if="form.paisResidencia">
      <select v-model="form.ciudad" required aria-label="Ciudad" class="campo-casa" :class="{ vacio: !form.ciudad }">
        <option value="" disabled>Ciudad*</option>
        <option v-for="c in ciudades" :key="c" :value="c">{{ c }}</option>
        <option :value="OTRA_CIUDAD">Otra, cuál</option>
      </select>
      <template v-if="pideEstadoYCiudad">
        <input v-model="form.estadoOtro" required placeholder="Estado*" aria-label="Estado" class="campo-casa" />
        <input v-model="form.ciudadOtra" required placeholder="Ciudad*" aria-label="Ciudad (otra)" class="campo-casa" />
      </template>
    </template>

    <fieldset class="flex flex-col gap-[10px] px-[20px]">
      <legend class="etiqueta-casa mb-[8px]">¿A quién ayudas, cuidas o has cuidado a distancia?*</legend>
      <label v-for="persona in PERSONAS_CUIDADAS" :key="persona" class="flex cursor-pointer items-center gap-[10px] text-[16px] text-[var(--color-gris-dk)]">
        <input type="checkbox" :checked="form.aQuienAyudas.includes(persona)" class="size-[16px] accent-[var(--color-primario)]" @change="alternarPersona(persona)" />
        {{ persona }}
      </label>
    </fieldset>

    <select v-model="form.haceCuantoVivesFuera" required aria-label="¿Hace cuántos años vives fuera de tu país?" class="campo-casa" :class="{ vacio: !form.haceCuantoVivesFuera }">
      <option value="" disabled>¿Hace cuántos años vives fuera de tu país?*</option>
      <option v-for="n in ANIOS_1_A_50" :key="n" :value="n">{{ n }} {{ n === '1' ? 'año' : 'años' }}</option>
    </select>
    <select v-model="form.aniosCuidando" required aria-label="¿Cuánto tiempo llevas apoyando o cuidando a la distancia?" class="campo-casa" :class="{ vacio: !form.aniosCuidando }">
      <option value="" disabled>¿Cuánto tiempo llevas apoyando o cuidando a la distancia?*</option>
      <option v-for="n in ANIOS_1_A_50" :key="n" :value="n">{{ n }} {{ n === '1' ? 'año' : 'años' }}</option>
    </select>
  </div>
</template>
