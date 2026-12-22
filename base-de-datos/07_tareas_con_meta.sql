alter table tareas add column meta int not null default 1 check (meta >= 1);

alter table tareas add column maximo int not null default 1;

alter table tareas add constraint maximo_no_menor_que_meta check (maximo >= meta);

alter table tareas add column monedas_extra int not null default 0 check (monedas_extra >= 0);

alter table cumplimientos add column numero int not null default 1 check (numero >= 1);

alter table cumplimientos drop constraint cumplimientos_tarea_id_fecha_key;

alter table cumplimientos add constraint cumplimientos_tarea_fecha_numero_key unique (tarea_id, fecha, numero);