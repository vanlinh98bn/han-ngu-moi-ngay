"use client";
import { useState } from "react";
import { coChuHan, dungTrung, soSanh } from "@/lib/cham";
import { TEN_LOAI, type BaiTap } from "@/lib/kieu";
import { mauVong } from "@/lib/mau";
import { keu } from "@/lib/am";
import { Nut } from "../ui";

type Xong = (dung: boolean, traLoi: string) => void;
/** Một câu bài tập. Câu có đáp án cố định chấm bằng code; câu mở cho xem bài mẫu rồi tự đối chiếu. */
export function CauHoi({ bt, so, tong, xong, tiep, cuoi }: { bt: BaiTap; so: number; tong: number; xong: Xong; tiep: () => void; cuoi: boolean }) {
  const [kq, setKq] = useState<boolean | null>(null);
  const bao: Xong = (d, t) => {
    setKq(d);
    keu(d ? "dung" : "sai");
    xong(d, t);
  };
  return (
    <section className="the p-4 sm:p-6" aria-label={`Câu ${so}`}>
      <p className="flex justify-between text-[0.9rem] text-nhat"><span className="font-medium text-lam-dam">{TEN_LOAI[bt.loai]}</span><span className="tabular-nums">Câu {so}/{tong}</span></p>
      <div className="mt-3">
        {"luaChon" in bt ? <TracNghiem bt={bt} kq={kq} bao={bao} />
          : bt.loai === "xep" ? <SapXep bt={bt} kq={kq} bao={bao} />
          : "tieuChi" in bt ? <CauMo bt={bt} kq={kq} bao={bao} />
          : bt.loai === "tv" ? <DichViet bt={bt} kq={kq} bao={bao} />
          : <GoTrung bt={bt} kq={kq} bao={bao} />}
      </div>
      {kq !== null && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-vien pt-4" role="status">
          <p className={`font-semibold ${kq ? "text-xanh" : "text-do"}`}>{kq ? "Đạt" : "Chưa đạt, câu này đã vào danh sách ôn lại"}</p>
          <Nut onClick={tiep}>{cuoi ? "Xem kết quả" : "Câu tiếp theo"}</Nut>
        </div>
      )}
    </section>
  );
}
type P<K extends BaiTap["loai"]> = { bt: Extract<BaiTap, { loai: K }>; kq: boolean | null; bao: Xong };
const Giai = ({ children }: { children: React.ReactNode }) => <div className="mt-4 rounded-2xl bg-vang-nhat p-4 text-[0.95rem]">{children}</div>;
const De = ({ chu, trung }: { chu: string; trung: boolean }) => (
  <p lang={trung ? "zh-Hans" : undefined} className={trung ? "text-xl leading-relaxed" : "text-[1.05rem]"}>
    {chu.split("___").map((x, i) => <span key={i}>{i > 0 && <span aria-label="chỗ trống" className="mx-1 inline-block w-16 border-b-2 border-lam align-baseline" />}{x}</span>)}
  </p>
);

function TracNghiem({ bt, kq, bao }: P<"chon" | "tunhien" | "ht">) {
  const [chon, setChon] = useState(-1);
  return (
    <>
      {bt.loai === "ht" ? <div className="flex flex-col gap-1.5">{bt.de.map((x, i) => <De key={i} chu={x} trung />)}</div> : <De chu={bt.de} trung={bt.loai === "chon"} />}
      <div className="mt-4 grid gap-3">
        {bt.luaChon.map((l, i) => {
          const mau = kq === null ? "!border-(--m)/45" : i === bt.dapAn ? "nay !border-xanh !bg-xanh-nhat font-bold" : i === chon ? "rung !border-do !bg-do-nhat" : "opacity-50";
          return (
            <button key={l} type="button" lang="zh-Hans" disabled={kq !== null} onClick={() => (setChon(i), bao(i === bt.dapAn, l))} className={`lua-chon ${mauVong(i)} flex items-center gap-3 ${mau}`}>
              <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-xl bg-(--m) text-base font-bold text-white">{i + 1}</span>
              <span>{l}</span>
              {kq !== null && i === bt.dapAn && <span className="ml-2 text-[0.85rem] text-xanh">đáp án</span>}
              {kq !== null && i === chon && i !== bt.dapAn && <span className="ml-2 text-[0.85rem] text-do">bạn chọn</span>}
            </button>
          );
        })}
      </div>
      {kq !== null && <Giai>{bt.giai}</Giai>}
    </>
  );
}

