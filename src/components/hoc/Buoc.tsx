"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { doc, dungDoc, keu } from "@/lib/am";
import { dungTai, type Buoc, type BuocChon, type BuocDungSai, type BuocGhep, type BuocGo, type BuocThoai, type BuocXep } from "@/lib/bai-hoc";
import { coChuHan, tron } from "@/lib/cham";
import { matNguoi } from "@/lib/hinh";
import { useTienDo } from "@/lib/kho";
import { TEN_NHAN, type TuVung } from "@/lib/kieu";
import { mauVong } from "@/lib/mau";
import { Loa } from "../Loa";
import { Nhan, Nut } from "../ui";

export type Tra = (dung: boolean, traLoi: string) => void;
type P<T> = { b: T; da: boolean | null; tra: Tra };

/** Gấu trúc ra đề: lời nhắc nằm trong bong bóng nói. */
const LoiNhac = ({ children }: { children: React.ReactNode }) => (
  <div className="mb-6 flex items-center gap-3">
    <span aria-hidden className="grid size-14 shrink-0 place-items-center rounded-full bg-nang text-4xl">🐼</span>
    <h2 className="rounded-2xl rounded-bl-sm bg-lam px-4 py-2.5 text-lg font-bold text-white sm:text-xl">{children}</h2>
  </div>
);
const Moi = ({ children }: { children: string }) => <p className="mb-5"><span className="inline-block rounded-full bg-nang px-5 py-1.5 font-bold">{children}</span></p>;
const Py = ({ children }: { children: string }) => <p className="text-[1.05rem] text-[#1d5a86]">{children}</p>;

const NhacCham = () => <p className="mb-4 text-[0.9rem] text-nhat">👆 Chạm vào chữ Hán bất kỳ để xem pinyin và nghĩa.</p>;

/** Câu tiếng Trung trong truyện: từ của bài được gạch chân. Chạm vào chữ nào cũng tra được nhờ TraTu. */
function ChuCham({ zh, tuDien }: { zh: string; tuDien: TuVung[] }) {
  const manh = useMemo(() => {
    const kq: { chu: string; moi: boolean }[] = [];
    const ds = [...tuDien].sort((a, b) => b.zh.length - a.zh.length);
    for (let i = 0; i < zh.length; ) {
      const t = ds.find((x) => zh.startsWith(x.zh, i));
      const cuoi = kq.at(-1);
      if (t) kq.push({ chu: t.zh, moi: true });
      else if (cuoi && !cuoi.moi) cuoi.chu += zh[i];
      else kq.push({ chu: zh[i], moi: false });
      i += t ? t.zh.length : 1;
    }
    return kq;
  }, [zh, tuDien]);
  return <p lang="zh-Hans" className="text-lg leading-relaxed">{manh.map((x, i) => <span key={i} className={x.moi ? "border-b-2 border-dotted border-lam font-semibold text-lam-dam" : undefined}>{x.chu}</span>)}</p>;
}

