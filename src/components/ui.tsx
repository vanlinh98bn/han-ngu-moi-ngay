import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { CAP } from "@/lib/du-lieu";
import { lopMau, mauCap, type Mau } from "@/lib/mau";

const KIEU = {
  chinh: "border-b-4 border-lam-dam bg-lam text-white hover:brightness-110 active:translate-y-0.5 active:border-b-2 disabled:border-[#b3c4da] disabled:bg-[#cbd8e8] disabled:text-[#4d5d73]",
  phu: "border-2 border-b-4 border-vien bg-giay text-lam-dam hover:border-lam hover:bg-lam-nhat active:translate-y-0.5 active:border-b-2 disabled:opacity-55",
  chu: "text-lam hover:bg-lam-nhat disabled:opacity-55",
} as const;
const COI = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2 text-[0.95rem] font-bold transition";
type Kieu = keyof typeof KIEU;

export function Nut({ kieu = "chinh", className = "", ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { kieu?: Kieu }) {
  return <button type="button" className={`${COI} ${KIEU[kieu]} ${className}`} {...p} />;
}
export function NutLink({ href, kieu = "chinh", className = "", children }: { href: string; kieu?: Kieu; className?: string; children: ReactNode }) {
  return (
    <Link href={href} className={`${COI} ${KIEU[kieu]} ${className}`}>
      {children}
    </Link>
  );
}
const MAU = {
  lam: "bg-lam-nhat text-lam-dam", do: "bg-do-nhat text-do-dam", xanh: "bg-xanh-nhat text-xanh", vang: "bg-vang-nhat text-vang", xam: "bg-xam text-nhat",
} as const;
export type MauNhan = keyof typeof MAU;
export function Nhan({ mau = "xam", children }: { mau?: MauNhan; children: ReactNode }) {
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[0.8125rem] font-semibold whitespace-nowrap ${MAU[mau]}`}>{children}</span>;
}
/** Thanh tiến độ, lấy màu của khối bao quanh (lớp mau-…), không có thì xanh dương. */
export function Thanh({ co, tong, nhan }: { co: number; tong: number; nhan: string }) {
  const pt = tong ? Math.round((co / tong) * 100) : 0;
  return (
    <div role="progressbar" aria-label={nhan} aria-valuenow={pt} aria-valuemin={0} aria-valuemax={100} className="h-3 overflow-hidden rounded-full bg-(--n,var(--color-kem))">
      <div className="h-full rounded-full bg-(--m,var(--color-lam)) transition-[width]" style={{ width: `${pt}%` }} />
    </div>
  );
}
/** Đầu trang: một mảng màu lớn, hình bên trái, tên trang và một câu mô tả ngắn. */
export function DauTrang({ ten, trung, moTa, hinh = "📘", mau = "lam", children }: { ten: string; trung?: string; moTa?: string; hinh?: string; mau?: Mau; children?: ReactNode }) {
  return (
    <header className={`${lopMau(mau)} mb-6`}>
      <div className="khoi flex items-center gap-4 p-4 sm:p-6">
        <span aria-hidden className="grid size-16 shrink-0 place-items-center rounded-2xl bg-white/20 text-4xl sm:size-20 sm:text-5xl">{hinh}</span>
        <div className="min-w-0">
          <h1 className="flex flex-wrap items-baseline gap-x-3 text-2xl font-bold sm:text-3xl">
            {ten}
            {trung && <span lang="zh-Hans" className="khai text-xl font-normal">{trung}</span>}
          </h1>
          {moTa && <p className="mt-0.5 max-w-[68ch]">{moTa}</p>}
        </div>
      </div>
      {children && <div className="mt-3">{children}</div>}
    </header>
  );
}
export function Trong({ tieuDe, children }: { tieuDe: string; children?: ReactNode }) {
  return (
    <div className="the px-6 py-8 text-center">
      <p aria-hidden className="text-5xl">🐼</p>
      <p className="mt-2 text-lg font-bold">{tieuDe}</p>
      {children && <div className="mx-auto mt-2 max-w-[56ch] text-nhat [&_a]:text-lam [&_a]:underline">{children}</div>}
    </div>
  );
}
export const DangTai = () => <p role="status" className="py-10 text-center text-nhat"><span aria-hidden className="nhun mb-2 block text-5xl">🐼</span>Đang mở dữ liệu…</p>;

/** Nhóm nút chọn một; `keo` xếp một hàng kéo ngang trên điện thoại. */
export function ChonMot<T extends string | number>({ nhan, gia, dat, muc, keo = false }: { keo?: boolean; nhan: string; gia: T; dat: (x: T) => void; muc: { gia: T; ten: ReactNode }[] }) {
  return (
    <div role="group" aria-label={nhan} className={keo ? "hang-keo" : "flex flex-wrap gap-1.5"}>
      {muc.map((m) => (
        <button
          key={m.gia} type="button" aria-pressed={gia === m.gia} onClick={() => dat(m.gia)}
          className={`min-h-11 rounded-xl border-2 px-3.5 py-1.5 text-[0.92rem] ${keo ? "shrink-0" : ""} font-semibold transition-colors ${gia === m.gia ? "border-lam bg-lam text-white" : "border-vien bg-giay text-[#2c4260] hover:border-lam"}`}
        >
          {m.ten}
        </button>
      ))}
    </div>
  );
}
/** Chọn cấp: mỗi cấp một màu, kéo ngang trên điện thoại. */
export function ChonCap({ gia, dat }: { gia: number; dat: (x: number) => void }) {
  return (
    <div role="group" aria-label="Cấp độ" className="hang-keo">
      {[{ so: 0, tenViet: "Tất cả cấp" }, ...CAP].map((c) => (
        <button
          key={c.so} type="button" aria-pressed={gia === c.so} title={c.tenViet} onClick={() => dat(c.so)}
          className={`${mauCap(c.so || 1)} min-h-11 shrink-0 rounded-xl border-2 border-(--m) px-3.5 font-bold transition-colors ${gia === c.so ? "bg-(--m) text-white" : "bg-(--n) text-(--d) hover:brightness-95"}`}
        >
          {c.so ? `Cấp ${c.so}` : "Tất cả cấp"}
        </button>
      ))}
    </div>
  );
}
