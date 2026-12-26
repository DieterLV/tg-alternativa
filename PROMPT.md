# Prompt para Copilot: plataforma de acceso a contenido

Actúa como desarrollador senior full stack. Construye el sistema descrito aquí **por fases**. Al terminar cada fase, explica qué hiciste y cómo probarlo, y espera mi confirmación. Si algo es ambiguo, pregunta antes de inventar.

## 1. Producto

Plataforma web donde distintos **dueños** publican contenido (cursos, clases grabadas, recetas, tips, fotos, videos, PDF) y venden acceso a él. Cada dueño tiene un "espacio" con su propia URL (`/e/[slug]`), logo y color. El pago es manual (QR o transferencia): el usuario sube el comprobante y el dueño aprueba. El acceso puede vencer o revocarse. No se permite contenido adulto ni material sin derechos.

## 2. Stack

- Next.js (última versión estable, App Router, TypeScript estricto)
- Supabase (Auth con correo, Postgres, Storage, RLS) usando `@supabase/ssr`
- Tailwind CSS, Zod para validar
- Despliegue en Vercel
- Interfaz en español, responsive (primero móvil), moneda Bs, zona horaria America/La_Paz

Revisa la documentación de la versión instalada antes de usar una API (por ejemplo, en Next.js 16 `middleware.ts` pasó a llamarse `proxy.ts`).

## 3. Roles y permisos

| Acción | Visitante | Usuario | Dueño | Superadmin |
|---|---|---|---|---|
| Ver muestras gratis, títulos y portadas | Sí | Sí | Sí | Sí |
| Solicitar acceso y subir comprobante | No | Sí | Sí (otros espacios) | No |
| Ver contenido privado | No | Con acceso vigente | Solo el suyo | Sí (moderación) |
| Crear y editar contenido y planes | No | No | Solo su espacio | No |
| Aprobar, rechazar, revocar accesos | No | No | Solo su espacio | No |
| Crear o suspender espacios y asignar dueños | No | No | No | Sí |

- **Visitante** no es un registro en la base de datos: es alguien sin sesión.
- Todo registro nuevo es `user`. El superadmin convierte a un usuario en `owner` al crearle un espacio.
- El primer superadmin se asigna con SQL. Nadie puede cambiar su propio rol.

## 4. Estructura de carpetas

```
src/
  app/
    (public)/page.tsx
    (public)/e/[slug]/page.tsx
    (public)/e/[slug]/c/[contentId]/page.tsx
    (auth)/login/  (auth)/registro/  (auth)/recuperar/
    auth/callback/route.ts
    (user)/mi-cuenta/            # accesos, vencimientos, solicitudes
    (owner)/panel/               # resumen
    (owner)/panel/contenido/
    (owner)/panel/colecciones/
    (owner)/panel/planes/
    (owner)/panel/solicitudes/
    (owner)/panel/usuarios/
    (owner)/panel/ajustes/       # logo, color, QR de pago
    (admin)/admin/               # espacios, usuarios, estadísticas
  features/{auth,spaces,contents,plans,memberships}/
    components/  actions.ts  queries.ts  schemas.ts
  components/ui/
  lib/supabase/{client,server,admin}.ts
  lib/{auth,dates}.ts
  types/database.ts
  proxy.ts
supabase/
  migrations/
  seed.sql
docs/
```

## 5. Diagramas

### Flujo de acceso
```mermaid
flowchart TD
  A[Visitante entra al espacio] --> B[Ve muestras y contenido bloqueado]
  B --> C{¿Tiene cuenta?}
  C -- No --> D[Se registra]
  C -- Sí --> E[Elige un plan]
  D --> E
  E --> F[Paga por QR y sube comprobante]
  F --> G{Dueño revisa}
  G -- Rechaza --> E
  G -- Aprueba --> H[Acceso activo]
  H --> I[Vence o es revocado] --> E
```

### Estados del acceso
```mermaid
stateDiagram-v2
  [*] --> pending
  pending --> active
  pending --> rejected
  active --> revoked
  active --> expired : expires_at menor que ahora
```

