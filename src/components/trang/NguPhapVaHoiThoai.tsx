"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { CHU_DE, khop, taiNguPhap, timChuDe, type NguPhapCoBai } from "@/lib/du-lieu";
import { hinhBai } from "@/lib/hinh";
import { useTienDo } from "@/lib/kho";
import { mauCap } from "@/lib/mau";
import { DiemNguPhap } from "../chu-de/CacPhan";
import { CongTacHien } from "../Han";
import { ChonCap, DangTai, DauTrang, Nut, Trong } from "../ui";

export function TrangNguPhap() {
  const [ds, setDs] = useState<NguPhapCoBai[] | null>(null);
  const [cap, setCap] = useState(0);
  const [tim, setTim] = useState("");
  const [so, setSo] = useState(15);
  useEffect(() => void taiNguPhap().then(setDs), []);
  if (!ds) return <DangTai />;
  const kq = ds.filter((g) => (!cap || timChuDe(g.cd)?.cap === cap) && khop(tim, g.cauTruc, g.yNghia, g.cachDung, ...g.viDu.map((v) => v.zh)));
  return (
    <>
      <DauTrang ten="Ngữ pháp" trung="语法" hinh="🧩" mau="ngoc" moTa={`${ds.length} cấu trúc, kèm lỗi người Việt hay mắc.`}><CongTacHien /></DauTrang>
      <div className="mb-5 flex flex-col gap-3">
        <input type="search" className="o-nhap max-w-xl" aria-label="Tìm ngữ pháp" placeholder="Tìm: 来着, nhượng bộ, so sánh…" value={tim} onChange={(e) => (setTim(e.target.value), setSo(15))} />
        <ChonCap gia={cap} dat={(x) => (setCap(x), setSo(15))} />
      </div>
      <p role="status" className="mb-3 text-nhat">{kq.length} cấu trúc</p>
      {!kq.length && <Trong tieuDe="Không tìm thấy cấu trúc nào">Thử tìm bằng một chữ Hán trong cấu trúc, hoặc nghĩa tiếng Việt ngắn hơn.</Trong>}
      <div className="flex flex-col gap-5">{kq.slice(0, so).map((g) => <DiemNguPhap key={g.id} g={g} nguon={<Link href={`/chu-de/${g.cd}/5`} className="text-[0.9rem] text-lam hover:underline">Chủ đề {g.cd}: {timChuDe(g.cd)?.tenViet}</Link>} />)}</div>
      {kq.length > so && <div className="mt-6 text-center"><Nut kieu="phu" onClick={() => setSo(so + 15)}>Xem thêm</Nut></div>}
    </>
  );
}

export function TrangHoiThoai() {
  const d = useTienDo();
  const [cap, setCap] = useState(0);
  const [tim, setTim] = useState("");
  const kq = CHU_DE.filter((c) => (!cap || c.cap === cap) && khop(tim, c.tenViet, c.tenTrung, c.thucChien.ten, c.thucChien.boiCanh));
  return (
    <>
      <DauTrang ten="Thực chiến giao tiếp" trung="实战对话" hinh="🎭" mau="tim" moTa="Chọn một tình huống, vào vai và trả lời bằng chữ." />
      <div className="mb-5 flex flex-col gap-3">
        <input type="search" className="o-nhap max-w-xl" aria-label="Tìm tình huống" placeholder="Tìm tình huống: mặc cả, khách sạn, xin lỗi…" value={tim} onChange={(e) => setTim(e.target.value)} />
        <ChonCap gia={cap} dat={setCap} />
      </div>
      {!kq.length && <Trong tieuDe="Không có tình huống nào khớp">Thử từ khóa khác hoặc chọn tất cả cấp.</Trong>}
      <ul className="grid gap-3 md:grid-cols-2">
        {kq.map((c) => {
          const lan = d.lichSu.filter((l) => l.ma === c.ma && (l.loai === "kichban" || l.loai === "nhanh")).length;
          return (
            <li key={c.ma}>
              <Link href={`/hoi-thoai/${c.ma}`} className={`the ${mauCap(c.cap)} flex h-full items-start gap-3.5 !border-b-6 p-3.5 transition hover:-translate-y-0.5 hover:border-(--m)`}>
                <span aria-hidden className="grid size-16 shrink-0 place-items-center rounded-2xl bg-(--m) text-4xl">{hinhBai(c.ma)}</span>
                <span className="min-w-0 flex-1">
                  <span className="block leading-snug font-bold">{c.ma}. {c.tenViet}</span>
                  <span lang="zh-Hans" className="block font-medium text-(--d)">{c.thucChien.ten}</span>
                  <span className="mt-1 line-clamp-3 text-[0.92rem] text-[#33475f]">{c.thucChien.boiCanh}</span>
                  {lan > 0 && <span className="mt-1.5 inline-block rounded-full bg-xanh-nhat px-2.5 py-0.5 text-[0.85rem] font-bold text-xanh-dam">Đã diễn {lan} lần</span>}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
