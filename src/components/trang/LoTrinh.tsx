"use client";
import Link from "next/link";
import { CAP, CHU_SO, timChuDe } from "@/lib/du-lieu";
import { useTienDo } from "@/lib/kho";
import { phanKeTiep, soPhanXong, trangThai } from "@/lib/tien-do";
import { hinhBai } from "@/lib/hinh";
import { AnChuong, DauTrang, NutLink } from "../ui";

export function TrangLoTrinh() {
  const d = useTienDo();
  return (
    <>
      <DauTrang ten="Lộ trình" trung="学习路线" moTa="Tám cấp, đi từ câu chào tới tranh luận. Không khóa chủ đề nào: bạn có thể nhảy tới bài mình cần, còn học theo thứ tự thì cấu trúc và từ vựng tăng dần độ khó." />
      <ol className="flex flex-col">
        {CAP.map((c) => {
          const xong = c.ma.filter((m) => trangThai(d, m) === "xong").length;
          return (
            <li key={c.so} className="grid grid-cols-[3.5rem_1fr] gap-x-4 sm:gap-x-6">
              <div className="flex flex-col items-center"><AnChuong chu={CHU_SO[c.so]} dam={xong === c.ma.length} lon />{c.so < 8 && <span className="w-px flex-1 bg-[#bcd0e8]" />}</div>
              <section className="pb-10">
                <h2 className="text-lg font-bold">Cấp {c.so}. {c.tenViet}</h2>
                <p lang="zh-Hans" className="khai text-lg text-lam">{c.tenTrung}</p>
                <p className="mt-1 max-w-[64ch]">{c.moTa} <span className="text-nhat">Đã xong {xong}/{c.ma.length} chủ đề.</span></p>
                <ul className="mt-5 grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 lg:grid-cols-5">
                  {c.ma.map((m, i) => {
                    const t = timChuDe(m);
                    const n = soPhanXong(d, m);
                    return t && (
                      <li key={m} className={i % 2 ? "lg:translate-y-6" : ""}>
                        <Link href={`/chu-de/${m}/${phanKeTiep(d, m)}`} className="group flex flex-col items-center gap-1.5 text-center hover:text-lam">
                          <span aria-hidden className={`grid size-20 place-items-center rounded-full border-b-6 text-4xl transition group-hover:-translate-y-1 ${n === 6 ? "border-[#1f5a3c] bg-xanh" : n ? "border-lam-dam bg-lam" : "border-vien bg-white ring-1 ring-vien"}`}>{hinhBai(m)}</span>
                          <span className="text-[0.92rem] leading-snug font-medium">{m}. {t.tenViet}</span>
                          <span className="text-[0.85rem] text-nhat tabular-nums">{n}/6</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
                <div className="mt-8 flex flex-wrap gap-2 lg:mt-12">
                  {[0, 1].map((k) => c.ma.slice(k * 5, k * 5 + 5).every((m) => timChuDe(m)) && <NutLink key={k} kieu="phu" href={`/on-tap/tong-hop/${(c.so - 1) * 2 + k + 1}`}>Ôn tổng hợp {c.ma[k * 5]}–{c.ma[k * 5 + 4]}</NutLink>)}
                </div>
              </section>
            </li>
          );
        })}
      </ol>
    </>
  );
}
