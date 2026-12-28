"use client";
import { Ear, Shuffle, Timer, Trophy, Zap } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { doc, dungDoc, keu } from "@/lib/am";
import { soanChang, soanNghe, type Buoc } from "@/lib/bai-hoc";
import { tron } from "@/lib/cham";
import { CAP, CHU_DE, taiChuDe, taiTuVung, timChuDe, type TuCoBai } from "@/lib/du-lieu";
import { hinhBai } from "@/lib/hinh";
import { congXp, ghiKyLuc, ghiLanLam, useDaMo, useTienDo } from "@/lib/kho";
import type { ChuDe } from "@/lib/kieu";
import { Loa } from "../Loa";
import { DangTai, DauTrang, Nut } from "../ui";
import { BaiHoc } from "./BaiHoc";
import { HoiGhep } from "./Buoc";

type Tro = "nghe" | "xep" | "chop" | "ghep";
const TRO = [
  { ma: "nghe", ten: "Luyện tai", mo: "12 câu chỉ nghe, không nhìn chữ: chọn nghĩa, xếp lại, gõ lại.", Icon: Ear, mau: "bg-[#e7f0fc] text-lam" },
  { ma: "chop", ten: "Chớp tai", mo: "60 giây, nghe từ nào bấm nghĩa từ đó. Càng đúng liền càng nhiều điểm.", Icon: Timer, mau: "bg-[#fdf0dc] text-[#a35a06]" },
  { ma: "ghep", ten: "Ghép cặp tốc độ", mo: "60 giây ghép chữ với nghĩa, hết bảng này sang bảng khác.", Icon: Zap, mau: "bg-[#e6f4ec] text-xanh" },
  { ma: "xep", ten: "Nghe rồi xếp câu", mo: "Nghe cả câu, xếp các mảnh lại cho đúng.", Icon: Shuffle, mau: "bg-[#efeafb] text-[#5a3fb0]" },
] as const;
const GIAY = 60;

export function TrangTroChoi() {
  const d = useTienDo();
  const daMo = useDaMo();
  const q = useSearchParams().get("bai");
  const [chonBai, setBai] = useState<string | null>(null);
  const [tu, setTu] = useState<TuCoBai[] | null>(null);
  const [chay, setChay] = useState<{ tro: Tro; lan: number; cd: ChuDe; buoc: Buoc[] } | null>(null);
  useEffect(() => void taiTuVung().then(setTu), []);
  if (!daMo || !tu) return <DangTai />;
  const ganNhat = Object.entries(d.bai).sort((a, b) => b[1].t - a[1].t)[0]?.[0] ?? "01";
  const bai = chonBai ?? (q && timChuDe(q) ? q : ganNhat);
  const daHoc = tu.filter((t) => d.the[t.id]);
  const mo = async (tro: Tro) => {
    const cd = await taiChuDe(bai);
    const buoc = tro === "nghe" ? soanNghe(cd) : tro === "xep" ? tron([1, 2, 3].flatMap((k) => soanChang(cd, 1, k)).concat(soanChang(cd, 2, 1), soanChang(cd, 2, 2)).filter((b) => b.k === "xep").filter((b, i, a) => a.findIndex((x) => x.zh === b.zh) === i)).slice(0, 8).map((b) => ({ ...b, nghe: true })) : [];
    setChay({ tro, lan: (chay?.lan ?? 0) + 1, cd, buoc });
  };
  if (chay && (chay.tro === "chop" || chay.tro === "ghep")) {
    const nhom = [...chay.cd.tuVung, ...daHoc.filter((t) => t.cd !== chay.cd.ma)];
    return <TinhGio key={chay.lan} tro={chay.tro} tu={nhom} dong={() => setChay(null)} lai={() => void mo(chay.tro)} />;
  }
  return (
    <>
      <DauTrang ten="Trò chơi" trung="玩着学" moTa="Vài phút một ván, chơi bằng chính từ và câu của bài bạn chọn." />
      <label className="mb-6 flex max-w-xl flex-col gap-1.5"><span className="font-medium">Chơi với chủ đề</span>
        <select className="o-nhap" value={bai} onChange={(e) => setBai(e.target.value)}>
          {CAP.map((c) => <optgroup key={c.so} label={`Cấp ${c.so}`}>{CHU_DE.filter((x) => x.cap === c.so).map((x) => <option key={x.ma} value={x.ma}>{hinhBai(x.ma)} {x.ma}. {x.tenViet}</option>)}</optgroup>)}
        </select>
      </label>
      <ul className="grid gap-4 sm:grid-cols-2">
        {TRO.map(({ ma, ten, mo: moTa, Icon, mau }) => (
          <li key={ma}>
            <button type="button" onClick={() => void mo(ma)} className="the flex h-full w-full items-start gap-4 border-b-4 p-5 text-left transition hover:-translate-y-0.5 hover:border-lam">
              <span className={`grid size-16 shrink-0 place-items-center rounded-2xl ${mau}`}><Icon size={32} aria-hidden /></span>
              <span><span className="block text-lg font-bold">{ten}</span><span className="text-nhat">{moTa}</span>{d.kyLuc[ma] > 0 && <span className="mt-1 flex items-center gap-1 font-semibold text-[#a35a06]"><Trophy size={16} aria-hidden /> Kỷ lục {d.kyLuc[ma]}</span>}</span>
            </button>
          </li>
        ))}
      </ul>
      {chay && (
        <BaiHoc
          key={chay.lan} ten={chay.tro === "nghe" ? "Luyện tai" : "Nghe rồi xếp câu"} buoc={chay.buoc} tuDien={chay.cd.tuVung} dong={() => setChay(null)}
          khiXong={(dung, tong, xp) => { congXp(xp); ghiLanLam({ loai: "nghe", ma: chay.cd.ma, dung, tong }); }}
          cuoi={<><Nut onClick={() => void mo(chay.tro)}>Chơi ván nữa</Nut><Nut kieu="phu" onClick={() => setChay(null)}>Về trang trò chơi</Nut></>}
        />
      )}
    </>
  );
}

