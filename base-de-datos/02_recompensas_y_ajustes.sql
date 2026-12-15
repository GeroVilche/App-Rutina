-- Monedas de cumplimientos no pueden ser negativas
alter table cumplimientos
    add constraint monedas_no_negativas check (monedas_ganadas >= 0);

-- =========================================
-- Recompensas (la tienda)
-- =========================================
create table recompensas (
    id uuid primary key default gen_random_uuid(),
    usuario_id uuid not null references auth.users(id) on delete cascade,
    nombre text not null,
    costo int not null check (costo > 0),
    activa boolean not null default true
);

-- =========================================
-- Canjes
-- =========================================
