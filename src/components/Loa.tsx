"use client";
import { Gauge, Volume2 } from "lucide-react";
import { doc, dungDoc, useAm } from "@/lib/am";
import { suaHoSo, useTienDo } from "@/lib/kho";

const CO = { nho: "size-9", vua: "size-11", lon: "size-24 border-b-8 border-lam-dam bg-lam text-white hover:brightness-110" } as const;
/** Nút loa: bấm để nghe, bấm lần nữa để dừng. */
export function Loa({ zh, khoa = zh, co = "nho", className = "" }: { zh: string; khoa?: string; co?: keyof typeof CO; className?: string }) {
  const am = useAm();
  const dang = am.khoa === khoa;
  return (
    <button
      type="button" aria-label={dang ? "Dừng đọc" : `Nghe: ${zh}`} aria-pressed={dang}
      onClick={(e) => { e.stopPropagation(); if (dang) dungDoc(); else void doc(zh, khoa); }}
      className={`inline-grid shrink-0 place-items-center rounded-full transition ${CO[co]} ${co === "lon" ? "" : dang ? "bg-lam text-white" : "bg-lam-nhat text-lam hover:bg-[#d3e4fb]"} ${dang ? "loa-dang" : ""} ${className}`}
    >
      <Volume2 size={co === "lon" ? 46 : co === "vua" ? 22 : 18} aria-hidden />
    </button>
  );
}
/** Đọc chậm hay thường, dùng chung cho cả app. */
export function NutCham() {
  const { hoSo } = useTienDo();
  return (
    <button type="button" aria-pressed={hoSo.docCham} onClick={() => suaHoSo({ docCham: !hoSo.docCham })} className={`inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 text-[0.875rem] font-medium ${hoSo.docCham ? "bg-lam text-white" : "bg-lam-nhat text-lam-dam"}`}>
      <Gauge size={16} aria-hidden /> {hoSo.docCham ? "Đang đọc chậm" : "Đọc chậm"}
    </button>
  );
}
export function BaoLoiAm() {
  const am = useAm();
  return am.loi ? <p role="status" className="fixed inset-x-4 bottom-20 z-50 mx-auto max-w-sm rounded-xl bg-muc px-4 py-3 text-center text-white lg:bottom-6">{navigator.onLine ? "Chưa tải được tiếng của câu này. Bấm loa để thử lại." : "Đang mất mạng nên chưa nghe được. Có mạng rồi bấm loa để nghe."}</p> : null;
}
