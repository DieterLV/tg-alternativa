# Plan de desarrollo — Alternativa

**Fecha:** 2026-12-26
**Especificación:** [PROMPT.md](./PROMPT.md)
**Estado del código:** hay un scaffold funcional de Next.js y pantallas/SQL iniciales, pero varios módulos siguen siendo placeholders. No considerar ninguna fase completa hasta que pase sus criterios de salida.

## Resumen

Desarrollar la plataforma como entregas pequeñas y verificables: primero estabilizar el scaffold, luego establecer autenticación y seguridad de datos, y después completar los flujos por rol. El orden prioriza RLS y Storage antes de publicar archivos, para que ningún flujo de UI sea la única barrera de acceso.

Cada fase termina con una demostración y validación de aceptación. Después de presentar el resultado, se espera la confirmación del usuario antes de iniciar la fase siguiente.

## Requisitos del producto

- **REQ-001 — Plataforma base:** Next.js App Router, TypeScript estricto, Supabase SSR, Tailwind, Zod, variables documentadas y despliegue en Vercel.
- **REQ-002 — Autenticación:** registro, inicio/cierre de sesión, confirmación de correo y recuperación de contraseña; nuevos perfiles son `user`.
- **REQ-003 — Roles y rutas:** roles `user`, `owner` y `superadmin`; protección de rutas por sesión y rol; ningún usuario puede escalar su propio rol.
- **REQ-004 — Modelo de datos:** perfiles, espacios, colecciones, contenido público, assets privados, planes y membresías con índices, claves foráneas y estados definidos.
- **REQ-005 — Aislamiento en Postgres:** RLS en todas las tablas; funciones seguras con `search_path` fijo; derechos de lectura/escritura limitados por rol y espacio.
- **REQ-006 — Archivos protegidos:** buckets `covers`, `content` y `receipts`; límites de tipo/tamaño; archivos privados solo con permisos verificados y URLs firmadas de corta duración.
- **REQ-007 — Administración:** superadmin crea y suspende espacios y asigna dueños a usuarios existentes.
- **REQ-008 — Gestión del dueño:** configuración del espacio, colecciones, contenido y planes; cada dueño administra solamente su espacio.
- **REQ-009 — Catálogo público:** visitantes ven datos publicados, muestras gratuitas y contenido bloqueado; cada espacio usa `/e/[slug]`, logo y color.
- **REQ-010 — Solicitudes y pagos:** usuario solicita acceso a un plan, presenta comprobante; dueño aprueba/rechaza y puede revocar; precio y duración proceden del plan.
- **REQ-011 — Vigencia:** expiración calculada, acceso permanente cuando corresponda y renovación que suma días desde el vencimiento vigente.
- **REQ-012 — Cuenta del usuario:** listado de solicitudes, estado y vencimientos; estados vacíos y errores comprensibles.
- **REQ-013 — Experiencia local:** interfaz en español, mobile-first, precios en Bs y fechas en zona `America/La_Paz`.
- **REQ-014 — Uso responsable:** no publicar contenido adulto ni material sin derechos; el proceso de publicación/moderación debe informar y aplicar esta regla.
- **REQ-015 — Verificación y entrega:** pruebas funcionales y negativas por rol, build/lint, guía de configuración y despliegue.

## Contexto técnico

**Lenguaje/runtime:** TypeScript estricto sobre Next.js 16 App Router y React.
**Servicios:** Supabase Auth, Postgres y Storage; `@supabase/ssr` para sesiones SSR.
**Validación:** Zod en límites de entrada; funciones SQL para transiciones sensibles de membresías.
**Despliegue:** Vercel; secretos solo en entorno server-side.
**Restricciones:** archivos hasta 50 MB; almacenamiento directo desde el navegador; moneda Bs; zona horaria `America/La_Paz`; no confiar en controles visuales como autorización.

## Revisión inicial y riesgos conocidos

El prototipo tiene páginas y una migración inicial, no un producto listo para producción. La primera fase debe registrar y separar lo que ya existe de lo que está terminado. La fase de seguridad debe revisar como mínimo:

