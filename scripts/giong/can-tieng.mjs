// Mọi câu cần tiếng kèm đúng dãy âm phải đọc. Bảng doc-theo.json ghi file đang có được đọc theo dãy âm nào.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { maAm } from "../../src/lib/ma-am.ts";
import { GOC } from "./bo-giong.mjs";
import { amTiet, bienThanh3 } from "./doc-am.mjs";
import { danhSach } from "./danh-sach.mjs";

export const BANG = path.join(GOC, "scripts/giong/doc-theo.json");
export const duong = (m) => path.join(GOC, "public/am", m.slice(-2), `${m}.mp3`);
const ghi = (a) => a.map((y) => y.dau ?? y.am + (y.thanh || 0)).join(" ");
/** Mỗi âm một ký tự: 1 là dính với âm trước (cùng một từ), r là 儿 cuốn vào âm trước, 0 là bắt đầu từ mới. */
const ghiNoi = (a) => a.map((y, i) => (y.c === "儿" && !y.thanh && a[i - 1]?.am ? "r" : y.noi ? "1" : "0")).join("");
export const dau = (am) => maAm(am).slice(-6);
export function canTieng() {
  const kq = [];
  for (const x of danhSach()) {
    const a = amTiet(x.zh);
    if (a) kq.push({ m: x.m, giong: x.giong, zh: x.zh, am: ghi(bienThanh3(a)), goc: ghi(a), noi: ghiNoi(a) });
  }
  return kq;
}
/** Câu chưa có file, hoặc file đang có được đọc theo pinyin cũ. */
export function conThieu(ds = canTieng()) {
  const bang = existsSync(BANG) ? JSON.parse(readFileSync(BANG, "utf8")) : {};
  return ds.filter((x) => bang[x.m] !== dau(x.am) || !existsSync(duong(x.m)));
}
