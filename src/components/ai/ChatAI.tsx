"use client";
import { Copy, Send } from "lucide-react";
import Link from "next/link";
import { Fragment, useEffect, useRef, useState } from "react";
import { GOC } from "@/lib/goc";
import { suaHoSo, useTienDo } from "@/lib/kho";
import { Nut } from "../ui";

export type TinhTrangAI = { bat: boolean; lyDo?: string; moHinh?: string; canMa?: boolean; luotMoiNgay?: number; usdMoiThang?: number; soBen?: boolean };
let nho: Promise<TinhTrangAI> | null = null;
export function useTinhTrangAI() {
  const [t, setT] = useState<TinhTrangAI | null>(null);
  useEffect(() => {
    let con = true;
    nho ??= GOC ? Promise.resolve({ bat: false, lyDo: "web-tinh" }) : fetch("/api/ai").then((r) => (r.ok ? r.json() : { bat: false })).catch(() => ({ bat: false, lyDo: "mat-mang" }));
    void nho.then((x) => con && setT(x));
    return () => void (con = false);
  }, []);
  return t;
}
const LY_DO: Record<string, string> = {
  "chua-bat": "Chủ app chưa bật AI (biến AI_ENABLED).",
  "thieu-khoa": "Máy chủ chưa có khóa API (ANTHROPIC_API_KEY).",
  "thieu-ma-mo": "Bản chạy trên mạng cần đặt AI_ACCESS_CODE trước khi mở AI.",
  "web-tinh": "Bản trên GitHub không có máy chủ nên không có AI.",
  "mat-mang": "Không hỏi được máy chủ. Kiểm tra mạng.",
};

/** Thông báo thật thà khi không có AI, kèm cách miễn phí: chép lời nhắc sang trợ lý khác. */
export function ChuaCoAI({ tt, loiNhac }: { tt: TinhTrangAI; loiNhac: string }) {
  const { hoSo } = useTienDo();
  const [chep, setChep] = useState("");
  return (
    <section className="the p-5">
      <h3 className="font-semibold">{hoSo.tatAI && tt.bat ? "Bạn đang tắt AI" : "AI chưa được cấu hình"}</h3>
      <p className="mt-1 max-w-[70ch] text-nhat">
        {hoSo.tatAI && tt.bat ? "AI chỉ gọi khi bạn bật lại." : `${LY_DO[tt.lyDo ?? ""] ?? "Máy chủ chưa mở AI."} App không giả lập câu trả lời của AI.`} Bài học, bài tập, hội thoại kịch bản và phân nhánh vẫn dùng đầy đủ.
      </p>
      {hoSo.tatAI && tt.bat ? <Nut className="mt-3" onClick={() => suaHoSo({ tatAI: false })}>Bật lại AI</Nut> : (
        <>
          <p className="mt-4 font-medium">Cách miễn phí: chép lời nhắc này, dán vào một trợ lý AI bạn đang dùng.</p>
          <textarea readOnly aria-label="Lời nhắc để chép" rows={7} value={loiNhac} className="o-nhap mt-2 bg-nen text-[0.9rem]" onFocus={(e) => e.target.select()} />
          <Nut kieu="phu" className="mt-2" onClick={() => navigator.clipboard.writeText(loiNhac).then(() => setChep("Đã chép"), () => setChep("Trình duyệt không cho chép. Bấm vào ô trên rồi chép tay."))}><Copy size={17} aria-hidden /> Chép lời nhắc</Nut>
          <span role="status" className="ml-3 text-[0.9rem] text-xanh">{chep}</span>
        </>
      )}
    </section>
  );
}

const DinhDang = ({ chu }: { chu: string }) => chu.split("\n").map((d, i) => (
  <p key={i} className="min-h-3">{d.split(/\*\*(.+?)\*\*/g).map((x, k) => (k % 2 ? <b key={k}>{x}</b> : <Fragment key={k}>{x}</Fragment>))}</p>
));

