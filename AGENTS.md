# Guía de trabajo para agentes · Mi aula (`mi-aula-aplicaciones`)

El código de este repositorio manda aquí. Todo cambio debe respetar las decisiones de **Portal y aplicaciones interactivas.md** en `2do-Cerebro-Daniel`.

## 1. Infraestructura y compatibilidad
- **Alojamiento:** GitHub + **Cloudflare Pages** (`public/` + `functions/`) con base de datos **D1** (binding `DB`, base `mi-aula-db`).
- **Runtime:** Node.js `>=22` sin dependencias externas (`package.json` sin `dependencies`). `server.js` ofrece el servidor local equivalente con persistencia en `data/aula-db.json`.
- **Dispositivos objetivo (responsive obligatorio):** PDI con Android, PC, tablets, portátiles y Chromebooks.

## 2. Acceso y seguridad (invariantes)
- Las **actividades del portal son públicas** (práctica libre sin registro obligatorio).
- La **edición queda reservada al propietario**.
- El **panel docente** (`/docente`, `/api/teacher/*`) es privado y mantiene siempre **doble capa: inicio de sesión (Cloudflare Access) además del PIN**. Nunca relajes ni elimines esta protección.
- Mantener las protecciones de CSRF, sanitización de exportación CSV, límites de cuota (`SESSION_LIMITS` en `functions/_lib/core.mjs`) y privacidad de la lista de clase (*Clave de aula*).

## 3. Registro de uso unificado (todas las apps)
- Al abrir una actividad desde el portal (`public/abrir.html`), preguntar si es **Trabajo en el aula** o **Práctica libre**; en modo aula permitir seleccionar **uno o varios alumnos** (además de código corto y QR).
- Guardar por intento: **porcentaje de éxito**, **tiempo empleado**, **intentos acertados y fallados** y **fecha y hora**.
- Consulta exclusiva del propietario en el panel docente: **por sesión y respuestas** y **por alumno y aplicación**.

## 4. Paridad obligatoria entre entornos
- Cualquier cambio en la API, seguridad, cuotas o lógica de negocio debe mantenerse sincronizado entre:
  - `server.js` (servidor Node local)
  - `functions/api/[[route]].js` y `functions/_lib/` (`core.mjs`, `db.js`, `plans.mjs`, `study.mjs`, `book.mjs`)
  - `schema.sql` (si cambia el esquema D1; recuerda que D1 se inicializa automáticamente en la primera visita)

## 5. Checklist al añadir o modificar una aplicación
1. Registrar/verificar el ID en `BUILT_IN_APPS` (y que aparezca una sola vez en su área).
2. Ubicar la app en `public/apps/<id>/` sin scripts externos.
3. Cablear `public/registro.js` (`window.Aula`) y `data-aula-read` para lectura en voz alta y registro unificado.
4. Integrar acceso en catálogo (`public/scripts/catalogo.js`), temas y retos cuando proceda.
5. Actualizar la precarga y subir la versión de caché en `public/sw.js`.
6. Añadir/actualizar una interacción real en `actions` dentro de `tests/recorridos.py` (solo rutas auxiliares van en `extra` de `tests/run.js`).
7. Actualizar `README.md` si cambia el catálogo o el comportamiento visible.

## 6. Verificación y flujo de cambios
Antes de abrir una PR hacia `main`, ejecutar desde la raíz:

```bash
npm test
npm run test:browser
```

- Trabaja siempre en una rama temática y abre PR hacia `main` (revisa que pasen las cuatro comprobaciones de `.github/workflows/ci.yml` y la vista previa de Cloudflare Pages).
- No subas `wrangler.toml` con IDs reales ni archivos temporales de `data/`.
