"use client";
import { useState } from "react";
import { docDay } from "@/lib/am";
import { congXp, ghiLanLam, useTienDo } from "@/lib/kho";
import type { ChuDe, LuaChonNhanh } from "@/lib/kieu";
import { CauHan } from "../Han";
import { Nhan, Nut } from "../ui";

const bam = (s: string) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7);
const MUC = [{ ten: "Dễ hỏng việc", mau: "do" }, { ten: "Tạm được", mau: "vang" }, { ten: "Hay", mau: "xanh" }] as const;
const LOAI = { tot: "Kết thúc tốt", vua: "Kết thúc tạm ổn", xau: "Kết thúc không như ý" };

export function PhanNhanh({ cd }: { cd: ChuDe }) {
  const tc = cd.thucChien;
  const d = useTienDo();
  const [duong, setDuong] = useState<{ nut: string; chon: LuaChonNhanh }[]>([]);
  const nay = duong.at(-1)?.chon.toi ?? "n1";
  const kt = tc.ketThuc[nay];
  const daMo = new Set(d.lichSu.filter((l) => l.loai === "nhanh" && l.ma === cd.ma).map((l) => l.ghi));
  const tong = Object.keys(tc.ketThuc).length;
  const chon = (c: LuaChonNhanh) => {
    const moi = [...duong, { nut: nay, chon: c }];
    setDuong(moi);
    const dap = tc.nut[c.toi]?.zh;
    if (d.hoSo.tuDoc) void docDay([c.zh, dap].filter((x) => x !== undefined).map((zh) => ({ zh, khoa: zh })));
    if (tc.ketThuc[c.toi]) congXp(15);
    if (tc.ketThuc[c.toi]) ghiLanLam({ loai: "nhanh", ma: cd.ma, dung: moi.reduce((s, x) => s + x.chon.diem, 0), tong: moi.length * 2, ghi: c.toi });
  };
  return (
    <section className="the p-4 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 lang="zh-Hans" className="text-xl font-semibold">{tc.ten}</h3>
        <p className="text-[0.925rem] text-nhat">Đã mở {[...daMo].filter((k) => k && tc.ketThuc[k]).length}/{tong} kết thúc</p>
      </div>
      <p className="mt-1.5 max-w-[72ch]">{tc.boiCanh}</p>
      <p className="mt-1.5 text-[0.95rem] text-nhat"><b>Bạn:</b> {tc.vaiBan}. <b>Đối phương:</b> {tc.vaiApp}. <b>Mục tiêu:</b> {tc.mucTieu}.</p>
      <ol className="mt-5 flex flex-col gap-4">
        {duong.map((x, i) => (
          <li key={i} className="flex flex-col gap-3">
            <Loi {...tc.nut[x.nut]} />
            <div className="max-w-[40rem] self-end rounded-xl border border-lam/30 bg-lam-nhat px-4 py-3">
              <CauHan {...x.chon} />
              <p className="mt-2 border-t border-lam/20 pt-2 text-[0.95rem]"><Nhan mau={MUC[x.chon.diem].mau}>{MUC[x.chon.diem].ten}</Nhan> {x.chon.nhanXet}</p>
            </div>
          </li>
        ))}
        {!kt && <li><Loi {...tc.nut[nay]} /></li>}
      </ol>
      {kt ? (
        <div role="status" className="mt-6 rounded-xl bg-kem p-5">
          <Nhan mau={kt.loai === "tot" ? "xanh" : kt.loai === "vua" ? "vang" : "do"}>{LOAI[kt.loai]}</Nhan>
          <p className="mt-2 text-xl font-semibold">{kt.tieuDe}</p>
          <p className="mt-1 max-w-[68ch]">{kt.nhanXet}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Nut onClick={() => setDuong([])}>Chơi lại từ đầu</Nut>
            <Nut kieu="phu" onClick={() => setDuong(duong.slice(0, -1))}>Đổi lựa chọn cuối</Nut>
          </div>
        </div>
      ) : (
        <div className="mt-6 grid gap-2 border-t border-vien pt-5">
          <p className="font-semibold">Bạn nói gì?</p>
          {[...tc.nut[nay].chon].sort((a, b) => bam(a.zh) - bam(b.zh)).map((c) => (
            <div key={c.zh} className="flex flex-wrap items-center gap-3 rounded-lg border border-vien p-3 sm:flex-nowrap">
              <div className="min-w-0 flex-1"><CauHan {...c} anDich /></div>
              <Nut kieu="phu" onClick={() => chon(c)} className="shrink-0">Nói câu này</Nut>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
const Loi = (c: { zh: string; py: string; vi: string }) => <div className="max-w-[40rem] self-start rounded-xl bg-kem px-4 py-3"><CauHan zh={c.zh} py={c.py} vi={c.vi} /></div>;
