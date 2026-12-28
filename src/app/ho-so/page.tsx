import type { Metadata } from "next";
import { TrangHoSo } from "@/components/trang/HoSo";
export const metadata: Metadata = { title: "Hồ sơ" };
export default function Trang() {
  return <TrangHoSo />;
}
