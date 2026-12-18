<script setup lang="ts">
// Reporte de administración: respuestas del Cuestionario de Bienestar, las tres preguntas de cada
// contenido, referidos, opiniones de invitados/prensa y usuarios. La clave es el secreto
// ADMIN_CLAVE del Worker; se guarda solo en esta pestaña (sessionStorage).
import { PREGUNTAS } from '~/data/test-bienestar'

definePageMeta({ layout: false })
useSeoPagina({ title: 'Administración — C.A.S.A.', description: 'Reporte interno de C.A.S.A.', indexable: false })

const TABLAS = [
  { id: 'cuestionario', nombre: 'Cuestionario de Bienestar' },
  { id: 'preguntas', nombre: 'Preguntas de cada contenido' },
  { id: 'referidos', nombre: 'Referidos' },
  { id: 'opiniones', nombre: 'Opiniones (invitados y prensa)' },
  { id: 'usuarios', nombre: 'Usuarios' },
] as const
type IdTabla = (typeof TABLAS)[number]['id']

// Encabezados legibles: las columnas p5…p15 muestran el texto de su pregunta.
const COLUMNAS_TEST: Record<string, number> = {
  anios_cuidando: 1, mayor_aporte: 2, interlocutores: 3, comunicacion: 4, naturaleza_relacion: 10,
}
function encabezado(col: string) {
  const n = /^p(\d+)$/.exec(col)?.[1]
  const id = n ? Number(n) : COLUMNAS_TEST[col]
  const pregunta = id ? PREGUNTAS.find((p) => p.id === id) : undefined
  return pregunta ? `${id}. ${pregunta.texto}` : col.replaceAll('_', ' ')
}

const clave = ref('')
const tabla = ref<IdTabla>('cuestionario')
const filas = ref<Record<string, unknown>[]>([])
const cargando = ref(false)
const error = ref<string | null>(null)
const filtro = ref('')
const entro = ref(false)

const columnas = computed(() => (filas.value[0] ? Object.keys(filas.value[0]) : []))
const visibles = computed(() => {
  const f = filtro.value.trim().toLowerCase()
  if (!f) return filas.value
  return filas.value.filter((fila) => Object.values(fila).some((v) => String(v ?? '').toLowerCase().includes(f)))
})

async function cargar() {
  cargando.value = true
  error.value = null
  try {
    const r = await $fetch<{ filas: Record<string, unknown>[] }>('/api/admin/respuestas', {
      query: { tabla: tabla.value },
      headers: { 'x-admin-clave': clave.value },
    })
    filas.value = r.filas
    entro.value = true
    sessionStorage.setItem('casa-admin', clave.value)
  } catch (e) {
    error.value = (e as { statusMessage?: string }).statusMessage || 'No se pudo cargar.'
    if ((e as { statusCode?: number }).statusCode === 401) {
      entro.value = false
      sessionStorage.removeItem('casa-admin')
    }
  } finally {
    cargando.value = false
  }
}

function elegir(id: IdTabla) {
  tabla.value = id
  cargar()
}

function csv() {
  const esc = (v: unknown) => `"${String(v ?? '').replaceAll('"', '""')}"`
  const lineas = [columnas.value.map((c) => esc(encabezado(c))).join(','), ...visibles.value.map((f) => columnas.value.map((c) => esc(f[c])).join(','))]
  // BOM para que Excel abra bien las tildes.
  guardarBlob(new Blob(['﻿' + lineas.join('\r\n')], { type: 'text/csv;charset=utf-8' }), `casa-${tabla.value}-${new Date().toISOString().slice(0, 10)}.csv`)
}

// Referidos: invitación por correo (server/api/admin/invitar.post.ts).
const enviandoInvitacion = ref<number | 'todos' | null>(null)
const avisoInvitacion = ref<string | null>(null)
const pendientes = computed(() => (tabla.value === 'referidos' ? filas.value.filter((f) => !f.invitado_en).length : 0))

async function invitar(ids: number[] | 'pendientes', reenviar = false) {
  const cuantos = ids === 'pendientes' ? pendientes.value : ids.length
  const pregunta = ids === 'pendientes'
    ? `¿Enviar la invitación por correo a ${cuantos} referido(s) que aún no la tienen?`
    : reenviar ? '¿Volver a enviar la invitación a este referido?' : '¿Enviar la invitación por correo a este referido?'
  if (!cuantos || !confirm(pregunta)) return
  enviandoInvitacion.value = ids === 'pendientes' ? 'todos' : ids[0]!
  avisoInvitacion.value = null
  try {
    const r = await $fetch<{ enviadas: number; fallidas: number; omitidas: number; errores: { email: string; error: string }[] }>('/api/admin/invitar', {
      method: 'POST',
      headers: { 'x-admin-clave': clave.value },
      body: ids === 'pendientes' ? { pendientes: true } : { ids, reenviar },
    })
    avisoInvitacion.value = `Invitaciones enviadas: ${r.enviadas}.` + (r.fallidas ? ` Fallaron ${r.fallidas}: ${r.errores.map((e) => e.email).join(', ')}.` : '')
    await cargar()
  } catch (e) {
    avisoInvitacion.value = (e as { statusMessage?: string }).statusMessage || 'No se pudo enviar la invitación.'
  } finally {
    enviandoInvitacion.value = null
  }
}

function fechaColombia(v: unknown) {
  if (!v) return ''
  const d = new Date(String(v).replace(' ', 'T') + 'Z')
  return isNaN(d.getTime()) ? String(v) : d.toLocaleString('es-CO', { timeZone: 'America/Bogota', dateStyle: 'medium', timeStyle: 'short' })
}

