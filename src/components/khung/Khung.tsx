"use client";
import { BookMarked, Bot, Flame, Gamepad2, Home, Languages, LayoutGrid, MessageCircle, Map, Menu, MessagesSquare, RotateCcw, UserRound, X, Zap } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { ganMaVaoDiaChi, khoiDongDongBo, useDongBo } from "@/lib/dong-bo/ma";
import { batDongBo } from "@/lib/dong-bo/supabase";
import { lopMau, type Mau } from "@/lib/mau";
import { congGiay, useTienDo } from "@/lib/kho";
import { chuoiLienTuc, homNay } from "@/lib/ngay";
import { denHan, tongXp } from "@/lib/tien-do";
import { dungDoc } from "@/lib/am";
import { TEN_SU_KIEN, type LoiApp } from "@/lib/bao-loi";
import { BaoLoiAm } from "../Loa";
import { TraTu } from "../TraTu";
import { Nut } from "../ui";

const MUC: { href: string; ten: string; Icon: typeof Home; mau: Mau }[] = [
  { href: "/", ten: "Trang chủ", Icon: Home, mau: "lam" },
  { href: "/co-ban", ten: "Giao tiếp", Icon: MessageCircle, mau: "la" },
  { href: "/chu-de", ten: "80 chủ đề", Icon: LayoutGrid, mau: "cam" },
  { href: "/lo-trinh", ten: "Lộ trình", Icon: Map, mau: "ngoc" },
  { href: "/tro-choi", ten: "Trò chơi", Icon: Gamepad2, mau: "hong" },
  { href: "/on-tap", ten: "Ôn tập", Icon: RotateCcw, mau: "la" },
  { href: "/hoi-thoai", ten: "Hội thoại", Icon: MessagesSquare, mau: "tim" },
  { href: "/tu-vung", ten: "Từ vựng", Icon: Languages, mau: "cam" },
  { href: "/ngu-phap", ten: "Ngữ pháp", Icon: BookMarked, mau: "ngoc" },
  { href: "/gia-su", ten: "Gia sư AI", Icon: Bot, mau: "man" },
  { href: "/ho-so", ten: "Hồ sơ, đồng bộ", Icon: UserRound, mau: "do" },
];
const CHAN_TRANG: Record<string, string> = { "/": "Trang chủ", "/co-ban": "Giao tiếp", "/chu-de": "Chủ đề", "/tro-choi": "Trò chơi", "/on-tap": "Ôn tập", "/ho-so": "Hồ sơ" };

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

/** Lỗi cần người học biết: hiện tới khi họ bấm. */
function BaoLoiApp() {
  const [loi, setLoi] = useState<LoiApp | null>(null);
  useEffect(() => {
    const f = (e: Event) => setLoi((e as CustomEvent<LoiApp>).detail);
    window.addEventListener(TEN_SU_KIEN, f);
    return () => window.removeEventListener(TEN_SU_KIEN, f);
  }, []);
  if (!loi) return null;
  return (
    <div role="alert" className="fixed inset-x-4 bottom-24 z-50 mx-auto flex max-w-md flex-col gap-3 rounded-2xl border-2 border-do bg-giay p-4 shadow-lg lg:bottom-6">
      <p>{loi === "tai" ? "Chưa tải được nội dung. Kiểm tra mạng rồi tải lại trang, tiến độ vẫn còn." : "Trình duyệt này không lưu được tiến độ (đang ở chế độ ẩn danh hoặc máy hết bộ nhớ). Vào Hồ sơ bật đồng bộ hoặc tải file sao lưu để khỏi mất."}</p>
      <div className="flex gap-2">{loi === "tai" && <Nut onClick={() => location.reload()}>Tải lại trang</Nut>}<Nut kieu="phu" onClick={() => setLoi(null)}>Đóng</Nut></div>
    </div>
  );
}

