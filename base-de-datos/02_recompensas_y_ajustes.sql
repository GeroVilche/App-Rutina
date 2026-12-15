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
create table canjes (
    id uuid primary key default gen_random_uuid(),
    usuario_id uuid not null references auth.users(id) on delete cascade,
    recompensa_id uuid not null references recompensas(id) on delete restrict,
    costo_pagado int not null check (costo_pagado > 0),
    fecha date not null,
    creado_en timestamptz not null default now()
);