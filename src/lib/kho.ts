"use client";
import { useSyncExternalStore } from "react";
import { baoLoi } from "./bao-loi";
import { homNay } from "./ngay";
import { chamThe, theMoi, type MucNho } from "./on-tap";
import { docTienDo, RONG, tronTienDo, type DauTu, type HoSo, type LanLam, type TienDo } from "./tien-do";

const KHOA = "hnmn.tien-do.v1";
let duLieu: TienDo = RONG;
let daNap = false;
let daBaoLuu = false;
const nghe = new Set<() => void>();
const bao = () => nghe.forEach((f) => f());

function nap() {
  if (daNap || typeof window === "undefined") return;
  daNap = true;
  try {
    const s = localStorage.getItem(KHOA);
    if (s) duLieu = docTienDo(JSON.parse(s)) ?? RONG;
  } catch {
    // Trình duyệt chặn bộ nhớ: vẫn học được, chỉ là không lưu.
  }
  window.addEventListener("storage", (e) => {
    if (e.key !== KHOA || !e.newValue) return;
    const moi = docTienDo(JSON.parse(e.newValue));
    if (moi) {
      duLieu = moi;
      bao();
    }
  });
}
// Chỉ báo khi chính thẻ này sửa tiến độ, không báo khi nhận từ thẻ khác hay từ máy chủ đồng bộ.
const ngheSua = new Set<() => void>();
export const khiSua = (f: () => void) => void ngheSua.add(f);
function dat(moi: TienDo) {
  thayTienDo(moi);
  ngheSua.forEach((f) => f());
}
/** Thay cả bản tiến độ mà không tính là người học vừa sửa. */
export function thayTienDo(moi: TienDo) {
  nap();
  duLieu = moi;
  try {
    localStorage.setItem(KHOA, JSON.stringify(moi));
  } catch {
    if (!daBaoLuu) baoLoi("luu");
    daBaoLuu = true;
  }
  bao();
}
const dangKy = (f: () => void) => {
  nap();
  nghe.add(f);
  return () => void nghe.delete(f);
};
export const layTienDo = () => {
  nap();
  return duLieu;
};
export const theoDoi = dangKy;
/** Bản render ở máy chủ luôn là dữ liệu rỗng, sau khi mở trang mới đọc bộ nhớ. */
export const useTienDo = () => useSyncExternalStore(dangKy, layTienDo, () => RONG);
const khongLam = () => () => {};
export const useDaMo = () => useSyncExternalStore(khongLam, () => true, () => false);

const bayGio = () => Date.now();

export const suaHoSo = (s: Partial<HoSo>) => dat({ ...duLieu, hoSo: { ...duLieu.hoSo, ...s, t: bayGio() } });

