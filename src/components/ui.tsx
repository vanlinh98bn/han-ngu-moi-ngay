import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";

const KIEU = {
  chinh: "bg-lam text-white hover:bg-lam-dam disabled:bg-[#c9d6e6] disabled:text-[#5b6b80]",
  phu: "border border-vien bg-giay text-muc hover:border-[#8fb3de] hover:bg-kem disabled:opacity-55",
  chu: "text-lam hover:bg-lam-nhat disabled:opacity-55",
} as const;
const COI = "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 py-2 text-[0.95rem] font-medium transition-colors";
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
  return <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-[0.8125rem] font-medium whitespace-nowrap ${MAU[mau]}`}>{children}</span>;
}
export function Thanh({ co, tong, nhan }: { co: number; tong: number; nhan: string }) {
  const pt = tong ? Math.round((co / tong) * 100) : 0;
  return (
    <div role="progressbar" aria-label={nhan} aria-valuenow={pt} aria-valuemin={0} aria-valuemax={100} className="h-1.5 overflow-hidden rounded-full bg-kem">
      <div className="h-full rounded-full bg-lam transition-[width]" style={{ width: `${pt}%` }} />
    </div>
  );
}
/** Con dấu đỏ: chủ đề đã học xong được "đóng triện". */
export function AnChuong({ chu, dam = true, lon = false }: { chu: string; dam?: boolean; lon?: boolean }) {
  return (
    <span
      lang="zh-Hans" aria-hidden
      className={`khai inline-grid shrink-0 place-items-center rounded-[5px] font-bold select-none ${lon ? "size-14 text-3xl" : "size-9 text-xl"} ${dam ? "bg-lam text-white shadow-[inset_0_0_0_2px_#1d63c4,inset_0_0_0_3px_#c5dbf7]" : "border border-[#c3d5ea] bg-kem text-[#6b7f97]"}`}
    >
      {chu}
    </span>
  );
}
export function DauTrang({ ten, trung, moTa, children }: { ten: string; trung?: string; moTa?: string; children?: ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="flex flex-wrap items-baseline gap-x-3 text-2xl font-bold sm:text-[1.75rem]">
          {ten}
          {trung && <span lang="zh-Hans" className="khai text-xl font-normal text-lam">{trung}</span>}
        </h1>
        {moTa && <p className="mt-1 max-w-[68ch] text-nhat">{moTa}</p>}
      </div>
      {children}
    </header>
  );
}
export function Trong({ tieuDe, children }: { tieuDe: string; children?: ReactNode }) {
  return (
    <div className="the px-6 py-10 text-center">
      <p className="font-semibold">{tieuDe}</p>
      {children && <div className="mx-auto mt-2 max-w-[56ch] text-nhat [&_a]:text-lam [&_a]:underline">{children}</div>}
    </div>
  );
}
export const DangTai = () => <p role="status" className="py-10 text-center text-nhat">Đang mở dữ liệu…</p>;

/** Nhóm nút chọn một. */
export function ChonMot<T extends string | number>({ nhan, gia, dat, muc }: { nhan: string; gia: T; dat: (x: T) => void; muc: { gia: T; ten: ReactNode }[] }) {
  return (
    <div role="group" aria-label={nhan} className="flex flex-wrap gap-1.5">
      {muc.map((m) => (
        <button
          key={m.gia} type="button" aria-pressed={gia === m.gia} onClick={() => dat(m.gia)}
          className={`min-h-10 rounded-lg border px-3 py-1.5 text-[0.9rem] transition-colors ${gia === m.gia ? "border-lam bg-lam text-white" : "border-vien bg-giay hover:border-[#8fb3de]"}`}
        >
          {m.ten}
        </button>
      ))}
    </div>
  );
}
