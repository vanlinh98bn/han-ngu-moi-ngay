"use client";
// Đăng nhập và đồng bộ tiến độ. Chỉ hoạt động khi có biến môi trường Supabase; không có thì app chạy trên máy.
import { useSyncExternalStore } from "react";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { layTienDo, nhapTienDo, theoDoi, xoaHet } from "../kho";
import { docTienDo } from "../tien-do";

const URL_SB = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KHOA_SB = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const COI_SUPABASE = Boolean(URL_SB && KHOA_SB);
const BANG = "hnmn_tien_do";
const KHOA_CHU = "hnmn.chu";

export type PhienDangNhap = { sanSang: boolean; nguoi: User | null; tinhTrang: "" | "dang" | "xong" | "loi" };
let phien: PhienDangNhap = { sanSang: !COI_SUPABASE, nguoi: null, tinhTrang: "" };
const nghe = new Set<() => void>();
const datPhien = (p: Partial<PhienDangNhap>) => {
  phien = { ...phien, ...p };
  nghe.forEach((f) => f());
};
const BAN_DAU = phien;
export const usePhien = () => useSyncExternalStore((f) => (nghe.add(f), () => void nghe.delete(f)), () => phien, () => BAN_DAU);

let khach: Promise<SupabaseClient> | null = null;
const layKhach = () => (khach ??= import("@supabase/supabase-js").then((m) => m.createClient(URL_SB!, KHOA_SB!)));

let daGui = "";
async function dongBo() {
  if (!phien.nguoi) return;
  // Máy dùng chung: tiến độ của tài khoản trước không được trộn vào tài khoản này.
  const chu = localStorage.getItem(KHOA_CHU);
  if (chu && chu !== phien.nguoi.id) xoaHet();
  localStorage.setItem(KHOA_CHU, phien.nguoi.id);
  const sb = await layKhach();
  datPhien({ tinhTrang: "dang" });
  const { data, error } = await sb.from(BANG).select("du_lieu").eq("nguoi_dung", phien.nguoi.id).maybeSingle();
  if (error) return datPhien({ tinhTrang: "loi" });
  const xa = docTienDo(data?.du_lieu);
  if (xa) nhapTienDo(xa);
  await gui();
}
export async function gui() {
  if (!phien.nguoi) return;
  const moi = JSON.stringify(layTienDo());
  if (moi === daGui) return datPhien({ tinhTrang: "xong" });
  const sb = await layKhach();
  const { error } = await sb.from(BANG).upsert({ nguoi_dung: phien.nguoi.id, du_lieu: JSON.parse(moi), cap_nhat: new Date().toISOString() });
  if (!error) daGui = moi;
  datPhien({ tinhTrang: error ? "loi" : "xong" });
}

let daBat = false;
export async function batDongBo() {
  if (!COI_SUPABASE || daBat) return;
  daBat = true;
  const sb = await layKhach();
  sb.auth.onAuthStateChange((_, s) => {
    const cu = phien.nguoi?.id;
    datPhien({ sanSang: true, nguoi: s?.user ?? null });
    if (s?.user && s.user.id !== cu) setTimeout(() => void dongBo(), 0);
  });
  let hen: ReturnType<typeof setTimeout> | undefined;
  theoDoi(() => {
    if (!phien.nguoi) return;
    clearTimeout(hen);
    hen = setTimeout(() => void gui(), 4000);
  });
  document.addEventListener("visibilitychange", () => void (document.visibilityState === "visible" ? dongBo() : gui()));
}
export async function dangNhap(email: string, matKhau: string) {
  const { error } = await (await layKhach()).auth.signInWithPassword({ email, password: matKhau });
  return error?.message ?? null;
}
export async function dangKyTaiKhoan(email: string, matKhau: string) {
  const { data, error } = await (await layKhach()).auth.signUp({ email, password: matKhau });
  return { loi: error?.message ?? null, choXacNhan: !error && !data.session };
}
export async function dangXuat() {
  await gui();
  await (await layKhach()).auth.signOut();
}
