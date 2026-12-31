"use client";
// Phát tiếng từ file có sẵn trong app, nên máy nào mở cũng nghe đúng một giọng.
import { useSyncExternalStore } from "react";
import { GOC } from "./goc";
import { layTienDo } from "./kho";
import { duongAm, tocDoc } from "./ma-am";

const fileAm = (zh: string) => GOC + duongAm(zh);

type TinhTrang = { khoa: string | null; loi: boolean };
const IM: TinhTrang = { khoa: null, loi: false };
let tt: TinhTrang = IM;
const nghe = new Set<() => void>();
const dat = (x: TinhTrang) => {
  tt = x;
  nghe.forEach((f) => f());
};
const dangKy = (f: () => void) => (nghe.add(f), () => void nghe.delete(f));
export const useAm = () => useSyncExternalStore(dangKy, () => tt, () => IM);

// Một thẻ audio dùng lại mãi: điện thoại chỉ cho tự phát trên thẻ đã được người dùng bấm.
let the: HTMLAudioElement | null = null;
let phien = 0;
const layThe = () => (the ??= new Audio());

export function dungDoc() {
  phien++;
  the?.pause();
  if (tt.khoa) dat(IM);
}
/** Phát một file; trả về false nếu bị ngắt giữa chừng. */
function phat(zh: string, p: number) {
  return new Promise<boolean>((xong) => {
    const a = layThe();
    const het = (ok: boolean) => {
      a.onended = a.onerror = a.onpause = null;
      xong(ok && p === phien);
    };
    a.onended = () => het(true);
    a.onerror = () => {
      if (p === phien) {
        dat({ khoa: null, loi: true });
        setTimeout(() => tt.loi && dat(IM), 5000);
      }
      het(false);
    };
    a.src = fileAm(zh);
    a.preservesPitch = true;
    a.defaultPlaybackRate = a.playbackRate = tocDoc(zh, layTienDo().hoSo.docCham);
    a.play().catch((e: Error) => {
      // Trình duyệt chặn tự phát trước lần chạm đầu tiên: im lặng, người học bấm loa là nghe.
      if (p === phien && e.name === "NotAllowedError") dat(IM);
      het(false);
    });
  });
}
/** Tải sẵn tiếng của câu sắp tới để bấm sang là nghe được ngay. */
export const taiTruoc = (zh: string) => void fetch(fileAm(zh)).catch(() => {});
export type LuotDoc = { zh: string; khoa: string };
/** Đọc lần lượt từng câu; `khoa` cho giao diện biết câu nào đang được đọc. */
export async function docDay(ds: LuotDoc[], nghi = 250) {
  const p = ++phien;
  the?.pause();
  for (const [i, x] of ds.entries()) {
    if (p !== phien) return false;
    dat({ khoa: x.khoa, loi: false });
    if (ds[i + 1]) taiTruoc(ds[i + 1].zh);
    if (!(await phat(x.zh, p))) {
      if (p === phien && tt.khoa === x.khoa) dat(IM);
      return false;
    }
    if (i < ds.length - 1) await new Promise((r) => setTimeout(r, nghi));
  }
  if (p === phien) dat(IM);
  return p === phien;
}
export const doc = (zh: string, khoa = zh) => docDay([{ zh, khoa }]);

/** Tiếng báo ngắn, phát trên thẻ riêng để không cắt ngang câu đang đọc. */
let theBao: HTMLAudioElement | null = null;
export function keu(loai: "dung" | "sai" | "xong") {
  theBao ??= new Audio();
  theBao.src = `${GOC}/bao/${loai}.mp3`;
  theBao.play().catch(() => {});
}
