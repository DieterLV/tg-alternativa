# Pruebas manuales de RLS

Ejecutar con cuatro usuarios: visitante, usuario sin acceso, dueño y superadmin.

1. Visitante: leer una `contents` publicada y rechazar lectura de `content_assets` o URL directa de Storage.
2. Usuario sin acceso: intentar insertar/actualizar `memberships`; debe fallar. `has_access` debe devolver falso.
3. Usuario con membresía activa: leer el asset correspondiente, pero no otro espacio o colección fuera de su plan.
4. Dueño: aprobar/rechazar/revocar solo membresías de su espacio. No puede modificar espacios ajenos.
5. Superadmin: puede leer los assets para moderación y crear/suspender espacios.
6. Renovación: aprobar una extensión antes del vencimiento debe sumar días desde el vencimiento actual.
7. Storage: un usuario sin acceso no puede crear URL firmada ni descargar `content/{space_id}/...`.
