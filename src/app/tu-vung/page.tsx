import type { Metadata } from "next";
import { TrangTuVung } from "@/components/trang/TuVung";
export const metadata: Metadata = { title: "Từ vựng" };
export default function Trang() {
  return <TrangTuVung />;
}