function SapXep({ bt, kq, bao }: P<"xep">) {
  const [xep, setXep] = useState<number[]>([]);
  const manh = (i: number, bam: () => void, mo: boolean) => (
    <button key={i} type="button" lang="zh-Hans" disabled={kq !== null || mo} onClick={bam} className={`${mauVong(i)} min-h-12 rounded-xl border-2 border-b-4 px-3.5 text-lg font-bold ${mo ? "border-transparent bg-kem text-transparent" : "border-(--m)/45 bg-(--n) text-(--d) hover:border-(--m)"}`}>{bt.manh[i]}</button>
  );
  return (
    <>
      <p className="text-[1.05rem]">Bấm các mảnh theo đúng thứ tự: <span className="font-medium">{bt.vi}</span></p>
      <div className="mt-4 flex min-h-16 flex-wrap items-center gap-2 rounded-lg border border-dashed border-[#b4c8e0] bg-nen p-2.5" aria-label="Câu đang xếp">
        {xep.length ? xep.map((i) => manh(i, () => setXep(xep.filter((x) => x !== i)), false)) : <span className="px-2 text-nhat">Câu của bạn hiện ở đây. Bấm lại một mảnh để bỏ ra.</span>}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">{bt.manh.map((_, i) => manh(i, () => setXep([...xep, i]), xep.includes(i)))}</div>
      {kq === null ? (
        <Nut className="mt-4" disabled={xep.length !== bt.manh.length} onClick={() => { const c = xep.map((i) => bt.manh[i]).join(""); bao(dungTrung(c, bt.chapNhan), c); }}>Kiểm tra</Nut>
      ) : (
        <Giai><p lang="zh-Hans" className="text-lg font-medium">{bt.chapNhan[0]}</p>{bt.chapNhan.slice(1).map((c) => <p key={c}>Cũng đúng: <span lang="zh-Hans">{c}</span></p>)}<p className="mt-1">{bt.giai}</p></Giai>
      )}
    </>
  );
}

function GoTrung({ bt, kq, bao }: P<"dien" | "sua" | "vt">) {
  const [chu, setChu] = useState("");
  const [so, setSo] = useState<ReturnType<typeof soSanh> | null>(null);
  const kiem = () => {
    const s = soSanh(chu, bt.chapNhan);
    setSo(s);
    // Điền từ có đáp án cố định. Sửa câu và dịch có thể có nhiều cách đúng nên câu khác đáp án để người học tự xác nhận.
    if (s.muc === "dung") bao(true, chu);
    else if (bt.loai === "dien") bao(false, chu);
  };
  return (
    <>
      {bt.loai === "vt" ? <De chu={bt.de} trung={false} /> : <De chu={bt.de} trung />}
      {bt.loai === "dien" && <p className="mt-1 text-nhat">Gợi ý: {bt.goiY}</p>}
      <form className="mt-4 flex flex-col gap-3" onSubmit={(e) => { e.preventDefault(); if (!so && coChuHan(chu)) kiem(); }}>
        <input lang="zh-Hans" className="o-nhap text-lg" aria-label="Câu trả lời bằng chữ Hán" placeholder={bt.loai === "dien" ? "Gõ từ còn thiếu" : bt.loai === "sua" ? "Viết lại câu cho đúng" : "Viết câu tiếng Trung"} value={chu} readOnly={so !== null} onChange={(e) => setChu(e.target.value)} />
        {!so && <Nut type="submit" className="self-start" disabled={!coChuHan(chu)}>Kiểm tra</Nut>}
      </form>
      {so && (
        <Giai>
          {bt.chapNhan.map((c, i) => <p key={c}>{i === 0 ? "Đáp án: " : "Hoặc: "}<span lang="zh-Hans" className="text-lg font-medium">{c}</span></p>)}
          <p className="mt-1">{bt.giai}</p>
        </Giai>
      )}
      {so && kq === null && (
        <TuCham loi={so.muc === "gan" ? "Câu của bạn rất gần đáp án. So từng chữ: chỗ khác có làm đổi nghĩa hoặc sai ngữ pháp không?" : "Câu của bạn khác đáp án tham khảo. Có thể vẫn đúng, hãy đọc giải thích rồi tự đánh giá."} chon={(d) => bao(d, chu)} />
      )}
    </>
  );
}
const TuCham = ({ loi, chon }: { loi: string; chon: (d: boolean) => void }) => (
  <div className="mt-4">
    <p>{loi}</p>
    <div className="mt-2 flex flex-wrap gap-2"><Nut kieu="phu" onClick={() => chon(true)}>Câu của tôi vẫn đúng</Nut><Nut kieu="phu" onClick={() => chon(false)}>Tôi làm chưa đúng</Nut></div>
  </div>
);

