-- B2C-TUITION-REMINDER-1: nhắc hạn học phí trước 7 ngày.
-- Chỉ thêm mới: không sửa số tiền, phiếu thu, quyền hay dữ liệu đang có.

-- 1. Tạo đợt mới và dời hạn học phí trong cùng một transaction. Hàm gốc vẫn
--    kiểm quyền, khóa ghi danh, chống trùng và kiểm số dư như trước.
create function public.start_b2c_tuition_period_with_end_date(
  p_enrollment_id uuid, p_previous_package_id uuid, p_request_id uuid,
  p_sessions integer, p_unit_price numeric, p_discount numeric, p_discount_reason text,
  p_reason text, p_expected_due numeric, p_expected_paid numeric, p_total_due numeric,
  p_tuition_end_date date
) returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_class uuid; v_start date; v_end date; v_id uuid; v_existing boolean;
begin
  select class_id into v_class from public.b2c_enrollments where id = p_enrollment_id;
  if not found or not coalesce(app.has_b2c_permission('edit_tuition', v_class), false)
      or (v_class is null and not coalesce(app.is_manager(), false)) then
    raise exception 'Không có quyền quản lý học phí B2C' using errcode = '42501';
  end if;
  if p_tuition_end_date is null then
    raise exception 'Vui lòng nhập ngày hết học phí mới' using errcode = '22023';
  end if;
  -- Khóa trước khi kiểm mã yêu cầu để hai lần bấm đồng thời không vượt nhau.
  select learning_start_date, tuition_end_date into v_start, v_end
  from public.b2c_enrollments where id = p_enrollment_id for update;
  if v_start is not null and p_tuition_end_date < v_start then
    raise exception 'Ngày hết học phí không được trước ngày bắt đầu học' using errcode = '22023';
  end if;
  v_existing := exists(
    select 1 from public.b2c_tuition_packages where period_request_id = p_request_id
  );
  v_id := public.start_b2c_tuition_period_amounts(p_enrollment_id, p_previous_package_id,
    p_request_id, p_sessions, p_unit_price, p_discount, p_discount_reason, p_reason,
    p_expected_due, p_expected_paid, p_total_due);
  if v_existing then
    -- Gửi lại không được ghi đè hạn mà người khác có thể vừa sửa.
    if v_end is distinct from p_tuition_end_date then
      raise exception 'Đợt mới đã được lưu trước đó. Vui lòng tải lại để kiểm tra ngày hết học phí.' using errcode = '40001';
    end if;
    return v_id;
  end if;
  update public.b2c_enrollments set tuition_end_date = p_tuition_end_date
  where id = p_enrollment_id and tuition_end_date is distinct from p_tuition_end_date;
  return v_id;
end;
$$;
revoke all on function public.start_b2c_tuition_period_with_end_date(
  uuid, uuid, uuid, integer, numeric, numeric, text, text, numeric, numeric, numeric, date
) from public, anon;
grant execute on function public.start_b2c_tuition_period_with_end_date(
  uuid, uuid, uuid, integer, numeric, numeric, text, text, numeric, numeric, numeric, date
) to authenticated;

-- 2. Trang học phí cần trạng thái lớp để đếm cùng tập học viên với thông báo.
do $$
declare
  v_function regprocedure; v_definition text;
  v_needle constant text := 'c.name as class_name,';
begin
  foreach v_function in array array[
    'public.get_b2c_tuition_period_page(text,integer)'::regprocedure,
    'public.read_center_b2c_tuition_period_page(text,integer)'::regprocedure
  ] loop
    v_definition := pg_get_functiondef(v_function);
    if (length(v_definition) - length(replace(v_definition, v_needle, ''))) / length(v_needle) <> 1
        or strpos(v_definition, 'class_status') > 0 then
      raise exception 'Unexpected tuition projection: %', v_function;
    end if;
    execute replace(v_definition, v_needle, v_needle || ' c.status as class_status,');
  end loop;
end;
$$;

-- 3. Chuông báo theo từng ghi danh, mỗi mốc đúng một lần: khi còn 7 ngày và khi
--    đến hạn. Khóa chống trùng có ngày hết hạn, nên dời hạn thì mốc tính lại.
--    Hồ sơ đã quá hạn từ trước không báo dồn; chúng nằm ở Việc hôm nay.
--    Nằm trong schema app: không mở qua API, chỉ pg_cron gọi.
create function app.run_b2c_tuition_reminders(p_now timestamptz default now())
returns integer language plpgsql security definer set search_path = '' as $$
declare
  v_today date := (p_now at time zone 'Asia/Ho_Chi_Minh')::date;
  v_inserted integer;
begin
  with due as (
    select e.id, s.full_name, c.name as class_name, e.tuition_end_date as end_date,
      case when e.tuition_end_date = v_today then 'today' else 'upcoming' end as milestone
    from public.b2c_enrollments e
    join public.b2c_students s on s.id = e.student_id and s.archived_at is null
    join public.b2c_classes c on c.id = e.class_id and c.status = 'active'
    where e.status in ('studying', 'awaiting_renewal', 'overdue')
      and e.tuition_end_date between v_today and v_today + 7
  ), recipients as (
    select p.id, p.role from public.profiles p
    where p.is_active and (
      p.role in ('super_admin', 'academic_manager')
      or (p.role = 'teacher' and exists (
        select 1 from public.teachers t
        join public.b2c_teachers b on b.source_teacher_id = t.id
        where t.user_id = p.id and t.is_active and (
          exists (select 1 from public.b2c_full_access_teachers f where f.teacher_id = b.id)
          or exists (select 1 from public.b2c_teacher_permissions g
            where g.teacher_id = b.id and 'manage_center_tuition' = any(g.permissions))
        )
      ))
    )
  )
  insert into public.notifications (
    user_id, type, title, body, link, resource_type, resource_id, dedupe_key
  )
  select r.id, 'invoice_due'::public.notification_type,
    case when d.milestone = 'today' then format('%s đến hạn học phí hôm nay', d.full_name)
      else format('%s sắp đến hạn học phí', d.full_name) end,
    format('Lớp %s · Hết học phí ngày %s.', d.class_name, to_char(d.end_date, 'DD/MM/YYYY')),
    case when r.role = 'teacher' then '/teacher/tuition?status=due'
      else '/admin/b2c/today?group=tuition' end,
    'b2c_enrollment', d.id,
    format('b2c_tuition_due:%s:%s:%s', d.id, d.end_date, d.milestone)
  from due d cross join recipients r
  on conflict (user_id, dedupe_key) where dedupe_key is not null do nothing;
  get diagnostics v_inserted = row_count;
  return v_inserted;
end;
$$;
revoke all on function app.run_b2c_tuition_reminders(timestamptz) from public, anon, authenticated;

-- Kiểm mỗi giờ để học viên vừa được nhập/dời hạn cũng được báo trong ngày.
do $$
declare v_job_id bigint;
begin
  select jobid into v_job_id from cron.job where jobname = 'b2c-tuition-reminders';
  if v_job_id is not null then perform cron.unschedule(v_job_id); end if;
  perform cron.schedule('b2c-tuition-reminders', '5 * * * *',
    'select app.run_b2c_tuition_reminders();');
end;
$$;

notify pgrst, 'reload schema';
