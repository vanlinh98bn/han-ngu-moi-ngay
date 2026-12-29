import type { MetadataRoute } from "next";
import { GOC } from "@/lib/goc";

export const dynamic = "force-static";
// Cố ý không đặt start_url: iPhone khi thêm vào màn hình chính sẽ giữ nguyên địa chỉ đang mở, kèm mã đồng bộ.
// minimal-ui: Android mở như app; iPhone vẫn mở bằng trình duyệt nên không tách sang kho lưu mới mà mất tiến độ.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Hán Ngữ Mỗi Ngày", short_name: "Hán Ngữ", lang: "vi", display: "minimal-ui", background_color: "#eaf3ff", theme_color: "#1763e0",
    description: "Học tiếng Trung qua 80 chủ đề giao tiếp thực tế.",
    icons: [192, 512].map((n) => ({ src: `${GOC}/hinh-app/${n}.png`, sizes: `${n}x${n}`, type: "image/png" })),
  };
}
