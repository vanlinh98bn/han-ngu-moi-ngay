import chiMuc from "@/data/chi-muc.json";
import { baoLoi } from "./bao-loi";
import type { BaiCoBan } from "./co-ban";
import type { BangTu } from "./tach-tu";
import type { Cap, ChuDe, ChuDeGon, MauCau, NguPhap, TuVung, BaiTap } from "./kieu";

export const CAP = chiMuc.cap as Cap[];
export const CHU_DE = chiMuc.chuDe as ChuDeGon[];
export const SO_PHAN = 6;
export const TONG_BAI = CHU_DE.length * SO_PHAN;
export const timChuDe = (ma: string) => CHU_DE.find((c) => c.ma === ma);
export const CHU_SO = ["零", "一", "二", "三", "四", "五", "六", "七", "八"];

export type TuCoBai = TuVung & { cd: string };
export type MauCoBai = Pick<MauCau, "id" | "zh" | "py" | "vi" | "hoanCanh"> & { cd: string };
export type NguPhapCoBai = NguPhap & { cd: string };
export type PhanXa = Extract<BaiTap, { loai: "tl" | "viet" }> & { cd: string };

/** Tải hỏng thì thử lại một lần; vẫn hỏng thì báo để người học tải lại trang, thay vì quay mãi. */
const tai = <T,>(f: () => Promise<{ default: unknown }>): Promise<T> =>
  f().catch((e) => {
    if (typeof window === "undefined") throw e;
    return new Promise((r) => setTimeout(r, 1500)).then(f).catch(() => {
      baoLoi("tai");
      return new Promise<never>(() => {});
    });
  }).then((m) => m.default as T);
// Các bảng lớn chỉ tải khi trang cần.
export const taiChuDe = (ma: string) => tai<ChuDe>(() => import(`@/data/chu-de/${ma}.json`));
export const taiTuVung = () => tai<TuCoBai[]>(() => import("@/data/tu-vung.json"));
export const taiMauCau = () => tai<MauCoBai[]>(() => import("@/data/mau-cau.json"));
export const taiNguPhap = () => tai<NguPhapCoBai[]>(() => import("@/data/ngu-phap.json"));
export const taiPhanXa = () => tai<PhanXa[]>(() => import("@/data/phan-xa.json"));

export const taiCoBan = () => tai<BaiCoBan[]>(() => import("@/data/co-ban.json"));
export const taiTuDien = () => tai<BangTu>(() => import("@/data/tu-dien.json"));

/** Mã chủ đề nằm trong mã từ / mẫu câu / bài tập: v01-03 → 01. */
export const maTuId = (id: string) => id.slice(1, 3);

const BO_DAU = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();
/** Tìm không phân biệt dấu tiếng Việt, pinyin gõ liền hay có dấu cách đều được. */
export function khop(tim: string, ...truong: string[]) {
  const t = BO_DAU(tim).trim();
  if (!t) return true;
  const lien = t.replace(/\s+/g, "");
  return truong.some((x) => {
    const y = BO_DAU(x);
    return y.includes(t) || y.replace(/\s+/g, "").includes(lien);
  });
}
