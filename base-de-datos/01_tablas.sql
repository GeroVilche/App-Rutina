-- =========================================
-- Tareas
-- =========================================
create table tareas (
    id uuid primary key default gen_random_uuid(),
    usuario_id uuid not null references auth.users(id) on delete cascade,
    nombre text not null,
    monedas int not null default 5,
    frecuencia text not null default 'unica'
        check (frecuencia in ('unica', 'diaria', 'cada_n_dias', 'dias_semana')),
    cada_n_dias int,
    dias_semana int[],
    fecha date,
    activa boolean not null default true,
    creado_en timestamptz not null default now()
);

-- =========================================
-- Cumplimientos (cada vez que tildo una tarea)
-- =========================================
create table cumplimientos (
    id uuid primary key default gen_random_uuid(),
    usuario_id uuid not null references auth.users(id) on delete cascade,
    tarea_id uuid not null references tareas(id) on delete cascade,
    fecha date not null,
    monedas_ganadas int not null,
    creado_en timestamptz not null default now(),
    unique (tarea_id, fecha)
);