type T = { id: string; zh: string; vi: string };
const cauMoi = (tu: T[], cu?: string) => {
  const dap = tron(tu.filter((t) => t.id !== cu))[0];
  return { dap, chon: tron([dap, ...tron(tu.filter((t) => t.vi !== dap.vi)).slice(0, 3)]) };
};
function TinhGio({ tro, tu, dong, lai }: { tro: "chop" | "ghep"; tu: T[]; dong: () => void; lai: () => void }) {
  const [con, setCon] = useState(GIAY);
  const [diem, setDiem] = useState(0);
  const [lien, setLien] = useState(0);
  const [pha, setPha] = useState(false);
  const het = con <= 0;
  useEffect(() => {
    const h = setInterval(() => setCon((x) => Math.max(0, x - 1)), 1000);
    return () => { clearInterval(h); dungDoc(); };
  }, []);
  useEffect(() => {
    if (!het) return;
    dungDoc();
    keu("xong");
    congXp(Math.min(40, Math.round(diem / 5)));
    setPha(ghiKyLuc(tro, diem));
    // Chỉ chốt điểm một lần khi hết giờ.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [het]);
  const cong = useCallback((ok: boolean, n = 10) => {
    setLien((l) => (ok ? l + 1 : 0));
    if (ok) setDiem((x) => x + n);
  }, []);
  if (het)
    return (
      <section className="mx-auto max-w-md py-10 text-center" role="status">
        <p className="text-6xl" aria-hidden>{pha ? "🏆" : "⏱️"}</p>
        <h1 className="mt-3 text-2xl font-bold">{pha ? "Kỷ lục mới!" : "Hết giờ!"}</h1>
        <p className="mt-2 text-5xl font-bold text-lam tabular-nums">{diem}</p>
        <div className="mt-8 flex justify-center gap-3"><Nut onClick={lai}>Chơi ván nữa</Nut><Nut kieu="phu" onClick={dong}>Về trang trò chơi</Nut></div>
      </section>
    );
  return (
    <section className="mx-auto max-w-2xl">
      <div className="mb-5 flex items-center justify-between gap-3 text-lg font-bold tabular-nums"><span className={con <= 10 ? "text-do" : ""}>{con} giây</span><span className="text-[#d9730d]">{lien > 1 ? `Liền ${lien}` : ""}</span><span className="text-lam">{diem} điểm</span><Nut kieu="chu" onClick={dong}>Thoát</Nut></div>
      {tro === "chop" ? <ChopTai tu={tu} lien={lien} cong={cong} /> : <GhepNhanh tu={tu} cong={cong} />}
    </section>
  );
}
function ChopTai({ tu, lien, cong }: { tu: T[]; lien: number; cong: (ok: boolean, n?: number) => void }) {
  const [c, setC] = useState(() => cauMoi(tu));
  const [bam, setBam] = useState<string | null>(null);
  useEffect(() => void doc(c.dap.zh, "chinh"), [c]);
  const chon = (id: string) => {
    if (bam) return;
    const ok = id === c.dap.id;
    setBam(id);
    keu(ok ? "dung" : "sai");
    cong(ok, 10 + Math.min(lien, 10));
    setTimeout(() => { setBam(null); setC(cauMoi(tu, c.dap.id)); }, ok ? 450 : 1100);
  };
  return (
    <>
      <div className="mb-7 text-center"><Loa zh={c.dap.zh} khoa="chinh" co="lon" /><p lang="zh-Hans" className="mt-2 min-h-9 text-2xl font-bold">{bam && c.dap.zh}</p></div>
      <div className="grid gap-3 sm:grid-cols-2">{c.chon.map((x) => <button key={x.id} type="button" disabled={bam !== null} onClick={() => chon(x.id)} className={`lua-chon !text-center ${bam && x.id === c.dap.id ? "!border-xanh !bg-xanh-nhat" : bam === x.id ? "rung !border-do !bg-do-nhat" : ""}`}>{x.vi}</button>)}</div>
    </>
  );
}
function GhepNhanh({ tu, cong }: { tu: T[]; cong: (ok: boolean, n?: number) => void }) {
  const [bang, setBang] = useState(() => ({ n: 0, cap: tron(tu).slice(0, 5) }));
  return <HoiGhep key={bang.n} b={{ k: "ghep", cap: bang.cap }} da={null} tra={(ok) => { cong(true, ok ? 60 : 40); setBang({ n: bang.n + 1, cap: tron(tu).slice(0, 5) }); }} />;
}
