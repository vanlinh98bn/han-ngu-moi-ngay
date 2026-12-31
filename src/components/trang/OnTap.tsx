"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { doc } from "@/lib/am";
import { CHU_DE, maTuId, taiChuDe, taiCoBan, taiMauCau, taiTuVung, timChuDe } from "@/lib/du-lieu";
import { tron } from "@/lib/cham";
import { ghiLanLam, onThe, useTienDo } from "@/lib/kho";
import type { BaiTap, ChuDe } from "@/lib/kieu";
import { lopMau, mauCap, type Mau } from "@/lib/mau";
import { homNay } from "@/lib/ngay";
import type { MucNho } from "@/lib/on-tap";
import { canHocLai, cauSaiConLai, denHan } from "@/lib/tien-do";
import { BoBaiTap } from "../bai-tap/BoBaiTap";
import { Loa } from "../Loa";
import { DangTai, DauTrang, Nut, NutLink, Thanh, Trong } from "../ui";

type MatThe = { id: string; zh: string; py: string; vi: string; them: string; themVi: string };
const TOI_DA = 30;

export function TrangOnTap() {
  const d = useTienDo();
  const [che, setChe] = useState<"" | "the" | "sai">("");
  const han = denHan(d, homNay());
  const sai = cauSaiConLai(d);
  const lai = canHocLai(d);
  const tu = han.filter((x) => x[0] === "v").length;
  if (che === "the") return <OnThe dong={() => setChe("")} />;
  if (che === "sai") return <LamLaiSai dong={() => setChe("")} />;
  const the = (hinh: string, mau: Mau, ten: string, so: number, moTa: string, nut: React.ReactNode) => (
    <section className={`the ${lopMau(mau)} flex flex-col gap-2 overflow-hidden p-5`}>
      <div className="-mx-5 -mt-5 mb-1 flex items-center gap-3 bg-(--m) px-5 py-4 text-white"><span aria-hidden className="text-4xl">{hinh}</span><h2 className="flex-1 text-lg leading-snug font-bold">{ten}</h2><p className="text-4xl font-bold tabular-nums">{so}</p></div><p className="mb-2 text-[0.95rem] text-nhat">{moTa}</p><div className="mt-auto">{nut}</div>
    </section>
  );
  return (
    <>
      <DauTrang ten="Ôn tập" trung="复习" hinh="🔁" mau="la" moTa="Thẻ nhớ chắc thì lâu mới gặp lại, thẻ quên gặp lại ngay." />
      <div className="grid gap-4 md:grid-cols-3">
        {the("🃏", "la", "Từ và mẫu câu đến hạn", han.length, `${tu} từ và cụm từ, ${han.length - tu} mẫu câu.`, <Nut disabled={!han.length} onClick={() => setChe("the")}>{han.length > TOI_DA ? `Ôn ${TOI_DA} thẻ đầu` : "Ôn thẻ"}</Nut>)}
        {the("✏️", "cam", "Câu từng làm sai", sai.length, "Làm đúng lại thì câu rời khỏi danh sách.", <Nut disabled={!sai.length} onClick={() => setChe("sai")}>Làm lại câu sai</Nut>)}
        {the("📌", "tim", "Chủ đề nên học lại", lai.length, "Điểm bài tập cao nhất còn dưới 60.", lai.length ? <ul className="flex flex-col gap-1">{lai.slice(0, 5).map((m) => <li key={m}><Link className="text-lam underline underline-offset-4" href={`/chu-de/${m}/5`}>{m}. {timChuDe(m)?.tenViet}</Link></li>)}</ul> : <span className="text-nhat">Chưa có chủ đề nào.</span>)}
      </div>
      {!Object.keys(d.the).length && <p className="mt-5 rounded-xl bg-kem p-4">Lịch ôn đang trống. Học xong phần Từ vựng hoặc Mẫu câu của một chủ đề, thẻ sẽ tự vào đây từ hôm sau. <Link href="/chu-de" className="text-lam underline">Chọn chủ đề</Link></p>}
      <h2 className="mt-10 mb-1 text-lg font-bold">Ôn tổng hợp sau mỗi 5 chủ đề</h2>
      <p className="mb-3 text-nhat">20 câu trộn từ năm chủ đề liền nhau, mỗi lần làm một bộ khác.</p>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-8">
        {Array.from({ length: Math.ceil(CHU_DE.length / 5) }, (_, i) => {
          const tot = Math.max(-1, ...d.lichSu.filter((l) => l.loai === "tonghop" && l.ma === String(i + 1)).map((l) => Math.round((l.dung / l.tong) * 100)));
          return <li key={i}><Link href={`/on-tap/tong-hop/${i + 1}`} className={`khoi ${mauCap(Math.floor(i / 2) + 1)} block px-3.5 py-3`}><span className="block text-xl font-bold tabular-nums">{CHU_DE[i * 5].ma}–{CHU_DE[Math.min(i * 5 + 4, CHU_DE.length - 1)].ma}</span><span className="text-[0.9rem] font-medium">{tot < 0 ? "Chưa làm" : `Cao nhất ${tot}`}</span></Link></li>;
        })}
      </ul>
    </>
  );
}

