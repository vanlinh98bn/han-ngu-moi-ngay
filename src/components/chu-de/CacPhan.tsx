"use client";
import { Headphones, Square } from "lucide-react";
import { useState } from "react";
import { docDay, dungDoc, useAm } from "@/lib/am";
import { TEN_NHAN, type ChuDe, type HoiThoai, type NguPhap } from "@/lib/kieu";
import { matNguoi } from "@/lib/hinh";
import { mauVong } from "@/lib/mau";
import { CauHan, CongTac } from "../Han";
import { Nhan, Nut, NutLink } from "../ui";
import { TheTu } from "./TheTu";

export const PhanTu = ({ cd }: { cd: ChuDe }) => (
  <div className="grid gap-4 md:grid-cols-2">{cd.tuVung.map((t) => <TheTu key={t.id} tu={t} />)}</div>
);

export const PhanMau = ({ cd }: { cd: ChuDe }) => (
  <ol className="flex flex-col gap-4">
    {cd.mauCau.map((m, i) => (
      <li key={m.id} className={`the ${mauVong(i)} p-4 sm:p-5`}>
        <div className="flex gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-(--m) font-bold text-white tabular-nums">{i + 1}</span>
          <CauHan zh={m.zh} py={m.py} vi={m.vi} to="text-xl font-medium" />
        </div>
        <dl className="mt-3 grid gap-x-6 gap-y-3 text-[0.95rem] sm:pl-9 md:grid-cols-2">
          <div><dt className="font-semibold">Dùng khi</dt><dd>{m.hoanCanh}</dd></div>
          <div><dt className="font-semibold">Phần thay được</dt><dd>{m.thayDuoc}</dd></div>
          <div>
            <dt className="font-semibold">Thay thử</dt>
            {m.thay.map((t) => <dd key={t.zh} className="mt-0.5"><span lang="zh-Hans" className="text-[1.05rem]">{t.zh}</span> <span className="text-nhat">{t.vi}</span></dd>)}
          </div>
          <div><dt className="font-semibold">Cách nói gần giống</dt><dd>{m.phanBiet}</dd></div>
        </dl>
      </li>
    ))}
  </ol>
);

export function DoanHoiThoai({ h, so }: { h: HoiThoai; so: number }) {
  const am = useAm();
  const [che, setChe] = useState(false);
  const k = (i: number) => `${h.tenTrung}${i}`;
  const dang = h.luot.some((_, i) => am.khoa === k(i));
  return (
    <section className="the overflow-hidden">
      <header className={`${so === 1 ? "mau-hong" : "mau-tim"} bg-(--n) px-4 py-4 sm:px-6`}>
        <p className="text-[0.92rem] font-bold text-(--d)">Hội thoại {so}: {so === 1 ? "tình huống cơ bản" : "tình huống mở rộng"}</p>
        <h3 className="text-xl font-semibold"><span lang="zh-Hans">{h.tenTrung}</span> <span className="text-base font-normal text-nhat">{h.tenViet}</span></h3>
        <p className="mt-1.5 max-w-[72ch]">{h.boiCanh}</p>
        <p className="mt-1.5 text-[0.95rem]"><b className="text-lam-dam">A</b> {h.nhanVat.A}<br /><b className="text-xanh">B</b> {h.nhanVat.B}</p>
        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1">
          <Nut onClick={() => (dang ? dungDoc() : void docDay(h.luot.map((l, i) => ({ zh: l.zh, khoa: k(i) }))))}>{dang ? <><Square size={16} aria-hidden fill="currentColor" /> Dừng</> : <><Headphones size={18} aria-hidden /> Nghe cả hội thoại</>}</Nut>
          <CongTac bat={che} dat={setChe}>Giấu chữ để luyện nghe</CongTac>
        </div>
      </header>
      <ol className="flex flex-col gap-2 px-2 py-5 sm:px-4">
        {h.luot.map((l, i) => (
          <li key={`${i}${che}`} className={`flex max-w-[44rem] gap-3 rounded-xl px-2 py-1.5 transition-colors ${am.khoa === k(i) ? "bg-lam-nhat" : ""} ${l.vai === "B" ? "sm:ml-10" : ""}`}>
            <span aria-hidden className={`grid size-10 shrink-0 place-items-center rounded-full text-2xl font-bold ${l.vai === "A" ? "bg-[#ffc59a]" : "bg-[#9fd9b8]"}`}>{matNguoi(h.nhanVat[l.vai])}</span>
            <CauHan zh={l.zh} py={l.py} vi={l.vi} khoa={k(i)} che={che} />
          </li>
        ))}
      </ol>
      <div className="border-t border-vien px-4 py-4 sm:px-6">
        <h4 className="font-semibold">Câu đáng chú ý</h4>
        <ul className="mt-2 flex flex-col gap-2.5">
          {h.chuY.map((c) => <li key={c.zh}><span lang="zh-Hans" className="text-[1.05rem] font-medium">{c.zh}</span><br /><span className="text-[0.95rem] text-[#33475f]">{c.giai}</span></li>)}
        </ul>
      </div>
    </section>
  );
}
export const PhanHoiThoai = ({ cd }: { cd: ChuDe }) => (
  <div className="flex flex-col gap-6">
    {cd.hoiThoai.map((h, i) => <DoanHoiThoai key={h.tenTrung} h={h} so={i + 1} />)}
    <div className="the flex flex-wrap items-center justify-between gap-4 p-5">
      <p>Đọc hiểu rồi thì vào vai thử: chọn A hoặc B và tự viết lời của mình.</p>
      <NutLink href={`/hoi-thoai/${cd.ma}`} kieu="phu">Thực chiến chủ đề này</NutLink>
    </div>
  </div>
);

