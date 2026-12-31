-- Run within a caller-owned transaction, always rolled back.
insert into auth.users(id) select ('de310005-0000-4000-8000-00000000000'||n)::uuid from generate_series(1,3) n;
insert into public.profiles(id,role,full_name,is_active) values
('de310005-0000-4000-8000-000000000001','academic_manager','TEST SCHEDULE MANAGER',true),
('de310005-0000-4000-8000-000000000002','teacher','TEST SCHEDULE OWNER',true),
('de310005-0000-4000-8000-000000000003','teacher','TEST SCHEDULE PEER',true);
insert into public.teachers(id,user_id) values('de310005-0000-4000-8000-000000000012','de310005-0000-4000-8000-000000000002'),('de310005-0000-4000-8000-000000000013','de310005-0000-4000-8000-000000000003');
insert into public.b2c_teachers(id,source_teacher_id,full_name) values('de310005-0000-4000-8000-000000000022','de310005-0000-4000-8000-000000000012','TEST SCHEDULE OWNER'),('de310005-0000-4000-8000-000000000023','de310005-0000-4000-8000-000000000013','TEST SCHEDULE PEER');
insert into public.b2c_teacher_permissions(teacher_id,permissions,updated_by) select id,array['view_classes','view_schedule','edit_schedule'],'de310005-0000-4000-8000-000000000001' from public.b2c_teachers where id::text like 'de310005%';
insert into public.b2c_classes(id,name,program_slug,teacher_name) values('de310005-0000-4000-8000-000000000031','TEST SCHEDULE CLASS','tieng-anh','TEST SCHEDULE OWNER');
create function pg_temp.save(d text,t text,n text default 'TEST SCHEDULE PEER',stale boolean default false) returns text language plpgsql as $$
declare v timestamptz; begin
 v:=case when stale then '2000-01-01'::timestamptz else (public.read_b2c_weekly_schedule('de310005-0000-4000-8000-000000000031')->>'updated_at')::timestamptz end;
 perform public.save_b2c_weekly_schedule('de310005-0000-4000-8000-000000000031',n,d,t,v); return 'ok'; exception when others then return sqlstate; end $$;
do $$ begin
 assert not has_function_privilege('anon','public.read_b2c_weekly_schedule(uuid)','EXECUTE');
 assert not has_function_privilege('anon','public.save_b2c_weekly_schedule(uuid,text,text,text,timestamptz)','EXECUTE');
end $$;
select set_config('request.jwt.claims','{"sub":"de310005-0000-4000-8000-000000000003","role":"authenticated"}',true);
set local role authenticated;
do $$ begin assert pg_temp.save('T2','18:00–19:30')='42501','Other class denied'; assert pg_temp.save('T2','18:00–19:30','x',true)='42501','Direct save denied'; end $$;
select set_config('request.jwt.claims','{"sub":"de310005-0000-4000-8000-000000000002","role":"authenticated"}',true);
do $$ begin
 assert (public.read_b2c_weekly_schedule('de310005-0000-4000-8000-000000000031')->>'can_change_teacher')='false';
 assert pg_temp.save('T9','18:00–19:30')='22023'; assert pg_temp.save('T2','25:00–26:00')='22023'; assert pg_temp.save('T2','18:00–19:30','x',true)='40001','Stale refused';
 assert pg_temp.save('T6-CN','T6 18:00–19:30; CN 10:00–11:30')='ok','Owner saves';
end $$;
reset role;
do $$ begin
 assert (select weekdays_text='T6-CN' and time_text='T6 18:00–19:30; CN 10:00–11:30' and teacher_name='TEST SCHEDULE OWNER' and teacher_id='de310005-0000-4000-8000-000000000022' from public.b2c_classes where id='de310005-0000-4000-8000-000000000031'),'Teacher unchanged by non-manager';
 assert (select starts_at='2026-10-23 18:00+07' from app.b2c_weekly_slot('T6-CN','T6 18:00–19:30; CN 10:00–11:30','2026-10-23')),'Attendance reads the saved hours';
 assert (select count(*)=1 from public.b2c_class_history where class_id='de310005-0000-4000-8000-000000000031' and action='save_weekly_schedule');
end $$;
-- updated_at uses the transaction clock; a second save in this test keeps the same stamp.
select set_config('request.jwt.claims','{"sub":"de310005-0000-4000-8000-000000000001","role":"authenticated"}',true);
set local role authenticated;
do $$ begin assert pg_temp.save('T2','18:00–19:30',' ')='22023'; assert pg_temp.save('T2','18:00–19:30')='ok'; end $$;
reset role;
do $$ begin assert (select teacher_name='TEST SCHEDULE PEER' and teacher_id='de310005-0000-4000-8000-000000000023' from public.b2c_classes where id='de310005-0000-4000-8000-000000000031'),'Manager can reassign'; end $$;
select 'ok: edit_schedule only, own class, stale guard, validation, teacher name protected, history';
