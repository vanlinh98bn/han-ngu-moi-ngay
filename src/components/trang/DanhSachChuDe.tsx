"use client";
import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { CAP, CHU_DE, khop } from "@/lib/du-lieu";
import { baiCoBanKe } from "@/lib/co-ban";
import { hinhBai } from "@/lib/hinh";
import { useDaMo, useTienDo } from "@/lib/kho";
import type { ChuDeGon } from "@/lib/kieu";
import { HINH_CAP, mauCap } from "@/lib/mau";
import { phanKeTiep, soPhanXong, TEN_TRANG_THAI, trangThai, type TrangThai } from "@/lib/tien-do";
import { ChonMot, DangTai, DauTrang, Trong } from "../ui";

export function TrangDanhSach() {
  const d = useTienDo();
  const daMo = useDaMo();
  const [tt, setTt] = useState<TrangThai | "het">("het");
  const [tim, setTim] = useState("");
  // Mở sẵn cấp đang học; các cấp khác chỉ hiện một dòng cho khỏi phải kéo dài.
  const [bam, setBam] = useState<Record<number, boolean>>({});
  if (!daMo) return <DangTai />;
  const dangLoc = Boolean(tim.trim()) || tt !== "het";
  const loc = CHU_DE.filter((c) => (tt === "het" || trangThai(d, c.ma) === tt) && khop(tim, c.tenViet, c.tenTrung, c.ma));
  const ganNhat = CHU_DE.filter((c) => trangThai(d, c.ma) === "dang").sort((a, b) => d.bai[b.ma].t - d.bai[a.ma].t)[0] ?? CHU_DE.find((c) => trangThai(d, c.ma) === "chua");
  const capNay = ganNhat?.cap ?? 1;
  return (
    <>
      <DauTrang ten="80 chủ đề" trung="八十个话题" hinh="🗂️" moTa="Bấm vào một cấp để mở 10 chủ đề của cấp đó." />
      {baiCoBanKe(d) && <NhacCoBan />}
      <div className="mb-5 flex flex-col gap-3">
        <input type="search" className="o-nhap max-w-xl" aria-label="Tìm chủ đề" placeholder="Tìm chủ đề: mặc cả, khách sạn, 点菜…" value={tim} onChange={(e) => setTim(e.target.value)} />
        <ChonMot keo nhan="Trạng thái" gia={tt} dat={setTt} muc={[{ gia: "het" as const, ten: "Tất cả" }, ...(["dang", "xong", "chua"] as const).map((g) => ({ gia: g, ten: TEN_TRANG_THAI[g] }))]} />
      </div>
      {!loc.length && <Trong tieuDe="Không có chủ đề nào khớp">Thử bỏ bớt bộ lọc hoặc gõ từ ngắn hơn.</Trong>}
      <div className="flex flex-col gap-4">
        {CAP.map((c) => {
          const ds = loc.filter((x) => x.cap === c.so);
          if (!ds.length) return null;
          const mo = dangLoc || (bam[c.so] ?? c.so === capNay);
          const xong = c.ma.filter((m) => trangThai(d, m) === "xong").length;
          return (
            <section key={c.so} className={mauCap(c.so)}>
              <h2>
                <button type="button" aria-expanded={mo} disabled={dangLoc} onClick={() => setBam({ ...bam, [c.so]: !mo })} className="khoi flex w-full items-center gap-3 px-3.5 py-3 text-left disabled:cursor-default sm:px-5">
                  <span aria-hidden className="grid size-13 shrink-0 place-items-center rounded-2xl bg-white/20 text-3xl">{HINH_CAP[c.so - 1]}</span>
                  <span className="min-w-0 flex-1"><span className="block text-lg leading-snug font-bold">Cấp {c.so}. {c.tenViet}</span><span className="text-[0.92rem] font-medium">{dangLoc ? `${ds.length} chủ đề khớp` : `${xong}/${c.ma.length} chủ đề xong`}</span></span>
                  {!dangLoc && <ChevronDown aria-hidden className={`shrink-0 transition-transform ${mo ? "rotate-180" : ""}`} />}
                </button>
              </h2>
              {mo && <ul className="mt-3 mb-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{ds.map((x) => <li key={x.ma}><TheChuDe c={x} /></li>)}</ul>}
            </section>
          );
        })}
      </div>
    </>
  );
}
export const NhacCoBan = () => <p className="mb-5 rounded-2xl bg-[#ffe9da] p-4"><span aria-hidden>💬 </span>Các chủ đề này khá khó. Nên học trước phần <Link href="/co-ban" className="font-bold text-lam underline underline-offset-4">Giao tiếp hằng ngày</Link>.</p>;
export function TheChuDe({ c }: { c: ChuDeGon }) {
  const d = useTienDo();
  const tt = trangThai(d, c.ma);
  const n = soPhanXong(d, c.ma);
  const diem = d.bai[c.ma]?.diem;
  return (
    <Link href={`/chu-de/${c.ma}/${phanKeTiep(d, c.ma)}`} className={`the ${mauCap(c.cap)} flex h-full items-center gap-3.5 !border-b-6 p-3.5 transition hover:-translate-y-0.5 hover:border-(--m)`}>
      <span aria-hidden className={`grid size-16 shrink-0 place-items-center rounded-2xl text-4xl ${tt === "chua" ? "bg-(--n)" : "bg-(--m)"}`}>{hinhBai(c.ma)}</span>
      <span className="min-w-0 flex-1">
        <span className="block leading-snug font-bold">{c.ma}. {c.tenViet}</span>
        <span lang="zh-Hans" className="block text-[0.95rem] text-(--d)">{c.tenTrung}</span>
        <span className="mt-1.5 flex items-center gap-1" role="img" aria-label={`${TEN_TRANG_THAI[tt]}, xong ${n} trên 6 bài`}>
          {[1, 2, 3, 4, 5, 6].map((k) => <span key={k} className={`h-2.5 max-w-7 flex-1 rounded-full ${k <= n ? "bg-(--m)" : "bg-(--n)"}`} />)}
          {diem !== undefined && <span className="ml-1.5 text-[0.85rem] font-bold whitespace-nowrap text-(--d)">{diem} điểm</span>}
        </span>
      </span>
    </Link>
  );
}
