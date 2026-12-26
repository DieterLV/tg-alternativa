# Alternativa

Plataforma Next.js + Supabase para espacios privados con pagos manuales.

## Inicio local

1. Copia `.env.example` a `.env.local` y configura las variables de Supabase.
2. Ejecuta `npm install`.
3. Aplica `supabase/migrations/20261226000000_initial_schema.sql` en Supabase.
4. Crea el primer superadmin con SQL:
   ```sql
   update public.profiles set role = 'superadmin' where id = 'UUID_DEL_USUARIO';
   ```
5. Ejecuta `npm run dev`.

## Seguridad

- RLS activo en todas las tablas.
- Las solicitudes y cambios de membresía solo se realizan mediante funciones SQL.
- Los archivos privados requieren `has_access` y enlaces firmados de 5 minutos.
- La clave secret solo se usa en servidor y nunca se expone al navegador.

# tg-alternativa
