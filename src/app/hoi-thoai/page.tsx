import type { Metadata } from "next";
import { TrangHoiThoai } from "@/components/trang/NguPhapVaHoiThoai";
export const metadata: Metadata = { title: "Thực chiến giao tiếp" };
export default function Trang() {
  return <TrangHoiThoai />;
}
