"use client";
import { Check } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { timChuDe } from "@/lib/du-lieu";
import { ghiLanLam, useTienDo, xongPhan } from "@/lib/kho";
import { RONG } from "@/lib/tien-do";
import { PHAN, type BaiTap, type ChuDe } from "@/lib/kieu";
import { TEN_TRANG_THAI, trangThai } from "@/lib/tien-do";
import { BoBaiTap } from "../bai-tap/BoBaiTap";
import { tron } from "@/lib/cham";
import { baiCoBanKe } from "@/lib/co-ban";
import { hinhBai } from "@/lib/hinh";
import { CongTacHien } from "../Han";
import { HINH_PHAN, mauCap, mauPhan } from "@/lib/mau";
import { DuongHoc } from "../hoc/LoTrinhPhan";
import { NhacCoBan } from "../trang/DanhSachChuDe";
import { hoiTu } from "../trang/OnTap";
import { ChonMot, Nhan, Nut, NutLink } from "../ui";
import { PhanHoiThoai, PhanKhauNgu, PhanMau, PhanNguPhap, PhanTu } from "./CacPhan";

const NGAN = ["Từ vựng", "Mẫu câu", "Hội thoại", "Khẩu ngữ", "Ngữ pháp", "Bài tập"];
const NOI_DUNG = [PhanTu, PhanMau, PhanHoiThoai, PhanKhauNgu, PhanNguPhap];

export function TrangChuDe({ cd, phan }: { cd: ChuDe; phan: number }) {
  const d = useTienDo();
  const router = useRouter();
  const xong = d.bai[cd.ma]?.phan ?? {};
  const tt = trangThai(d, cd.ma);
  const Phan = NOI_DUNG[phan - 1];
  const ke = String(Number(cd.ma) + 1).padStart(2, "0");
  const [che, setChe] = useState<"hoc" | "sach">("hoc");
  const [bo, setBo] = useState<{ de: boolean; cau: BaiTap[] } | null>(null);
  const sang = () => router.push(`/chu-de/${cd.ma}/${phan + 1}`);
  const hoanTat = () => {
    xongPhan(cd.ma, phan, phan === 1 ? cd.tuVung.map((t) => t.id) : phan === 2 ? cd.mauCau.map((m) => m.id) : []);
    sang();
  };
  return (
    <>
      <p className="mb-3 text-[0.925rem]"><Link href="/chu-de" className="text-lam hover:underline">80 chủ đề</Link> <span className="text-nhat">/ Cấp {cd.cap}</span></p>
      <header className={`khoi ${mauCap(cd.cap)} flex items-center gap-4 p-4 sm:p-5`}>
        <span aria-hidden className="grid size-20 shrink-0 place-items-center rounded-2xl bg-white/20 text-5xl">{hinhBai(cd.ma)}</span>
        <div className="min-w-0">
          <h1 className="text-2xl leading-tight font-bold sm:text-3xl">{cd.ma}. {cd.tenViet}</h1>
          <p lang="zh-Hans" className="khai text-xl">{cd.tenTrung}</p>
        </div>
      </header>
      {d !== RONG && baiCoBanKe(d) && <div className="mt-4"><NhacCoBan /></div>}
      <nav aria-label="Các phần của chủ đề" className="mt-4 grid grid-cols-3 gap-2.5 lg:grid-cols-6">
        {PHAN.map((p) => (
          <Link key={p.so} href={`/chu-de/${cd.ma}/${p.so}`} aria-current={p.so === phan ? "step" : undefined} className={`${mauPhan(p.so)} relative flex min-h-20 flex-col items-center justify-center gap-0.5 rounded-2xl border-2 border-b-6 px-1.5 py-2 text-center text-[0.9rem] leading-tight font-bold transition ${p.so === phan ? "border-(--d) bg-(--m) text-white" : "border-(--m)/30 bg-(--n) text-(--d) hover:brightness-95"}`}>
            <span aria-hidden className="text-2xl">{HINH_PHAN[p.so - 1]}</span>
            {NGAN[p.so - 1]}
            {xong[p.so] && <span className="absolute -top-1.5 -right-1.5 grid size-7 place-items-center rounded-full border-3 border-nen bg-xanh text-white"><Check size={15} strokeWidth={4} aria-label="đã xong" /></span>}
          </Link>
        ))}
      </nav>
      <div className="mt-6 mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold">Bài {phan}. {PHAN[phan - 1].ten} <span lang="zh-Hans" className="khai font-normal text-nhat">{PHAN[phan - 1].trung}</span></h2>
        {phan < 6 && <ChonMot nhan="Cách học" gia={che} dat={setChe} muc={[{ gia: "hoc", ten: "Học từng bước" }, { gia: "sach", ten: "Xem cả bài" }]} />}
      </div>
      {phan < 6 && che === "hoc" ? <><DuongHoc cd={cd} phan={phan} sangPhan={sang} />{phan === 1 && <MoDau cd={cd} tt={TEN_TRANG_THAI[tt]} />}</> : Phan ? (
        <>
          <div className="mb-4"><CongTacHien /></div>
          <Phan cd={cd} />
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-vien pt-5">
            <p className="max-w-[52ch] text-nhat">{phan === 1 ? "Học xong, 15 từ của bài sẽ vào lịch ôn từ ngày mai." : phan === 2 ? "Học xong, các mẫu câu sẽ vào lịch ôn." : xong[phan] ? "Bạn đã học xong phần này." : "Đánh dấu xong để lưu tiến độ."}</p>
            <Nut onClick={hoanTat}>{xong[phan] ? "Sang phần tiếp theo" : "Đã học xong, sang phần tiếp"}</Nut>
          </div>
        </>
      ) : (
        <>
          <p className="mb-4 max-w-[70ch] text-nhat">{bo ? (bo.de ? "Chỉ chọn đáp án, không phải gõ." : "Câu có đáp án cố định được chấm ngay; câu dịch và câu viết bạn đối chiếu với bài mẫu.") : "Chọn mức vừa sức, lúc nào cũng đổi được."}{d.bai[cd.ma]?.diem !== undefined && ` Điểm cao nhất của bạn: ${d.bai[cd.ma].diem}.`}</p>
          {!bo ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <button type="button" onClick={() => setBo({ de: true, cau: soanDe(cd) })} className="mau-la khoi p-5 text-left"><span aria-hidden className="text-4xl">🌱</span><span className="mt-1 block text-xl font-bold">Mức dễ</span><span>10 câu, chỉ chọn đáp án</span></button>
              <button type="button" onClick={() => setBo({ de: false, cau: cd.baiTap })} className="mau-do khoi p-5 text-left"><span aria-hidden className="text-4xl">🔥</span><span className="mt-1 block text-xl font-bold">Mức khó</span><span>{cd.baiTap.length} câu, có gõ chữ, dịch và viết</span></button>
            </div>
          ) : <><Nut kieu="chu" className="mb-2" onClick={() => setBo(null)}>Đổi mức</Nut><BoBaiTap
            cau={bo.cau} khiXong={(dung, tong) => ghiLanLam({ loai: "chude", ma: cd.ma, dung, tong })}
            sauKhiXong={<><NutLink href={`/hoi-thoai/${cd.ma}`}>Thực chiến: {cd.thucChien.ten}</NutLink>{timChuDe(ke) && <NutLink kieu="phu" href={`/chu-de/${ke}/1`}>Chủ đề {ke}</NutLink>}</>}
          /></>}
          <KetQua cd={cd} />
        </>
      )}
    </>
  );
}

