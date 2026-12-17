-- Runs in the database test runner's rollback transaction.
insert into auth.users(id) values
  ('8c100000-0000-4000-8000-000000000001'),
  ('8c100000-0000-4000-8000-000000000002'),
  ('8c100000-0000-4000-8000-000000000003');
insert into public.profiles(id,role,full_name,is_active) values
  ('8c100000-0000-4000-8000-000000000001','teacher','TEST SHIFT TEACHER',true),
  ('8c100000-0000-4000-8000-000000000002','teacher','TEST SHIFT OTHER',true),
  ('8c100000-0000-4000-8000-000000000003','super_admin','TEST SHIFT ADMIN',true);
insert into public.teachers(id,user_id) values
  ('8c100000-0000-4000-8000-000000000011','8c100000-0000-4000-8000-000000000001'),
  ('8c100000-0000-4000-8000-000000000012','8c100000-0000-4000-8000-000000000002');
insert into public.b2c_teachers(id,full_name,source_teacher_id,hourly_rate) values
  ('8c100000-0000-4000-8000-000000000021','TEST SHIFT TEACHER','8c100000-0000-4000-8000-000000000011',120000),
  ('8c100000-0000-4000-8000-000000000022','TEST SHIFT OTHER','8c100000-0000-4000-8000-000000000012',100000);

do $$ begin
  assert (select relrowsecurity from pg_class where oid = 'public.b2c_work_shifts'::regclass), 'Shift table needs RLS';
  assert not has_table_privilege('authenticated','public.b2c_work_shifts','INSERT'), 'No direct insert';
  assert not has_table_privilege('authenticated','public.b2c_work_shifts','UPDATE'), 'No direct update';
  assert not has_table_privilege('authenticated','public.b2c_work_shifts','DELETE'), 'No direct delete';
  assert not has_function_privilege('authenticated','public.check_b2c_teaching_session_with_location(uuid,text,text,numeric,numeric,numeric)','EXECUTE'), 'Old check-in RPC closed';
  assert not has_function_privilege('authenticated','public.prepare_b2c_meeting_checkin(uuid)','EXECUTE'), 'Old scheduled check-in RPC closed';
end $$;

select set_config('request.jwt.claims','{"sub":"8c100000-0000-4000-8000-000000000001","role":"authenticated"}',true);
set local role authenticated;
do $$ declare v_id uuid; v_start timestamptz; begin
  v_start := (current_date + 1 + time '10:00') at time zone 'Asia/Ho_Chi_Minh';
  v_id := public.register_b2c_work_shift(v_start,v_start + interval '2 hours');
  assert public.can_check_b2c_shift(v_id), 'Owner may check own shift';
  assert (public.read_b2c_work_shifts(v_start::date,true)->'rows'->0->>'id')::uuid = v_id, 'Owner sees shift';
  begin
    perform public.register_b2c_work_shift(v_start + interval '1 hour',v_start + interval '3 hours');
    raise exception 'Overlapping shift was accepted';
  exception when unique_violation then null; end;
  begin
    perform public.read_b2c_work_shifts(v_start::date,false);
    raise exception 'Teacher saw manager summary';
  exception when insufficient_privilege then null; end;
  perform public.cancel_b2c_work_shift(v_id);
  assert not public.can_check_b2c_shift(v_id), 'Canceled shift is gone';
  begin
    perform public.save_b2c_admin_work_shift(null, '8c100000-0000-4000-8000-000000000021', v_start, v_start + interval '2 hours');
    raise exception 'Teacher created a shift through the admin RPC';
  exception when insufficient_privilege then null; end;
  begin
    perform public.archive_b2c_admin_work_shift(v_id, 'TEST');
    raise exception 'Teacher invoked the admin archive RPC';
  exception when insufficient_privilege then null; end;
end $$;

reset role;

