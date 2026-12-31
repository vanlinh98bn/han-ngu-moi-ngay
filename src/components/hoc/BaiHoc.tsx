"use client";
import { Flame, Star, X, Zap } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { doc, dungDoc, keu, taiTruoc } from "@/lib/am";
import { laCauHoi, type Buoc } from "@/lib/bai-hoc";
import { danhDau, useTienDo } from "@/lib/kho";
import type { TuVung } from "@/lib/kieu";
import { chuoiLienTuc, homNay } from "@/lib/ngay";
import { NutCham } from "../Loa";
import { Nut } from "../ui";
import { GioiThieu, HoiChon, HoiDungSai, HoiGhep, HoiGo, HoiXep, Truyen } from "./Buoc";

const KHEN = ["Chuẩn!", "Tai thính đấy!", "太棒了！", "Ngon lành!", "厉害！", "Quá mượt!"];
const MAU_GIAY = ["#1d63c4", "#f2b705", "#2f9e6b", "#e4572e", "#7bb5f5"];
const cauDoc = (b: Buoc) => (b.k === "tu" ? b.tu.zh : b.k === "mau" ? b.m.zh : b.k === "cb" ? b.c.zh : b.k === "chon" && b.docDe && b.deTrung ? b.deTrung : "nghe" in b ? (b.nghe ? b.zh : null) : b.k === "dungsai" || b.k === "go" ? b.zh : null);

/** Câu báo kết quả. Xếp câu theo nghĩa có thể có trật tự khác vẫn đúng, nên chỉ nói là khác câu mẫu. */
const baoSai = (b: Buoc) => (b.k === "ghep" ? "Nhầm hơi nhiều, để ý lại nghĩa nhé" : b.k === "xep" && !b.nghe ? "Khác câu mẫu, so lại nhé" : "Chưa đúng, lát nữa gặp lại");

let soBaiMo = 0;
/** Nút Back của điện thoại: hỏi trước khi thoát thay vì rời trang và mất chặng đang học. */
function useNutLui(lui: () => boolean) {
  const f = useRef(lui);
  useEffect(() => { f.current = lui; });
  useEffect(() => {
    const them = () => { if (!history.state?.baiHoc) history.pushState({ ...history.state, baiHoc: true }, ""); };
    soBaiMo++;
    them();
    const nghe = () => { if (!history.state?.baiHoc && !f.current()) them(); };
    window.addEventListener("popstate", nghe);
    return () => {
      soBaiMo--;
      window.removeEventListener("popstate", nghe);
      // Đóng bài bằng nút trên màn hình thì bỏ luôn mốc đã thêm, để Back lần sau về đúng trang trước.
      setTimeout(() => { if (!soBaiMo && history.state?.baiHoc) history.back(); }, 0);
    };
  }, []);
}

