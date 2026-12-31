-- Ghi chú nội bộ của quản trị trong hồ sơ giáo viên B2C. RLS của bảng giữ nguyên: chỉ quản trị/giáo vụ đọc và sửa.
alter table public.b2c_teachers add column notes text
 constraint b2c_teachers_notes_length check (char_length(notes)<=2000);
-- Quyền sửa của bảng được cấp theo từng cột.
grant update(notes) on public.b2c_teachers to authenticated;
notify pgrst,'reload schema';
