"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { CHU_DE, timChuDe } from "@/lib/du-lieu";
import { COI_SUPABASE, dangXuat, gui, usePhien } from "@/lib/dong-bo/supabase";
import { layTienDo, nhapTienDo, suaHoSo, useDaMo, useTienDo, xoaHet } from "@/lib/kho";
import { homNay } from "@/lib/ngay";
import { docTienDo, soPhanXong, type LanLam } from "@/lib/tien-do";
import { useDongBo } from "@/lib/dong-bo/ma";
import { lopMau, type Mau } from "@/lib/mau";
import { TheDongBo } from "../DongBo";
import { CongTac, CongTacHien } from "../Han";
import { ChonMot, DangTai, DauTrang, Nut, NutLink } from "../ui";

const TEN_LAN: Record<LanLam["loai"], string> = { chude: "Bài tập chủ đề", tonghop: "Ôn tổng hợp", kichban: "Hội thoại kịch bản", nhanh: "Hội thoại phân nhánh", nghe: "Học từng bước" };
const O = ({ ten, hinh, mau, children }: { ten: string; hinh: string; mau: Mau; children: React.ReactNode }) => <section className={`the ${lopMau(mau)} overflow-hidden`}><h2 className="flex items-center gap-3 bg-(--n) px-5 py-3 text-lg font-bold text-(--d) sm:px-6"><span aria-hidden className="text-2xl">{hinh}</span>{ten}</h2><div className="p-5 sm:p-6">{children}</div></section>;