function OnThe({ dong }: { dong: () => void }) {
  const d = useTienDo();
  const [hang, setHang] = useState<string[]>(() => denHan(d, homNay()).slice(0, TOI_DA));
  const [mat, setMat] = useState<Map<string, MatThe> | null>(null);
  const [lat, setLat] = useState(false);
  const [xong, setXong] = useState(0);
  useEffect(() => {
    void Promise.all([taiTuVung(), taiMauCau(), taiCoBan()]).then(([v, m, cb]) =>
      setMat(new Map([...v.map((t) => [t.id, { id: t.id, zh: t.zh, py: t.py, vi: t.vi, them: t.vd.zh, themVi: t.vd.vi }] as const), ...m.map((t) => [t.id, { id: t.id, zh: t.zh, py: t.py, vi: t.vi, them: "", themVi: t.hoanCanh }] as const), ...cb.flatMap((b) => b.cau.map((c) => [c.id, { id: c.id, zh: c.zh, py: c.py, vi: c.vi, them: "", themVi: c.khi }] as const))])),
    );
  }, []);
  const t = mat?.get(hang[0]);
  const zh = t?.zh;
  const tuDoc = d.hoSo.tuDoc;
  useEffect(() => { if (zh && tuDoc) void doc(zh); }, [zh, tuDoc, xong]);
  const cham = (n: MucNho) => {
    if (!t) return;
    onThe(t.id, n);
    setLat(false);
    if (n === "chua") setHang([...hang.slice(1, 4), t.id, ...hang.slice(4)]);
    else {
      setHang(hang.slice(1));
      setXong(xong + 1);
    }
  };
  // Máy tính: phím cách hoặc Enter để lật, 1–2–3 để chấm.
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if (!t || e.target instanceof HTMLButtonElement || e.target instanceof HTMLInputElement) return;
      if (!lat && (e.key === " " || e.key === "Enter")) { e.preventDefault(); setLat(true); }
      else if (lat && "123".includes(e.key)) cham((["chua", "motphan", "roi"] as const)[Number(e.key) - 1]);
    };
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  });
  if (!mat) return <DangTai />;
  if (!hang.length || !t)
    return <Trong tieuDe={`Xong buổi ôn: ${xong} thẻ`}><p className="mb-4">Lịch ôn đã được xếp lại theo mức bạn chọn.</p><Nut onClick={dong}>Về trang ôn tập</Nut></Trong>;
  const ngan = [...t.zh].length <= 4;
  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-3 flex items-center justify-between"><p className="text-nhat">Còn {hang.length} thẻ</p><Nut kieu="chu" onClick={dong}>Dừng ôn</Nut></div>
      <Thanh co={xong} tong={xong + hang.length} nhan="Tiến độ buổi ôn" />
      <section className="the mt-4 flex min-h-80 flex-col items-center justify-center gap-4 p-6 text-center" aria-live="polite">
        {ngan ? <p lang="zh-Hans" className="flex" aria-label={t.zh}>{[...t.zh].map((c, i) => <span key={i} aria-hidden className="khai o-me -ml-px grid size-16 place-items-center text-[2.6rem] leading-none sm:size-24 sm:text-6xl">{c}</span>)}</p> : <p lang="zh-Hans" className="text-2xl leading-relaxed sm:text-3xl">{t.zh}</p>}
        <Loa zh={t.zh} co="vua" />
        {lat ? (
          <div><p className="text-[#1d5a86]">{t.py}</p><p className="mt-1 text-xl font-semibold">{t.vi}</p>{t.them && <p lang="zh-Hans" className="mt-4 flex items-center justify-center gap-2 text-lg"><Loa zh={t.them} />{t.them}</p>}<p className="text-nhat">{t.themVi}</p></div>
        ) : <p className="text-nhat">Nhớ nghĩa và nghĩ một câu dùng nó, rồi lật thẻ.</p>}
      </section>
      {lat ? (
        <div className="mt-4 grid grid-cols-3 gap-2">
          {([["chua", "😵", "Chưa nhớ", "do"], ["motphan", "🤔", "Nhớ một phần", "cam"], ["roi", "😄", "Đã nhớ", "la"]] as [MucNho, string, string, Mau][]).map(([n, mat, ten, mau]) => <button key={n} type="button" onClick={() => cham(n)} className={`khoi ${lopMau(mau)} px-1 py-3 font-bold`}><span aria-hidden className="block text-3xl">{mat}</span>{ten}</button>)}
        </div>
      ) : <Nut className="mt-4 min-h-14 w-full text-lg" onClick={() => setLat(true)}>Lật thẻ</Nut>}
    </div>
  );
}