/** Bài học toàn màn hình: mỗi lúc một bước, trả lời xong biết ngay, câu sai quay lại ở cuối. */
export function BaiHoc({ ten, buoc, tuDien, dong, khiXong, cuoi }: { ten: string; buoc: Buoc[]; tuDien: TuVung[]; dong: () => void; khiXong: (dung: number, tong: number, xp: number) => void; cuoi: ReactNode }) {
  const { hoSo, ngay } = useTienDo();
  const [hang, setHang] = useState(buoc);
  const [i, setI] = useState(0);
  const [da, setDa] = useState<boolean | null>(null);
  const [sanSang, setSanSang] = useState(false);
  const [dung, setDung] = useState(0);
  const [lien, setLien] = useState(0);
  const [hoi, setHoi] = useState(false);
  const tong = buoc.filter(laCauHoi).length;
  const b = hang[i];
  const het = !b;
  const khung = useRef<HTMLDivElement>(null);
  const henDoc = useRef<ReturnType<typeof setTimeout>>(undefined);
  const xp = 10 + dung * 2 + (dung === tong ? 10 : 0);

  useEffect(() => {
    const cu = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    if (!khung.current?.contains(document.activeElement)) khung.current?.focus();
    return () => { document.body.style.overflow = cu; clearTimeout(henDoc.current); dungDoc(); };
  }, []);
  const muonThoat = () => { if (het || i === 0) { dong(); return true; } setHoi(true); return false; };
  useNutLui(muonThoat);
  useEffect(() => {
    const z = b && cauDoc(b);
    if (z && hoSo.tuDoc) void doc(z, "chinh");
    const ke = hang[i + 1] && cauDoc(hang[i + 1]);
    if (ke) taiTruoc(ke);
    // Chỉ đọc khi sang bước mới, không đọc lại khi đổi cài đặt.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i]);
  const thoaiXong = useCallback(() => setSanSang(true), []);

  const tra = (ok: boolean) => {
    if (da !== null || !b || !laCauHoi(b)) return;
    dungDoc();
    setDa(ok);
    keu(ok ? "dung" : "sai");
    setLien(ok ? lien + 1 : 0);
    if (ok && i < buoc.length) setDung(dung + 1);
    if (!ok) {
      if (b.k !== "ghep") setHang([...hang, b]);
      if ("id" in b && /^(?:[vm]\d|mc)/.test(b.id)) danhDau(b.id, { canOn: true, thuoc: false });
    }
    if (b.k !== "ghep" && b.zh && hoSo.tuDoc) henDoc.current = setTimeout(() => void doc(b.zh, "chinh"), 450);
  };
  const tiep = () => {
    clearTimeout(henDoc.current);
    dungDoc();
    setDa(null);
    setSanSang(false);
    if (i === hang.length - 1) {
      keu("xong");
      khiXong(dung, tong, xp);
    }
    setI(i + 1);
  };
  const duocTiep = b && (laCauHoi(b) ? da !== null : b.k !== "thoai" || sanSang);
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if (e.key === "Escape") { if (hoi) setHoi(false); else muonThoat(); return; }
      if (hoi) return;
      // Enter trên một nút đang được chọn thì để nút đó tự xử lý.
      if (e.key === "Enter" && duocTiep && !(e.target instanceof HTMLButtonElement)) { e.preventDefault(); tiep(); }
    };
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  });

  return (
    <div ref={khung} tabIndex={-1} role="dialog" aria-modal aria-label={ten} className="fixed inset-0 z-40 flex flex-col bg-nen !outline-none">
      <header className="mx-auto flex w-full max-w-3xl items-center gap-3 px-4 py-3">
        <button type="button" aria-label="Thoát bài học" onClick={muonThoat} className="grid size-11 place-items-center rounded-full hover:bg-kem"><X aria-hidden /></button>
        <div role="progressbar" aria-label="Tiến độ bài học" aria-valuemin={0} aria-valuemax={hang.length} aria-valuenow={i} className="h-5 flex-1 overflow-hidden rounded-full bg-[#c9dcf7]"><div className="h-full rounded-full bg-[#1fae65] transition-[width] duration-500" style={{ width: `${(i / hang.length) * 100}%` }} /></div>
        <span className={`flex items-center gap-1 rounded-full px-3 py-1 font-bold tabular-nums ${lien > 1 ? "bg-[#cf4a00] text-white" : "bg-white text-nhat"}`} aria-label={`Đúng liên tiếp ${lien} câu`}><Flame key={lien} size={22} aria-hidden className={lien > 1 ? "nay" : ""} fill={lien > 1 ? "currentColor" : "none"} />{lien}</span>
        <span className="hidden sm:block"><NutCham /></span>
      </header>
      {!b && <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">{Array.from({ length: 36 }, (_, k) => <span key={k} className="giay-mau" style={{ left: `${(k * 37) % 100}%`, background: MAU_GIAY[k % 5], animationDelay: `${(k % 9) * 0.12}s` }} />)}</div>}
      {hoi && <div role="alertdialog" aria-label="Thoát bài học" className="mx-4 rounded-2xl bg-white p-4 shadow-lg sm:mx-auto sm:max-w-md"><p>Thoát bây giờ thì chặng này phải học lại từ đầu.</p><div className="mt-3 flex gap-2"><Nut onClick={() => setHoi(false)}>Học tiếp</Nut><Nut kieu="phu" onClick={dong}>Thoát</Nut></div></div>}
      <main className="flex-1 overflow-y-auto px-4 pt-3 pb-8">
        <div key={i} className="hien-len mx-auto w-full max-w-2xl">
          {!b ? <KetThuc dung={dung} tong={tong} xp={xp} chuoi={chuoiLienTuc((x) => (ngay[x] ?? 0) >= 60 || x === homNay(), homNay())} cuoi={cuoi} />
            : b.k === "thoai" ? <Truyen b={b} tuDien={tuDien} xong={thoaiXong} />
            : !laCauHoi(b) ? <GioiThieu b={b} />
            : b.k === "chon" ? <HoiChon b={b} da={da} tra={tra} />
            : b.k === "xep" ? <HoiXep b={b} da={da} tra={tra} />
            : b.k === "dungsai" ? <HoiDungSai b={b} da={da} tra={tra} />
            : b.k === "go" ? <HoiGo b={b} da={da} tra={tra} />
            : <HoiGhep b={b} da={da} tra={tra} />}
        </div>
      </main>
      {b && (duocTiep || !laCauHoi(b)) && (
        <footer role="status" className={`border-t-2 px-4 py-4 ${da === null ? "border-vien bg-white" : da ? "border-xanh/30 bg-xanh-nhat" : "border-do/30 bg-do-nhat"}`}>
          <div className="mx-auto flex w-full max-w-2xl flex-wrap items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              {da !== null && <p className={`text-lg font-bold ${da ? "text-xanh" : "text-do"}`}>{da ? (lien >= 3 ? `${KHEN[i % KHEN.length]} Đúng ${lien} câu liền` : KHEN[i % KHEN.length]) : baoSai(b)}</p>}
              {da !== null && laCauHoi(b) && b.k !== "ghep" && <><p lang="zh-Hans" className="text-lg">{b.zh}</p>{b.py && <p className="text-[0.95rem] text-[#1d5a86]">{b.py}</p>}<p className="text-[0.95rem]">{b.vi}</p>{b.k === "chon" && b.giai && <p className="mt-1 text-[0.95rem]">{b.giai}</p>}</>}
            </div>
            <button type="button" disabled={!duocTiep} onClick={tiep} className="min-h-14 w-full rounded-2xl border-b-6 border-lam-dam bg-lam px-8 text-lg font-bold text-white hover:brightness-110 active:translate-y-0.5 active:border-b-2 disabled:border-transparent disabled:bg-[#c9d6e6] sm:w-auto">Tiếp tục</button>
          </div>
        </footer>
      )}
    </div>
  );
}