export function TrangHoSo() {
  const d = useTienDo();
  if (!useDaMo()) return <DangTai />;
  const hoc = CHU_DE.filter((c) => d.bai[c.ma]);
  const ls = [...d.lichSu].reverse().slice(0, 15);
  return (
    <>
      <DauTrang ten="Hồ sơ" trung="个人档案" hinh="🐼" mau="lam" moTa="Đồng bộ hai máy, cài đặt và kết quả học của bạn." />
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <TheDongBo />
        <O ten="Cài đặt học" hinh="⚙️" mau="cam">
          <label className="block"><span className="font-medium">Tên của bạn</span><input className="o-nhap mt-1.5" maxLength={40} value={d.hoSo.ten} onChange={(e) => suaHoSo({ ten: e.target.value })} /></label>
          <p className="mt-4 mb-1.5 font-medium">Mục tiêu mỗi ngày</p>
          <ChonMot nhan="Mục tiêu phút mỗi ngày" gia={d.hoSo.mucTieuPhut} dat={(mucTieuPhut) => suaHoSo({ mucTieuPhut })} muc={[10, 20, 30, 45, 60].map((g) => ({ gia: g, ten: `${g} phút` }))} />
          <p className="mt-4 font-medium">Hiện dưới câu tiếng Trung</p><CongTacHien />
          <p className="mt-2 font-medium">Giọng đọc</p><CongTac bat={d.hoSo.tuDoc} dat={(tuDoc) => suaHoSo({ tuDoc })}>Tự đọc khi sang câu mới</CongTac>
          <p className="text-[0.85rem] text-nhat">Một phần từ đơn do người Trung Quốc đọc: <a className="text-lam underline" href="https://github.com/hugolpz/audio-cmn" target="_blank" rel="noreferrer">Audio-CMN</a>, Chen Wang, Yue Tan, Nicolas Vion, Hugo Pierre Lopez (<a className="text-lam underline" href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a>, đã chỉnh độ to). Còn lại là giọng máy Kokoro (Apache 2.0).</p>
          <p className="mt-2 font-medium">Gia sư AI</p><CongTac bat={!d.hoSo.tatAI} dat={(b) => suaHoSo({ tatAI: !b })}>Cho phép gọi AI khi máy chủ có cấu hình</CongTac>
        </O>
        {COI_SUPABASE && <TaiKhoan />}
        <O ten="Thống kê từng chủ đề" hinh="📊" mau="la">
          {hoc.length ? (
            <div className="max-h-96 overflow-auto"><table className="w-full text-[0.95rem]"><thead><tr className="text-left text-nhat"><th className="py-1 font-medium">Chủ đề</th><th className="px-2 font-medium">Bài</th><th className="px-2 font-medium">Điểm</th><th className="px-2 font-medium">Câu sai</th></tr></thead>
              <tbody>{hoc.map((c) => <tr key={c.ma} className="border-t border-vien"><td className="py-2"><Link className="hover:text-lam" href={`/chu-de/${c.ma}/1`}>{c.ma}. {c.tenViet}</Link></td><td className="px-2 tabular-nums">{soPhanXong(d, c.ma)}/6</td><td className="px-2 tabular-nums">{d.bai[c.ma].diem ?? "–"}</td><td className="px-2 tabular-nums">{Object.entries(d.sai).filter(([id, s]) => !s.xong && id.startsWith(`b${c.ma}-`)).length}</td></tr>)}</tbody></table></div>
          ) : <p className="text-nhat">Chưa học chủ đề nào. <Link href="/chu-de/01/1" className="text-lam underline">Bắt đầu với chủ đề 01</Link></p>}
        </O>
        <O ten="Lịch sử làm bài" hinh="🕘" mau="tim">
          {ls.length ? <ul className="divide-y divide-vien text-[0.95rem]">{ls.map((l) => <li key={`${l.t}${l.ma}`} className="flex justify-between gap-3 py-2"><span>{TEN_LAN[l.loai]}{l.loai === "tonghop" ? ` số ${l.ma}` : `: ${timChuDe(l.ma)?.tenViet ?? l.ma}`}<span className="block text-[0.85rem] text-nhat">{new Date(l.t).toLocaleString("vi-VN", { dateStyle: "short", timeStyle: "short" })}</span></span><span className="font-medium whitespace-nowrap tabular-nums">{l.dung}/{l.tong}{l.loai === "nhanh" && " điểm"}</span></li>)}</ul> : <p className="text-nhat">Làm bài tập hoặc diễn một hội thoại, kết quả sẽ hiện ở đây.</p>}
        </O>
        <SaoLuu />
      </div>
    </>
  );
}
function TaiKhoan() {
  const p = usePhien();
  return (
    <O ten="Tài khoản" hinh="👤" mau="man">
      {!p.sanSang ? <p className="text-nhat">Đang kiểm tra đăng nhập…</p> : p.nguoi ? (
        <><p>Đã đăng nhập: <b>{p.nguoi.email}</b></p><p role="status" className="mt-1 text-nhat">{p.tinhTrang === "loi" ? "Chưa đồng bộ được. Tiến độ vẫn an toàn trên máy này, app sẽ thử lại." : p.tinhTrang === "dang" ? "Đang đồng bộ…" : "Tiến độ đã đồng bộ."}</p><Nut kieu="phu" className="mt-3" onClick={() => void dangXuat()}>Đăng xuất</Nut></>
      ) : (
        <><p>Bạn chưa đăng nhập. Tiến độ đang lưu trên máy này và sẽ được gộp vào tài khoản khi đăng nhập.</p><div className="mt-3 flex gap-2"><NutLink href="/dang-nhap">Đăng nhập hoặc đăng ký</NutLink></div></>
      )}
    </O>
  );
}
function SaoLuu() {
  const o = useRef<HTMLInputElement>(null);
  const [bao, setBao] = useState("");
  const [hoi, setHoi] = useState(false);
  const { noi } = useDongBo();
  const tai = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(layTienDo())], { type: "application/json" }));
    a.download = `han-ngu-moi-ngay-${homNay()}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    setBao("Đã tạo file sao lưu.");
  };
  const mo = async (f?: File) => {
    if (!f) return;
    try {
      const d = docTienDo(JSON.parse(await f.text()));
      if (!d) throw new Error();
      nhapTienDo(d);
      setBao("Đã gộp tiến độ từ file vào máy này.");
    } catch {
      setBao("File này không phải bản sao lưu của Hán Ngữ Mỗi Ngày.");
    }
  };
  return (
    <O ten="Sao lưu ra file" hinh="💾" mau="ngoc">
      <p className="text-nhat">Tải file về rồi mở trên máy khác. Khi mở, tiến độ hai bên được gộp lại, không mất phần nào.</p>
      <div className="mt-3 flex flex-wrap gap-2"><Nut kieu="phu" onClick={tai}>Tải file sao lưu</Nut><Nut kieu="phu" onClick={() => o.current?.click()}>Mở file sao lưu</Nut></div>
      <input ref={o} type="file" accept="application/json,.json" className="hidden" aria-label="File sao lưu" onChange={(e) => (void mo(e.target.files?.[0]), (e.target.value = ""))} />
      <p role="status" className="mt-2 text-[0.95rem]">{bao}</p>
      <div className="mt-3 border-t border-vien pt-3">
        {hoi ? <><p>Xóa toàn bộ tiến độ, từ đã lưu và lịch sử? Việc này không hoàn lại được.{noi && <b> Máy này đang đồng bộ nên các máy đã nối cũng bị xóa theo. Chỉ muốn xóa ở máy này thì tắt đồng bộ trước.</b>}</p><div className="mt-2 flex flex-wrap gap-2"><Nut onClick={() => { xoaHet(); void gui(); setHoi(false); setBao("Đã xóa toàn bộ tiến độ."); }}>Xóa toàn bộ</Nut><Nut kieu="phu" onClick={() => setHoi(false)}>Giữ lại</Nut></div></> : <Nut kieu="chu" onClick={() => setHoi(true)}>Xóa toàn bộ tiến độ</Nut>}
      </div>
    </O>
  );
}
