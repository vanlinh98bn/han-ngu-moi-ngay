"use client";
import { Check } from "lucide-react";
import Link from "next/link";
import { CAP, CHU_DE, timChuDe } from "@/lib/du-lieu";
import { BAI_CO_BAN, xongCoBan } from "@/lib/co-ban";
import { hinhBai } from "@/lib/hinh";
import { useDaMo, useTienDo } from "@/lib/kho";
import { HINH_CAP, mauCap } from "@/lib/mau";
import { phanKeTiep, soPhanXong, trangThai } from "@/lib/tien-do";
import { DauTrang } from "../ui";

export function TrangLoTrinh() {
  const d = useTienDo();
  const daMo = useDaMo();
  const nay = daMo ? CHU_DE.filter((c) => trangThai(d, c.ma) === "dang").sort((a, b) => d.bai[b.ma].t - d.bai[a.ma].t)[0]?.ma ?? (BAI_CO_BAN.every((b) => xongCoBan(d, b.ma)) ? CHU_DE.find((c) => trangThai(d, c.ma) === "chua")?.ma : undefined) : undefined;
  return (
    <>
      <DauTrang ten="Lộ trình" trung="学习路线" hinh="🗺️" mau="ngoc" moTa="Học 40 tình huống hằng ngày trước, xong rồi mới sang 80 chủ đề." />
      <h2 className="mb-3 text-xl font-bold">Bước 1. Giao tiếp hằng ngày</h2>
      <Link href="/co-ban" className="mau-la khoi mb-10 flex items-center gap-4 p-4 sm:px-6"><span aria-hidden className="text-5xl">💬</span><span className="min-w-0 flex-1"><span className="block text-xl font-bold">40 tình huống, học cả câu</span><span>Từ gọi trà sữa, đi taxi tới xử lý việc ở công ty và phỏng vấn.</span></span><span className="text-2xl font-bold tabular-nums">{BAI_CO_BAN.filter((b) => xongCoBan(d, b.ma)).length}/{BAI_CO_BAN.length}</span></Link>
      <h2 className="text-xl font-bold">Bước 2. 80 chủ đề</h2>
      <p className="mb-4 text-nhat">Khó hơn hẳn: câu dài và khẩu ngữ như người bản xứ. Nên học hết Bước 1 đã.</p>
      <ol className="flex flex-col gap-10">
        {CAP.map((c) => {
          const xong = c.ma.filter((m) => trangThai(d, m) === "xong").length;
          return (
            <li key={c.so} id={`cap-${c.so}`} className={mauCap(c.so)}>
              <div className="khoi flex items-center gap-4 px-4 py-3.5 sm:px-6">
                <span aria-hidden className="text-5xl">{HINH_CAP[c.so - 1]}</span>
                <div className="min-w-0 flex-1"><h2 className="text-xl leading-snug font-bold">Cấp {c.so}. {c.tenViet}</h2><p lang="zh-Hans" className="khai text-lg">{c.tenTrung}</p></div>
                <p className="text-2xl font-bold tabular-nums" aria-label={`Đã xong ${xong} trên ${c.ma.length} chủ đề`}>{xong}/{c.ma.length}</p>
              </div>
              <p className="mt-3 max-w-[64ch]">{c.moTa}</p>
              <ul className="mt-6 grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 lg:grid-cols-5">
                {c.ma.map((m, i) => {
                  const t = timChuDe(m);
                  const n = soPhanXong(d, m);
                  return t && (
                    <li key={m} className={i % 2 ? "translate-y-5" : ""}>
                      <Link href={`/chu-de/${m}/${phanKeTiep(d, m)}`} className="group flex flex-col items-center gap-1.5 text-center">
                        {m === nay && <span className="nhun rounded-full bg-nang px-3 py-1 text-[0.85rem] font-bold">Học ở đây</span>}
                        <span aria-hidden className={`relative grid size-24 place-items-center rounded-full border-b-8 text-5xl transition group-hover:-translate-y-1 ${n ? "border-(--d) bg-(--m)" : "border-(--m)/35 bg-(--n)"} ${m === nay ? "ring-6 ring-nang" : ""}`}>
                          {hinhBai(m)}
                          {n === 6 && <span className="absolute -right-1 -bottom-1 grid size-8 place-items-center rounded-full border-3 border-nen bg-xanh text-white"><Check size={18} strokeWidth={4} /></span>}
                        </span>
                        <span className="text-[0.95rem] leading-snug font-bold">{m}. {t.tenViet}</span>
                        <span className="rounded-full bg-(--n) px-2.5 text-[0.85rem] font-bold text-(--d) tabular-nums">{n}/6</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
              <div className="mt-11 grid gap-3 sm:grid-cols-2">
                {[0, 1].map((k) => c.ma.slice(k * 5, k * 5 + 5).every((m) => timChuDe(m)) && <Link key={k} href={`/on-tap/tong-hop/${(c.so - 1) * 2 + k + 1}`} className="flex min-h-14 items-center gap-3 rounded-2xl border-2 border-dashed border-(--m) bg-(--n) px-4 font-bold text-(--d) hover:brightness-95"><span aria-hidden className="text-2xl">🎁</span>Ôn tổng hợp {c.ma[k * 5]}–{c.ma[k * 5 + 4]}</Link>)}
              </div>
            </li>
          );
        })}
      </ol>
    </>
  );
}
