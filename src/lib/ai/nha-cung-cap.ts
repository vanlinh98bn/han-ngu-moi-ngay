import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { cauHinhAI } from "./cau-hinh";

export type TinNhan = { vai: "nguoi" | "ai"; chu: string };
export type TraLoiAI = { chu: string; vao: number; ra: number };
/** Muốn dùng nhà cung cấp khác: viết thêm một hàm cùng kiểu này rồi đổi ở cuối file. */
export type NhaCungCap = (heThong: string, tin: TinNhan[]) => Promise<TraLoiAI>;

export class LoiAI extends Error {}

const anthropic: NhaCungCap = async (heThong, tin) => {
  const c = cauHinhAI();
  const khach = new Anthropic({ apiKey: c.khoa, timeout: 55_000, maxRetries: 1 });
  try {
    const r = await khach.beta.messages.create({
      model: c.moHinh,
      max_tokens: 4000,
      output_config: { effort: "low" },
      cache_control: { type: "ephemeral" },
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system: heThong,
      messages: tin.map((t) => ({ role: t.vai === "nguoi" ? ("user" as const) : ("assistant" as const), content: t.chu })),
    });
    const u = r.usage;
    const vao = u.input_tokens + (u.cache_creation_input_tokens ?? 0) * 1.25 + (u.cache_read_input_tokens ?? 0) * 0.1;
    if (r.stop_reason === "refusal") return { chu: "Mình không trả lời được câu này. Bạn thử hỏi theo cách khác nhé.", vao, ra: u.output_tokens };
    const chu = r.content.map((b) => (b.type === "text" ? b.text : "")).join("").trim();
    return { chu: chu || "Mình chưa kịp trả lời xong. Bạn gửi lại câu ngắn hơn nhé.", vao, ra: u.output_tokens };
  } catch (e) {
    if (e instanceof Anthropic.AuthenticationError) throw new LoiAI("Khóa API không đúng hoặc đã bị thu hồi.");
    if (e instanceof Anthropic.RateLimitError) throw new LoiAI("AI đang quá tải lượt gọi. Đợi một phút rồi gửi lại.");
    if (e instanceof Anthropic.BadRequestError) throw new LoiAI("Yêu cầu bị từ chối. Kiểm tra số dư tài khoản API và tên mô hình trong AI_MODEL.");
    if (e instanceof Anthropic.APIConnectionError) throw new LoiAI("Không kết nối được tới máy chủ AI.");
    if (e instanceof Anthropic.APIError) throw new LoiAI(`Máy chủ AI báo lỗi ${e.status ?? ""}. Thử lại sau.`);
    throw e;
  }
};
export const nhaCungCap: NhaCungCap = anthropic;