1. Que una política de actualización de `profiles` no permita a cada usuario cambiar su propio `role`.
2. Que las políticas de Storage vinculen la ruta del objeto a su espacio, dueño o usuario, y no autoricen inserciones solo por tener sesión.
3. Que las funciones de membresía validen el estado de origen y las transiciones permitidas; no solo el rol del actor.
4. Que las solicitudes validen que el comprobante realmente pertenece al solicitante y al bucket/ruta esperados.
5. Que los enlaces de retorno de autenticación no permitan redirecciones externas.
6. Que el seed no dependa de elegir arbitrariamente un dueño y pueda ejecutarse de forma repetible.

Estos puntos son condiciones de salida de la Fase 2; las políticas actuales no deben tratarse como aprobadas por existir una migración.

## Constitución y directrices

No hay archivo de constitución ni artefactos de arquitectura independientes en el repositorio. Se toman como restricciones normativas los requisitos de seguridad y stack de `PROMPT.md`. No aplica una guía de migración de frameworks: este trabajo desarrolla el producto sobre el stack definido.

## Fases de implementación

### Fase 1 — Base reproducible y auditoría del scaffold

**Objetivo:** que cualquier desarrollador pueda ejecutar y validar la misma base local antes de sumar más funcionalidades.
**Incluye:** revisar el estado actual, documentación de Next.js instalado, configuración, variables, tipos y criterios de CI.
**Requisitos:** REQ-001, REQ-013, REQ-015.
**Dependencias:** ninguna.

**Criterios de salida**
- `npm run build` y `npm run lint` ejecutan de forma repetible.
- `.env.example` describe todas las variables y ninguna clave secreta se expone al navegador.
- Se documenta cómo levantar el proyecto y dónde aplicar migraciones.
- La auditoría identifica explícitamente placeholders y deuda; no se declara terminada una funcionalidad solo por existir una ruta.

**Tareas**
- [ ] T001 [Plan:1.1] Auditar scaffold, rutas, scripts y páginas incompletas de `src/`, `package.json` y `PROMPT.md`.
- [ ] T002 [Plan:1.1] Documentar configuración local, Supabase y comandos de validación en `README.md` y `.env.example`.
- [ ] T003 [Plan:1.2] Definir comandos de lint/build y validación de TypeScript en `package.json` y configuración del proyecto.
- [ ] T004 [Plan:1.2] Revisar uso de las APIs instaladas de Next.js 16 en `src/proxy.ts`, rutas y documentación aplicable.

### Fase 2 — Fundamentos de datos, autenticación y seguridad

**Objetivo:** definir e implementar las barreras de autorización en Supabase antes de confiar contenido o comprobantes reales.
**Incluye:** modelo y migraciones revisadas, trigger de perfil, funciones SQL, RLS, Storage, auth y tests negativos.
**Requisitos:** REQ-002, REQ-003, REQ-004, REQ-005, REQ-006, REQ-015.
**Dependencias:** Fase 1.

**Criterios de salida**
- Migración aplicable desde una base limpia y seed idempotente con datos de repostería.
- Todo objeto de negocio tiene RLS; operaciones críticas no pueden ejecutarse mediante `INSERT/UPDATE` directo del cliente.
- Tests demuestran que un visitante/usuario sin acceso no obtiene un asset privado, ni por Storage ni por API.
- Roles no pueden ser alterados por el propio usuario; solo el mecanismo administrativo autorizado puede asignarlos.
- Registro, login, logout, confirmación y recuperación tienen estados de éxito y error.

**Tareas**
- [ ] T005 [Plan:2.1] Revisar tablas, restricciones, índices y transiciones del modelo en `supabase/migrations/20261226000000_initial_schema.sql`.
- [ ] T006 [Plan:2.1] Corregir políticas de perfiles y asignación de roles en `supabase/migrations/20261226000000_initial_schema.sql`.
- [ ] T007 [Plan:2.2] Restringir políticas de Storage por bucket, espacio, autor y operación en `supabase/migrations/20261226000000_initial_schema.sql`.
- [ ] T008 [Plan:2.2] Endurecer `request_access`, `review_request`, `revoke_membership` y renovaciones en la migración SQL.
- [ ] T009 [Plan:2.3] Crear pruebas SQL de permisos positivos y negativos por rol en `supabase/tests/`.
- [ ] T010 [Plan:2.3] Hacer reproducible el escenario de academia de repostería en `supabase/seed.sql`.
- [ ] T011 [Plan:2.4] Completar login, registro, logout y callback en `src/features/auth/` y `src/app/auth/callback/route.ts`.
- [ ] T012 [Plan:2.4] Implementar recuperación y cambio de contraseña en `src/app/(auth)/recuperar/` y `src/features/auth/`.
- [ ] T013 [Plan:2.4] Validar sesión y rol en `src/proxy.ts` y en cada operación server-side protegida.