function DichViet({ bt, kq, bao }: P<"tv">) {
  const [chu, setChu] = useState("");
  const [mo, setMo] = useState(false);
  return (
    <>
      <De chu={bt.de} trung />
      <textarea className="o-nhap mt-4" rows={2} aria-label="Bản dịch tiếng Việt" placeholder="Viết bản dịch tiếng Việt" value={chu} readOnly={mo} onChange={(e) => setChu(e.target.value)} />
      {!mo ? <Nut className="mt-3" disabled={!chu.trim()} onClick={() => setMo(true)}>So với bản dịch mẫu</Nut> : <Giai>{bt.chapNhan.map((c) => <p key={c} className="font-medium">{c}</p>)}<p className="mt-1">{bt.giai}</p></Giai>}
      {mo && kq === null && <TuCham loi="Bản dịch của bạn có giữ đủ ý và sắc thái như trên không?" chon={(d) => bao(d, chu)} />}
    </>
  );
}

function CauMo({ bt, kq, bao }: P<"tl" | "viet">) {
  const [chu, setChu] = useState("");
  const [mo, setMo] = useState(false);
  const [dat, setDat] = useState<number[]>([]);
  return (
    <>
      <De chu={bt.de} trung={false} />
      <textarea lang="zh-Hans" className="o-nhap mt-4 text-lg" rows={bt.loai === "viet" ? 6 : 3} aria-label="Câu trả lời bằng tiếng Trung" placeholder="Viết bằng tiếng Trung" value={chu} readOnly={mo} onChange={(e) => setChu(e.target.value)} />
      {!mo && <Nut className="mt-3" disabled={!coChuHan(chu)} onClick={() => setMo(true)}>Xem bài mẫu và tự đánh giá</Nut>}
      {mo && (
        <Giai>
          <p className="font-semibold">Bài mẫu (một trong nhiều cách trả lời)</p>
          <p lang="zh-Hans" className="mt-1 text-lg leading-relaxed">{bt.mau}</p>
          <fieldset className="mt-3" disabled={kq !== null}>
            <legend className="font-semibold">Bài của bạn đã có những điều nào?</legend>
            {bt.tieuChi.map((t, i) => (
              <label key={t} className="flex min-h-10 items-center gap-2.5"><input type="checkbox" className="size-4 shrink-0 accent-lam" checked={dat.includes(i)} onChange={() => setDat(dat.includes(i) ? dat.filter((x) => x !== i) : [...dat, i])} />{t}</label>
            ))}
          </fieldset>
        </Giai>
      )}
      {mo && kq === null && <Nut className="mt-3" onClick={() => bao(dat.length * 2 > bt.tieuChi.length, chu)}>Ghi kết quả: {dat.length}/{bt.tieuChi.length} điều</Nut>}
    </>
  );
}