const DauPhien = ({ ten, dong }: { ten: string; dong: () => void }) => <div className="mb-4 flex items-center justify-between"><h1 className="text-xl font-bold">{ten}</h1><Nut kieu="chu" onClick={dong}>Về trang ôn tập</Nut></div>;
function LamLaiSai({ dong }: { dong: () => void }) {
  const d = useTienDo();
  const [ids] = useState(() => cauSaiConLai(d).slice(0, 20));
  const [cau, setCau] = useState<BaiTap[] | null>(null);
  useEffect(() => {
    void Promise.all([...new Set(ids.map(maTuId))].map(taiChuDe)).then((cd) => {
      const tat = new Map(cd.flatMap((c) => c.baiTap).map((b) => [b.id, b]));
      setCau(ids.map((i) => tat.get(i)).filter((b) => b !== undefined));
    });
  }, [ids]);
  if (!cau) return <DangTai />;
  return <><DauPhien ten="Làm lại câu sai" dong={dong} />{cau.length ? <BoBaiTap cau={cau} khiXong={() => {}} sauKhiXong={<Nut onClick={dong}>Về trang ôn tập</Nut>} /> : <Trong tieuDe="Không còn câu nào" />}</>;
}

const TU_CHAM = new Set(["chon", "dien", "xep", "sua", "tunhien", "ht"]);
/** Hỏi nghĩa từng từ của một chủ đề, đáp án nhiễu lấy trong `kho`. */
export const hoiTu = (c: ChuDe, kho: ChuDe["tuVung"], rnd: () => number = Math.random) => c.tuVung.map((t): BaiTap => {
  const luaChon = tron([t.zh, ...tron(kho.filter((x) => x.id !== t.id && x.vi !== t.vi), rnd).slice(0, 3).map((x) => x.zh)], rnd);
  return { id: `q${t.id.slice(1)}`, loai: "chon", de: `___ ：${t.vi}`, luaChon, dapAn: luaChon.indexOf(t.zh), giai: `${t.zh} (${t.py}): ${t.vi}. Ví dụ: ${t.vd.zh}` };
});
/** Bài tổng hợp: 14 câu có đáp án cố định và 6 câu hỏi nghĩa từ, trải đều năm chủ đề. */
export function soanTongHop(cd: ChuDe[], rnd: () => number = Math.random): BaiTap[] {
  const lay = (n: number, f: (c: ChuDe) => BaiTap[]) => {
    const o = cd.map((c) => tron(f(c), rnd));
    const kq: BaiTap[] = [];
    for (let i = 0; kq.length < n && o.some((x) => x.length); i++) {
      const b = o[i % o.length].pop();
      if (b) kq.push(b);
    }
    return kq;
  };
  const tatCa = cd.flatMap((c) => c.tuVung);
  return tron([...lay(14, (c) => c.baiTap.filter((b) => TU_CHAM.has(b.loai))), ...lay(6, (c) => hoiTu(c, tatCa, rnd))], rnd);
}
export function TrangTongHop({ so }: { so: number }) {
  const ds = useMemo(() => CHU_DE.slice((so - 1) * 5, so * 5), [so]);
  const [cau, setCau] = useState<BaiTap[] | null>(null);
  useEffect(() => void Promise.all(ds.map((c) => taiChuDe(c.ma))).then((cd) => setCau(soanTongHop(cd))), [ds]);
  return (
    <>
      <DauTrang ten={`Ôn tổng hợp ${ds[0].ma}–${ds.at(-1)!.ma}`} trung="综合复习" hinh="🎁" mau="tim" moTa={ds.map((c) => c.tenViet).join(" · ")} />
      {cau ? <BoBaiTap cau={cau} khiXong={(dung, tong) => ghiLanLam({ loai: "tonghop", ma: String(so), dung, tong })} sauKhiXong={<NutLink href="/on-tap">Về trang ôn tập</NutLink>} /> : <DangTai />}
    </>
  );
}