### Fase 3 — Administración de espacios y dueños

**Objetivo:** que el superadmin gestione de forma segura la creación y suspensión de espacios.
**Requisitos:** REQ-003, REQ-007.
**Dependencias:** Fase 2.

**Criterios de salida**
- Solo superadmin puede crear o suspender un espacio y asignar el rol `owner`.
- Slug duplicado, usuario inválido y fallos de base de datos producen mensajes visibles, sin cambios parciales.
- Usuario común y dueño no pueden elevar sus roles ni modificar espacios ajenos.

**Tareas**
- [ ] T014 [Plan:3.1] Implementar consultas de usuarios/espacios y estados en `src/features/spaces/queries.ts`.
- [ ] T015 [Plan:3.1] Completar acciones administrativas con autorización, validación y errores explícitos en `src/features/spaces/admin-actions.ts`.
- [ ] T016 [Plan:3.2] Completar el panel de administración y sus estados vacíos/error en `src/app/(admin)/admin/page.tsx`.
- [ ] T017 [Plan:3.2] Añadir pruebas de asignación de dueño y suspensión en `src/features/spaces/` y `supabase/tests/`.

### Fase 4 — Herramientas del dueño

**Objetivo:** que un dueño configure su espacio y publique contenido y planes sin cruzar los límites de otros espacios.
**Requisitos:** REQ-003, REQ-006, REQ-008, REQ-014.
**Dependencias:** Fase 3.

**Criterios de salida**
- CRUD de ajustes, colecciones, contenidos y planes con pertenencia comprobada en servidor y RLS.
- Subidas directas a Storage limitadas por tamaño, MIME, bucket y ruta del espacio.
- Publicar contenido requiere confirmar derechos y cumplir las reglas de contenido; queda definida la vía de moderación.
- Todo formulario tiene validación, carga, error, éxito y empty state.

**Tareas**
- [ ] T018 [Plan:4.1] Crear esquemas Zod y consultas de `spaces`, `collections`, `contents` y `plans` bajo `src/features/`.
- [ ] T019 [Plan:4.1] Implementar Server Actions de ajustes y administración de colecciones con autorización por espacio.
- [ ] T020 [Plan:4.2] Implementar carga validada de logo, portada, QR y assets en Storage desde componentes cliente.
- [ ] T021 [Plan:4.2] Implementar CRUD y publicación de contenido con política de uso responsable en `src/features/contents/`.
- [ ] T022 [Plan:4.3] Implementar CRUD de planes y cobertura por espacio/colección en `src/features/plans/`.
- [ ] T023 [Plan:4.3] Completar pantallas de gestión de dueño bajo `src/app/(owner)/panel/`.

### Fase 5 — Espacios públicos y muestras

**Objetivo:** presentar espacios y catálogo sin filtrar datos privados y con navegación móvil clara.
**Requisitos:** REQ-009, REQ-013.
**Dependencias:** Fases 2 y 4.

**Criterios de salida**
- Visitantes ven solo espacios activos y metadatos/contenidos publicados.
- Contenido de pago se muestra como bloqueado; muestras gratuitas usan una política de acceso comprobada.
- Espacios aplican logo/color, portada y navegación responsive; datos vacíos y espacios suspendidos tienen estados comprensibles.

**Tareas**
- [ ] T024 [Plan:5.1] Implementar consulta pública segura de espacio, colecciones y catálogo en `src/features/spaces/queries.ts`.
- [ ] T025 [Plan:5.1] Completar la página `/e/[slug]` y estados de espacio no disponible en `src/app/(public)/e/[slug]/page.tsx`.
- [ ] T026 [Plan:5.2] Completar la vista de contenido gratuito/bloqueado en `src/app/(public)/e/[slug]/c/[contentId]/page.tsx`.
- [ ] T027 [Plan:5.2] Validar navegación móvil, colores, accesibilidad y formato Bs/La Paz en rutas públicas.

