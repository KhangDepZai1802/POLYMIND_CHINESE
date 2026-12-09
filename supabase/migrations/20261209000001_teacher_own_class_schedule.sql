-- Giáo viên được phân công có thể sửa lịch lặp và xếp lịch bù cho lớp mình.
-- Không mở quyền ghi trực tiếp class_sessions: các buổi vẫn đi qua RPC có khóa,
-- kiểm xung đột, lưu lịch sử và thông báo cho học viên.

create policy teacher_own_class_schedule_insert on public.class_schedules
  for insert to authenticated
  with check (app.is_active() and app.teaches_class(class_id));

create policy teacher_own_class_schedule_update on public.class_schedules
  for update to authenticated
  using (app.is_active() and app.teaches_class(class_id))
  with check (app.is_active() and app.teaches_class(class_id));

create policy teacher_own_class_schedule_delete on public.class_schedules
  for delete to authenticated
  using (app.is_active() and app.teaches_class(class_id));

do $migration$
declare
  v_definition text;
  v_before text;
begin
  -- Giữ nguyên toàn bộ luật đổi lịch bù đã kiểm chứng. Thay đúng chốt quyền;
  -- dừng migration nếu định nghĩa production khác bản đang kỳ vọng.
  select pg_get_functiondef(
    'public.reschedule_class_session_with_makeup(uuid,timestamptz,timestamptz,text,uuid)'::regprocedure
  ) into v_definition;
  v_before := v_definition;
  if (select count(*) from regexp_matches(v_definition,
      'if not app\.is_active\(\) or not app\.is_manager\(\) then', 'g')) <> 1 then
    raise exception 'Unexpected reschedule permission guard';
  end if;
  v_definition := regexp_replace(v_definition,
    'if not app\.is_active\(\) or not app\.is_manager\(\) then[[:space:]]+raise exception ''[^'']*'';[[:space:]]+end if;',
    'if not app.is_active() then
    raise exception ''Không có quyền đổi lịch học'';
  end if;

  select class_id into v_authorized_class_id
  from public.class_sessions where id = p_session_id;
  if v_authorized_class_id is null or not
     (app.is_manager() or app.teaches_class(v_authorized_class_id)) then
    raise exception ''Không có quyền đổi lịch học của lớp này'';
  end if;');
  if v_definition = v_before then
    raise exception 'Reschedule guard replacement failed';
  end if;
  v_definition := replace(v_definition,
    '  v_source public.class_sessions%rowtype;',
    '  v_source public.class_sessions%rowtype;
  v_authorized_class_id uuid;');
  if position('v_authorized_class_id uuid;' in v_definition) = 0 then
    raise exception 'Reschedule declaration replacement failed';
  end if;
  execute v_definition;

  -- Sinh tiếp sau buổi cuối đã có, không quét lại từ ngày khai giảng và tạo
  -- Buổi N+1 ở ngày cũ. Dãy số buổi bị thủng thì dừng để người quản lý xử lý.
  select pg_get_functiondef('public.generate_class_sessions(uuid)'::regprocedure)
    into v_definition;
  v_before := v_definition;
  v_definition := regexp_replace(v_definition,
    'if not app\.is_manager\(\) then[[:space:]]+raise exception ''[^'']*'';[[:space:]]+end if;',
    'if not app.is_active() or not
     (app.is_manager() or app.teaches_class(p_class_id)) then
    raise exception ''Không có quyền sinh buổi học của lớp này'';
  end if;');
  if v_definition = v_before then
    raise exception 'Generate permission guard replacement failed';
  end if;
  v_definition := replace(v_definition,
    '  v_next_number    integer;',
    '  v_next_number    integer;
  v_last_starts_at timestamptz;');
  v_definition := regexp_replace(v_definition,
    'select count\(\*\), coalesce\(max\(session_number\), 0\) \+ 1[[:space:]]+into v_existing, v_next_number',
    'select count(*), coalesce(max(session_number), 0) + 1, max(starts_at)
    into v_existing, v_next_number, v_last_starts_at');
  v_definition := replace(v_definition,
    '  v_cursor_date := v_class.start_date;',
    '  if v_next_number <> v_existing + 1 then
    raise exception ''Dãy số buổi đang thiếu; không tự sinh tiếp'';
  end if;

  v_cursor_date := coalesce(
    (v_last_starts_at at time zone v_tz)::date,
    v_class.start_date
  );');
  v_definition := replace(v_definition,
    '      insert into public.class_sessions',
    '      if v_last_starts_at is not null and v_starts_at <= v_last_starts_at then
        continue;
      end if;

      insert into public.class_sessions');
  v_definition := replace(v_definition,
    'v_max_date := v_class.start_date + interval ''2 years'';',
    'v_max_date := v_cursor_date + interval ''2 years'';');
  if position('v_last_starts_at timestamptz;' in v_definition) = 0
     or position('into v_existing, v_next_number, v_last_starts_at' in v_definition) = 0
     or position('Dãy số buổi đang thiếu; không tự sinh tiếp' in v_definition) = 0
     or position('v_starts_at <= v_last_starts_at' in v_definition) = 0
     or position('v_max_date := v_cursor_date + interval ''2 years'';' in v_definition) = 0 then
    raise exception 'Generate chronological replacement failed';
  end if;
  execute v_definition;
end;
$migration$;
