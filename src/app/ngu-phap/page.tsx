import type { Metadata } from "next";
import { TrangNguPhap } from "@/components/trang/NguPhapVaHoiThoai";
export const metadata: Metadata = { title: "Ngữ pháp" };
export default function Trang() {
  return <TrangNguPhap />;
}
