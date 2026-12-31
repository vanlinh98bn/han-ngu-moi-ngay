"use client";
import { Check, Play } from "lucide-react";
import { useState } from "react";
import { theCuaChang, type Buoc } from "@/lib/bai-hoc";
import { BAI_CO_BAN, baiCoBanKe, CAP_CO_BAN, maOn, soanCoBan, soanOn, xongCoBan } from "@/lib/co-ban";
import { taiCoBan } from "@/lib/du-lieu";
import { useDaMo, useTienDo, xongChang } from "@/lib/kho";
import { mauCap } from "@/lib/mau";
import { BaiHoc } from "../hoc/BaiHoc";
import { DauTrang, Nut, NutLink } from "../ui";

type Chay = { ma: string; lan: number; ten: string; buoc: Buoc[] };

export function TrangCoBan() {
  const d = useTienDo();
  const daMo = useDaMo();
  const [chay, setChay] = useState<Chay | null>(null);
  const ke = daMo ? baiCoBanKe(d) : undefined;
  const mo = async (ma: string) => {
    const ds = await taiCoBan();
    const i = ds.findIndex((b) => b.ma === ma);
    const buoc = i < 0 ? soanOn(ds.filter((b) => maOn(b.cap) === ma)) : soanCoBan(ds[i], ds);
    setChay((c) => ({ ma, lan: (c?.lan ?? 0) + 1, ten: i < 0 ? "Ôn lại chặng này" : ds[i].ten, buoc }));
  };
  const soBai = chay ? BAI_CO_BAN.findIndex((b) => b.ma === chay.ma) : -1;
  const sau = BAI_CO_BAN[soBai + 1];
  const tiep = !chay ? null
    : soBai < 0 ? (ke && <Nut onClick={() => void mo(ke.ma)}>Bài tiếp theo</Nut>)
    : sau && sau.cap === BAI_CO_BAN[soBai].cap ? <Nut onClick={() => void mo(sau.ma)}>Bài tiếp theo</Nut>
    : <Nut onClick={() => void mo(maOn(BAI_CO_BAN[soBai].cap))}>Ôn lại 8 bài vừa học</Nut>;
  const so = (ma: string) => BAI_CO_BAN.findIndex((b) => b.ma === ma) + 1;
  return (
    <>
      <DauTrang ten="Giao tiếp hằng ngày" trung="开口就说" hinh="💬" mau="la" moTa="40 tình huống thật. Nghe hội thoại, học cả câu, rồi vào vai đáp lại.">
        {ke && <Nut className="min-h-14 w-full text-lg sm:w-auto sm:px-8" onClick={() => void mo(ke.ma)}><Play size={22} aria-hidden fill="currentColor" />{so(ke.ma) === 1 ? "Bắt đầu bài 1" : `Học tiếp bài ${so(ke.ma)}: ${ke.ten}`}</Nut>}
        {daMo && !ke && <p className="the p-4 font-medium">🎉 Bạn học hết 40 tình huống rồi. <NutLink kieu="chu" href="/chu-de">Sang 80 chủ đề</NutLink></p>}
      </DauTrang>
      <ol className="flex flex-col gap-10">
        {CAP_CO_BAN.map((c) => {
          const xong = c.ma.filter((m) => xongCoBan(d, m)).length;
          const on = xongCoBan(d, maOn(c.so));
          return (
            <li key={c.so} className={mauCap(c.so)}>
              <div className="khoi flex items-center gap-4 px-4 py-3.5 sm:px-6">
                <div className="min-w-0 flex-1"><h2 className="text-xl leading-snug font-bold">Chặng {c.so}. {c.ten}</h2><p>{c.moTa}</p></div>
                <p className="text-2xl font-bold tabular-nums" aria-label={`Đã xong ${xong} trên ${c.ma.length} bài`}>{xong}/{c.ma.length}</p>
              </div>
              <ul className="mt-6 grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-4">
                {c.ma.map((m) => {
                  const b = BAI_CO_BAN[so(m) - 1];
                  const ok = xongCoBan(d, m);
                  const nay = m === ke?.ma;
                  return (
                    <li key={m} className="flex flex-col justify-end">
                      <button type="button" disabled={!daMo} onClick={() => void mo(m)} className="group flex w-full flex-col items-center gap-1.5 text-center">
                        {nay && <span className="nhun rounded-full bg-nang px-3 py-1 text-[0.85rem] font-bold">Học ở đây</span>}
                        <span aria-hidden className={`relative grid size-24 place-items-center rounded-full border-b-8 text-5xl transition group-hover:-translate-y-1 ${ok ? "border-(--d) bg-(--m)" : "border-(--m)/35 bg-(--n)"} ${nay ? "ring-6 ring-nang" : ""}`}>
                          {b.hinh}
                          {ok && <span className="absolute -right-1 -bottom-1 grid size-8 place-items-center rounded-full border-3 border-nen bg-xanh text-white"><Check size={18} strokeWidth={4} /></span>}
                        </span>
                        <span className="text-[0.95rem] leading-snug font-bold">{so(m)}. {b.ten}</span>
                        <span className="text-[0.85rem] text-nhat">{<span lang="zh-Hans">{b.zh}</span>}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
              <button type="button" disabled={!daMo} onClick={() => void mo(maOn(c.so))} className="mt-6 flex min-h-14 w-full items-center gap-3 rounded-2xl border-2 border-dashed border-(--m) bg-(--n) px-4 text-left font-bold text-(--d) hover:brightness-95"><span aria-hidden className="text-2xl">{on ? "✅" : "🎁"}</span><span>Kiểm tra nhẹ chặng {c.so}<span className="block text-[0.88rem] font-medium">12 câu, toàn câu đã học, không phải gõ chữ</span></span></button>
            </li>
          );
        })}
      </ol>
      {chay && (
        <BaiHoc
          key={chay.lan} ten={chay.ten} buoc={chay.buoc} tuDien={[]} dong={() => setChay(null)}
          khiXong={(_dung, _tong, xp) => xongChang(chay.ma, 1, 1, 1, theCuaChang(chay.buoc), xp)}
          cuoi={<>{tiep}<Nut kieu="phu" onClick={() => setChay(null)}>Nghỉ một chút</Nut></>}
        />
      )}
    </>
  );
}