function KetThuc({ dung, tong, xp, chuoi, cuoi }: { dung: number; tong: number; xp: number; chuoi: number; cuoi: ReactNode }) {
  const ty = tong ? dung / tong : 1;
  const sao = ty >= 0.9 ? 3 : ty >= 0.6 ? 2 : 1;
  const O = ({ gia, ten, mau, children }: { gia: string; ten: string; mau: string; children: ReactNode }) => <div className={`khoi ${mau} flex-1 px-2 py-4`}><p className="flex items-center justify-center gap-1.5 text-2xl font-bold tabular-nums">{children}{gia}</p><p className="text-[0.9rem] font-medium">{ten}</p></div>;
  return (
    <div className="pt-6 text-center">
      <p className="flex justify-center gap-2" aria-label={`${sao} trên 3 sao`}>{[1, 2, 3].map((s) => <Star key={s} size={s === 2 ? 72 : 56} aria-hidden className={s <= sao ? "nay text-[#f2b705]" : "text-[#c9d6e6]"} fill="currentColor" />)}</p>
      <p aria-hidden className="nhun mt-4 text-7xl">🐼</p>
      <h2 className="mt-4 text-3xl font-bold">{sao === 3 ? "Xuất sắc!" : sao === 2 ? "Xong rồi, khá lắm!" : "Xong một chặng!"}</h2>
      <p className="mt-1 text-nhat">{sao === 1 ? "Câu sai đã được hỏi lại ở cuối chặng. Học lại một lần nữa sẽ dễ hơn nhiều." : "Giữ nhịp này nhé."}</p>
      <div className="mt-6 flex gap-3">
        <O gia={`+${xp}`} ten="điểm" mau="mau-tim"><Zap size={24} aria-hidden fill="currentColor" /></O>
        <O gia={`${dung}/${tong}`} ten="đúng ngay lần đầu" mau="mau-la">{null}</O>
        <O gia={String(chuoi)} ten="ngày liên tiếp" mau="mau-cam"><Flame size={24} aria-hidden fill="currentColor" /></O>
      </div>
      <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:justify-center">{cuoi}</div>
    </div>
  );
}
