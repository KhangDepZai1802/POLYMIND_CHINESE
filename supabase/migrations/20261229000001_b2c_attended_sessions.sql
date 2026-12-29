-- Số buổi đã học của mọi ghi danh, cho cột x/y ở danh sách học viên admin.
-- Cùng công thức với tab Học viên của lớp: có mặt + đi muộn + học bù ở buổi đã
-- kết thúc, không hủy; số giáo vụ chỉnh tay được ưu tiên. Chỉ đọc.
create function public.read_b2c_attended_sessions() returns jsonb
language plpgsql stable security definer set search_path='' as $$
begin
  if not coalesce(app.is_manager(),false) then
    raise exception 'Không có quyền quản lý học viên B2C.' using errcode='42501';
  end if;
  return (
    select coalesce(jsonb_object_agg(x.enrollment_id::text,x.attended),'{}'::jsonb)
    from (
      select e.id as enrollment_id,coalesce(adj.attended,counted.attended) as attended
      from public.b2c_enrollments e
      left join public.b2c_session_summary_adjustments adj on adj.enrollment_id=e.id
      left join (
        select a.enrollment_id,m.class_id,count(*)::integer as attended
        from public.b2c_student_attendance a
        join public.b2c_class_meetings m on m.id=a.meeting_id
        where a.status in ('present','late','makeup')
          and m.status<>'cancelled' and m.ends_at<=now()
        group by a.enrollment_id,m.class_id
      ) counted on counted.enrollment_id=e.id and counted.class_id=e.class_id
    ) x
    where x.attended is not null
  );
end;
$$;
revoke all on function public.read_b2c_attended_sessions() from public,anon;
grant execute on function public.read_b2c_attended_sessions() to authenticated;
notify pgrst,'reload schema';
