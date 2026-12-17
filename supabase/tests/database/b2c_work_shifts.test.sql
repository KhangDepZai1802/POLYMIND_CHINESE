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
end $$;

reset role;
select set_config('request.jwt.claims','{"sub":"8c100000-0000-4000-8000-000000000003","role":"authenticated"}',true);
set local role authenticated;
do $$ begin
  assert jsonb_typeof(public.read_b2c_work_shifts(current_date,false)->'summary') = 'array', 'Manager summary available';
end $$;
reset role;
