alter table tareas
    add constraint monedas_tarea_no_negativas check (monedas >= 0);