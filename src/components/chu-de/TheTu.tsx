"use client";
import { BookmarkPlus, Check, Heart, RotateCcw } from "lucide-react";
import { useState } from "react";
import { danhDau, suaDanhSach, taoDanhSach, useTienDo } from "@/lib/kho";
import { TEN_SAC_THAI, type TuVung } from "@/lib/kieu";
import { mauVong } from "@/lib/mau";
import { CauHan } from "../Han";
import { Loa } from "../Loa";
import { Nhan, Nut } from "../ui";

const MAU_SAC = { than: "vang", thuong: "xam", trong: "lam" } as const;

export function TheTu({ tu, nguon }: { tu: TuVung; nguon?: React.ReactNode }) {
  const d = useTienDo();
  const dau = d.tu[tu.id] ?? { t: 0 };
  const [moDS, setMoDS] = useState(false);
  const nut = (bat: boolean | undefined, ten: string, Icon: typeof Heart, bam: () => void) => (
    <button
      type="button" aria-pressed={Boolean(bat)} onClick={bam}
      className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl px-2.5 text-[0.875rem] transition-colors ${bat ? "bg-(--m) font-semibold text-white" : "text-nhat hover:bg-kem"}`}
    >
      <Icon size={16} aria-hidden fill={bat && Icon === Heart ? "currentColor" : "none"} /> {ten}
    </button>
  );
  return (
    <article id={tu.id} className={`the ${mauVong(Number(tu.id.slice(-2)) - 1)} flex flex-col gap-3 overflow-hidden p-4 sm:p-5`}>
      <div className="-mx-4 -mt-4 flex flex-wrap items-start justify-between gap-2 bg-(--n) px-4 py-3.5 sm:-mx-5 sm:-mt-5 sm:px-5">
        <div className="flex items-start gap-3">
          <Loa zh={tu.zh} co="vua" className="!bg-(--m) !text-white" />
          <div><h3 lang="zh-Hans" className="text-3xl font-bold text-(--d)">{tu.zh}</h3>
          <p className="font-medium text-(--d)">{tu.py}</p></div>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <Nhan mau={MAU_SAC[tu.sacThai]}>{TEN_SAC_THAI[tu.sacThai]}</Nhan>
          {nguon}
        </div>
      </div>
      <p><span className="text-lg font-bold">{tu.vi}</span> <span className="text-[0.9rem] text-nhat">({tu.loai})</span></p>
      <ul className="flex flex-col gap-1 text-[0.95rem]">
        {tu.cum.map((c) => <li key={c.zh}><span lang="zh-Hans" className="font-medium">{c.zh}</span> <span className="text-nhat">{c.vi}</span></li>)}
      </ul>
      <div className="rounded-lg bg-nen px-3.5 py-2.5"><CauHan {...tu.vd} /></div>
      <p className="text-[0.925rem] text-[#33475f]">{tu.ghiChu}</p>
      <div className="mt-auto flex flex-wrap gap-1 border-t border-vien pt-2">
        {nut(dau.thich, "Yêu thích", Heart, () => danhDau(tu.id, { thich: !dau.thich }))}
        {nut(dau.thuoc, "Đã thuộc", Check, () => danhDau(tu.id, { thuoc: !dau.thuoc, canOn: false }))}
        {nut(dau.canOn, "Cần ôn", RotateCcw, () => danhDau(tu.id, { canOn: !dau.canOn, thuoc: false }))}
        {nut(moDS, "Danh sách", BookmarkPlus, () => setMoDS(!moDS))}
      </div>
      {moDS && <ChonDanhSach id={tu.id} />}
    </article>
  );
}

function ChonDanhSach({ id }: { id: string }) {
  const ds = useTienDo().danhSach.filter((x) => !x.xoa);
  const [ten, setTen] = useState("");
  return (
    <div className="rounded-lg border border-vien bg-nen p-3">
      {ds.map((x) => (
        <label key={x.id} className="flex min-h-10 items-center gap-2">
          <input
            type="checkbox" className="size-4 accent-lam" checked={x.tu.includes(id)}
            onChange={(e) => suaDanhSach(x.id, { tu: e.target.checked ? [...x.tu, id] : x.tu.filter((t) => t !== id) })}
          />
          {x.ten} <span className="text-[0.85rem] text-nhat">({x.tu.length} từ)</span>
        </label>
      ))}
      <form
        className="mt-1 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (!ten.trim()) return;
          taoDanhSach(ten.trim(), [id]);
          setTen("");
        }}
      >
        <input className="o-nhap" aria-label="Tên danh sách mới" placeholder="Tên danh sách mới" value={ten} onChange={(e) => setTen(e.target.value)} maxLength={60} />
        <Nut type="submit" kieu="phu" disabled={!ten.trim()} className="shrink-0">Tạo và thêm</Nut>
      </form>
    </div>
  );
}
