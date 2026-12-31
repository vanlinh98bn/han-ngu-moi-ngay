"use client";
// Chạm vào bất kỳ chữ Hán nào trong app để xem pinyin và nghĩa. Nghe ở cấp trang nên màn hình mới tự có, không cần gắn gì thêm.
import { X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { doc, dungDoc } from "@/lib/am";
import { taiTuDien } from "@/lib/du-lieu";
import { lapBang, laHan, type MucTu, type Tra } from "@/lib/tach-tu";
import { Loa } from "./Loa";

type Bang = ReturnType<typeof lapBang>;
type Cho = { trai: number; tren: number; duoi: number };
type Hien = Cho & { zh: string; kq: Tra };
let bang: Promise<Bang> | null = null;
const layBang = () => (bang ??= taiTuDien().then(lapBang));

const GIU = 450;
const RONG = 320;
const trong = (r: DOMRect, x: number, y: number) => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;

/** Chữ Hán nằm đúng dưới ngón tay, cùng cả đoạn chữ quanh nó (đoạn có thể bị chia thành nhiều thẻ). */
function chuTai(x: number, y: number) {
  const el = document.elementFromPoint(x, y);
  if (!el || el.closest("[data-tra-tu], input, textarea, select")) return null;
  const vung = el.closest("[lang='zh-Hans']") ?? el;
  const nut: Text[] = [];
  const di = document.createTreeWalker(vung, NodeFilter.SHOW_TEXT);
  while (di.nextNode()) nut.push(di.currentNode as Text);
  const r = document.createRange();
  let truoc = 0;
  for (const n of nut) {
    if (el.contains(n))
      for (let i = 0; i < n.data.length; i++) {
        if (!laHan(n.data[i])) continue;
        r.setStart(n, i);
        r.setEnd(n, i + 1);
        if ([...r.getClientRects()].some((o) => trong(o, x, y))) return { chu: nut.map((t) => t.data).join(""), i: truoc + i, nut };
      }
    truoc += n.data.length;
  }
  return null;
}
function khoangCua(nut: Text[], dau: number, cuoi: number) {
  const r = document.createRange();
  let p = 0;
  for (const n of nut) {
    const het = p + n.data.length;
    if (dau >= p && dau < het) r.setStart(n, dau - p);
    if (cuoi > p && cuoi <= het) r.setEnd(n, cuoi - p);
    p = het;
  }
  return r;
}
const toSang = (r: Range | null) => {
  if (typeof Highlight === "undefined" || !CSS.highlights) return;
  if (r) CSS.highlights.set("tra-tu", new Highlight(r));
  else CSS.highlights.delete("tra-tu");
};

export function TraTu() {
  const duong = usePathname();
  const [hien, setHien] = useState<Hien | null>(null);
  const khung = useRef<HTMLDivElement>(null);
  // Tải sẵn từ điển lúc rảnh để lần chạm đầu tiên hiện nghĩa ngay.
  useEffect(() => { const h = setTimeout(() => void layBang(), 2000); return () => clearTimeout(h); }, []);
  useEffect(() => { setHien(null); }, [duong]);
  useEffect(() => { if (!hien) toSang(null); }, [hien]);
  useEffect(() => {
    let hen: ReturnType<typeof setTimeout> | undefined;
    let bam: { x: number; y: number } | null = null;
    let nuotBam = false;
    let lan = 0;
    const mo = (x: number, y: number) => {
      const c = chuTai(x, y);
      const nay = ++lan;
      if (!c) { setHien(null); return false; }
      // Dừng câu đang đọc, không thì truyện tự sang câu kế và cuốn mất khung nghĩa.
      dungDoc();
      void layBang().then((b) => {
        const kq = b.tra(c.chu, c.i);
        if (nay !== lan || !kq || !c.nut[0].isConnected) return;
        const r = khoangCua(c.nut, kq.dau, kq.cuoi);
        const o = r.getBoundingClientRect();
        toSang(r);
        setHien({ zh: c.chu.slice(kq.dau, kq.cuoi), kq, trai: o.left + o.width / 2, tren: o.top, duoi: o.bottom });
        if (kq.tu?.[4]) void doc(kq.tu[0], "tra-tu");
      });
      return true;
    };
    const nutCua = (e: Event) => (e.target instanceof Element ? e.target.closest<HTMLElement>("button, a, summary, label") : null);
    const xuong = (e: PointerEvent) => {
      nuotBam = false;
      clearTimeout(hen);
      bam = e.isPrimary && e.button === 0 ? { x: e.clientX, y: e.clientY } : null;
      const n = nutCua(e);
      // Trên nút bấm, chạm là chọn đáp án; giữ lâu mới tra từ. Link thì để trình duyệt lo.
      if (bam && n && n.tagName !== "A" && !n.closest("[data-tra-tu]")) hen = setTimeout(() => { if (bam) nuotBam = mo(bam.x, bam.y); }, GIU);
    };
    const chuyen = (e: PointerEvent) => { if (bam && Math.hypot(e.clientX - bam.x, e.clientY - bam.y) > 10) { clearTimeout(hen); bam = null; } };
    const len = (e: PointerEvent) => {
      clearTimeout(hen);
      const cu = bam;
      bam = null;
      if (!cu || nuotBam || !(e.target instanceof Element) || e.target.closest("[data-tra-tu]")) return;
      const n = nutCua(e);
      if (n && !(n instanceof HTMLButtonElement && n.disabled)) { lan++; setHien(null); return; }
      if (window.getSelection()?.toString()) return;
      mo(e.clientX, e.clientY);
    };
    const click = (e: MouseEvent) => { if (nuotBam) { nuotBam = false; e.preventDefault(); e.stopPropagation(); } };
    const huy = () => { clearTimeout(hen); bam = null; };
    const dong = () => { lan++; setHien(null); };
    const cuon = (e: Event) => { if (!(e.target instanceof Node && khung.current?.contains(e.target))) dong(); };
    // Esc chỉ đóng khung tra từ, không thoát luôn bài học đang mở bên dưới.
    const phim = (e: KeyboardEvent) => { if (!khung.current) return; if (e.key === "Escape") e.stopPropagation(); if (e.key === "Escape" || e.key === "Enter") dong(); };
    const w = window;
    w.addEventListener("pointerdown", xuong, true);
    w.addEventListener("pointermove", chuyen, { capture: true, passive: true });
    w.addEventListener("pointerup", len, true);
    w.addEventListener("pointercancel", huy, true);
    w.addEventListener("click", click, true);
    w.addEventListener("scroll", cuon, { capture: true, passive: true });
    w.addEventListener("resize", dong);
    w.addEventListener("keydown", phim, true);
    return () => {
      huy();
      w.removeEventListener("pointerdown", xuong, true);
      w.removeEventListener("pointermove", chuyen, true);
      w.removeEventListener("pointerup", len, true);
      w.removeEventListener("pointercancel", huy, true);
      w.removeEventListener("click", click, true);
      w.removeEventListener("scroll", cuon, true);
      w.removeEventListener("resize", dong);
      w.removeEventListener("keydown", phim, true);
    };
  }, []);
  if (!hien) return null;
  const { tu, cum } = hien.kq;
  const rong = Math.min(RONG, window.innerWidth - 24);
  const trai = Math.max(12, Math.min(hien.trai - rong / 2, window.innerWidth - rong - 12));
  const len = hien.duoi + 230 > window.innerHeight && hien.tren > window.innerHeight - hien.duoi;
  return (
    <div
      ref={khung} data-tra-tu role="status" className="hien-len fixed z-[60] rounded-2xl border-2 border-lam bg-white p-4 text-left shadow-xl"
      style={{ width: rong, left: trai, ...(len ? { bottom: window.innerHeight - hien.tren + 8 } : { top: hien.duoi + 8 }) }}
    >
      <div className="flex items-start gap-3">
        {tu?.[4] === 1 && <Loa zh={tu[0]} khoa="tra-tu" co="vua" />}
        <div className="min-w-0 flex-1">
          <p lang="zh-Hans" className="text-2xl leading-tight font-bold text-lam-dam">{hien.zh}</p>
          {tu && <p className="font-medium text-[#1d5a86]">{tu[1]}</p>}
        </div>
        <button type="button" aria-label="Đóng" onClick={() => setHien(null)} className="-mt-2 -mr-2 grid size-11 shrink-0 place-items-center rounded-full text-nhat hover:bg-kem"><X size={20} aria-hidden /></button>
      </div>
      <p className="mt-1.5 text-[1.05rem] leading-snug font-semibold">{tu ? tu[2] : "Chưa có nghĩa của chữ này."}</p>
      {cum && <DongCum c={cum} />}
      {tu && tu[3] !== 0 && <p className="mt-2 text-[0.85rem] text-nhat">Từ mới của chủ đề {Number(tu[3])}</p>}
    </div>
  );
}
const DongCum = ({ c }: { c: MucTu }) => (
  <div className="mt-3 rounded-xl bg-lam-nhat px-3 py-2">
    <p><span className="text-[0.85rem] text-nhat">Cả cụm: </span><span lang="zh-Hans" className="text-lg font-semibold">{c[0]}</span></p>
    <p className="text-[0.9rem] text-[#1d5a86]">{c[1]}</p>
    <p>{c[2]}</p>
  </div>
);
