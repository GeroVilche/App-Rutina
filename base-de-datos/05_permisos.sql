revoke all on all tables in schema public from anon;
revoke all on all tables in schema public from authenticated;

grant select, insert, update, delete on tareas to authenticated;
grant select, insert, delete on cumplimientos to authenticated;
grant select, insert, update on recompensas to authenticated;
grant select, insert on canjes to authenticated;
grant select, insert on movimientos to authenticated;
grant select, insert on movimientos_salvadores to authenticated;
grant select, insert, update on configuracion to authenticated;