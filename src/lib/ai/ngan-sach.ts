import "server-only";
import { cauHinhAI } from "./cau-hinh";

// Sổ chi tiêu. Có SUPABASE_SERVICE_ROLE_KEY thì ghi vào bảng hnmn_ai_chi_tieu (bền);
// không có thì đếm trong bộ nhớ máy chủ, mất khi máy chủ khởi động lại.
type So = { luot: number; usd: number };
const boNho = new Map<string, So>();
const URL_SB = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KHOA_SB = process.env.SUPABASE_SERVICE_ROLE_KEY;
export const SO_BEN = Boolean(URL_SB && KHOA_SB);

const layKhach = async () => (await import("@supabase/supabase-js")).createClient(URL_SB!, KHOA_SB!, { auth: { persistSession: false } });
const ky = () => {
  const n = new Date().toISOString();
  return { ngay: n.slice(0, 10), thang: n.slice(0, 7) };
};
async function doc(): Promise<{ ngay: So; thang: So }> {
  const k = ky();
  const rong = { luot: 0, usd: 0 };
  if (!SO_BEN) return { ngay: boNho.get(k.ngay) ?? rong, thang: boNho.get(k.thang) ?? rong };
  const { data, error } = await (await layKhach()).from("hnmn_ai_chi_tieu").select("ky,luot,usd").in("ky", [k.ngay, k.thang]);
  // Không đọc được sổ thì dừng, không gọi AI "mù".
  if (error) throw new Error("Không đọc được sổ chi tiêu AI");
  const tim = (x: string) => {
    const d = data.find((r) => r.ky === x);
    return d ? { luot: Number(d.luot), usd: Number(d.usd) } : rong;
  };
  return { ngay: tim(k.ngay), thang: tim(k.thang) };
}
export async function conDuoc() {
  const c = cauHinhAI();
  const s = await doc();
  return { duoc: s.ngay.luot < c.luotMoiNgay && s.thang.usd < c.usdMoiThang, luotConLai: Math.max(0, c.luotMoiNgay - s.ngay.luot), usdDaDung: s.thang.usd };
}
export async function ghiChi(vao: number, ra: number) {
  const { gia } = cauHinhAI();
  const usd = (vao * gia[0] + ra * gia[1]) / 1e6;
  const k = ky();
  if (SO_BEN) {
    const sb = await layKhach();
    await Promise.all([k.ngay, k.thang].map((x) => sb.rpc("hnmn_ai_ghi", { p_ky: x, p_luot: 1, p_usd: usd })));
    return;
  }
  for (const x of [k.ngay, k.thang]) {
    const c = boNho.get(x) ?? { luot: 0, usd: 0 };
    boNho.set(x, { luot: c.luot + 1, usd: c.usd + usd });
  }
}
