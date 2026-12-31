-- Xóa lớp, buổi học, ghi danh, bài kiểm tra nhập nhầm. Chỉ xóa bản ghi chưa phát sinh dữ liệu;
-- nguyên nội dung, lý do và người xóa được chép vào b2c_record_archives trước khi gỡ.
alter table public.b2c_record_archives drop constraint b2c_record_archives_entity_check;
alter table public.b2c_record_archives add constraint b2c_record_archives_entity_check
 check (entity in ('student','parent','package','class','meeting','enrollment','assessment'));

create function public.delete_b2c_unused_record(p_entity text,p_id uuid,p_reason text) returns void
language plpgsql security definer set search_path='' as $$
declare d jsonb; v_related jsonb:='{}'; v_session uuid; n integer;
begin
 if not coalesce(app.is_manager(),false) then raise exception 'Chỉ quản trị hoặc giáo vụ được xóa.' using errcode='42501'; end if;
 if p_entity is null or p_entity not in ('class','meeting','enrollment','assessment') or p_id is null or p_reason is null or char_length(btrim(p_reason)) not between 1 and 1000 then raise exception 'Chọn mục cần xóa và nhập lý do xóa.' using errcode='22023'; end if;
 -- Khóa hàng: ghi danh, điểm danh, điểm số mới phải chờ và sẽ bị khóa ngoại từ chối.
 if p_entity='class' then select to_jsonb(r) into d from public.b2c_classes r where id=p_id for update;
 elsif p_entity='meeting' then select to_jsonb(r) into d from public.b2c_class_meetings r where id=p_id for update;
 elsif p_entity='enrollment' then select to_jsonb(r) into d from public.b2c_enrollments r where id=p_id for update;
 else select to_jsonb(r) into d from public.b2c_assessments r where id=p_id for update;
 end if;
 if d is null then
  if exists(select 1 from public.b2c_record_archives where entity=p_entity and record_id=p_id) then return; end if;
  raise exception 'Không tìm thấy mục cần xóa.' using errcode='22023';
 end if;

 if p_entity='class' then
  -- Khóa ngoại ghi danh là ON DELETE CASCADE nên phải tự chặn ở đây.
  select count(*) into n from public.b2c_enrollments where class_id=p_id;
  if n>0 then raise exception 'Lớp còn % lượt ghi danh (kể cả đã nghỉ hoặc chuyển lớp). Gỡ học viên khỏi lớp trước, hoặc đổi trạng thái lớp sang Đã hủy.',n using errcode='22023'; end if;
  v_related:=jsonb_build_object(
   'meetings',(select coalesce(jsonb_agg(to_jsonb(r)),'[]') from public.b2c_class_meetings r where class_id=p_id),
   'schedules',(select coalesce(jsonb_agg(to_jsonb(r)),'[]') from public.b2c_class_schedules r where class_id=p_id),
   'history',(select coalesce(jsonb_agg(to_jsonb(r)),'[]') from public.b2c_class_history r where class_id=p_id));
 elsif p_entity='meeting' then
  if exists(select 1 from public.b2c_student_attendance where meeting_id=p_id) then raise exception 'Buổi đã có điểm danh nên không xóa được. Sửa buổi và đổi trạng thái sang Đã hủy nếu lớp không học.' using errcode='22023'; end if;
  if exists(select 1 from public.b2c_student_comments where meeting_id=p_id) then raise exception 'Buổi đã có nhận xét học viên nên không xóa được.' using errcode='22023'; end if;
  v_session:=(d->>'teaching_session_id')::uuid;
  if v_session is not null and exists(select 1 from public.b2c_teaching_sessions where id=v_session and archived_at is null) then raise exception 'Buổi đang gắn với giờ dạy của giáo viên. Xóa buổi dạy ở mục Giờ dạy trước.' using errcode='22023'; end if;
 elsif p_entity='enrollment' then
  if exists(select 1 from public.b2c_tuition_packages k where enrollment_id=p_id and (archived_at is null
   or exists(select 1 from public.b2c_tuition_receipts where package_id=k.id) or exists(select 1 from public.b2c_tuition_corrections where package_id=k.id))) then
   raise exception 'Học viên còn học phí hoặc phiếu thu trong lớp này. Xóa gói học phí trước; nếu đã từng thu tiền, đổi trạng thái sang Nghỉ học.' using errcode='22023'; end if;
  v_related:=jsonb_build_object(
   'packages',(select coalesce(jsonb_agg(to_jsonb(r)),'[]') from public.b2c_tuition_packages r where enrollment_id=p_id),
   'requests',(select coalesce(jsonb_agg(to_jsonb(r)),'[]') from public.b2c_enrollment_requests r where enrollment_id=p_id));
 else
  if exists(select 1 from public.b2c_assessment_results where exam_id=p_id) then raise exception 'Bài kiểm tra đã có điểm nên không xóa được.' using errcode='22023'; end if;
  v_related:=jsonb_build_object('history',(select coalesce(jsonb_agg(to_jsonb(r)),'[]') from public.b2c_assessment_history r where exam_id=p_id));
 end if;

 begin
  if p_entity='class' then
   delete from public.b2c_class_history where class_id=p_id;
   delete from public.b2c_class_meetings where class_id=p_id;
   delete from public.b2c_class_schedules where class_id=p_id;
   delete from public.b2c_classes where id=p_id;
  elsif p_entity='meeting' then
   delete from public.b2c_class_meetings where id=p_id;
  elsif p_entity='enrollment' then
   delete from public.b2c_tuition_packages where enrollment_id=p_id;
   delete from public.b2c_enrollment_requests where enrollment_id=p_id;
   delete from public.b2c_enrollments where id=p_id;
  else
   delete from public.b2c_assessment_history where exam_id=p_id;
   delete from public.b2c_assessments where id=p_id;
  end if;
 exception when foreign_key_violation then
  raise exception '%',case p_entity
   when 'class' then 'Lớp đã có dữ liệu liên quan (giờ dạy, bài kiểm tra, bài tập, nhận xét hoặc khảo sát) nên không xóa được. Đổi trạng thái lớp sang Đã hủy.'
   when 'enrollment' then 'Học viên đã có dữ liệu học trong lớp (điểm danh, số buổi, nhận xét, điểm, bài tập hoặc lịch sử chuyển lớp) nên không gỡ được. Đổi trạng thái sang Nghỉ học.'
   else 'Mục này đã có dữ liệu liên quan nên không xóa được.' end using errcode='22023';
 end;
 insert into public.b2c_record_archives(entity,record_id,reason,before_data,actor_id)
 values(p_entity,p_id,btrim(p_reason),d||jsonb_build_object('_related',v_related),auth.uid());
end $$;
revoke all on function public.delete_b2c_unused_record(text,uuid,text) from public,anon;
grant execute on function public.delete_b2c_unused_record(text,uuid,text) to authenticated;
notify pgrst,'reload schema';