/** Mức dễ: các câu chọn đáp án của bài, thêm câu hỏi nghĩa từ cho đủ 10. */
function soanDe(cd: ChuDe): BaiTap[] {
  const chon = cd.baiTap.filter((b) => b.loai === "chon" || b.loai === "tunhien" || b.loai === "ht");
  return [...tron(hoiTu(cd, cd.tuVung)).slice(0, 10 - chon.length), ...chon];
}
const MoDau = ({ cd, tt }: { cd: ChuDe; tt: string }) => (
  <section className="mt-6 grid gap-4 md:grid-cols-[3fr_2fr]">
    <div className="rounded-[1.25rem] bg-[#ffe9da] p-5">
      <h2 className="flex items-center gap-2 text-lg font-bold"><span aria-hidden>🎬</span> Tình huống <Nhan>{tt}</Nhan></h2>
      <p className="mt-1.5 max-w-[68ch]">{cd.tinhHuong}</p>
    </div>
    <div className="rounded-[1.25rem] bg-xanh-nhat p-5">
      <h2 className="text-lg font-bold"><span aria-hidden>🎯</span> Mục tiêu giao tiếp</h2>
      <ul className="mt-1.5 list-disc pl-5 marker:text-xanh">{cd.mucTieu.map((m) => <li key={m}>{m}</li>)}</ul>
    </div>
  </section>
);
const KetQua = ({ cd }: { cd: ChuDe }) => (
  <section className="mt-8 rounded-[1.25rem] bg-xanh-nhat p-5">
    <h2 className="text-lg font-bold"><span aria-hidden>🏅</span> Học xong chủ đề này, bạn làm được</h2>
    <ul className="mt-1.5 list-disc pl-5 marker:text-lam">{cd.ketQua.map((m) => <li key={m}>{m}</li>)}</ul>
  </section>
);
