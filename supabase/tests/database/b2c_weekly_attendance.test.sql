begin;
create extension if not exists pgtap with schema extensions;
set local search_path=public,extensions;
select no_plan();
insert into auth.users(id,aud,role,email,created_at,updated_at) values
('52200000-0000-4000-8000-000000000001','authenticated','authenticated','attendance-owner@example.test',now(),now()),
('52200000-0000-4000-8000-000000000002','authenticated','authenticated','attendance-peer@example.test',now(),now());
insert into public.profiles(id,role,full_name,is_active) values
('52200000-0000-4000-8000-000000000001','teacher','ATTENDANCE OWNER',true),
('52200000-0000-4000-8000-000000000002','teacher','ATTENDANCE PEER',true);
insert into public.teachers(id,user_id,teacher_code) values
('52200000-0000-4000-8000-000000000003','52200000-0000-4000-8000-000000000001','GV-ATT-TEST-1'),
('52200000-0000-4000-8000-000000000004','52200000-0000-4000-8000-000000000002','GV-ATT-TEST-2');
insert into public.b2c_teachers(id,source_teacher_id,full_name) values
('52200000-0000-4000-8000-000000000005','52200000-0000-4000-8000-000000000003','ATTENDANCE OWNER'),
('52200000-0000-4000-8000-000000000006','52200000-0000-4000-8000-000000000004','ATTENDANCE PEER');
insert into public.b2c_classes(id,program_slug,name,teacher_id,teacher_name,status,weekdays_text,time_text) values
('52200000-0000-4000-8000-000000000007','tieng-anh','ATTENDANCE TODAY','52200000-0000-4000-8000-000000000005','ATTENDANCE OWNER','active',
case extract(isodow from now() at time zone 'Asia/Ho_Chi_Minh')::int when 7 then 'CN' else 'T'||(extract(isodow from now() at time zone 'Asia/Ho_Chi_Minh')::int+1)::text end,'08:00-09:00'),
('52200000-0000-4000-8000-000000000008','tieng-anh','ATTENDANCE NO SCHEDULE','52200000-0000-4000-8000-000000000005','ATTENDANCE OWNER','active',null,null);
select ok(not has_function_privilege('anon','public.read_b2c_weekly_attendance()','EXECUTE'),'Anonymous cannot read');
select ok(not has_function_privilege('anon','public.open_b2c_weekly_attendance(uuid)','EXECUTE'),'Anonymous cannot open');
select set_config('request.jwt.claims','{"sub":"52200000-0000-4000-8000-000000000002","role":"authenticated"}',true);
set local role authenticated;
select is(jsonb_array_length(public.read_b2c_weekly_attendance()),0,'Peer sees no foreign class');
select throws_ok($$select public.open_b2c_weekly_attendance('52200000-0000-4000-8000-000000000007')$$,'42501',null,'Peer cannot open foreign class');
reset role;
select set_config('request.jwt.claims','{"sub":"52200000-0000-4000-8000-000000000001","role":"authenticated"}',true);
set local role authenticated;
select is(jsonb_array_length(public.read_b2c_weekly_attendance()),1,'Only the class scheduled today appears');
select throws_ok($$select public.open_b2c_weekly_attendance('52200000-0000-4000-8000-000000000008')$$,'22023',null,'Class without schedule refused');
select is(public.open_b2c_weekly_attendance('52200000-0000-4000-8000-000000000007'),public.open_b2c_weekly_attendance('52200000-0000-4000-8000-000000000007'),'Opening twice returns one meeting');
select is(jsonb_array_length(public.read_b2c_weekly_attendance()),0,'Opened class leaves the weekly list');
reset role;
select is((select count(*) from public.b2c_class_meetings where class_id='52200000-0000-4000-8000-000000000007'),1::bigint,'One meeting only');
update public.b2c_class_meetings set status='cancelled' where class_id='52200000-0000-4000-8000-000000000007';
set local role authenticated;
select throws_ok($$select public.open_b2c_weekly_attendance('52200000-0000-4000-8000-000000000007')$$,'22023',null,'Cancelled meeting not reopened');
reset role;
select * from finish();
rollback;
