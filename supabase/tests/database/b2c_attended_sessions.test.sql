begin;
create extension if not exists pgtap with schema extensions;
select no_plan();
insert into auth.users(id) values
 ('dc291229-0000-4000-8000-000000000001'),('dc291229-0000-4000-8000-000000000002');
insert into public.profiles(id,role,full_name,is_active) values
 ('dc291229-0000-4000-8000-000000000001','super_admin','TEST SESSIONS ADMIN',true),
 ('dc291229-0000-4000-8000-000000000002','teacher','TEST SESSIONS TEACHER',true);
insert into public.b2c_classes(id,name,program_slug,teacher_name) values
 ('dc291229-0000-4000-8000-000000000005','TEST SESSIONS CLASS','tieng-anh','TEST SESSIONS TEACHER');
insert into public.b2c_students(id,source_key,full_name) values
 ('dc291229-0000-4000-8000-000000000006','TEST-SESSIONS-1','TEST SESSIONS ONE'),
 ('dc291229-0000-4000-8000-000000000007','TEST-SESSIONS-2','TEST SESSIONS TWO');
insert into public.b2c_enrollments(id,source_key,class_id,student_id,status) values
 ('dc291229-0000-4000-8000-000000000011','TEST-SESSIONS-E1','dc291229-0000-4000-8000-000000000005','dc291229-0000-4000-8000-000000000006','studying'),
 ('dc291229-0000-4000-8000-000000000012','TEST-SESSIONS-E2','dc291229-0000-4000-8000-000000000005','dc291229-0000-4000-8000-000000000007','studying');
-- 1..5 đã kết thúc, 6 bị hủy, 7 chưa diễn ra.
insert into public.b2c_class_meetings(id,request_id,class_id,room_name,starts_at,ends_at,teacher_name,status,created_by,updated_by)
select ('dc291229-0000-4000-8000-0000000001'||lpad(n::text,2,'0'))::uuid,gen_random_uuid(),
 'dc291229-0000-4000-8000-000000000005','TEST SESSIONS ROOM '||n,
 case when n=7 then now()+interval '30 days' else now()-make_interval(days=>n+1) end,
 case when n=7 then now()+interval '30 days 1 hour' else now()-make_interval(days=>n+1)+interval '1 hour' end,
 'TEST SESSIONS TEACHER',case when n=6 then 'cancelled' else 'planned' end,
 'dc291229-0000-4000-8000-000000000001','dc291229-0000-4000-8000-000000000001'
from generate_series(1,7) n;
insert into public.b2c_student_attendance(meeting_id,enrollment_id,status,updated_by)
select ('dc291229-0000-4000-8000-0000000001'||lpad(v.n::text,2,'0'))::uuid,
 'dc291229-0000-4000-8000-000000000011',v.s,'dc291229-0000-4000-8000-000000000001'
from (values (1,'present'),(2,'late'),(3,'makeup'),(4,'absent'),(5,'excused'),(6,'present'),(7,'present')) v(n,s);

select set_config('request.jwt.claims','{"sub":"dc291229-0000-4000-8000-000000000001","role":"authenticated"}',true);
set local role authenticated;
select is(public.read_b2c_attended_sessions()->>'dc291229-0000-4000-8000-000000000011','3',
 'Counts present, late and makeup in finished, non-cancelled meetings');
select is(public.read_b2c_attended_sessions()->>'dc291229-0000-4000-8000-000000000012',null,
 'Enrollment without attendance is omitted');
select public.save_b2c_session_summary_adjustment('{"class_id":"dc291229-0000-4000-8000-000000000005","enrollment_id":"dc291229-0000-4000-8000-000000000011","registered_sessions":24,"attended":10,"absent":1,"excused":1,"makeup":1,"reason":"TEST adjustment"}');
select is(public.read_b2c_attended_sessions()->>'dc291229-0000-4000-8000-000000000011','10',
 'Manual adjustment wins over counted attendance');
reset role;
update public.b2c_class_meetings set starts_at=now()-interval '2 hours',ends_at=now()-interval '1 hour' where id='dc291229-0000-4000-8000-000000000107';
set local role authenticated;
select is(public.read_b2c_attended_sessions()->>'dc291229-0000-4000-8000-000000000011','11',
 'Attendance after the adjustment keeps counting');
select is(public.read_b2c_session_summary_adjustments('dc291229-0000-4000-8000-000000000005')->'dc291229-0000-4000-8000-000000000011',
 '{"attended":11,"absent":1,"excused":1,"makeup":1}'::jsonb,'Class page uses the same total');
reset role;
update public.b2c_student_attendance set status='absent' where meeting_id='dc291229-0000-4000-8000-000000000107';
set local role authenticated;
select is(public.read_b2c_session_summary_adjustments('dc291229-0000-4000-8000-000000000005')->'dc291229-0000-4000-8000-000000000011',
 '{"attended":10,"absent":2,"excused":1,"makeup":1}'::jsonb,'Correcting attendance moves the totals');
select public.save_b2c_session_summary_adjustment('{"class_id":"dc291229-0000-4000-8000-000000000005","enrollment_id":"dc291229-0000-4000-8000-000000000011","registered_sessions":24,"attended":5,"absent":2,"excused":1,"makeup":1,"reason":"TEST again"}');
select is(public.read_b2c_attended_sessions()->>'dc291229-0000-4000-8000-000000000011','5',
 'A second adjustment resets the baseline');
select set_config('request.jwt.claims','{"sub":"dc291229-0000-4000-8000-000000000002","role":"authenticated"}',true);
select throws_ok('select public.read_b2c_attended_sessions()','42501',null,'Teacher cannot read every enrollment');
reset role;
select ok(not has_function_privilege('anon','public.read_b2c_attended_sessions()','execute'),'Anon cannot execute');
select * from finish();
rollback;