### Modelo de datos
```mermaid
erDiagram
  profiles ||--o{ spaces : posee
  spaces ||--o{ collections : tiene
  spaces ||--o{ contents : publica
  collections |o--o{ contents : agrupa
  contents ||--|| content_assets : protege
  spaces ||--o{ plans : ofrece
  plans ||--o{ memberships : origina
  profiles ||--o{ memberships : solicita
```

## 6. Tablas

Todas con `id uuid` (salvo indicación), `created_at timestamptz` y claves foráneas con índices.

- **profiles**: `id` (= auth.users.id), `full_name`, `role` (`user`, `owner`, `superadmin`). Se crea con un trigger al registrarse.
- **spaces**: `owner_id`, `slug` único, `name`, `description`, `logo_path`, `color`, `payment_qr_path`, `status` (`active`, `suspended`).
- **collections**: `space_id`, `title`, `position`.
- **contents** (datos visibles para todos): `space_id`, `collection_id` nulo, `title`, `summary`, `type` (`video`, `image`, `pdf`, `text`), `cover_path`, `is_free`, `is_published`.
- **content_assets** (protegida): `content_id` PK y FK, `body`, `file_path`, `mime_type`, `size_bytes`.
- **plans**: `space_id`, `collection_id` nulo (nulo = todo el espacio), `name`, `price numeric(10,2)`, `duration_days` nulo (nulo = permanente), `is_active`.
- **memberships**: `user_id`, `space_id`, `plan_id`, `status` (`pending`, `active`, `rejected`, `revoked`), `amount`, `receipt_path`, `starts_at`, `expires_at`, `reviewed_by`, `reviewed_at`. Índice único parcial: una sola solicitud `pending` por usuario y plan.

"Vencido" no se guarda: se calcula con `expires_at <= now()`.

## 7. Seguridad (obligatorio)

- Activar **RLS en todas las tablas**. Ocultar botones no es seguridad.
- Funciones SQL `is_superadmin()`, `owns_space(space_id)` y `has_access(content_id)`, con `security definer` y `search_path` fijo.
- `has_access`: el contenido está publicado, el espacio activo y (es gratis, o hay una membresía `active`, vigente, del mismo espacio y que cubra su colección). El dueño y el superadmin también pueden leer.
- `content_assets` solo se lee si `has_access`. `contents` publicados se leen sin sesión.
- Las membresías solo cambian mediante funciones: `request_access`, `review_request`, `revoke_membership`. El usuario nunca fija estado, monto ni fechas: salen del plan.
- Al renovar antes de vencer, sumar los días desde el vencimiento actual.
- Storage: `covers` (público), `content` (privado), `receipts` (privado; lo ven su autor, el dueño del espacio y el superadmin). Rutas `{space_id}/...`.
- Archivos privados y muestras: URL firmada de corta duración (ej. 5 min), generada en el servidor **después** de verificar `has_access`.
- La secret key (service role) solo en el servidor, nunca con prefijo `NEXT_PUBLIC_`.
- Subir archivos directo del navegador a Supabase (no a través de Vercel). Validar tipo y tamaño (máximo 50 MB).
- En cada Server Action, verificar sesión y permisos, y validar con Zod.

Variables: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`. Incluir `.env.example`.

## 8. Fases

1. Proyecto base, clientes de Supabase, autenticación y protección de rutas por rol.
2. Migraciones, RLS, buckets y datos de prueba (academia de repostería).
3. Panel superadmin: crear y suspender espacios, asignar dueños.
4. Panel dueño: ajustes, colecciones, contenido y planes.
5. Página pública del espacio con muestras y contenido bloqueado.
6. Solicitudes, comprobantes, aprobación, revocación y "mi cuenta".
7. Pruebas de RLS con cada rol (incluir intentos que deben fallar), estados vacíos y de error, y despliegue.

**Criterio de éxito:** un visitante o un usuario sin acceso vigente no puede obtener un archivo privado, ni llamando directamente a la API de Supabase.
