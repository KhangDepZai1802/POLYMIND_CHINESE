-- Sửa lịch học hằng tuần theo quyền edit_schedule thay vì chỉ quản trị.
create function public.read_b2c_weekly_schedule(p_class_id uuid) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare r jsonb;
begin
 if p_class_id is null or not coalesce(app.has_b2c_permission('edit_schedule',p_class_id),false) then raise exception 'Không có quyền sửa lịch lớp này.' using errcode='42501'; end if;
 select jsonb_build_object('id',c.id,'teacher_name',c.teacher_name,'weekdays_text',c.weekdays_text,'time_text',c.time_text,'updated_at',c.updated_at,'can_change_teacher',app.is_manager())
 into r from public.b2c_classes c where c.id=p_class_id;
 if r is null then raise exception 'Không tìm thấy lớp.' using errcode='22023'; end if;
 return r;
end $$;
revoke all on function public.read_b2c_weekly_schedule(uuid) from public,anon;
grant execute on function public.read_b2c_weekly_schedule(uuid) to authenticated;

create function public.save_b2c_weekly_schedule(p_class_id uuid,p_teacher_name text,p_weekdays text,p_time text,p_expected_updated_at timestamptz) returns void
language plpgsql security definer set search_path='' as $$
declare c public.b2c_classes; v_after jsonb;
 v_range text:='([01][0-9]|2[0-3]):[0-5][0-9]–([01][0-9]|2[0-3]):[0-5][0-9]';
begin
 if p_class_id is null or not coalesce(app.has_b2c_permission('edit_schedule',p_class_id),false) then raise exception 'Không có quyền sửa lịch lớp này.' using errcode='42501'; end if;
 if p_weekdays is null or p_weekdays !~ '^(T[2-7]|CN)(-(T[2-7]|CN)){0,6}$'
  or p_time is null or p_time !~ ('^('||v_range||'|(T[2-7]|CN) '||v_range||'(; (T[2-7]|CN) '||v_range||'){0,6})$') then
  raise exception 'Kiểm tra thứ và giờ học.' using errcode='22023'; end if;
 select * into c from public.b2c_classes where id=p_class_id for update;
 if not found then raise exception 'Không tìm thấy lớp.' using errcode='22023'; end if;
 if c.updated_at is distinct from p_expected_updated_at then raise exception 'Thông tin lớp đã thay đổi. Đóng và mở lại cửa sổ để tải dữ liệu mới.' using errcode='40001'; end if;
 -- Giáo viên phụ trách chỉ quản trị/giáo vụ đổi được; người khác chỉ sửa thứ và giờ.
 if app.is_manager() and (p_teacher_name is null or char_length(btrim(p_teacher_name)) not between 1 and 200) then raise exception 'Nhập giáo viên phụ trách.' using errcode='22023'; end if;
 update public.b2c_classes set weekdays_text=p_weekdays,time_text=p_time,
  teacher_name=case when app.is_manager() then btrim(p_teacher_name) else teacher_name end
 where id=p_class_id returning to_jsonb(b2c_classes.*) into v_after;
 insert into public.b2c_class_history(class_id,action,before_data,after_data,actor_id,actor_name)
 values(p_class_id,'save_weekly_schedule',to_jsonb(c),v_after,auth.uid(),(select full_name from public.profiles where id=auth.uid()));
end $$;
revoke all on function public.save_b2c_weekly_schedule(uuid,text,text,text,timestamptz) from public,anon;
grant execute on function public.save_b2c_weekly_schedule(uuid,text,text,text,timestamptz) to authenticated;
notify pgrst,'reload schema';