insert into public.b2c_work_shift_delegates(user_id) values ('8c100000-0000-4000-8000-000000000001');
select set_config('request.jwt.claims','{"sub":"8c100000-0000-4000-8000-000000000001","role":"authenticated"}',true);
set local role authenticated;
do $$ declare v_id uuid; v_start timestamptz := (current_date + 1 + time '10:00') at time zone 'Asia/Ho_Chi_Minh'; begin
  assert public.can_manage_b2c_work_shifts(), 'Explicit delegate may manage work shifts';
  assert jsonb_array_length(public.list_b2c_work_shift_teachers()) >= 2, 'Delegate can choose another teacher';
  v_id := public.save_b2c_admin_work_shift(null,'8c100000-0000-4000-8000-000000000022',v_start,v_start + interval '2 hours');
  assert public.read_b2c_work_shifts((v_start at time zone 'Asia/Ho_Chi_Minh')::date,false)->'rows' @> jsonb_build_array(jsonb_build_object('id',v_id)), 'Delegate sees all shifts';
  perform public.price_b2c_work_shift(v_id, 123000);
  perform public.archive_b2c_admin_work_shift(v_id, 'TEST Delegate action');
end $$;
reset role;
select set_config('request.jwt.claims','{"sub":"8c100000-0000-4000-8000-000000000003","role":"authenticated"}',true);
set local role authenticated;
do $$
declare
  v_teacher uuid := '8c100000-0000-4000-8000-000000000021';
  v_actor uuid := '8c100000-0000-4000-8000-000000000003';
  v_day date := (now() at time zone 'Asia/Ho_Chi_Minh')::date - 1;
  v_start timestamptz := (v_day + time '08:00') at time zone 'Asia/Ho_Chi_Minh';
  v_id uuid;
  v_manual uuid;
begin
  assert jsonb_typeof(public.read_b2c_work_shifts(current_date,false)->'summary') = 'array', 'Manager summary available';
  v_id := public.save_b2c_admin_work_shift(null, v_teacher, v_start, v_start + interval '2 hours');
  begin
    perform public.save_b2c_admin_work_shift(null, v_teacher, v_start + interval '1 hour', v_start + interval '3 hours');
    raise exception 'Admin created an overlapping shift';
  exception when unique_violation then null; end;
  perform public.save_b2c_admin_work_shift(v_id, v_teacher, v_start, v_start + interval '3 hours');
  assert (public.read_b2c_work_shifts(v_day,false)->'rows'->0->>'ends_at')::timestamptz = v_start + interval '3 hours',
    'Admin can edit a past shift';
  perform public.archive_b2c_admin_work_shift(v_id, 'TEST Duplicate shift');
  perform public.archive_b2c_admin_work_shift(v_id, 'TEST Retry');
  assert not (public.read_b2c_work_shifts(v_day,false)->'rows' @> jsonb_build_array(jsonb_build_object('id', v_id))),
    'Archived shift is excluded from lists and totals';
  assert (select count(*) from public.audit_logs where resource_id = v_id and actor_id = v_actor) = 3,
    'Creation, edit and archive are attributed to the admin, archive retry is idempotent';
  assert exists (select 1 from public.audit_logs where resource_id = v_id and action = 'work_shift.archive'
    and after->>'reason' = 'TEST Duplicate shift'), 'Archive reason is retained in the audit log';
  v_manual := public.save_b2c_admin_work_shift(null, v_teacher, v_start, v_start + interval '4 hours',
    v_start + interval '15 minutes', v_start + interval '4 hours', 'TEST Missing attendance');
  assert (public.read_b2c_work_shifts(v_day,false)->'rows'->0->>'id')::uuid = v_manual,
    'Admin can backfill a missing shift';
  assert (public.read_b2c_work_shifts(v_day,false)->'rows'->0->>'manual_checkpoints')::boolean,
    'Manual attendance is attributed separately from photo check-ins';
  assert (public.read_b2c_work_shifts(v_day,false)->'rows'->0->>'work_hours')::numeric = 3.75,
    'Manual hours use actual check-in and check-out';
end $$;
reset role;
