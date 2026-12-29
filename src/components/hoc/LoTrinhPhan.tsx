"use client";
import { Check, Headphones, Play, RotateCcw } from "lucide-react";
import { useState } from "react";
import { soanChang, soChang, theCuaChang, type Buoc } from "@/lib/bai-hoc";
import { ghiLanLam, useDaMo, useTienDo, xongChang } from "@/lib/kho";
import type { ChuDe } from "@/lib/kieu";
import { mauPhan } from "@/lib/mau";
import { NutLink, Nut } from "../ui";
import { BaiHoc } from "./BaiHoc";

const MO_TA = [
  (k: number) => `Từ ${k * 5 - 4}–${k * 5}: nghe, đoán, ghép, xếp câu`,
  (k: number) => (k === 1 ? "Năm mẫu câu đầu, nghe là nói lại được" : "Các mẫu câu còn lại"),
  (k: number) => (k === 1 ? "Nghe câu chuyện thứ nhất" : "Nghe câu chuyện thứ hai"),
  () => "Cùng một ý, nói sao cho hợp người nghe",
  () => "Ba cấu trúc, học bằng câu có tiếng",
];
/** Các chặng tương tác của một phần, xếp thành đường đi. */
export function DuongHoc({ cd, phan, sangPhan }: { cd: ChuDe; phan: number; sangPhan: () => void }) {
  const d = useTienDo();
  const daMo = useDaMo();
  const [chay, setChay] = useState<{ k: number; lan: number; buoc: Buoc[] } | null>(null);
  const tong = soChang(phan);
  const xong = d.bai[cd.ma]?.chang ?? {};
  const caPhan = Boolean(d.bai[cd.ma]?.phan[phan]);
  const ke = Array.from({ length: tong }, (_, i) => i + 1).find((k) => !xong[`${phan}-${k}`]) ?? 1;
  const mo = (k: number) => setChay({ k, lan: (chay?.lan ?? 0) + 1, buoc: soanChang(cd, phan, k) });
  return (
    <section aria-label="Các chặng học" className={`${mauPhan(phan)} mx-auto max-w-xl pt-8 pb-4`}>
      <ol className="flex flex-col items-center gap-8">
        {Array.from({ length: tong }, (_, i) => i + 1).map((k) => {
          const ok = xong[`${phan}-${k}`] || caPhan;
          const nay = k === ke && !ok;
          return (
            <li key={k} className={`flex w-72 flex-col items-center gap-2 text-center ${k % 2 ? "sm:-translate-x-14" : "sm:translate-x-14"}`}>
              {nay && <span aria-hidden className="nhun mb-2 rounded-2xl bg-nang px-4 py-1.5 font-bold">Bắt đầu ở đây 👇</span>}
              <button type="button" disabled={!daMo} onClick={() => mo(k)} aria-label={`${ok ? "Học lại" : "Bắt đầu"} chặng ${k}`} className={`grid size-28 place-items-center rounded-full border-b-10 transition hover:brightness-105 active:translate-y-1 active:border-b-4 ${ok ? "border-xanh-dam bg-xanh text-white" : nay ? "border-(--d) bg-(--m) text-white ring-8 ring-nang" : "border-(--m)/40 bg-(--n) text-(--m)"}`}>
                {ok ? <Check size={46} aria-hidden strokeWidth={3} /> : phan === 3 ? <Headphones size={46} aria-hidden /> : <Play size={46} aria-hidden fill="currentColor" />}
              </button>
              <p className="mt-1 flex items-center gap-1.5 text-lg font-bold">Chặng {k}{ok && <span className="inline-flex items-center gap-1 rounded-full bg-xanh-nhat px-2 text-[0.8rem] text-xanh-dam"><RotateCcw size={13} aria-hidden /> học lại được</span>}</p>
              <p className="-mt-1.5 text-[0.95rem] text-nhat">{MO_TA[phan - 1](k)}</p>
            </li>
          );
        })}
      </ol>
      {caPhan && <p className="mt-8 text-center"><Nut onClick={sangPhan}>Sang phần tiếp theo</Nut></p>}
      {chay && (
        <BaiHoc
          key={chay.lan} ten={`${cd.tenViet}, chặng ${chay.k}`} buoc={chay.buoc} tuDien={cd.tuVung} dong={() => setChay(null)}
          khiXong={(dung, so, xp) => { xongChang(cd.ma, phan, chay.k, tong, theCuaChang(chay.buoc), xp); ghiLanLam({ loai: "nghe", ma: cd.ma, dung, tong: so }); }}
          cuoi={<>{chay.k < tong ? <Nut onClick={() => mo(chay.k + 1)}>Chặng tiếp theo</Nut> : <Nut onClick={sangPhan}>Sang phần tiếp theo</Nut>}<Nut kieu="phu" onClick={() => setChay(null)}>Nghỉ một chút</Nut><NutLink kieu="phu" href={`/tro-choi?bai=${cd.ma}`}>Chơi với các từ này</NutLink></>}
        />
      )}
    </section>
  );
}
