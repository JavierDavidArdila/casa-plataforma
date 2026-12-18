# Pendiente: terminar la invitación por correo a los referidos

> Instrucciones para Claude Code (o quien retome esto). Rama: `invitacion-referidos`.
> Escrito el 18 dic 2026. **Este repositorio es público:** no escribas aquí ni en commits nombres,
> correos ni celulares de usuarios o referidos. Para verlos, consulta la base de datos.

## Contexto

El cliente (Fernando, ASPP) reportó: *"La programación de referidos no está funcionando. No llega el
correo a los 3 referidos"*. No era una falla: el correo **nunca se había programado**.
`server/api/referidos.post.ts` solo guardaba los referidos en D1.

En esta rama se agregó:

| Archivo | Qué hace |
|---|---|
| `server/utils/correo.ts` → `armarInvitacionReferido` / `enviarInvitacionReferido` | Correo de invitación con el diseño de C.A.S.A. (logo, 4 pilares, botón a `/registrarse` con UTM `utm_source=referido`). Responder llega a Fernando. |
| `server/utils/invitaciones.ts` → `invitarReferidos` | Envía a una lista de ids de `referidos`, marca `invitado_en` o guarda `invitacion_error`. No reenvía a quien ya tiene `invitado_en` salvo con `reenviar: true`. |
| `server/api/referidos.post.ts` | Al guardar el formulario, invita automáticamente a los 3 referidos. Si el envío falla, el formulario igual queda guardado. |
| `server/api/admin/invitar.post.ts` | `POST /api/admin/invitar` con cabecera `X-Admin-Clave`. Cuerpo `{ ids: number[], reenviar?: boolean }` o `{ pendientes: true }`. |
| `server/api/admin/respuestas.get.ts` | La tabla `referidos` del reporte ahora trae `id`, `invitado_en` e `invitacion_error`. |
| `server/utils/admin.ts` | `claveAdminValida` (comparación en tiempo constante, antes estaba dentro de `respuestas.get.ts`). |
| `app/pages/admin/index.vue` | Pestaña Referidos: columna "Invitación" (Pendiente / ✓ Enviada fecha / Falló), botón por fila "Enviar invitación" o "Reenviar", y botón "Enviar invitación a pendientes (N)". |
| `migrations/0012_invitacion_referidos.sql` | Columnas `referidos.invitado_en` y `referidos.invitacion_error`. |

`nuxt build` pasa. `nuxt typecheck` muestra los mismos errores que ya había en `main` (faltan los tipos de
Cloudflare: `D1Database`, `SendEmail`, `R2Bucket`); no se agregaron errores de otro tipo.

## Estado al 18 dic 2026

- [x] Código en la rama `invitacion-referidos` (hecho sobre `main` del 1 dic, commit `06c0df0`).
- [x] **Migración 0012 ya aplicada en producción** (`casa-test-bienestar-db`, 18 dic 2026). Verificado: 9
      referidos, columnas vacías. **No volver a correrla** (daría "duplicate column").
- [ ] Unir la rama con el código local y publicar.
- [ ] Probar el envío real.
- [ ] Aprobación del texto del correo por el cliente.
- [ ] Enviar la invitación a los 4 referidos reales.

## Pasos para terminar

### 1. Unir la rama (en `/home/javier/plataforma_casa`, WSL)

```bash
git status                       # si hay cambios sin commit, hacer commit antes
git fetch origin invitacion-referidos
git merge origin/invitacion-referidos
```

GitHub estaba desactualizado respecto al PC (último push: 1-2 dic). Si hay conflictos, resolverlos
**conservando lo nuevo del PC** y agregando lo de esta rama. Lo más probable es que choquen
`server/utils/correo.ts`, `server/api/referidos.post.ts` y `app/pages/admin/index.vue`. Si en el PC ya
existe una migración `0012_*`, renombrar la de esta rama al siguiente número libre (sin volver a aplicarla:
ya está en producción).

Después del merge: `pnpm install` si hace falta y `npx nuxt build` para confirmar que compila.

### 2. Publicar

```bash
pnpm run deploy                  # nuxt build && wrangler deploy
```

Comprobar que `https://casacuidadoadistancia.com/admin` carga y que la pestaña Referidos muestra la
columna "Invitación".

### 3. Probar el envío real antes de invitar a nadie

Requiere `RESEND_API_KEY` (o el binding `EMAIL`) en el Worker. Los correos de felicitación ya salen en
producción, así que debería estar configurado.

Opción A: con una cuenta de prueba, llenar `/referidos` con 3 correos propios y confirmar que llegan las 3
invitaciones y que en `/admin` aparecen como "✓ Enviada".

Opción B: revisar con consultas de solo lectura:

```bash
npx wrangler d1 execute casa-test-bienestar-db --remote --command \
  "SELECT id, envio_id, invitado_en, invitacion_error FROM referidos ORDER BY id"
```

Si `invitacion_error` tiene texto, el envío falló: revisar el mensaje (Resend, dominio, remitente
`casa@casacuidadoadistancia.com`). Borrar los referidos de prueba después si ensucian el reporte.

### 4. Aprobación del cliente

Mostrarle a Fernando el correo antes de enviarlo a referidos reales. Asunto:
*"{Quien refiere} te invita a C.A.S.A. — Del Cuidado a Distancia"*. El texto está en
`armarInvitacionReferido` (`server/utils/correo.ts`). Si pide cambios, editar ahí y volver a publicar.

### 5. Invitar a los referidos reales (solo con aprobación del cliente)

En `/admin` → Referidos usar **"Enviar invitación" fila por fila**, solo con estos ids de `referidos`:

| id | Motivo |
|---|---|
| **4, 5, 6** | Formulario del 8 dic. Reales. |
| **9** | Formulario del 16 dic, posición 3. Real. |

**No usar "Enviar invitación a pendientes"** mientras existan los demás, porque son pruebas:

| id | Por qué NO invitar |
|---|---|
| 1, 2, 3 | Formulario de prueba del 4 dic (el usuario del equipo se refirió a sí mismo). |
| 7, 8 | Son el propio Fernando (cliente) con dos correos suyos. |

Opción: borrar o marcar los de prueba para que "pendientes" quede limpio. **Pedir permiso antes de borrar
datos en producción.**

### 6. Confirmar

Volver a correr la consulta del paso 3: los ids 4, 5, 6 y 9 deben tener `invitado_en` con fecha y
`invitacion_error` vacío. Avisarle al cliente.

## Otros hallazgos (para contarle al cliente)

- **Registro estancado:** el último usuario nuevo es del 6 dic. Embudo del 6 oct al 18 dic: 231 visitantes,
  56 entran a `/registrarse`, 14 lo envían, 10 crean la cuenta. **El 75 % abandona en `/registrarse`.**
  Vale la pena revisar ese formulario (largo, campos obligatorios, celular con indicativo).
- **Países sin normalizar:** "Colombia", "COLOMBIA", "colombia" en `usuarios.pais_residencia`; convendría
  una lista desplegable.
- El cliente pidió una "sábana" en Excel con todos los datos. Se le entregó el 18 dic (sin contraseñas,
  tokens ni IP). Si la vuelve a pedir, armar el mismo Excel con consultas de solo lectura a D1. La pestaña
  `/admin` ya permite descargar cada tabla en CSV.
