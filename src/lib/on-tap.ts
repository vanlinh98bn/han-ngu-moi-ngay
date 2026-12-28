import { congNgay } from "./ngay";

/** Thẻ ôn: mức nhớ, ngày đến hạn, thời điểm sửa cuối. */
export type The = { muc: number; den: string; lan: number; t: number };
export type MucNho = "chua" | "motphan" | "roi";
/** Khoảng cách (ngày) theo mức nhớ. */
export const KHOANG = [0, 1, 2, 4, 7, 15, 30, 60, 120];

export const theMoi = (nay: string, t: number): The => ({ muc: 1, den: congNgay(nay, 1), lan: 0, t });

export function chamThe(cu: The, nho: MucNho, nay: string, t: number): The {
  if (nho === "chua") return { muc: 0, den: nay, lan: cu.lan + 1, t };
  if (nho === "motphan") {
    // Giữ mức (thẻ đang ở mức 0 lên mức 1) nhưng gặp lại sớm bằng nửa khoảng cách thường.
    const muc = Math.max(1, cu.muc);
    return { muc, den: congNgay(nay, Math.max(1, Math.floor(KHOANG[muc] / 2))), lan: cu.lan + 1, t };
  }
  const muc = Math.min(KHOANG.length - 1, cu.muc + 1);
  return { muc, den: congNgay(nay, KHOANG[muc]), lan: cu.lan + 1, t };
}
