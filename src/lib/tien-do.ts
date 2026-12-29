// Dữ liệu tiến độ và các phép tính thuần (không đụng tới trình duyệt, dễ kiểm thử).
import type { The } from "./on-tap";

export type HoSo = { ten: string; mucTieuPhut: number; pinyin: boolean; dich: boolean; tatAI: boolean; tuDoc: boolean; docCham: boolean; t: number };
/** `chang`: các chặng học tương tác đã xong, ví dụ "1-2" là phần 1 chặng 2. */
export type BaiHoc = { phan: Record<string, number>; chang?: Record<string, number>; diem?: number; t: number };
export type DauTu = { thich?: boolean; thuoc?: boolean; canOn?: boolean; t: number };
export type DanhSach = { id: string; ten: string; tu: string[]; xoa?: boolean; t: number };
export type CauSai = { lan: number; traLoi: string; xong?: boolean; t: number };
export type LanLam = { t: number; loai: "chude" | "tonghop" | "kichban" | "nhanh" | "nghe"; ma: string; dung: number; tong: number; ghi?: string };
export type TienDo = {
  v: 1;
  hoSo: HoSo;
  bai: Record<string, BaiHoc>;
  tu: Record<string, DauTu>;
  the: Record<string, The>;
  danhSach: DanhSach[];
  sai: Record<string, CauSai>;
  lichSu: LanLam[];
  ngay: Record<string, number>;
  /** Điểm thưởng theo ngày và kỷ lục từng trò chơi. */
  xp: Record<string, number>;
  kyLuc: Record<string, number>;
};

export const RONG: TienDo = {
  v: 1,
  hoSo: { ten: "", mucTieuPhut: 20, pinyin: false, dich: true, tatAI: false, tuDoc: true, docCham: false, t: 0 },
  bai: {}, tu: {}, the: {}, danhSach: [], sai: {}, lichSu: [], ngay: {}, xp: {}, kyLuc: {},
};

const laDoiTuong = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null && !Array.isArray(x);
/** Nhận dữ liệu từ bộ nhớ, file sao lưu hoặc máy chủ; sai định dạng thì trả null. */
export function docTienDo(x: unknown): TienDo | null {
  if (!laDoiTuong(x) || x.v !== 1) return null;
  const o = <T,>(k: string): T => (laDoiTuong(x[k]) ? x[k] : {}) as T;
  const m = <T,>(k: string): T[] => (Array.isArray(x[k]) ? x[k] : []) as T[];
  return {
    v: 1, hoSo: { ...RONG.hoSo, ...o<Partial<HoSo>>("hoSo") }, bai: o("bai"), tu: o("tu"), the: o("the"),
    danhSach: m("danhSach"), sai: o("sai"), lichSu: m("lichSu"), ngay: o("ngay"), xp: o("xp"), kyLuc: o("kyLuc"),
  };
}

function tronTheoGio<T extends { t: number }>(a: Record<string, T>, b: Record<string, T>) {
  const r = { ...a };
  for (const [k, v] of Object.entries(b)) if (!r[k] || v.t > r[k].t) r[k] = v;
  return r;
}
const lonHon = (a: Record<string, number>, b: Record<string, number>) => {
  const r = { ...a };
  for (const [k, v] of Object.entries(b)) r[k] = Math.max(r[k] ?? 0, v);
  return r;
};
/** Trộn hai bản tiến độ (máy này và máy khác): không làm mất phần nào đã học. */
export function tronTienDo(a: TienDo, b: TienDo): TienDo {
  const bai: Record<string, BaiHoc> = { ...a.bai };
  for (const [k, v] of Object.entries(b.bai)) {
    const c = bai[k];
    bai[k] = c
      ? { phan: { ...v.phan, ...c.phan }, ...(v.chang || c.chang ? { chang: { ...v.chang, ...c.chang } } : {}), diem: Math.max(c.diem ?? -1, v.diem ?? -1) < 0 ? undefined : Math.max(c.diem ?? -1, v.diem ?? -1), t: Math.max(c.t, v.t) }
      : v;
  }
  const ds = tronTheoGio(Object.fromEntries(a.danhSach.map((d) => [d.id, d])), Object.fromEntries(b.danhSach.map((d) => [d.id, d])));
  const ls = new Map([...a.lichSu, ...b.lichSu].map((l) => [`${l.t}${l.loai}${l.ma}`, l]));
  return {
    v: 1, hoSo: b.hoSo.t > a.hoSo.t ? b.hoSo : a.hoSo, bai, tu: tronTheoGio(a.tu, b.tu), the: tronTheoGio(a.the, b.the),
    danhSach: Object.values(ds), sai: tronTheoGio(a.sai, b.sai), lichSu: [...ls.values()].sort((x, y) => x.t - y.t).slice(-500),
    ngay: lonHon(a.ngay, b.ngay), xp: lonHon(a.xp, b.xp), kyLuc: lonHon(a.kyLuc, b.kyLuc),
  };
}

export type TrangThai = "chua" | "dang" | "xong";
export const soPhanXong = (d: TienDo, ma: string) => Object.keys(d.bai[ma]?.phan ?? {}).length;
export const trangThai = (d: TienDo, ma: string): TrangThai => {
  const n = soPhanXong(d, ma);
  return n >= 6 ? "xong" : n > 0 || Object.keys(d.bai[ma]?.chang ?? {}).length ? "dang" : "chua";
};
export const TEN_TRANG_THAI: Record<TrangThai, string> = { chua: "Chưa học", dang: "Đang học", xong: "Hoàn thành" };
export const phanKeTiep = (d: TienDo, ma: string) => [1, 2, 3, 4, 5, 6].find((p) => !d.bai[ma]?.phan[p]) ?? 1;
export const denHan = (d: TienDo, nay: string) =>
  Object.entries(d.the).filter(([id, t]) => !d.tu[id]?.thuoc && (t.den <= nay || d.tu[id]?.canOn)).sort((a, b) => a[1].den.localeCompare(b[1].den)).map(([id]) => id);
export const cauSaiConLai = (d: TienDo) => Object.entries(d.sai).filter(([, s]) => !s.xong).sort((a, b) => b[1].t - a[1].t).map(([id]) => id);
/** Chủ đề có điểm bài tập dưới 60. */
export const canHocLai = (d: TienDo) => Object.entries(d.bai).filter(([, b]) => b.diem !== undefined && b.diem < 60).map(([ma]) => ma).sort();

export const tongXp = (d: TienDo) => Object.values(d.xp).reduce((a, b) => a + b, 0);
/** Bậc học theo tổng điểm: mốc sau xa hơn mốc trước. */
export const BAC = [
  { tu: 0, ten: "Tập nói", trung: "学徒" }, { tu: 200, ten: "Dạn miệng", trung: "敢说" }, { tu: 800, ten: "Bắt chuyện", trung: "能聊" },
  { tu: 2000, ten: "Quen phố", trung: "街坊" }, { tu: 4500, ten: "Khéo lời", trung: "会说话" }, { tu: 9000, ten: "Thạo việc", trung: "行家" }, { tu: 16000, ten: "Như người nhà", trung: "自己人" },
] as const;
export const bacHoc = (xp: number) => BAC.findLastIndex((b) => xp >= b.tu);
