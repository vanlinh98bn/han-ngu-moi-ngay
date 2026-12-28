"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { CAP, CHU_DE, khop, taiNguPhap, timChuDe, type NguPhapCoBai } from "@/lib/du-lieu";
import { useTienDo } from "@/lib/kho";
import { DiemNguPhap } from "../chu-de/CacPhan";
import { CongTacHien } from "../Han";
import { ChonMot, DangTai, DauTrang, Nut, Trong } from "../ui";

const mucCap = [{ gia: 0, ten: "Tất cả cấp" }, ...CAP.map((c) => ({ gia: c.so, ten: `Cấp ${c.so}` }))];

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
      <DauTrang ten="Ngữ pháp" trung="语法" moTa={`${ds.length} cấu trúc từ 80 chủ đề, mỗi điểm có lỗi người Việt hay mắc và cách sửa.`}><CongTacHien /></DauTrang>
      <div className="mb-5 flex flex-col gap-3">
        <input type="search" className="o-nhap max-w-xl" aria-label="Tìm ngữ pháp" placeholder="Tìm: 来着, nhượng bộ, so sánh…" value={tim} onChange={(e) => (setTim(e.target.value), setSo(15))} />
        <ChonMot nhan="Cấp độ" gia={cap} dat={(x) => (setCap(x), setSo(15))} muc={mucCap} />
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
      <DauTrang ten="Thực chiến giao tiếp" trung="实战对话" moTa="Chọn một trong 80 tình huống, vào vai và trả lời bằng chữ. Có ba chế độ: theo kịch bản, phân nhánh nhiều kết thúc, và tự do với AI khi đã cấu hình." />
      <div className="mb-5 flex flex-col gap-3">
        <input type="search" className="o-nhap max-w-xl" aria-label="Tìm tình huống" placeholder="Tìm tình huống: mặc cả, khách sạn, xin lỗi…" value={tim} onChange={(e) => setTim(e.target.value)} />
        <ChonMot nhan="Cấp độ" gia={cap} dat={setCap} muc={mucCap} />
      </div>
      {!kq.length && <Trong tieuDe="Không có tình huống nào khớp">Thử từ khóa khác hoặc chọn tất cả cấp.</Trong>}
      <ul className="the divide-y divide-vien">
        {kq.map((c) => {
          const lan = d.lichSu.filter((l) => l.ma === c.ma && (l.loai === "kichban" || l.loai === "nhanh")).length;
          return (
            <li key={c.ma}>
              <Link href={`/hoi-thoai/${c.ma}`} className="grid gap-x-6 gap-y-1 px-4 py-4 hover:bg-nen sm:grid-cols-[16rem_1fr_auto] sm:px-5">
                <span><span className="font-semibold">{c.ma}. {c.tenViet}</span><span lang="zh-Hans" className="block text-lam">{c.thucChien.ten}</span></span>
                <span className="text-[0.95rem] text-[#33475f]">{c.thucChien.boiCanh}</span>
                <span className="text-[0.875rem] whitespace-nowrap text-nhat">{lan ? `Đã diễn ${lan} lần` : "Chưa diễn"}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
