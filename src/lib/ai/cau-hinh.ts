import "server-only";

/** Giá USD cho 1 triệu token (vào / ra), lấy từ bảng giá của Anthropic tháng 12/2026. Đổi giá: sửa ở đây. */
const GIA: Record<string, [number, number]> = {
  "claude-opus-5-6": [4, 20],
  "claude-sonnet-5-6": [2, 10],
  "claude-haiku-5-5": [0.1, 0.5],
};
const so = (x: string | undefined, macDinh: number) => {
  const n = Number(x);
  return x && Number.isFinite(n) && n >= 0 ? n : macDinh;
};
export function cauHinhAI() {
  const e = process.env;
  const moHinh = e.AI_MODEL || "claude-opus-5-6";
  return {
    bat: e.AI_ENABLED === "true",
    khoa: e.ANTHROPIC_API_KEY ?? "",
    moHinh,
    gia: GIA[moHinh] ?? [so(e.AI_PRICE_IN, 4), so(e.AI_PRICE_OUT, 20)],
    luotMoiNgay: so(e.AI_DAILY_LIMIT, 40),
    usdMoiThang: so(e.AI_MONTHLY_BUDGET_USD, 2),
    maMo: e.AI_ACCESS_CODE ?? "",
  };
}
export type LyDoTat = "chua-bat" | "thieu-khoa" | "thieu-ma-mo" | null;
/** AI chỉ mở khi đủ khóa, đã bật, và (trên mạng) có mã mở để người lạ không tiêu tiền của chủ app. */
export function lyDoTat(): LyDoTat {
  const c = cauHinhAI();
  if (!c.bat) return "chua-bat";
  if (!c.khoa) return "thieu-khoa";
  if (process.env.NODE_ENV === "production" && !c.maMo) return "thieu-ma-mo";
  return null;
}