### Fase 6 — Solicitudes, comprobantes y decisiones del dueño

**Objetivo:** completar el ciclo de solicitar acceso, revisar el comprobante y habilitar/revocar acceso.
**Requisitos:** REQ-006, REQ-010, REQ-011.
**Dependencias:** Fases 2, 4 y 5.

**Criterios de salida**
- Solo usuario autenticado puede solicitar; una solicitud pendiente por usuario y plan.
- El monto procede del plan; ni usuario ni formulario envían estado, precio, vigencia ni usuario destino.
- Comprobante privado visible solo para autor, dueño del espacio y superadmin.
- Aprobar/rechazar/revocar solo afecta solicitudes elegibles del espacio del dueño.
- Renovación, acceso permanente y expiración respetan las reglas de negocio.

**Tareas**
- [ ] T028 [Plan:6.1] Completar validación de plan, sesión y comprobante en `src/features/memberships/`.
- [ ] T029 [Plan:6.1] Completar carga y envío de comprobantes privados en `src/components/ReceiptUploadForm.tsx`.
- [ ] T030 [Plan:6.2] Implementar revisión/rechazo/revocación con errores visibles en `src/features/memberships/owner-actions.ts`.
- [ ] T031 [Plan:6.2] Proteger la vista de comprobantes y solicitudes en `src/app/(owner)/panel/solicitudes/page.tsx`.
- [ ] T032 [Plan:6.3] Validar fechas de expiración y URLs firmadas en `src/app/api/private/[contentId]/route.ts` y `src/lib/dates.ts`.
- [ ] T033 [Plan:6.3] Añadir pruebas de transición, renovación y acceso vencido/revocado en `supabase/tests/`.

### Fase 7 — Mi cuenta y seguimiento de accesos

**Objetivo:** que el usuario entienda sus solicitudes, accesos activos, rechazos y vencimientos.
**Requisitos:** REQ-010, REQ-011, REQ-012, REQ-013.
**Dependencias:** Fase 6.

**Criterios de salida**
- La lista refleja datos actuales autorizados por RLS; una membresía vencida se presenta como vencida sin persistir un estado nuevo.
- Errores, ausencia de datos, espera de aprobación y vencimiento son estados distintos y comprensibles.
- Todas las fechas se formatean para `America/La_Paz` y precios para Bs.

**Tareas**
- [ ] T034 [Plan:7.1] Implementar consulta de membresías y estados derivados en `src/features/memberships/queries.ts`.
- [ ] T035 [Plan:7.1] Completar la página de cuenta y sus estados en `src/app/(user)/mi-cuenta/page.tsx`.
- [ ] T036 [Plan:7.2] Añadir helpers de fecha y moneda en `src/lib/dates.ts` y pruebas de formatos/vencimientos.

### Fase 8 — Verificación integral y despliegue

**Objetivo:** demostrar el criterio de éxito del producto y habilitar un despliegue repetible.
**Requisitos:** REQ-001, REQ-003, REQ-005, REQ-006, REQ-013, REQ-014, REQ-015.
**Dependencias:** Fases 1–7.

**Criterios de salida**
- Pruebas de seguridad cubren visitante, usuario sin acceso, usuario activo, dueño y superadmin, incluidos intentos que deben fallar.
- Build y lint pasan; revisión manual confirma errores, vacíos y flujos de extremo a extremo.
- Vercel usa secretos server-side correctos y Supabase tiene redirect URLs, buckets y migraciones configurados.
- El criterio de éxito —no obtener archivo privado directamente desde Supabase sin acceso— queda probado.
- El dueño recibe un resumen de cambios, instrucciones para probar y riesgos pendientes; se espera confirmación antes de declarar lista la fase.

