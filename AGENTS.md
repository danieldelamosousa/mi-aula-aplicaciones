# Mi aula (`mi-aula-aplicaciones`)

Portal educativo de aplicaciones interactivas (Lengua y Matemáticas para 2.º ciclo de Primaria) con práctica pública sin registro obligatorio y panel docente privado; no gestiona cuentas de alumnado ni admite dependencias externas ni scripts de terceros.

## Comprobaciones antes de subir

- `npm test`
- `npm run test:browser` (obligatorio al tocar interfaz, apps o rutas)
- Nunca saltar comprobaciones ni dar por bueno un cambio sin ejecutarlas.

## Alcance de los cambios

Arregla la causa, aunque el cambio sea grande; no encadenes parches. Si es grande, explica antes el plan. No toques lo ajeno al problema.

## Límites del proyecto

- Si este archivo contradice al código existente, manda el código existente y avisa para actualizar la instrucción.
- **Doble capa en el panel docente (`/docente`, `/api/teacher/*`):** mantener siempre inicio de sesión por Cloudflare Access además del PIN y reservar la edición al propietario; las actividades del portal siguen siendo públicas sin registro (evita exponer datos del alumnado o bloquear la práctica libre en producción, donde los tests locales no prueban Cloudflare Access).
- **Seguridad y privacidad de menores:** no relajar CSRF, sanitización de exportación CSV, límites de cuota (`SESSION_LIMITS`) ni la privacidad de la lista de clase (*Clave de aula*), y no subir IDs reales de Cloudflare ni datos reales de alumnado al repositorio (evita fugas de nombres de menores, inyección en hojas de cálculo o abusos de escritura en D1).
- **Paridad entre servidor local y Cloudflare:** sincronizar cualquier cambio de API, seguridad, cuotas o lógica de negocio entre `server.js`, `functions/api/[[route]].js` (con `functions/_lib/`) y `schema.sql` (evita romper un entorno al tocar solo el otro, ya que el navegador y gran parte de los tests ejecutan `server.js` y no el runtime real de Pages/D1).
- **Sin dependencias externas ni scripts de terceros:** mantener `package.json` sin `dependencies` y las apps autocontenidas (evita romper el despliegue sin build en Cloudflare Pages, el modo offline y el acceso en redes escolares filtradas).
- **Registro unificado en todas las apps:** conservar el flujo *Trabajo en el aula* / *Práctica libre* y el envío de métricas por intento mediante `window.Aula` sin exponer resultados fuera del panel docente (evita apps desconectadas del seguimiento docente o con almacenamiento paralelo).
- **Versión de caché del Service Worker:** subir `CACHE_NAME` en `public/sw.js` siempre que cambien activos precacheados (evita que los dispositivos del aula sigan sirviendo archivos obsoletos, algo que los tests no detectan).
- **Diseño táctil y multidispositivo:** asegurar uso sin depender de `hover` y buena legibilidad en PDI Android, tablets, Chromebooks y PC (evita controles inaccesibles en pantalla táctil o ilegibles en pizarra).
- Commits por lotes con prefijo `[herramienta]`; cambios mediante rama y PR hacia `main`, esperando a que pasen las comprobaciones de CI y la vista previa de Cloudflare Pages.
