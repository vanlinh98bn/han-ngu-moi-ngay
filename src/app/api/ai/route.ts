import { timingSafeEqual, createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { cauHinhAI, lyDoTat } from "@/lib/ai/cau-hinh";
import { CONG_CU, heThongDongVai, heThongGiaSu, type BoiCanhVai, type MaCongCu } from "@/lib/ai/loi-nhac";
import { conDuoc, ghiChi, SO_BEN } from "@/lib/ai/ngan-sach";
import { LoiAI, nhaCungCap, type TinNhan } from "@/lib/ai/nha-cung-cap";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const loi = (ma: number, thongBao: string) => NextResponse.json({ loi: thongBao }, { status: ma });

/** Tình trạng để giao diện nói thật là có AI hay không. Không lộ khóa hay mã mở. */
export async function GET() {
  const lyDo = lyDoTat();
  if (lyDo) return NextResponse.json({ bat: false, lyDo });
  const c = cauHinhAI();
  return NextResponse.json({ bat: true, moHinh: c.moHinh, canMa: Boolean(c.maMo), luotMoiNgay: c.luotMoiNgay, usdMoiThang: c.usdMoiThang, soBen: SO_BEN });
}

const bam = (s: string) => createHash("sha256").update(s).digest();
const chu = (x: unknown, toiDa: number) => (typeof x === "string" && x.trim() ? x.trim().slice(0, toiDa) : null);

function docHeThong(b: Record<string, unknown>): string | null {
  if (typeof b.congCu === "string") return CONG_CU.some((c) => c.ma === b.congCu) ? heThongGiaSu(b.congCu as MaCongCu) : null;
  const v = b.dongVai as Record<string, unknown> | undefined;
  if (!v) return null;
  const o = { chuDe: chu(v.chuDe, 120), boiCanh: chu(v.boiCanh, 600), vaiBan: chu(v.vaiBan, 200), vaiApp: chu(v.vaiApp, 200), mucTieu: chu(v.mucTieu, 300) };
  if (Object.values(o).some((x) => !x)) return null;
  return heThongDongVai({ ...(o as Omit<BoiCanhVai, "doKho" | "batNgo">), doKho: v.doKho === "kho" ? "kho" : "vua", batNgo: v.batNgo === true });
}

export async function POST(yeuCau: Request) {
  if (lyDoTat()) return loi(503, "AI chưa được cấu hình trên máy chủ.");
  const c = cauHinhAI();
  let b: Record<string, unknown>;
  try {
    b = await yeuCau.json();
  } catch {
    return loi(400, "Dữ liệu gửi lên không đọc được.");
  }
  if (c.maMo && !timingSafeEqual(bam(String(b.ma ?? "")), bam(c.maMo))) return loi(401, "Mã mở AI không đúng.");
  const heThong = docHeThong(b);
  if (!heThong || !Array.isArray(b.tin)) return loi(400, "Thiếu nội dung.");
  // Chỉ gửi 20 lượt gần nhất, mỗi lượt tối đa 2000 ký tự, để chi phí có trần.
  const tin: TinNhan[] = b.tin
    .slice(-20)
    .map((t: { vai?: string; chu?: unknown }) => ({ vai: t?.vai === "ai" ? ("ai" as const) : ("nguoi" as const), chu: chu(t?.chu, 2000) ?? "" }))
    .filter((t) => t.chu);
  while (tin[0]?.vai === "ai") tin.shift();
  if (tin.at(-1)?.vai !== "nguoi") return loi(400, "Thiếu câu của người học.");
  try {
    const con = await conDuoc();
    if (!con.duoc) return loi(429, "Đã hết hạn mức AI đặt cho hôm nay hoặc tháng này. Các phần học khác vẫn dùng bình thường.");
    const r = await nhaCungCap(heThong, tin);
    await ghiChi(r.vao, r.ra);
    return NextResponse.json({ chu: r.chu, luotConLai: Math.max(0, con.luotConLai - 1) });
  } catch (e) {
    if (e instanceof LoiAI) return loi(502, e.message);
    console.error(e);
    return loi(500, "Có lỗi khi gọi AI. Thử lại sau.");
  }
}
