-- =========================================
-- Movimientos
-- =========================================
create table movimientos (
    id uuid primary key default gen_random_uuid(),
    usuario_id uuid not null references auth.users(id) on delete cascade,
    cantidad int not null check (cantidad <> 0),
    motivo text not null check (motivo in ('tarea', 'canje', 'bonus_racha', 'compra_salvador')),
    cumplimiento_id uuid references cumplimientos(id) on delete set null,
    canje_id uuid references canjes(id) on delete set null,
    fecha date not null,
    creado_en timestamptz not null default now()
);

-- =========================================
-- Movimientos Salvadores
-- =========================================
create table movimientos_salvadores (
    id uuid primary key default gen_random_uuid(),
    usuario_id uuid not null references auth.users(id) on delete cascade,
    cantidad int not null check (cantidad <> 0),
    motivo text not null check (motivo in ('regalo', 'compra', 'uso')),
    tarea_id uuid references tareas(id) on delete set null,
    fecha date not null,
    creado_en timestamptz not null default now()
);

-- =========================================
-- Configuracion
-- =========================================
create table configuracion (
    usuario_id uuid primary key references auth.users(id) on delete cascade,
    precio_salvador int not null default 1000 check (precio_salvador > 0),
    hora_corte int not null default 4 check (hora_corte between 0 and 23),
    max_salvadores int not null default 2 check (max_salvadores >= 0)
);