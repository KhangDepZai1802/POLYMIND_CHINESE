-- Run within a caller-owned transaction, always rolled back.
insert into auth.users(id) values('de310001-0000-4000-8000-000000000001'),('de310001-0000-4000-8000-000000000002');
insert into public.profiles(id,role,full_name,is_active) values
('de310001-0000-4000-8000-000000000001','academic_manager','TEST UNUSED MANAGER',true),
('de310001-0000-4000-8000-000000000002','teacher','TEST UNUSED TEACHER',true);
insert into public.b2c_classes(id,name,program_slug) values
('de310001-0000-4000-8000-000000000003','TEST UNUSED CLASS','tieng-anh'),('de310001-0000-4000-8000-000000000004','TEST EMPTY CLASS','tieng-anh');
insert into public.b2c_students(id,source_key,full_name) values('de310001-0000-4000-8000-000000000005','TEST-UNUSED','TEST UNUSED STUDENT'),('de310001-0000-4000-8000-000000000006','TEST-UNUSED-2','TEST UNUSED STUDENT 2');
insert into public.b2c_enrollments(id,source_key,class_id,student_id,status) values
('de310001-0000-4000-8000-000000000007','TEST-UNUSED','de310001-0000-4000-8000-000000000003','de310001-0000-4000-8000-000000000005','studying'),
('de310001-0000-4000-8000-000000000008','TEST-UNUSED-2','de310001-0000-4000-8000-000000000003','de310001-0000-4000-8000-000000000006','studying');
insert into public.b2c_class_meetings(id,request_id,class_id,starts_at,ends_at,teacher_name,created_by,updated_by)
select id,id,cls,s,s+interval '1 hour','',u,u from (values
('de310001-0000-4000-8000-000000000009'::uuid,'de310001-0000-4000-8000-000000000003'::uuid,'2026-01-05 18:00+07'::timestamptz),
('de310001-0000-4000-8000-000000000010','de310001-0000-4000-8000-000000000003','2026-01-06 18:00+07'),
('de310001-0000-4000-8000-000000000011','de310001-0000-4000-8000-000000000004','2026-01-05 18:00+07')) v(id,cls,s), (select 'de310001-0000-4000-8000-000000000001'::uuid u) a;
insert into public.b2c_student_attendance(meeting_id,enrollment_id,status,updated_by) values('de310001-0000-4000-8000-000000000009','de310001-0000-4000-8000-000000000007','present','de310001-0000-4000-8000-000000000001');
insert into public.b2c_assessments(id,class_id,title,kind,exam_date,max_score,created_by) values
('de310001-0000-4000-8000-000000000012','de310001-0000-4000-8000-000000000003','TEST GRADED','midterm','2026-01-05',10,'de310001-0000-4000-8000-000000000001'),
('de310001-0000-4000-8000-000000000013','de310001-0000-4000-8000-000000000003','TEST UNGRADED','final','2026-01-05',10,'de310001-0000-4000-8000-000000000001');
insert into public.b2c_assessment_results(exam_id,enrollment_id,score,feedback,updated_by) values('de310001-0000-4000-8000-000000000012','de310001-0000-4000-8000-000000000007',8,'','de310001-0000-4000-8000-000000000001');
create function pg_temp.refused(e text,i uuid) returns boolean language plpgsql as $$ begin
 perform public.delete_b2c_unused_record(e,i,'test'); return false; exception when invalid_parameter_value then return true; end $$;
do $$ begin assert not has_function_privilege('anon','public.delete_b2c_unused_record(text,uuid,text)','EXECUTE'); end $$;

select set_config('request.jwt.claims','{"sub":"de310001-0000-4000-8000-000000000002","role":"authenticated"}',true);
set local role authenticated;
do $$ begin
 begin perform public.delete_b2c_unused_record('class','de310001-0000-4000-8000-000000000004','test'); raise exception 'Teacher delete allowed'; exception when insufficient_privilege then null; end;
end $$;
reset role;
select set_config('request.jwt.claims','{"sub":"de310001-0000-4000-8000-000000000001","role":"authenticated"}',true);
set local role authenticated;
do $$ declare pkg uuid; begin
 begin perform public.delete_b2c_unused_record('class','de310001-0000-4000-8000-000000000004',' '); raise exception 'Blank reason accepted'; exception when invalid_parameter_value then null; end;
 assert pg_temp.refused('student','de310001-0000-4000-8000-000000000005'), 'Other entities refused';
 assert pg_temp.refused('class','de310001-0000-4000-8000-000000000003'), 'Class with students kept';
 assert pg_temp.refused('meeting','de310001-0000-4000-8000-000000000009'), 'Attended meeting kept';
 assert pg_temp.refused('enrollment','de310001-0000-4000-8000-000000000007'), 'Attended enrollment kept';
 assert pg_temp.refused('assessment','de310001-0000-4000-8000-000000000012'), 'Graded assessment kept';
 pkg:=public.save_b2c_tuition_package_with_reason('de310001-0000-4000-8000-000000000008',10,100000,0,'','',null,0);
 assert pg_temp.refused('enrollment','de310001-0000-4000-8000-000000000008'), 'Enrollment with tuition kept';
 perform public.archive_b2c_center_record('package',pkg,'test');
 perform public.delete_b2c_unused_record('enrollment','de310001-0000-4000-8000-000000000008','wrong class');
 perform public.delete_b2c_unused_record('enrollment','de310001-0000-4000-8000-000000000008','retry');
 perform public.delete_b2c_unused_record('meeting','de310001-0000-4000-8000-000000000010','wrong day');
 perform public.delete_b2c_unused_record('assessment','de310001-0000-4000-8000-000000000013','duplicate');
 perform public.delete_b2c_unused_record('class','de310001-0000-4000-8000-000000000004','duplicate');
end $$;
reset role;
do $$ begin
 assert not exists(select 1 from public.b2c_classes where id='de310001-0000-4000-8000-000000000004');
 assert not exists(select 1 from public.b2c_class_meetings where id in ('de310001-0000-4000-8000-000000000010','de310001-0000-4000-8000-000000000011'));
 assert not exists(select 1 from public.b2c_enrollments where id='de310001-0000-4000-8000-000000000008');
 assert exists(select 1 from public.b2c_students where id='de310001-0000-4000-8000-000000000006' and archived_at is null), 'Student profile kept';
 assert (select enrolled_count=1 from public.b2c_classes where id='de310001-0000-4000-8000-000000000003'), 'Class count updated';
 assert (select count(*)=1 from public.b2c_student_attendance where meeting_id='de310001-0000-4000-8000-000000000009');
 assert (select count(*)=4 from public.b2c_record_archives where actor_id='de310001-0000-4000-8000-000000000001' and entity<>'package');
 assert (select jsonb_array_length(before_data->'_related'->'meetings')=1 and before_data->>'name'='TEST EMPTY CLASS' from public.b2c_record_archives where record_id='de310001-0000-4000-8000-000000000004'), 'Class snapshot complete';
end $$;
select 'ok: manager only, reason required, used records kept, snapshots, idempotent retry';