type Tin = { vai: "nguoi" | "ai"; chu: string; an?: boolean };
/** Khung trò chuyện. `moDau`: câu gửi ngầm để AI nói trước. */
export function ChatAI({ yeuCau, moDau, goiY, tt }: { yeuCau: object; moDau?: string; goiY: string; tt: TinhTrangAI }) {
  const [tin, setTin] = useState<Tin[]>([]);
  const [chu, setChu] = useState("");
  const [dang, setDang] = useState(false);
  const [loi, setLoi] = useState("");
  const [con, setCon] = useState<number | null>(null);
  const [ma, setMa] = useState(() => (typeof window === "undefined" ? "" : (localStorage.getItem("hnmn.ma-ai") ?? "")));
  const cuoi = useRef<HTMLDivElement>(null);
  useEffect(() => cuoi.current?.scrollIntoView({ block: "nearest" }), [tin, dang]);

  async function gui(noiDung: string, an = false) {
    const moi: Tin[] = [...tin, { vai: "nguoi", chu: noiDung, an }];
    setTin(moi);
    setLoi("");
    setDang(true);
    try {
      const r = await fetch("/api/ai", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...yeuCau, ma, tin: moi.map(({ vai, chu }) => ({ vai, chu })) }) });
      const k = await r.json();
      if (!r.ok) throw new Error(k.loi);
      if (tt.canMa) localStorage.setItem("hnmn.ma-ai", ma);
      setTin([...moi, { vai: "ai", chu: k.chu }]);
      setCon(k.luotConLai);
    } catch (e) {
      setTin(tin);
      if (!an) setChu(noiDung);
      setLoi(e instanceof Error && e.message ? e.message : "Không gửi được. Thử lại.");
    } finally {
      setDang(false);
    }
  }
  return (
    <section className="the flex flex-col">
      <div className="flex min-h-56 flex-col gap-4 p-4 sm:p-5" aria-live="polite">
        {!tin.length && <p className="m-auto max-w-[48ch] text-center text-nhat">{moDau ? "Bấm Bắt đầu để nhân vật mở lời." : "Bạn viết trước nhé. Cứ dùng tiếng Trung, chỗ nào khó thì xen tiếng Việt."}</p>}
        {tin.filter((t) => !t.an).map((t, i) => (
          <div key={i} className={`max-w-[42rem] rounded-xl px-4 py-2.5 text-[1.05rem] ${t.vai === "nguoi" ? "self-end bg-lam text-white" : "self-start bg-kem"}`}><DinhDang chu={t.chu} /></div>
        ))}
        {dang && <p className="text-nhat">Linh 老师 đang viết…</p>}
        <div ref={cuoi} />
      </div>
      {loi && <p role="alert" className="mx-4 rounded-lg bg-do-nhat px-3 py-2 text-do-dam">{loi}</p>}
      <div className="flex flex-col gap-3 border-t border-vien p-4">
        {tt.canMa && <label className="flex flex-wrap items-center gap-2 text-[0.9rem]">Mã mở AI <input type="password" autoComplete="off" className="o-nhap max-w-48" value={ma} onChange={(e) => setMa(e.target.value)} /></label>}
        {moDau && !tin.length ? <Nut className="self-start" disabled={dang} onClick={() => gui(moDau, true)}>Bắt đầu</Nut> : (
          <form className="flex items-end gap-2" onSubmit={(e) => { e.preventDefault(); if (chu.trim() && !dang) { void gui(chu.trim()); setChu(""); } }}>
            <textarea className="o-nhap text-lg" rows={2} maxLength={2000} aria-label="Tin nhắn" placeholder={goiY} value={chu} onChange={(e) => setChu(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); e.currentTarget.form?.requestSubmit(); } }} />
            <Nut type="submit" disabled={dang || !chu.trim()}><Send size={18} aria-hidden /> Gửi</Nut>
          </form>
        )}
        <p className="text-[0.85rem] text-nhat">Mỗi tin nhắn gọi {tt.moHinh} và tốn tiền API của chủ app. Trần: {tt.luotMoiNgay} lượt mỗi ngày, {tt.usdMoiThang} USD mỗi tháng.{con !== null && ` Hôm nay còn ${con} lượt.`} <Link href="/ho-so" className="text-lam underline">Tắt AI</Link></p>
      </div>
    </section>
  );
}