export function GioiThieu({ b }: { b: Extract<Buoc, { k: "tu" | "mau" | "np" | "kn" | "cb" }> }) {
  const { hoSo } = useTienDo();
  if (b.k === "cb")
    return (
      <div className="text-center">
        <Moi>{b.moi}</Moi>
        <Loa zh={b.c.zh} khoa="chinh" co="lon" />
        <p lang="zh-Hans" className={`mt-5 leading-snug font-bold ${b.c.zh.length > 12 ? "text-2xl sm:text-3xl" : "text-3xl sm:text-4xl"}`}>{b.c.zh}</p>
        <p className="mt-2 text-xl text-[#1d5a86]">{b.c.py}</p>
        <p className="mt-2 text-2xl font-semibold">{b.c.vi}</p>
        <p className="mt-6 rounded-2xl bg-[#ffe9da] p-4 text-left"><span aria-hidden>💡 </span>{b.khi}</p>
      </div>
    );
  if (b.k === "tu")
    return (
      <div className="text-center">
        <Moi>Từ mới</Moi>
        <Loa zh={b.tu.zh} khoa="chinh" co="lon" />
        <p lang="zh-Hans" className="mt-5 text-5xl font-bold sm:text-6xl">{b.tu.zh}</p>
        <Py>{b.tu.py}</Py>
        <p className="mt-2 text-2xl font-semibold">{b.tu.vi}</p>
        <div className="the mt-6 flex items-start gap-3 p-4 text-left">
          <Loa zh={b.tu.vd.zh} khoa="phu" />
          <div><p lang="zh-Hans" className="text-xl">{b.tu.vd.zh}</p>{hoSo.pinyin && <Py>{b.tu.vd.py}</Py>}<p className="text-nhat">{b.tu.vd.vi}</p></div>
        </div>
        <p className="mt-3 text-left text-[0.95rem] text-nhat">{b.tu.ghiChu}</p>
      </div>
    );
  if (b.k === "mau")
    return (
      <div className="text-center">
        <Moi>Mẫu câu mới</Moi>
        <Loa zh={b.m.zh} khoa="chinh" co="lon" />
        <p lang="zh-Hans" className="mt-5 text-3xl leading-snug font-bold">{b.m.zh}</p>
        <Py>{b.m.py}</Py>
        <p className="mt-2 text-xl font-semibold">{b.m.vi}</p>
        <div className="the mt-6 p-4 text-left"><p><b>Dùng khi:</b> {b.m.hoanCanh}</p>{b.m.thay.slice(0, 2).map((t) => <p key={t.zh} className="mt-2"><span lang="zh-Hans" className="text-lg">{t.zh}</span> <span className="text-nhat">{t.vi}</span></p>)}</div>
      </div>
    );
  if (b.k === "np")
    return (
      <>
        <LoiNhac>Cấu trúc: <span lang="zh-Hans">{b.g.cauTruc}</span></LoiNhac>
        <p className="text-xl font-semibold">{b.g.yNghia}</p>
        <p className="mt-2 mb-5 text-nhat">{b.g.cachDung}</p>
        <NhacCham />
        <ul className="flex flex-col gap-3">{b.g.viDu.map((v) => <li key={v.zh} className="the flex items-start gap-3 p-4"><Loa zh={v.zh} /><div><p lang="zh-Hans" className="text-xl">{v.zh}</p>{hoSo.pinyin && <Py>{v.py}</Py>}<p className="text-nhat">{v.vi}</p></div></li>)}</ul>
      </>
    );
  return (
    <>
      <LoiNhac>{b.n.y}: nói sao cho hợp?</LoiNhac>
      <NhacCham />
      <ul className="flex flex-col gap-3">
        {b.n.cach.map((c) => <li key={c.zh} className="the flex items-start gap-3 p-4"><Loa zh={c.zh} /><div><Nhan mau="lam">{TEN_NHAN[c.nhan]}</Nhan><p lang="zh-Hans" className="mt-1 text-xl">{c.zh}</p>{hoSo.pinyin && <Py>{c.py}</Py>}<p>{c.vi}</p><p className="text-[0.95rem] text-nhat">{c.khi}</p></div></li>)}
      </ul>
    </>
  );
}