const MAU_NHAN = { sach: "xam", thuong: "xam", khau: "lam", lichsu: "xanh", thanmat: "vang", congso: "xanh" } as const;
export const PhanKhauNgu = ({ cd }: { cd: ChuDe }) => (
  <div className="flex flex-col gap-5">
    <p className="max-w-[70ch] text-nhat">Cùng một ý, nói thế nào còn tùy người nghe và hoàn cảnh. Các cách dưới đây đều có người dùng; khác nhau ở chỗ hợp lúc nào.</p>
    {cd.khauNgu.map((k, i) => (
      <section key={k.y} className={`the ${mauVong(i)} overflow-hidden`}>
        <h3 className="bg-(--m) px-4 py-3 text-lg font-bold text-white sm:px-5">{k.y}</h3>
        <ul className="divide-y divide-vien">
          {k.cach.map((c) => (
            <li key={c.zh} className="grid gap-x-6 gap-y-1.5 px-4 py-3.5 sm:grid-cols-[7.5rem_1fr_1fr] sm:px-5">
              <div><Nhan mau={MAU_NHAN[c.nhan]}>{TEN_NHAN[c.nhan]}</Nhan></div>
              <CauHan {...c} />
              <p className="text-[0.95rem] text-[#33475f]">{c.khi}</p>
            </li>
          ))}
        </ul>
      </section>
    ))}
  </div>
);

export function DiemNguPhap({ g, nguon }: { g: NguPhap; nguon?: React.ReactNode }) {
  return (
    <section id={g.id} className={`the ${mauVong(Number(g.id.replace(/\D/g, "")))} overflow-hidden p-4 sm:p-6`}>
      <div className="-mx-4 -mt-4 mb-3 flex flex-wrap items-center justify-between gap-2 bg-(--n) px-4 py-3 sm:-mx-6 sm:-mt-6 sm:px-6">
        <h3 lang="zh-Hans" className="text-xl font-bold text-(--d)">{g.cauTruc}</h3>
        {nguon}
      </div>
      <p className="mt-1 font-medium">{g.yNghia}</p>
      <p className="mt-2 max-w-[72ch] text-[#33475f]">{g.cachDung}</p>
      <ul className="mt-3 flex flex-col gap-2.5 border-l-2 border-vien pl-4">{g.viDu.map((v) => <li key={v.zh}><CauHan {...v} /></li>)}</ul>
      {g.loiSai.map((l) => (
        <div key={l.sai} className="mt-4 rounded-2xl bg-vang-nhat p-4">
          <p className="font-bold"><span aria-hidden>⚠️</span> Lỗi người Việt hay mắc</p>
          <p className="mt-1"><span className="mr-2 text-[0.875rem] font-semibold text-do">Sai</span><span lang="zh-Hans" className="text-[1.05rem] line-through decoration-do/60">{l.sai}</span></p>
          <p><span className="mr-2 text-[0.875rem] font-semibold text-xanh">Sửa</span><span lang="zh-Hans" className="text-[1.05rem] font-medium">{l.dung}</span></p>
          <p className="mt-1 text-[0.95rem] text-[#33475f]">{l.giai}</p>
        </div>
      ))}
    </section>
  );
}
export const PhanNguPhap = ({ cd }: { cd: ChuDe }) => <div className="flex flex-col gap-5">{cd.nguPhap.map((g) => <DiemNguPhap key={g.id} g={g} />)}</div>;
