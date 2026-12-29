-- Ghi chú và ngày chăm sóc cuối của phụ huynh; danh sách trả thêm tuổi của con
-- (chỉ tuổi, không trả ngày sinh cho giáo viên).
alter table public.b2c_parents
  add column note text check(char_length(note)<=2000),
  add column last_care_date date;

do $$
declare d text; v_original text; v_function text;
  v_age text:=$age$'relationship',l.relationship,'age',case
    when s.date_of_birth is not null then extract(year from age((now() at time zone 'Asia/Ho_Chi_Minh')::date,s.date_of_birth))::integer
    when s.birth_year is not null then extract(year from now() at time zone 'Asia/Ho_Chi_Minh')::integer-s.birth_year end$age$;
begin
  foreach v_function in array array['get_b2c_parents_page','read_teacher_b2c_parents_page'] loop
    v_original:=pg_get_functiondef(to_regprocedure('public.'||v_function||'(text,integer)'));
    if v_original is null or position('''email'',p.email' in v_original)=0
       or position('''relationship'',l.relationship' in v_original)=0 then
      raise exception 'Unexpected parent list definition: %',v_function;
    end if;
    d:=replace(v_original,'''email'',p.email','''email'',p.email,''note'',p.note,''last_care_date'',p.last_care_date');
    d:=replace(d,'''relationship'',l.relationship',v_age);
    execute d;
  end loop;

  v_original:=pg_get_functiondef('public.save_b2c_parent_with_email(jsonb)'::regprocedure);
  d:=replace(v_original,'update public.b2c_parents set email=v_email where id=v_id;',
$body$if char_length(p_data->>'note')>2000 then raise exception 'Ghi chú tối đa 2.000 ký tự.' using errcode='22023'; end if;
 if nullif(p_data->>'last_care_date','')::date>(now() at time zone 'Asia/Ho_Chi_Minh')::date then raise exception 'Ngày chăm cuối không được ở tương lai.' using errcode='22023'; end if;
 -- Bản giao diện cũ không gửi hai trường này thì giữ nguyên giá trị đã lưu.
 update public.b2c_parents set email=v_email,
  note=case when p_data ? 'note' then nullif(btrim(p_data->>'note'),'') else note end,
  last_care_date=case when p_data ? 'last_care_date' then nullif(p_data->>'last_care_date','')::date else last_care_date end
 where id=v_id;$body$);
  if d=v_original then raise exception 'Unexpected parent writer definition'; end if;
  execute d;
end;
$$;
notify pgrst,'reload schema';
