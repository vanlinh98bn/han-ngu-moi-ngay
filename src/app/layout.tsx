import "@fontsource/be-vietnam-pro/400.css";
import "@fontsource/be-vietnam-pro/500.css";
import "@fontsource/be-vietnam-pro/600.css";
import "@fontsource/be-vietnam-pro/700.css";
import "./globals.css";
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Khung } from "@/components/khung/Khung";

export const metadata: Metadata = {
  title: { default: "Hán Ngữ Mỗi Ngày – 每日汉语", template: "%s | Hán Ngữ Mỗi Ngày" },
  description: "Học tiếng Trung qua 80 chủ đề giao tiếp thực tế, dành cho người Việt từ HSK4 trở lên.",
};
export const viewport: Viewport = { themeColor: "#ffffff" };

export default function BoCuc({ children }: { children: ReactNode }) {
  return (
    <html lang="vi">
      <body>
        <Khung>{children}</Khung>
      </body>
    </html>
  );
}
