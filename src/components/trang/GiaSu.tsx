"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { CONG_CU, heThongGiaSu, type MaCongCu } from "@/lib/ai/loi-nhac";
import { coChuHan } from "@/lib/cham";
import { khop, taiNguPhap, taiPhanXa, timChuDe, type NguPhapCoBai, type PhanXa } from "@/lib/du-lieu";
import { useTienDo } from "@/lib/kho";
import { ChatAI, ChuaCoAI, useTinhTrangAI } from "../ai/ChatAI";
import { AnChuong, ChonMot, DangTai, DauTrang, Nut } from "../ui";

export function TrangGiaSu() {
  const tt = useTinhTrangAI();
  const { hoSo } = useTienDo();
  const [ma, setMa] = useState<MaCongCu>("sua");
  const [noiDung, setNoiDung] = useState("");
  const c = CONG_CU.find((x) => x.ma === ma)!;
  return (
    <>
      <DauTrang ten="Linh – 老师" trung="中文家教" moTa="Gia sư tiếng Trung bằng chữ: sửa câu, giải thích, luyện phản xạ. Giải thích bằng tiếng Việt, trò chuyện bằng tiếng Trung." />
      <div className="mb-3"><ChonMot nhan="Việc cần giúp" gia={ma} dat={setMa} muc={CONG_CU.map((x) => ({ gia: x.ma, ten: x.ten }))} /></div>
      <p className="mb-4 text-nhat">{c.moTa}.</p>
      {!tt ? <DangTai /> : tt.bat && !hoSo.tatAI ? <ChatAI key={ma} tt={tt} yeuCau={{ congCu: ma }} goiY={c.mau} /> : (
        <div className="flex flex-col gap-4">
          <label className="block"><span className="font-medium">Nội dung muốn hỏi</span><textarea className="o-nhap mt-1.5 text-lg" rows={2} placeholder={c.mau} value={noiDung} onChange={(e) => setNoiDung(e.target.value)} /></label>
          <ChuaCoAI tt={tt} loiNhac={`${heThongGiaSu(ma)}\n\nNội dung của tôi: ${noiDung.trim() || `(${c.mau})`}`} />
        </div>
      )}
      <div className="mt-10 grid gap-4 lg:grid-cols-2"><PhanXaNgauNhien /><TraLoi /></div>
    </>
  );
}

function PhanXaNgauNhien() {
  const [ds, setDs] = useState<PhanXa[] | null>(null);
  const [i, setI] = useState(-1);
  const [chu, setChu] = useState("");
  const [mo, setMo] = useState(false);
  useEffect(() => void taiPhanXa().then(setDs), []);
  const doi = () => {
    if (!ds) return;
    let k = Math.floor(Math.random() * ds.length);
    if (k === i) k = (k + 1) % ds.length;
    setI(k);
    setChu("");
    setMo(false);
  };
  const c = ds?.[i];
  return (
    <section className="the flex flex-col gap-3 p-5">
      <h2 className="flex items-center gap-3 text-lg font-bold"><AnChuong chu="问" /> Câu hỏi ngẫu nhiên</h2>
      <p className="text-nhat">Lấy từ ngân hàng tình huống của app, không dùng AI. Bạn trả lời rồi so với bài mẫu.</p>
      {c && (
        <>
          <p className="font-medium">{c.de}</p>
          <textarea lang="zh-Hans" className="o-nhap text-lg" rows={3} aria-label="Câu trả lời tiếng Trung" placeholder="Trả lời bằng tiếng Trung" value={chu} onChange={(e) => setChu(e.target.value)} />
          {mo ? (
            <div className="rounded-lg bg-nen p-3.5"><p lang="zh-Hans" className="text-lg">{c.mau}</p><p className="mt-2 font-semibold">Tự kiểm tra</p><ul className="list-disc pl-5">{c.tieuChi.map((t) => <li key={t}>{t}</li>)}</ul><Link href={`/chu-de/${c.cd}/2`} className="mt-2 inline-block text-lam underline underline-offset-4">Xem mẫu câu của chủ đề {c.cd}: {timChuDe(c.cd)?.tenViet}</Link></div>
          ) : <Nut kieu="phu" className="self-start" disabled={!coChuHan(chu)} onClick={() => setMo(true)}>Xem bài mẫu</Nut>}
        </>
      )}
      <Nut className="mt-auto self-start" disabled={!ds} onClick={doi}>{c ? "Câu khác" : "Cho tôi một câu"}</Nut>
    </section>
  );
}

function TraLoi() {
  const [ds, setDs] = useState<NguPhapCoBai[] | null>(null);
  const [tim, setTim] = useState("");
  useEffect(() => void taiNguPhap().then(setDs), []);
  const kq = tim.trim() && ds ? ds.filter((g) => khop(tim, g.cauTruc, g.yNghia, ...g.loiSai.flatMap((l) => [l.sai, l.dung, l.giai]))).slice(0, 5) : [];
  return (
    <section className="the flex flex-col gap-3 p-5">
      <h2 className="flex items-center gap-3 text-lg font-bold"><AnChuong chu="改" /> Tra lỗi thường gặp</h2>
      <p className="text-nhat">Tìm trong các lỗi người Việt hay mắc đã có sẵn trong app.</p>
      <input type="search" className="o-nhap" aria-label="Tìm lỗi" placeholder="Gõ một từ hay cấu trúc: 了, 跟, 是…的" value={tim} onChange={(e) => setTim(e.target.value)} />
      {tim.trim() && !kq.length && <p>Chưa có lỗi nào khớp. Thử một chữ Hán ngắn hơn.</p>}
      <ul className="flex flex-col gap-4">
        {kq.map((g) => <li key={g.id}><p className="text-[0.9rem] text-nhat" lang="zh-Hans">{g.cauTruc}</p>{g.loiSai.map((l) => <div key={l.sai}><p lang="zh-Hans" className="text-lg"><span className="line-through decoration-lam/60">{l.sai}</span> → <b>{l.dung}</b></p><p className="text-[0.95rem]">{l.giai}</p></div>)}</li>)}
      </ul>
    </section>
  );
}
