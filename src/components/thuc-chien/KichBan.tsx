"use client";
import { useEffect, useMemo, useState } from "react";
import { chuanTrung, coChuHan, doGiong } from "@/lib/cham";
import { congXp, ghiLanLam, useTienDo } from "@/lib/kho";
import type { ChuDe, HoiThoai } from "@/lib/kieu";
import { docDay, dungDoc } from "@/lib/am";
import { matNguoi } from "@/lib/hinh";
import { CauHan, CongTac } from "../Han";
import { ChonMot, Nut } from "../ui";

type Vai = "A" | "B";
type Loi = { chu: string; dat: boolean; nhanXet: string };

/** Hai câu nhiễu cùng vai, dài gần bằng câu đúng; vị trí câu đúng đổi theo lượt. */
export function cauChon(cd: ChuDe, h: HoiThoai, i: number) {
  const dung = h.luot[i];
  const nhieu = cd.hoiThoai.flatMap((x) => x.luot).filter((l) => l.vai === dung.vai && l.zh !== dung.zh && doGiong(l.zh, dung.zh) < 0.6)
    .sort((a, b) => Math.abs(a.zh.length - dung.zh.length) - Math.abs(b.zh.length - dung.zh.length)).slice(0, 2).map((l) => l.zh);
  nhieu.splice((i * 7 + dung.zh.length) % 3, 0, dung.zh);
  return nhieu;
}
export function nhanXetGo(cd: ChuDe, mau: string, chu: string): Loi {
  const giong = doGiong(chu, mau);
  const tu = cd.tuVung.filter((t) => mau.includes(t.zh)).map((t) => t.zh);
  const co = tu.filter((t) => chuanTrung(chu).includes(chuanTrung(t)));
  const thieu = tu.filter((t) => !co.includes(t));
  const dat = giong >= 0.55 || (tu.length > 0 && !thieu.length);
  const phan = [giong >= 0.9 ? "Gần như trùng kịch bản." : dat ? "Sát ý kịch bản." : "Khác kịch bản. So với câu tham khảo xem đã đủ ý chưa."];
  if (co.length) phan.push(`Đã dùng từ của bài: ${co.join("、")}.`);
  if (thieu.length) phan.push(`Có thể thêm: ${thieu.join("、")}.`);
  return { chu, dat, nhanXet: phan.join(" ") };
}

export function KichBan({ cd }: { cd: ChuDe }) {
  const [so, setSo] = useState(0);
  const [vai, setVai] = useState<Vai>("A");
  const [cach, setCach] = useState<"chon" | "go">("chon");
  const [che, setChe] = useState(true);
  const [chay, setChay] = useState(0);
  const h = cd.hoiThoai[so];
  if (!chay)
    return (
      <section className="the flex flex-col gap-5 p-5">
        <div><h3 className="mb-2 font-semibold">Chọn hội thoại</h3><ChonMot nhan="Hội thoại" gia={so} dat={setSo} muc={cd.hoiThoai.map((x, i) => ({ gia: i, ten: `${i + 1}. ${x.tenViet}` }))} /></div>
        <p className="max-w-[72ch]"><b>Bối cảnh:</b> {h.boiCanh}</p>
        <div><h3 className="mb-2 font-semibold">Bạn vào vai</h3><ChonMot nhan="Vai của bạn" gia={vai} dat={setVai} muc={[{ gia: "A", ten: `A: ${h.nhanVat.A}` }, { gia: "B", ten: `B: ${h.nhanVat.B}` }]} /></div>
        <div><h3 className="mb-2 font-semibold">Cách trả lời</h3><ChonMot nhan="Cách trả lời" gia={cach} dat={setCach} muc={[{ gia: "chon", ten: "Chọn câu hợp ý" }, { gia: "go", ten: "Tự gõ tiếng Trung" }]} /></div>
        <CongTac bat={che} dat={setChe}>Giấu chữ lời đối phương để luyện nghe</CongTac>
        <Nut className="self-start" onClick={() => setChay(chay + 1)}>Bắt đầu</Nut>
      </section>
    );
  return <Dien key={chay} cd={cd} h={h} vai={vai} cach={cach} che={che} lai={() => setChay(chay + 1)} doi={() => setChay(0)} />;
}

