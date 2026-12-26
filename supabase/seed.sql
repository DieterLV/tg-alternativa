-- Ejecutar tras crear el primer superadmin con SQL.
-- Este archivo requiere que se cree primero un usuario owner y que el id se reemplaza.

insert into public.spaces(owner_id, slug, name, description, color)
select id, 'academia-reposteria', 'Academia de Repostería',
       'Recetas, clases y técnicas para reposteros.', '#7c3f2a'
from public.profiles
where role = 'owner'
limit 1
on conflict (slug) do nothing;