/** Đánh dấu xong một phần; phần 1 và 2 đưa từ và mẫu câu vào lịch ôn. */
export function xongPhan(ma: string, phan: number, the: string[] = []) {
  const t = bayGio();
  const cu = duLieu.bai[ma] ?? { phan: {}, t };
  const moiThe = { ...duLieu.the };
  for (const id of the) moiThe[id] ??= theMoi(homNay(), t);
  dat({ ...duLieu, the: moiThe, bai: { ...duLieu.bai, [ma]: { ...cu, phan: { ...cu.phan, [phan]: cu.phan[phan] ?? t }, t } } });
}
/** Xong một chặng học tương tác; đủ chặng thì cả phần được tính là xong. */
export function xongChang(ma: string, phan: number, chang: number, tong: number, the: string[], diem: number) {
  const t = bayGio();
  const cu = duLieu.bai[ma] ?? { phan: {}, t };
  const c = { ...cu.chang, [`${phan}-${chang}`]: cu.chang?.[`${phan}-${chang}`] ?? t };
  dat({ ...duLieu, bai: { ...duLieu.bai, [ma]: { ...cu, chang: c, t } } });
  const du = Array.from({ length: tong }, (_, i) => c[`${phan}-${i + 1}`]).every(Boolean);
  if (du) xongPhan(ma, phan);
  themThe(the);
  congXp(diem);
}
export function themThe(ids: string[]) {
  const t = bayGio();
  const the = { ...duLieu.the };
  for (const id of ids) the[id] ??= theMoi(homNay(), t);
  dat({ ...duLieu, the });
}
export const congXp = (n: number) => n > 0 && dat({ ...duLieu, xp: { ...duLieu.xp, [homNay()]: (duLieu.xp[homNay()] ?? 0) + n } });
/** Trả về true nếu vừa phá kỷ lục. */
export function ghiKyLuc(tro: string, diem: number) {
  const cu = duLieu.kyLuc[tro] ?? 0;
  if (diem <= cu) return false;
  dat({ ...duLieu, kyLuc: { ...duLieu.kyLuc, [tro]: diem } });
  return true;
}
export function danhDau(id: string, s: Partial<Omit<DauTu, "t">>) {
  const t = bayGio();
  const the = { ...duLieu.the };
  if (s.canOn) the[id] = { ...(the[id] ?? theMoi(homNay(), t)), den: homNay(), t };
  dat({ ...duLieu, the, tu: { ...duLieu.tu, [id]: { ...duLieu.tu[id], ...s, t } } });
}
export function onThe(id: string, nho: MucNho) {
  const t = bayGio();
  const the = { ...duLieu.the, [id]: chamThe(duLieu.the[id] ?? theMoi(homNay(), t), nho, homNay(), t) };
  const tu = duLieu.tu[id]?.canOn && nho !== "chua" ? { ...duLieu.tu, [id]: { ...duLieu.tu[id], canOn: false, t } } : duLieu.tu;
  dat({ ...duLieu, the, tu });
  if (nho !== "chua") congXp(1);
}
export function ghiCau(id: string, dung: boolean, traLoi: string) {
  const cu = duLieu.sai[id];
  if (dung && !cu) return;
  const t = bayGio();
  dat({ ...duLieu, sai: { ...duLieu.sai, [id]: dung ? { ...cu, xong: true, t } : { lan: (cu?.lan ?? 0) + 1, traLoi, xong: false, t } } });
}
export function ghiLanLam(l: Omit<LanLam, "t">) {
  const t = bayGio();
  const lichSu = [...duLieu.lichSu, { ...l, t }].slice(-500);
  let bai = duLieu.bai;
  if (l.loai === "chude") {
    const cu = bai[l.ma] ?? { phan: {}, t };
    const diem = Math.round((l.dung / l.tong) * 100);
    bai = { ...bai, [l.ma]: { ...cu, diem: Math.max(cu.diem ?? 0, diem), phan: { ...cu.phan, 6: cu.phan[6] ?? t }, t } };
  }
  dat({ ...duLieu, lichSu, bai });
  if (l.loai === "chude" || l.loai === "tonghop") congXp(l.dung * 2);
}
export function taoDanhSach(ten: string, tu: string[] = []) {
  const t = bayGio();
  const id = `ds${t.toString(36)}`;
  dat({ ...duLieu, danhSach: [...duLieu.danhSach, { id, ten, tu, t }] });
  return id;
}
export const suaDanhSach = (id: string, s: { ten?: string; tu?: string[]; xoa?: boolean }) =>
  dat({ ...duLieu, danhSach: duLieu.danhSach.map((d) => (d.id === id ? { ...d, ...s, t: bayGio() } : d)) });
export const congGiay = (giay: number) => dat({ ...duLieu, ngay: { ...duLieu.ngay, [homNay()]: (duLieu.ngay[homNay()] ?? 0) + giay } });
export const nhapTienDo = (b: TienDo) => dat(tronTienDo(duLieu, b));
// t = 0 để hồ sơ trống không đè lên hồ sơ thật khi trộn.
export const xoaHet = () => dat(RONG);
