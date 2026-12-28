-- Chạy một lần trong Supabase → SQL Editor. Mỗi người chỉ đọc và ghi được tiến độ của chính mình.
create table if not exists public.hnmn_tien_do (
  nguoi_dung uuid primary key references auth.users (id) on delete cascade,
  du_lieu jsonb not null,
  cap_nhat timestamptz not null default now()
);
alter table public.hnmn_tien_do enable row level security;
create policy "doc cua minh" on public.hnmn_tien_do for select using (auth.uid() = nguoi_dung);
create policy "them cua minh" on public.hnmn_tien_do for insert with check (auth.uid() = nguoi_dung);
create policy "sua cua minh" on public.hnmn_tien_do for update using (auth.uid() = nguoi_dung) with check (auth.uid() = nguoi_dung);

-- Chỉ cần khi bật AI: sổ chi tiêu theo tháng và số lượt theo ngày. Không có policy nên chỉ khóa service role đọc ghi được.
create table if not exists public.hnmn_ai_chi_tieu (
  ky text primary key,
  luot integer not null default 0,
  usd numeric not null default 0
);
alter table public.hnmn_ai_chi_tieu enable row level security;
create or replace function public.hnmn_ai_ghi(p_ky text, p_luot integer, p_usd numeric)
returns void language sql security definer set search_path = public as $$
  insert into hnmn_ai_chi_tieu (ky, luot, usd) values (p_ky, p_luot, p_usd)
  on conflict (ky) do update set luot = hnmn_ai_chi_tieu.luot + p_luot, usd = hnmn_ai_chi_tieu.usd + p_usd;
$$;
revoke all on function public.hnmn_ai_ghi(text, integer, numeric) from public, anon, authenticated;
grant execute on function public.hnmn_ai_ghi(text, integer, numeric) to service_role;