onMounted(() => {
  const guardada = sessionStorage.getItem('casa-admin')
  if (guardada) {
    clave.value = guardada
    cargar()
  }
})
</script>

<template>
  <div class="min-h-screen bg-[var(--color-fondo)] p-[20px] text-[14px] text-[var(--color-gris-dk)]">
    <div class="mb-[20px] flex flex-wrap items-center justify-between gap-[12px]">
      <h1 class="text-[24px] font-bold text-[var(--color-secundario)]">C.A.S.A. · Administración</h1>
      <NuxtLink to="/" class="text-[var(--color-secundario)] underline">Ir al sitio</NuxtLink>
    </div>

    <form v-if="!entro" class="flex max-w-[420px] flex-col gap-[12px] rounded-[20px] bg-white p-[24px]" @submit.prevent="cargar">
      <label class="font-semibold" for="clave-admin">Clave de administración</label>
      <CampoClave id="clave-admin" v-model="clave" required autocomplete="current-password" />
      <p v-if="error" class="font-semibold text-[#c0392b]">{{ error }}</p>
      <BotonCasa type="submit" :disabled="cargando">{{ cargando ? 'Entrando...' : 'Entrar' }}</BotonCasa>
    </form>

    <template v-else>
      <div class="mb-[14px] flex flex-wrap gap-[8px]">
        <button
          v-for="t in TABLAS"
          :key="t.id"
          type="button"
          class="rounded-[10px] px-[14px] py-[8px] font-semibold"
          :class="tabla === t.id ? 'bg-[var(--color-secundario)] text-white' : 'bg-white text-[var(--color-secundario)]'"
          @click="elegir(t.id)"
        >
          {{ t.nombre }}
        </button>
      </div>
      <div class="mb-[14px] flex flex-wrap items-center gap-[12px]">
        <input v-model="filtro" type="search" placeholder="Filtrar (nombre, email, texto…)" class="w-[320px] max-w-full rounded-[10px] border border-[var(--color-gris-md)] bg-white px-[12px] py-[8px]" />
        <span>{{ visibles.length }} de {{ filas.length }} filas</span>
        <button type="button" class="rounded-[10px] bg-[var(--color-primario)] px-[14px] py-[8px] font-bold text-white" :disabled="!filas.length" @click="csv">Descargar Excel (CSV)</button>
        <button
          v-if="tabla === 'referidos'"
          type="button"
          class="rounded-[10px] bg-[var(--color-secundario)] px-[14px] py-[8px] font-bold text-white disabled:opacity-50"
          :disabled="!pendientes || enviandoInvitacion !== null"
          @click="invitar('pendientes')"
        >
          {{ enviandoInvitacion === 'todos' ? 'Enviando…' : `Enviar invitación a pendientes (${pendientes})` }}
        </button>
        <button type="button" class="text-[var(--color-secundario)] underline" @click="cargar">Actualizar</button>
        <span v-if="cargando">Cargando…</span>
        <span v-if="error" class="font-semibold text-[#c0392b]">{{ error }}</span>
      </div>

      <p v-if="avisoInvitacion" class="mb-[14px] rounded-[10px] bg-white px-[14px] py-[10px] font-semibold text-[var(--color-secundario)]">{{ avisoInvitacion }}</p>

      <div class="overflow-auto rounded-[14px] bg-white">
        <table class="min-w-full border-collapse">
          <thead class="sticky top-0 bg-[var(--color-terciario)] text-left text-white">
            <tr>
              <th v-if="tabla === 'referidos'" class="min-w-[150px] px-[10px] py-[8px] align-bottom text-[12px] font-semibold">Invitación</th>
              <th v-for="c in columnas" :key="c" class="min-w-[120px] max-w-[260px] px-[10px] py-[8px] align-bottom text-[12px] font-semibold">{{ encabezado(c) }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(fila, i) in visibles" :key="i" class="border-t border-[#eee] align-top odd:bg-[#fafafa]">
              <td v-if="tabla === 'referidos'" class="px-[10px] py-[6px]">
                <span v-if="fila.invitado_en" class="block text-[12px] font-semibold text-[#2e7d32]">✓ Enviada {{ fechaColombia(fila.invitado_en) }}</span>
                <span v-else-if="fila.invitacion_error" class="block text-[12px] font-semibold text-[#c0392b]">Falló el envío</span>
                <span v-else class="block text-[12px] text-[var(--color-gris-md)]">Pendiente</span>
                <button
                  type="button"
                  class="mt-[4px] rounded-[8px] border border-[var(--color-secundario)] px-[10px] py-[4px] text-[12px] font-semibold text-[var(--color-secundario)] disabled:opacity-50"
                  :disabled="enviandoInvitacion !== null"
                  @click="invitar([Number(fila.id)], Boolean(fila.invitado_en))"
                >
                  {{ enviandoInvitacion === Number(fila.id) ? 'Enviando…' : fila.invitado_en ? 'Reenviar' : 'Enviar invitación' }}
                </button>
              </td>
              <td v-for="c in columnas" :key="c" class="max-w-[360px] whitespace-pre-wrap break-words px-[10px] py-[6px]">{{ fila[c] ?? '' }}</td>
            </tr>
            <tr v-if="!visibles.length">
              <td :colspan="(columnas.length || 1) + (tabla === 'referidos' ? 1 : 0)" class="px-[10px] py-[20px] text-center">Sin datos.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>
  </div>
</template>
