-- Chấm công đã chuyển sang ca làm nên check-in không còn tạo buổi học từ lịch tuần.
-- Trang Điểm danh tự liệt kê lớp có lịch tuần hôm nay và tạo buổi khi giáo viên mở.
create function public.read_b2c_weekly_attendance() returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare d date:=(now() at time zone 'Asia/Ho_Chi_Minh')::date;
begin
 if not coalesce(app.has_b2c_permission('mark_attendance'),false) then raise exception 'Không có quyền điểm danh học viên B2C.' using errcode='42501'; end if;
 return (select coalesce(jsonb_agg(jsonb_build_object('class_id',c.id,'code',c.code,'name',c.name,'starts_at',w.starts_at,'ends_at',w.ends_at) order by w.starts_at,c.code),'[]'::jsonb)
  from public.b2c_classes c cross join lateral app.b2c_weekly_slot(c.weekdays_text,c.time_text,d) w
  where c.teacher_id=app.my_b2c_teacher_id() and c.status='active'
   and (c.start_date is null or c.start_date<=d) and (c.end_date is null or c.end_date>=d)
   and not exists(select 1 from public.b2c_class_meetings m where m.class_id=c.id and (m.starts_at at time zone 'Asia/Ho_Chi_Minh')::date=d));
end $$;
revoke all on function public.read_b2c_weekly_attendance() from public,anon;
grant execute on function public.read_b2c_weekly_attendance() to authenticated;

create function public.open_b2c_weekly_attendance(p_class_id uuid) returns uuid
language plpgsql security definer set search_path='' as $$
declare c public.b2c_classes; m public.b2c_class_meetings; w record; v_name text;
 d date:=(now() at time zone 'Asia/Ho_Chi_Minh')::date;
begin
 if p_class_id is null or not coalesce(app.has_b2c_permission('mark_attendance',p_class_id),false) then raise exception 'Không có quyền điểm danh lớp này.' using errcode='42501'; end if;
 -- Khóa lớp để hai lần bấm cùng lúc chỉ tạo một buổi.
 select * into c from public.b2c_classes where id=p_class_id for update;
 if c.id is null or c.teacher_id is distinct from app.my_b2c_teacher_id() or c.teacher_id is null then raise exception 'Không có quyền điểm danh lớp này.' using errcode='42501'; end if;
 select * into m from public.b2c_class_meetings where class_id=c.id and (starts_at at time zone 'Asia/Ho_Chi_Minh')::date=d order by (status='cancelled'),starts_at limit 1;
 if m.id is not null then
  if m.status='cancelled' then raise exception 'Buổi học hôm nay đã hủy.' using errcode='22023'; end if;
  return m.id;
 end if;
 select * into w from app.b2c_weekly_slot(c.weekdays_text,c.time_text,d);
 if w.starts_at is null or c.status<>'active' or c.start_date>d or c.end_date<d then raise exception 'Hôm nay lớp không có lịch học.' using errcode='22023'; end if;
 select full_name into v_name from public.b2c_teachers where id=c.teacher_id;
 insert into public.b2c_class_meetings(request_id,class_id,starts_at,ends_at,teacher_name,created_by,updated_by)
 values(gen_random_uuid(),c.id,w.starts_at,w.ends_at,v_name,auth.uid(),auth.uid()) returning * into m;
 return m.id;
end $$;
revoke all on function public.open_b2c_weekly_attendance(uuid) from public,anon;
grant execute on function public.open_b2c_weekly_attendance(uuid) to authenticated;
notify pgrst,'reload schema';
