"use client";
import Link from "next/link";
import { useState } from "react";
import { CAP, CHU_DE, khop } from "@/lib/du-lieu";
import { useTienDo } from "@/lib/kho";
import type { ChuDeGon } from "@/lib/kieu";
import { phanKeTiep, soPhanXong, TEN_TRANG_THAI, trangThai, type TrangThai } from "@/lib/tien-do";
import { hinhBai } from "@/lib/hinh";
import { ChonMot, DauTrang, Nhan, Thanh, Trong } from "../ui";

const MAU = { chua: "xam", dang: "vang", xong: "xanh" } as const;
export function TrangDanhSach() {
  const d = useTienDo();
  const [cap, setCap] = useState(0);
  const [tt, setTt] = useState<TrangThai | "het">("het");
  const [tim, setTim] = useState("");
  const loc = CHU_DE.filter((c) => (!cap || c.cap === cap) && (tt === "het" || trangThai(d, c.ma) === tt) && khop(tim, c.tenViet, c.tenTrung, c.ma));
  return (
    <>
      <DauTrang ten="80 chủ đề" trung="八十个话题" moTa="Mỗi chủ đề là một khóa nhỏ 6 bài: từ vựng, mẫu câu, hội thoại, khẩu ngữ, ngữ pháp và thực hành." />
      <div className="mb-6 flex flex-col gap-3">
        <input type="search" className="o-nhap max-w-xl" aria-label="Tìm chủ đề" placeholder="Tìm theo tên tiếng Việt hoặc tiếng Trung" value={tim} onChange={(e) => setTim(e.target.value)} />
        <ChonMot nhan="Cấp độ" gia={cap} dat={setCap} muc={[{ gia: 0, ten: "Tất cả cấp" }, ...CAP.map((c) => ({ gia: c.so, ten: `Cấp ${c.so}` }))]} />
        <ChonMot nhan="Trạng thái" gia={tt} dat={setTt} muc={[{ gia: "het" as const, ten: "Mọi trạng thái" }, ...(["chua", "dang", "xong"] as const).map((g) => ({ gia: g, ten: TEN_TRANG_THAI[g] }))]} />
      </div>
      {!loc.length && <Trong tieuDe="Không có chủ đề nào khớp">Thử bỏ bớt bộ lọc hoặc gõ từ ngắn hơn.</Trong>}
      {CAP.map((c) => {
        const ds = loc.filter((x) => x.cap === c.so);
        return ds.length > 0 && (
          <section key={c.so} className="mb-9">
            <h2 className="mb-3 text-lg font-bold">Cấp {c.so}. {c.tenViet} <span lang="zh-Hans" className="khai font-normal text-lam">{c.tenTrung}</span></h2>
            <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{ds.map((x) => <li key={x.ma}><TheChuDe c={x} /></li>)}</ul>
          </section>
        );
      })}
    </>
  );
}
function TheChuDe({ c }: { c: ChuDeGon }) {
  const d = useTienDo();
  const tt = trangThai(d, c.ma);
  const n = soPhanXong(d, c.ma);
  return (
    <Link href={`/chu-de/${c.ma}/${phanKeTiep(d, c.ma)}`} className="the flex h-full flex-col gap-3 p-4 transition-colors hover:border-[#8fb3de] hover:bg-[#f9fcff]">
      <span className="flex items-start gap-3">
        <span aria-hidden className="grid size-12 shrink-0 place-items-center rounded-xl bg-lam-nhat text-2xl">{hinhBai(c.ma)}</span>
        <span className="min-w-0"><span className="block font-semibold">{c.ma}. {c.tenViet}</span><span lang="zh-Hans" className="block text-nhat">{c.tenTrung}</span></span>
      </span>
      <span className="mt-auto flex items-center justify-between text-[0.875rem] text-nhat"><Nhan mau={MAU[tt]}>{TEN_TRANG_THAI[tt]}</Nhan><span className="tabular-nums">{n}/6 bài học{d.bai[c.ma]?.diem !== undefined && ` · ${d.bai[c.ma].diem} điểm`}</span></span>
      <Thanh co={n} tong={6} nhan={`Tiến độ chủ đề ${c.ma}`} />
    </Link>
  );
}