const Trong = ({ chu }: { chu: string }) => <>{chu.split("___").map((x, i) => <span key={i}>{i > 0 && <span aria-label="chỗ trống" className="mx-1 inline-block w-16 border-b-4 border-lam align-baseline" />}{x}</span>)}</>;
export function HoiChon({ b, da, tra }: P<BuocChon>) {
  const [chon, setChon] = useState(-1);
  const bam = (i: number) => (setChon(i), tra(i === b.dapAn, b.luaChon[i]));
  useEffect(() => {
    if (da !== null) return;
    const f = (e: KeyboardEvent) => { const i = Number(e.key) - 1; if (i >= 0 && i < b.luaChon.length) { setChon(i); tra(i === b.dapAn, b.luaChon[i]); } };
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  });
  return (
    <>
      <LoiNhac>{b.loi}</LoiNhac>
      {b.nghe && <div className="mb-8 text-center"><Loa zh={b.zh} khoa="chinh" co="lon" />{da !== null && <p lang="zh-Hans" className="hien-len mt-3 text-2xl">{b.zh}</p>}</div>}
      {b.deTrung && <div className="mb-4 flex items-start gap-3">{!b.deTrung.includes("___") && <Loa zh={b.deTrung} />}<p lang="zh-Hans" className="text-2xl leading-relaxed"><Trong chu={b.deTrung} /></p></div>}
      {b.de && <p className={`mb-6 ${b.deTrung ? "text-nhat" : "the p-4 text-xl font-medium"}`}>{b.de}</p>}
      <div className="grid gap-3">
        {b.luaChon.map((l, i) => (
          <button key={l} type="button" lang={b.trung ? "zh-Hans" : undefined} disabled={da !== null} onClick={() => bam(i)}
            className={`lua-chon ${mauVong(i)} flex items-center gap-3 !border-(--m)/45 font-medium ${b.trung ? "text-xl" : ""} ${da === null ? "" : i === b.dapAn ? "nay !border-xanh !bg-xanh-nhat font-semibold" : i === chon ? "rung !border-do !bg-do-nhat" : "opacity-50"}`}
          ><span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-xl bg-(--m) text-base font-bold text-white">{i + 1}</span><span>{l}{b.pyChon && <span lang="vi" className="block text-base font-normal text-[#1d5a86]">{b.pyChon[i]}</span>}</span></button>
        ))}
      </div>
    </>
  );
}
export function HoiXep({ b, da, tra }: P<BuocXep>) {
  const [xep, setXep] = useState<number[]>([]);
  const them = (i: number) => {
    const moi = [...xep, i];
    setXep(moi);
    if (moi.length === b.manh.length) {
      const chu = moi.map((x) => b.manh[x]).join("");
      tra(chu === b.zh.replace(/（[^）]*）/g, "").replace(/[\s\p{P}\p{S}]/gu, "") || Boolean(b.cach?.includes(chu)), chu);
    }
  };
  const O = "min-h-12 rounded-xl border-2 border-b-4 px-4 text-xl";
  const manh = (i: number) => <>{b.manh[i]}{b.pyManh && <span lang="vi" className="block pb-1 text-[0.85rem] leading-tight font-medium">{b.pyManh[i]}</span>}</>;
  return (
    <>
      <LoiNhac>{b.nghe ? "Nghe rồi xếp lại câu" : "Xếp thành câu"}</LoiNhac>
      {b.nghe ? <div className="mb-6 text-center"><Loa zh={b.zh} khoa="chinh" co="lon" /></div> : <p className="the mb-6 p-4 text-xl font-medium">{b.vi}</p>}
      <div aria-label="Câu đang xếp" className={`flex min-h-20 flex-wrap items-center gap-2 border-y-2 py-3 ${da === null ? "border-vien" : da ? "border-xanh" : "rung border-do"}`}>
        {xep.map((i) => <button key={i} type="button" lang="zh-Hans" disabled={da !== null} onClick={() => setXep(xep.filter((x) => x !== i))} className={`${O} ${mauVong(i)} hien-len border-(--d) bg-(--m) font-bold text-white`}>{manh(i)}</button>)}
      </div>
      <div className="mt-6 flex flex-wrap justify-center gap-2.5">
        {b.manh.map((_, i) => <button key={i} type="button" lang="zh-Hans" disabled={da !== null || xep.includes(i)} onClick={() => them(i)} className={`${O} ${mauVong(i)} font-bold ${xep.includes(i) ? "border-transparent bg-kem text-transparent" : "border-(--m)/45 bg-(--n) text-(--d) hover:border-(--m)"}`}>{manh(i)}</button>)}
      </div>
    </>
  );
}
export function HoiDungSai({ b, da, tra }: P<BuocDungSai>) {
  return (
    <>
      <LoiNhac>Nghe xem, nghĩa này đúng không?</LoiNhac>
      <div className="mb-6 text-center"><Loa zh={b.zh} khoa="chinh" co="lon" />{da !== null && <p lang="zh-Hans" className="hien-len mt-3 text-2xl">{b.zh}</p>}</div>
      <p className="the mb-6 p-5 text-center text-xl font-medium">{b.hien}</p>
      <div className="grid grid-cols-2 gap-3">
        {[true, false].map((x) => <button key={String(x)} type="button" disabled={da !== null} onClick={() => tra(x === b.dung, x ? "Đúng" : "Sai")} className={`khoi ${x ? "mau-la" : "mau-do"} min-h-20 text-xl font-bold ${da !== null && x !== b.dung ? "opacity-40" : ""}`}><span aria-hidden>{x ? "👍 " : "👎 "}</span>{x ? "Đúng" : "Sai"}</button>)}
      </div>
    </>
  );
}
export function HoiGo({ b, da, tra }: P<BuocGo>) {
  const [chu, setChu] = useState("");
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (da === null && coChuHan(chu)) tra(dungTai(chu, b.zh), chu); }}>
      <LoiNhac>Nghe rồi gõ lại bằng chữ Hán</LoiNhac>
      <div className="mb-6 text-center"><Loa zh={b.zh} khoa="chinh" co="lon" /><p className="mt-3 text-nhat">Gợi ý nghĩa: {b.vi}</p></div>
      <input lang="zh-Hans" autoFocus aria-label="Câu bạn nghe được" placeholder="Gõ câu bạn nghe được" className="o-nhap text-xl" value={chu} readOnly={da !== null} onChange={(e) => setChu(e.target.value)} />
      {da === null && <div className="mt-4 flex flex-wrap gap-2"><Nut type="submit" disabled={!coChuHan(chu)}>Kiểm tra</Nut><Nut kieu="chu" onClick={() => tra(false, "")}>Chịu, xem đáp án</Nut></div>}
    </form>
  );
}
export function HoiGhep({ b, da, tra }: P<BuocGhep>) {
  const [phai] = useState(() => tron(b.cap));
  const [chon, setChon] = useState<string | null>(null);
  const [xong, setXong] = useState<string[]>([]);
  const [sai, setSai] = useState<string | null>(null);
  const soSai = useRef(0);
  const ghep = (id: string) => {
    if (!chon) return;
    if (id === chon) {
      const moi = [...xong, id];
      keu("dung");
      setXong(moi);
      if (moi.length === b.cap.length) tra(soSai.current <= 1, "ghép cặp");
    } else {
      soSai.current++;
      keu("sai");
      setSai(id);
      setTimeout(() => setSai(null), 400);
    }
    setChon(null);
  };
  return (
    <>
      <LoiNhac>Ghép chữ với nghĩa</LoiNhac>
      <div className="grid grid-cols-2 gap-3">
        <div className="grid content-start gap-3">{b.cap.map((c) => <button key={c.id} type="button" lang="zh-Hans" disabled={da !== null || xong.includes(c.id)} aria-pressed={chon === c.id} onClick={() => { setChon(c.id); void doc(c.zh); }} className={`lua-chon !text-center text-xl ${xong.includes(c.id) ? "!border-xanh !bg-xanh-nhat opacity-60" : chon === c.id ? "!border-lam-dam !bg-lam !text-white" : "!border-lam/40 !bg-lam-nhat font-bold"}`}>{c.zh}{c.py && <span lang="vi" className="block text-[0.9rem] font-medium">{c.py}</span>}</button>)}</div>
        <div className="grid content-start gap-3">{phai.map((c) => <button key={c.id} type="button" disabled={da !== null || xong.includes(c.id)} onClick={() => ghep(c.id)} className={`lua-chon !text-center !text-[1rem] ${xong.includes(c.id) ? "!border-xanh !bg-xanh-nhat opacity-60" : sai === c.id ? "rung !border-do !bg-do-nhat" : "!border-[#cf4a00]/40 !bg-[#fff3ea]"}`}>{c.vi}</button>)}</div>
      </div>
      <p className="mt-4 text-center text-nhat">Bấm chữ Hán trước, rồi bấm nghĩa.</p>
    </>
  );
}
/** Truyện: từng câu hiện ra và được đọc như đang nghe hai người nói chuyện. */
export function Truyen({ b, tuDien, xong }: { b: BuocThoai; tuDien: TuVung[]; xong: () => void }) {
  const { hoSo } = useTienDo();
  const [hien, setHien] = useState(1);
  const cuoi = useRef<HTMLLIElement>(null);
  const luot = b.h.luot.slice(b.tu, b.den);
  const het = hien >= luot.length;
  const nay = luot[hien - 1];
  useEffect(() => {
    cuoi.current?.scrollIntoView({ block: "center", behavior: "smooth" });
    if (!hoSo.tuDoc) return;
    let con = true;
    void doc(nay.zh, `t${hien}`).then((ok) => { if (ok && con) setTimeout(() => con && setHien((h) => Math.min(luot.length, h + 1)), 300); });
    return () => { con = false; };
  }, [hien, nay.zh, hoSo.tuDoc, luot.length]);
  useEffect(() => { if (het) xong(); }, [het, xong]);
  return (
    <>
      {b.tu === 0 ? <div className="mb-5 rounded-2xl bg-[#7742dd] p-4 text-white"><p lang={b.h.tenTrung ? "zh-Hans" : undefined} className="text-xl font-bold">🎧 {b.h.tenTrung || "Nghe hội thoại"}</p><p>{b.h.boiCanh}</p></div> : <p className="mb-4 text-nhat">Câu chuyện tiếp tục…</p>}
      <p className="mb-4 text-[0.9rem] text-nhat">👆 Chạm vào chữ Hán bất kỳ để xem pinyin và nghĩa. Ở nút đáp án thì giữ lâu.</p>
      <ol className="flex flex-col gap-5">
        {luot.slice(0, hien).map((l, i) => (
          <li key={i} ref={i === hien - 1 ? cuoi : undefined} className={`hien-len flex items-end gap-2.5 ${l.vai === "B" ? "flex-row-reverse" : ""}`}>
            <span aria-hidden className={`grid size-12 shrink-0 place-items-center rounded-full text-3xl ${l.vai === "B" ? "bg-[#9fd9b8]" : "bg-[#ffc59a]"}`}>{matNguoi(b.h.nhanVat[l.vai])}</span>
            <div className={`max-w-[80%] rounded-2xl px-4 py-3 ${l.vai === "B" ? "rounded-br-sm border-2 border-[#9fd9b8] bg-xanh-nhat" : "rounded-bl-sm border-2 border-[#ffd3b3] bg-white"}`}>
              <p className="mb-1 flex items-center gap-2 text-[0.85rem] font-medium text-nhat"><span lang="zh-Hans">{b.h.nhanVat[l.vai].split(",")[0]}</span><Loa zh={l.zh} khoa={`t${i + 1}`} /></p>
              <ChuCham zh={l.zh} tuDien={tuDien} />
              {(hoSo.pinyin || b.py) && <Py>{l.py}</Py>}
              {hoSo.dich && <p className="text-[0.95rem] text-nhat">{l.vi}</p>}
            </div>
          </li>
        ))}
      </ol>
      {!het && <div className="mt-6 text-center"><Nut kieu="phu" onClick={() => (dungDoc(), setHien(hien + 1))}>Câu tiếp</Nut></div>}
    </>
  );
}
