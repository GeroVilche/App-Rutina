create policy "ver mis tareas" on tareas
    for select to authenticated
    using (usuario_id = (select auth.uid()));

create policy "crear mis tareas" on tareas
    for insert to authenticated
    with check (usuario_id = (select auth.uid()));

create policy "editar mis tareas" on tareas
    for update to authenticated
    using (usuario_id = (select auth.uid()))
    with check (usuario_id = (select auth.uid()));

create policy "borrar mis tareas" on tareas
    for delete to authenticated
    using (usuario_id = (select auth.uid()));

--=============================================================================
create policy "ver mis cumplimientos" on cumplimientos
    for select to authenticated
    using (usuario_id = (select auth.uid()));

create policy "crear mis cumplimientos" on cumplimientos
    for insert to authenticated
    with check (usuario_id = (select auth.uid()));

create policy "borrar mis cumplimientos" on cumplimientos
    for delete to authenticated
    using (usuario_id = (select auth.uid()));

--=============================================================================
create policy "ver mis recompensas" on recompensas
    for select to authenticated
    using (usuario_id = (select auth.uid()));

create policy "crear mis recompensas" on recompensas
    for insert to authenticated
    with check (usuario_id = (select auth.uid()));

create policy "editar mis recompensas" on recompensas
    for update to authenticated
    using (usuario_id = (select auth.uid()))
    with check (usuario_id = (select auth.uid()));

--=============================================================================
create policy "ver mis canjes" on canjes
    for select to authenticated
    using (usuario_id = (select auth.uid()));

create policy "crear mis canjes" on canjes
    for insert to authenticated
    with check (usuario_id = (select auth.uid()));

--=============================================================================
create policy "ver mis movimientos" on movimientos
    for select to authenticated
    using (usuario_id = (select auth.uid()));

create policy "crear mis movimientos" on movimientos
    for insert to authenticated
    with check (usuario_id = (select auth.uid()));

--=============================================================================
create policy "ver mis movimientos de salvadores" on movimientos_salvadores
    for select to authenticated
    using (usuario_id = (select auth.uid()));

create policy "crear mis movimientos de salvadores" on movimientos_salvadores
    for insert to authenticated
    with check (usuario_id = (select auth.uid()));

--=============================================================================
create policy "ver mi configuracion" on configuracion
    for select to authenticated
    using (usuario_id = (select auth.uid()));

create policy "crear mi configuracion" on configuracion
    for insert to authenticated
    with check (usuario_id = (select auth.uid()));

create policy "editar mi configuracion" on configuracion
    for update to authenticated
    using (usuario_id = (select auth.uid()))
    with check (usuario_id = (select auth.uid()));