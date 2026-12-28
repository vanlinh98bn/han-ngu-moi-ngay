"use client";
import { Check } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { timChuDe } from "@/lib/du-lieu";
import { ghiLanLam, useTienDo, xongPhan } from "@/lib/kho";
import { PHAN, type ChuDe } from "@/lib/kieu";
import { soPhanXong, TEN_TRANG_THAI, trangThai } from "@/lib/tien-do";
import { BoBaiTap } from "../bai-tap/BoBaiTap";
import { hinhBai } from "@/lib/hinh";
import { CongTacHien } from "../Han";
import { DuongHoc } from "../hoc/LoTrinhPhan";
import { ChonMot, Nhan, Nut, NutLink, Thanh } from "../ui";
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
  const sang = () => router.push(`/chu-de/${cd.ma}/${phan + 1}`);
  const hoanTat = () => {
    xongPhan(cd.ma, phan, phan === 1 ? cd.tuVung.map((t) => t.id) : phan === 2 ? cd.mauCau.map((m) => m.id) : []);
    sang();
  };
  return (
    <>
      <p className="mb-3 text-[0.925rem]"><Link href="/chu-de" className="text-lam hover:underline">80 chủ đề</Link> <span className="text-nhat">/ Cấp {cd.cap}</span></p>
      <header className="flex items-start gap-4">
        <span aria-hidden className="grid size-16 shrink-0 place-items-center rounded-2xl bg-lam-nhat text-4xl">{hinhBai(cd.ma)}</span>
        <div className="min-w-0">
          <h1 className="text-2xl font-bold sm:text-[1.75rem]">{cd.ma}. {cd.tenViet}</h1>
          <p lang="zh-Hans" className="khai text-xl text-lam">{cd.tenTrung}</p>
        </div>
      </header>
      <nav aria-label="Các phần của chủ đề" className="mt-5 grid grid-cols-3 gap-2 lg:grid-cols-6">
        {PHAN.map((p) => (
          <Link key={p.so} href={`/chu-de/${cd.ma}/${p.so}`} aria-current={p.so === phan ? "step" : undefined} className={`flex min-h-14 flex-col justify-between rounded-xl border px-2.5 py-2 text-[0.82rem] leading-snug sm:px-3 sm:text-[0.9rem] transition-colors ${p.so === phan ? "border-lam bg-lam text-white" : "border-vien bg-giay hover:border-[#8fb3de]"}`}>
            <span className="flex justify-between"><span lang="zh-Hans" className="khai text-base">{p.trung}</span>{xong[p.so] && <Check size={17} aria-label="đã xong" />}</span>
            <span className="font-medium"><span className="sm:hidden">{NGAN[p.so - 1]}</span><span className="hidden sm:inline">{p.ten}</span></span>
          </Link>
        ))}
      </nav>
      <div className="mt-3"><Thanh co={soPhanXong(d, cd.ma)} tong={6} nhan="Tiến độ chủ đề" /></div>
      <div className="mt-6 mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold">Bài {phan}. {PHAN[phan - 1].ten}</h2>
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
          <p className="mb-4 max-w-[70ch] text-nhat">{cd.baiTap.length} câu, đủ 10 dạng. Câu có đáp án cố định được chấm ngay; câu dịch và câu viết bạn đối chiếu với bài mẫu.{d.bai[cd.ma]?.diem !== undefined && ` Điểm cao nhất của bạn: ${d.bai[cd.ma].diem}.`}</p>
          <BoBaiTap
            cau={cd.baiTap} khiXong={(dung, tong) => ghiLanLam({ loai: "chude", ma: cd.ma, dung, tong })}
            sauKhiXong={<><NutLink href={`/hoi-thoai/${cd.ma}`}>Thực chiến: {cd.thucChien.ten}</NutLink>{timChuDe(ke) && <NutLink kieu="phu" href={`/chu-de/${ke}/1`}>Chủ đề {ke}</NutLink>}</>}
          />
          <KetQua cd={cd} />
        </>
      )}
    </>
  );
}

const MoDau = ({ cd, tt }: { cd: ChuDe; tt: string }) => (
  <section className="mt-6 grid gap-6 md:grid-cols-[3fr_2fr]">
    <div>
      <h2 className="flex items-center gap-2 font-semibold">Tình huống <Nhan>{tt}</Nhan></h2>
      <p className="mt-1.5 max-w-[68ch]">{cd.tinhHuong}</p>
    </div>
    <div>
      <h2 className="font-semibold">Mục tiêu giao tiếp</h2>
      <ul className="mt-1.5 list-disc pl-5 marker:text-lam">{cd.mucTieu.map((m) => <li key={m}>{m}</li>)}</ul>
    </div>
  </section>
);
const KetQua = ({ cd }: { cd: ChuDe }) => (
  <section className="mt-8 rounded-xl bg-kem p-5">
    <h2 className="font-semibold">Học xong chủ đề này, bạn làm được</h2>
    <ul className="mt-1.5 list-disc pl-5 marker:text-lam">{cd.ketQua.map((m) => <li key={m}>{m}</li>)}</ul>
  </section>
);