/** Các lượt của đối phương nằm ngay trước lượt kế tiếp của người học. */
const loiKe = (h: HoiThoai, vai: Vai, tu: number) => {
  const kq: { zh: string; khoa: string }[] = [];
  for (let i = tu; i < h.luot.length && h.luot[i].vai !== vai; i++) kq.push({ zh: h.luot[i].zh, khoa: `l${i}` });
  return kq;
};
function Dien({ cd, h, vai, cach, che, lai, doi }: { cd: ChuDe; h: HoiThoai; vai: Vai; cach: "chon" | "go"; che: boolean; lai: () => void; doi: () => void }) {
  const [loi, setLoi] = useState<Record<number, Loi>>({});
  const [chu, setChu] = useState("");
  const { hoSo } = useTienDo();
  useEffect(() => {
    if (hoSo.tuDoc) void docDay(loiKe(h, vai, 0));
    return dungDoc;
    // Chỉ đọc lời mở đầu một lần khi vào vai.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const luotToi = h.luot.findIndex((l, i) => l.vai === vai && !loi[i]);
  const het = luotToi < 0;
  const hien = het ? h.luot.length : luotToi;
  const chon = useMemo(() => (het ? [] : cauChon(cd, h, luotToi)), [cd, h, luotToi, het]);
  const tra = (l: Loi) => {
    const moi = { ...loi, [luotToi]: l };
    setLoi(moi);
    setChu("");
    if (hoSo.tuDoc) void docDay([{ zh: h.luot[luotToi].zh, khoa: `l${luotToi}` }, ...loiKe(h, vai, luotToi + 1)]);
    const ds = Object.values(moi);
    if (ds.length === h.luot.filter((x) => x.vai === vai).length) {
      ghiLanLam({ loai: "kichban", ma: cd.ma, dung: ds.filter((x) => x.dat).length, tong: ds.length });
      congXp(20);
    }
  };
  const dat = Object.values(loi).filter((l) => l.dat).length;
  return (
    <section className="the p-4 sm:p-6">
      <p className="text-nhat">{h.boiCanh}</p>
      <ol className="mt-5 flex flex-col gap-4">
        {h.luot.slice(0, hien).map((l, i) => (
          <li key={i} className={`max-w-[40rem] rounded-xl px-4 py-3 ${l.vai === vai ? "self-end border-2 border-[#9fd9b8] bg-xanh-nhat" : "self-start border-2 border-[#ffd3b3] bg-white"}`}>
            <p className="text-[0.85rem] font-medium text-nhat"><span aria-hidden className="mr-1.5 text-xl">{matNguoi(h.nhanVat[l.vai])}</span>{l.vai === vai ? "Bạn" : h.nhanVat[l.vai]}</p>
            {loi[i] ? (
              <>
                <p lang="zh-Hans" className="text-lg">{loi[i].chu}</p>
                <p className={`mt-1 text-[0.925rem] ${loi[i].dat ? "text-xanh" : "text-do-dam"}`}>{loi[i].nhanXet}</p>
                {loi[i].chu !== l.zh && <div className="mt-2 border-t border-lam/20 pt-2"><p className="text-[0.85rem] text-nhat">Câu trong kịch bản</p><CauHan zh={l.zh} py={l.py} vi={l.vi} khoa={`l${i}`} /></div>}
              </>
            ) : <CauHan zh={l.zh} py={l.py} vi={l.vi} khoa={`l${i}`} che={che && !het} />}
          </li>
        ))}
      </ol>
      {het ? (
        <div className="mt-6 border-t border-vien pt-5" role="status">
          <p className="text-lg font-semibold">Hết kịch bản: {dat}/{Object.keys(loi).length} lượt sát ý</p>
          <div className="mt-3 flex flex-wrap gap-2"><Nut onClick={lai}>Diễn lại</Nut><Nut kieu="phu" onClick={doi}>Đổi vai hoặc hội thoại</Nut></div>
        </div>
      ) : (
        <div className="mt-6 border-t border-vien pt-5">
          <p><b>Đến lượt bạn.</b> Ý cần nói: {h.luot[luotToi].vi}</p>
          {cach === "chon" ? (
            <div className="mt-3 grid gap-2">
              {chon.map((c) => <button key={c} type="button" lang="zh-Hans" onClick={() => tra({ chu: c, dat: c === h.luot[luotToi].zh, nhanXet: c === h.luot[luotToi].zh ? "Đúng ý." : "Câu này lạc ý ở lượt này." })} className="min-h-12 rounded-lg border border-vien px-4 py-2 text-left text-lg hover:border-lam hover:bg-lam-nhat">{c}</button>)}
            </div>
          ) : (
            <form className="mt-3 flex flex-col gap-3" onSubmit={(e) => { e.preventDefault(); if (coChuHan(chu)) tra(nhanXetGo(cd, h.luot[luotToi].zh, chu.trim())); }}>
              <input lang="zh-Hans" autoFocus className="o-nhap text-lg" aria-label="Lời của bạn bằng tiếng Trung" placeholder="Nói theo cách của bạn, không cần thuộc từng chữ" value={chu} onChange={(e) => setChu(e.target.value)} />
              <Nut type="submit" className="self-start" disabled={!coChuHan(chu)}>Nói</Nut>
            </form>
          )}
        </div>
      )}
    </section>
  );
}