export function Khung({ children }: { children: ReactNode }) {
  const duong = usePathname();
  const [mo, setMo] = useState(false);
  const d = useTienDo();
  const { bao } = useDongBo();
  const soOn = denHan(d, homNay()).length;
  useDemGio();
  useEffect(() => void batDongBo(), []);
  useEffect(() => khoiDongDongBo(), []);
  useEffect(() => ganMaVaoDiaChi(), [duong]);
  useEffect(() => dungDoc, [duong]);
  useEffect(() => {
    if (!mo) return;
    const f = (e: KeyboardEvent) => e.key === "Escape" && setMo(false);
    const cu = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", f);
    return () => { document.body.style.overflow = cu; window.removeEventListener("keydown", f); };
  }, [mo]);
  const chuoi = chuoiLienTuc((x) => (d.ngay[x] ?? 0) >= 60, homNay());
  const diem = (
    <p className="flex items-center gap-2 font-bold tabular-nums">
      <span className="flex items-center gap-1 rounded-full bg-[#ffe9da] px-2.5 py-1 text-[#963500]" title="Số ngày học liên tiếp"><Flame size={18} aria-hidden fill="currentColor" />{chuoi}<span className="sr-only"> ngày liên tiếp</span></span>
      <span className="flex items-center gap-1 rounded-full bg-vang-nhat px-2.5 py-1 text-vang" title="Tổng điểm"><Zap size={18} aria-hidden fill="currentColor" />{tongXp(d)}<span className="sr-only"> điểm</span></span>
    </p>
  );
  const dangO = (h: string) => (h === "/" ? duong === "/" : duong.startsWith(h));
  const link = ({ href, ten, Icon, mau }: (typeof MUC)[number]) => (
    <Link
      key={href} href={href} onClick={() => setMo(false)} aria-current={dangO(href) ? "page" : undefined}
      className={`${lopMau(mau)} flex min-h-13 items-center gap-3 rounded-2xl px-2.5 font-semibold transition-colors ${dangO(href) ? "bg-(--n) text-(--d)" : "text-[#2c4260] hover:bg-nen"}`}
    >
      <span className="grid size-9 place-items-center rounded-xl bg-(--m) text-white"><Icon size={20} aria-hidden /></span>
      {ten}
      {href === "/on-tap" && soOn > 0 && <span className="ml-auto rounded-full bg-do px-2 text-[0.8rem] font-semibold text-white">{soOn}</span>}
    </Link>
  );
  return (
    <div className="lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
      <a href="#noi-dung" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-giay focus:p-3">Tới nội dung chính</a>
      <aside className="sticky top-0 hidden h-dvh flex-col gap-5 overflow-y-auto border-r-2 border-vien bg-giay px-4 py-6 lg:flex">
        <Hieu />
        {diem}
        <nav aria-label="Điều hướng chính" className="flex flex-col gap-1">{MUC.map(link)}</nav>
      </aside>
      <header className="sticky top-0 z-20 flex items-center justify-between border-b-2 border-vien bg-giay px-4 py-2 lg:hidden">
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
      <TraTu />
      <BaoLoiAm />
      <BaoLoiApp />
      {bao && <p role="status" className="fixed inset-x-4 bottom-24 z-50 mx-auto max-w-md rounded-2xl bg-muc px-5 py-3.5 text-center font-medium text-white shadow-lg lg:bottom-6">{bao}</p>}
      <nav aria-label="Điều hướng nhanh" className="fixed inset-x-0 bottom-0 z-10 grid grid-cols-6 border-t-2 border-vien bg-giay pb-[env(safe-area-inset-bottom)] lg:hidden">
        {MUC.filter((m) => CHAN_TRANG[m.href]).map(({ href, Icon, mau }) => (
          <Link key={href} href={href} aria-current={dangO(href) ? "page" : undefined} className={`${lopMau(mau)} relative flex min-h-16 flex-col items-center justify-center gap-0.5 text-[0.75rem] font-semibold ${dangO(href) ? "text-(--d)" : "text-nhat"}`}>
            <span className={`grid h-8 w-12 place-items-center rounded-full transition-colors ${dangO(href) ? "bg-(--m) text-white" : "bg-(--n) text-(--m)"}`}><Icon size={20} aria-hidden /></span>
            {CHAN_TRANG[href]}
            {href === "/on-tap" && soOn > 0 && <span className="absolute top-1 left-[calc(50%+.75rem)] rounded-full bg-do px-1.5 text-[0.7rem] font-semibold text-white">{soOn}</span>}
          </Link>
        ))}
      </nav>
    </div>
  );
}
const Hieu = () => (
  <Link href="/" className="flex items-center gap-2.5">
    <span lang="zh-Hans" aria-hidden className="khai grid size-10 place-items-center rounded-xl border-b-4 border-lam-dam bg-lam text-2xl font-bold text-white">汉</span>
    <span className="leading-tight">
      <span className="block text-[0.95rem] font-bold sm:text-base">Hán Ngữ Mỗi Ngày</span>
      <span lang="zh-Hans" className="khai hidden text-lam sm:block">每日汉语</span>
    </span>
  </Link>
);
