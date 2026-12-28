"use client";
import { BookMarked, Bot, Flame, Gamepad2, Home, Languages, LayoutGrid, Map, Menu, MessagesSquare, RotateCcw, UserRound, X, Zap } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { batDongBo } from "@/lib/dong-bo/supabase";
import { congGiay, useTienDo } from "@/lib/kho";
import { chuoiLienTuc, homNay } from "@/lib/ngay";
import { denHan, tongXp } from "@/lib/tien-do";
import { dungDoc } from "@/lib/am";
import { BaoLoiAm } from "../Loa";

const MUC = [
  { href: "/", ten: "Trang chủ", Icon: Home },
  { href: "/lo-trinh", ten: "Lộ trình", Icon: Map },
  { href: "/chu-de", ten: "80 chủ đề", Icon: LayoutGrid },
  { href: "/tu-vung", ten: "Từ vựng", Icon: Languages },
  { href: "/hoi-thoai", ten: "Hội thoại", Icon: MessagesSquare },
  { href: "/ngu-phap", ten: "Ngữ pháp", Icon: BookMarked },
  { href: "/tro-choi", ten: "Trò chơi", Icon: Gamepad2 },
  { href: "/on-tap", ten: "Ôn tập", Icon: RotateCcw },
  { href: "/gia-su", ten: "Gia sư AI", Icon: Bot },
  { href: "/ho-so", ten: "Hồ sơ", Icon: UserRound },
];
const CHAN_TRANG = ["/", "/chu-de", "/tro-choi", "/on-tap"];

/** Đếm thời gian học: chỉ tính khi trang đang mở và có thao tác trong 2 phút gần nhất. */
function useDemGio() {
  useEffect(() => {
    let cuoi = Date.now();
    const cham = () => (cuoi = Date.now());
    const sk = ["pointerdown", "keydown", "scroll"] as const;
    sk.forEach((s) => window.addEventListener(s, cham, { passive: true }));
    const h = setInterval(() => {
      if (document.visibilityState === "visible" && Date.now() - cuoi < 120_000) congGiay(15);
    }, 15_000);
    return () => {
      clearInterval(h);
      sk.forEach((s) => window.removeEventListener(s, cham));
    };
  }, []);
}

export function Khung({ children }: { children: ReactNode }) {
  const duong = usePathname();
  const [mo, setMo] = useState(false);
  const d = useTienDo();
  const soOn = denHan(d, homNay()).length;
  useDemGio();
  useEffect(() => void batDongBo(), []);
  useEffect(() => dungDoc, [duong]);
  const chuoi = chuoiLienTuc((x) => (d.ngay[x] ?? 0) >= 60, homNay());
  const diem = (
    <p className="flex items-center gap-3 font-bold tabular-nums">
      <span className="flex items-center gap-1 text-[#d9730d]" title="Số ngày học liên tiếp"><Flame size={20} aria-hidden fill="currentColor" />{chuoi}<span className="sr-only"> ngày liên tiếp</span></span>
      <span className="flex items-center gap-1 text-lam" title="Tổng điểm"><Zap size={20} aria-hidden fill="currentColor" />{tongXp(d)}<span className="sr-only"> điểm</span></span>
    </p>
  );
  const dangO = (h: string) => (h === "/" ? duong === "/" : duong.startsWith(h));
  const link = ({ href, ten, Icon }: (typeof MUC)[number]) => (
    <Link
      key={href} href={href} onClick={() => setMo(false)} aria-current={dangO(href) ? "page" : undefined}
      className={`flex min-h-11 items-center gap-3 rounded-lg px-3 text-[0.95rem] transition-colors ${dangO(href) ? "bg-lam-nhat font-semibold text-lam-dam" : "text-[#33475f] hover:bg-kem"}`}
    >
      <Icon size={19} aria-hidden strokeWidth={1.8} />
      {ten}
      {href === "/on-tap" && soOn > 0 && <span className="ml-auto rounded-md bg-lam px-1.5 text-[0.8rem] font-semibold text-white">{soOn}</span>}
    </Link>
  );
  return (
    <div className="lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
      <a href="#noi-dung" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-giay focus:p-3">Tới nội dung chính</a>
      <aside className="sticky top-0 hidden h-dvh flex-col gap-6 overflow-y-auto border-r border-vien bg-giay px-4 py-6 lg:flex">
        <Hieu />
        <div className="rounded-xl bg-nen px-3 py-2.5">{diem}</div>
        <nav aria-label="Điều hướng chính" className="flex flex-col gap-1">{MUC.map(link)}</nav>
      </aside>
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-vien bg-giay px-4 py-2 lg:hidden">
        <Hieu />
        <span className="ml-auto mr-2">{diem}</span>
        <button type="button" aria-expanded={mo} aria-controls="menu" onClick={() => setMo(!mo)} className="grid size-11 place-items-center rounded-lg hover:bg-kem">
          {mo ? <X aria-hidden /> : <Menu aria-hidden />}
          <span className="sr-only">{mo ? "Đóng menu" : "Mở menu"}</span>
        </button>
      </header>
      {mo && (
        <nav id="menu" aria-label="Menu" className="fixed inset-x-0 top-[3.8rem] bottom-0 z-20 flex flex-col gap-1 overflow-y-auto bg-giay p-4 lg:hidden">{MUC.map(link)}</nav>
      )}
      <main id="noi-dung" className="mx-auto w-full max-w-6xl min-w-0 px-4 pt-6 pb-28 sm:px-6 lg:px-10 lg:pt-9 lg:pb-16">{children}</main>
      <BaoLoiAm />
      <nav aria-label="Điều hướng nhanh" className="fixed inset-x-0 bottom-0 z-10 grid grid-cols-4 border-t border-vien bg-giay pb-[env(safe-area-inset-bottom)] lg:hidden">
        {MUC.filter((m) => CHAN_TRANG.includes(m.href)).map(({ href, ten, Icon }) => (
          <Link key={href} href={href} aria-current={dangO(href) ? "page" : undefined} className={`relative flex min-h-14 flex-col items-center justify-center gap-0.5 text-[0.78rem] ${dangO(href) ? "font-semibold text-lam" : "text-nhat"}`}>
            <Icon size={20} aria-hidden strokeWidth={1.8} />
            {ten}
            {href === "/on-tap" && soOn > 0 && <span className="absolute top-1 left-[calc(50%+.5rem)] rounded-md bg-lam px-1 text-[0.7rem] font-semibold text-white">{soOn}</span>}
          </Link>
        ))}
      </nav>
    </div>
  );
}
const Hieu = () => (
  <Link href="/" className="flex items-center gap-2.5">
    <span lang="zh-Hans" aria-hidden className="khai grid size-10 place-items-center rounded-[5px] bg-lam text-2xl font-bold text-white">汉</span>
    <span className="leading-tight">
      <span className="block text-[0.95rem] font-bold sm:text-base">Hán Ngữ Mỗi Ngày</span>
      <span lang="zh-Hans" className="khai block text-lam">每日汉语</span>
    </span>
  </Link>
);
