"use client";
import { useState } from "react";
import { suaHoSo, useTienDo } from "@/lib/kho";
import { Loa, NutCham } from "./Loa";

type P = { zh: string; py?: string; vi?: string; to?: string; anDich?: boolean; khoa?: string; che?: boolean; loa?: boolean };
/** Câu tiếng Trung có loa, kèm pinyin và bản dịch tùy cài đặt chung; `che` giấu chữ để luyện nghe. */
export function CauHan({ zh, py, vi, to = "text-lg", anDich = false, khoa, che = false, loa = true }: P) {
  const { hoSo } = useTienDo();
  const [mo, setMo] = useState(false);
  const [moChu, setMoChu] = useState(false);
  const hien = mo || (hoSo.dich && !anDich);
  return (
    <div className="flex min-w-0 items-start gap-2.5">
      {loa && <Loa zh={zh} khoa={khoa} />}
      {che && !moChu ? (
        <button type="button" onClick={() => setMoChu(true)} className="min-h-9 text-left text-[0.95rem] text-nhat underline decoration-dotted underline-offset-4 hover:text-lam">Nghe đã, bấm để hiện chữ</button>
      ) : (
        <div className="min-w-0">
          <p lang="zh-Hans" className={`${to} leading-relaxed`}>{zh}</p>
          {hoSo.pinyin && py && <p className="text-[0.9rem] leading-snug text-[#1d5a86]">{py}</p>}
          {vi && (hien ? <p className="text-[0.95rem] text-nhat">{vi}</p> : (
            <button type="button" onClick={() => setMo(true)} className="min-h-8 text-[0.875rem] text-nhat underline decoration-dotted underline-offset-4 hover:text-lam">Xem nghĩa</button>
          ))}
        </div>
      )}
    </div>
  );
}
export function CongTac({ bat, dat, children }: { bat: boolean; dat: (b: boolean) => void; children: string }) {
  return (
    <button type="button" role="switch" aria-checked={bat} onClick={() => dat(!bat)} className="inline-flex min-h-11 items-center gap-2 text-left text-[0.9rem]">
      <span className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${bat ? "bg-lam" : "bg-[#9fb0c4]"}`}>
        <span className={`absolute top-0.5 left-0.5 size-4 rounded-full bg-white transition-transform ${bat ? "translate-x-4" : ""}`} />
      </span>
      {children}
    </button>
  );
}
export function CongTacHien() {
  const { hoSo } = useTienDo();
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
      <CongTac bat={hoSo.pinyin} dat={(pinyin) => suaHoSo({ pinyin })}>Pinyin</CongTac>
      <CongTac bat={hoSo.dich} dat={(dich) => suaHoSo({ dich })}>Bản dịch</CongTac>
      <NutCham />
      <p className="w-full text-[0.875rem] text-nhat">👆 Chạm vào chữ Hán bất kỳ để xem pinyin và nghĩa.</p>
    </div>
  );
}