**Tareas**
- [ ] T037 [Plan:8.1] Completar pruebas de flujos y estados en `src/` y `supabase/tests/`.
- [ ] T038 [Plan:8.1] Ejecutar y corregir `npm run lint`, `npx tsc --noEmit` y `npm run build`.
- [ ] T039 [Plan:8.2] Documentar despliegue, variables y configuración de Supabase en `README.md` y `.env.example`.
- [ ] T040 [Plan:8.2] Ejecutar checklist de despliegue Vercel y prueba final de acceso directo a Storage.

## Estrategia de pruebas

- **Tipo de aplicación:** sitio server-rendered y rutas API/Server Actions.
- **Jornadas críticas:** registro/login; alta de espacio por superadmin; publicación por dueño; visita anónima a catálogo; compra manual y revisión; expiración/revocación.
- **Pruebas prioritarias:** PostgreSQL/RLS y Storage con tokens por rol; pruebas de funciones SQL para transiciones; validaciones TypeScript/build/lint; prueba de navegador móvil para jornadas completas.
- **Datos:** fixtures aislados por UUID, con usuarios por rol y un espacio de academia; seed repetible y separado de datos de producción.
- **Aceptación de seguridad:** intento anónimo/sin permiso no puede leer `content_assets`, descargar objeto de `content` ni obtener URL firmada válida.

## Estructura objetivo

```text
src/
  app/
    (public)/page.tsx
    (public)/e/[slug]/page.tsx
    (public)/e/[slug]/c/[contentId]/page.tsx
    (auth)/login/ registro/ recuperar/
    auth/callback/route.ts
    (user)/mi-cuenta/
    (owner)/panel/{contenido,colecciones,planes,solicitudes,usuarios,ajustes}/
    (admin)/admin/
    api/private/[contentId]/route.ts
  features/{auth,spaces,contents,plans,memberships}/
    actions.ts  queries.ts  schemas.ts
  components/
  lib/supabase/{client,server,admin}.ts
  lib/{auth,dates}.ts
  types/database.ts
  proxy.ts
supabase/
  migrations/
  tests/
  seed.sql
docs/
```

## Requirement Mapping

| REQ ID | Descripción | Plan Items | Evidencia de implementación |
|---|---|---|---|
| REQ-001 | Plataforma base y despliegue | 1.1, 1.2, 8.2 | `package.json`, `.env.example`, `README.md`, Vercel |
| REQ-002 | Autenticación de usuario | 2.4 | `src/features/auth/`, `src/app/(auth)/`, `src/app/auth/callback/route.ts` |
| REQ-003 | Roles y permisos de rutas | 2.1, 2.4, 3.1 | Migraciones, `src/proxy.ts`, acciones admin |
| REQ-004 | Modelo de datos | 2.1 | `supabase/migrations/`, `src/types/database.ts` |
| REQ-005 | RLS y aislamiento | 2.1, 2.2, 2.3, 8.1 | Políticas SQL y `supabase/tests/` |
| REQ-006 | Storage protegido | 2.2, 4.2, 6.1, 6.3, 8.1 | Migración Storage, formularios, API privada |
| REQ-007 | Administración de espacios | 3.1, 3.2 | `src/features/spaces/`, `src/app/(admin)/admin/page.tsx` |
| REQ-008 | Gestión del dueño | 4.1, 4.2, 4.3 | `src/features/{spaces,contents,plans}/`, `src/app/(owner)/panel/` |
| REQ-009 | Catálogo público | 5.1, 5.2 | `src/app/(public)/e/`, `src/features/spaces/queries.ts` |
| REQ-010 | Solicitud y revisión de pago | 6.1, 6.2, 7.1 | `src/features/memberships/`, panel de solicitudes y cuenta |
| REQ-011 | Vigencia y renovaciones | 2.2, 6.3, 7.1, 7.2 | Funciones SQL, `src/lib/dates.ts`, pruebas |
| REQ-012 | Mi cuenta | 7.1 | `src/app/(user)/mi-cuenta/page.tsx` |
| REQ-013 | Español, móvil, Bs y La Paz | 1.2, 5.2, 7.2, 8.1 | Formularios, formatos y pruebas UI |
| REQ-014 | Reglas de contenido y moderación | 4.2, 8.1 | Flujo de publicación, reglas de moderación y pruebas |
| REQ-015 | Validación integral | 1.2, 2.3, 8.1, 8.2 | Scripts, pruebas, documentación y verificación de despliegue |
