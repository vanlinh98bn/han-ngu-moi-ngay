"use client";
import { useState } from "react";
import { congNgay, dauTuan } from "@/lib/ngay";
import { ChonMot } from "./ui";

const THU = ["Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy", "Chủ nhật"];
const NGAN = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
const ngayViet = (d: string) => `${Number(d.slice(8))}/${Number(d.slice(5, 7))}`;

/** Phút học mỗi ngày, xem theo tuần này hoặc 30 ngày gần nhất. Một chuỗi số liệu nên không cần chú giải màu. */
export function BieuDoHoc({ ngay, nay, mucTieu }: { ngay: Record<string, number>; nay: string; mucTieu: number }) {
  const [ky, setKy] = useState<"tuan" | "thang">("tuan");
  const [tro, setTro] = useState<number | null>(null);
  const dau = ky === "tuan" ? dauTuan(nay) : congNgay(nay, -29);
  const cot = Array.from({ length: ky === "tuan" ? 7 : 30 }, (_, i) => {
    const d = congNgay(dau, i);
    return { d, phut: Math.round((ngay[d] ?? 0) / 60), ten: ky === "tuan" ? `${THU[i]} ${ngayViet(d)}` : ngayViet(d), nhan: ky === "tuan" ? NGAN[i] : i % 7 === 1 ? ngayViet(d) : "" };
  });
  const tran = Math.max(mucTieu, 10, ...cot.map((c) => c.phut));
  const dinh = Math.ceil(tran / 10) * 10;
  const tong = cot.reduce((s, c) => s + c.phut, 0);
  return (
    <figure>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <figcaption><span className="font-semibold">Phút học mỗi ngày</span> <span className="text-nhat">· tổng {tong} phút</span></figcaption>
        <ChonMot nhan="Khoảng thời gian" gia={ky} dat={(x) => (setKy(x), setTro(null))} muc={[{ gia: "tuan", ten: "Tuần này" }, { gia: "thang", ten: "30 ngày" }]} />
      </div>
      <div className="relative mt-5 grid grid-cols-[2rem_1fr] gap-x-2">
        <div className="relative h-44 text-right text-[0.8rem] text-nhat tabular-nums">
          {[dinh, dinh / 2, 0].map((v) => <span key={v} className="absolute right-0 -translate-y-1/2" style={{ top: `${100 - (v / dinh) * 100}%` }}>{v}</span>)}
        </div>
        <div className="relative h-44 border-b border-[#b4c8e0]" onPointerLeave={() => setTro(null)}>
          <div className="absolute inset-x-0 top-0 border-t border-vien" /><div className="absolute inset-x-0 top-1/2 border-t border-vien" />
          <div className="absolute inset-x-0 z-[1] border-t border-dashed border-[#6b7f97]" style={{ bottom: `${(mucTieu / dinh) * 100}%` }}>
            <span className="absolute right-0 bottom-0.5 rounded bg-giay/90 px-1 text-[0.78rem] text-nhat">mục tiêu {mucTieu}</span>
          </div>
          <div className="absolute inset-0 flex">
            {cot.map((c, i) => (
              <div key={c.d} onPointerEnter={() => setTro(i)} onPointerDown={() => setTro(i)} className="relative flex h-full flex-1 items-end justify-center px-px">
                <div className={`w-full rounded-t-[4px] bg-lam transition-opacity ${ky === "tuan" ? "max-w-7" : "max-w-3"} ${tro !== null && tro !== i ? "opacity-45" : ""}`} style={{ height: `${(c.phut / dinh) * 100}%` }} />
                {tro === i && (
                  <div className={`pointer-events-none absolute z-10 rounded-lg border border-vien bg-giay px-3 py-1.5 text-[0.875rem] whitespace-nowrap shadow-md ${i < cot.length / 3 ? "left-0" : i > (cot.length * 2) / 3 ? "right-0" : ""}`} style={{ bottom: `min(calc(${(c.phut / dinh) * 100}% + .5rem), 70%)` }}>
                    <b>{c.phut} phút</b><br /><span className="text-nhat">{c.ten}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
        <span /><div className="flex pt-1.5 text-center text-[0.8rem] text-nhat">{cot.map((c) => <span key={c.d} className="flex-1 overflow-visible whitespace-nowrap">{c.nhan}</span>)}</div>
      </div>
      <details className="mt-3 text-[0.9rem]">
        <summary className="text-lam">Xem dạng bảng</summary>
        <table className="mt-2 w-full max-w-sm"><thead><tr className="text-left text-nhat"><th className="font-medium">Ngày</th><th className="text-right font-medium">Phút</th></tr></thead>
          <tbody>{cot.map((c) => <tr key={c.d} className="border-t border-vien"><td className="py-1">{c.ten}</td><td className="text-right tabular-nums">{c.phut}</td></tr>)}</tbody></table>
      </details>
    </figure>
  );
}
