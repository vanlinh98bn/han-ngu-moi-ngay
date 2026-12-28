import type { Metadata } from "next";
import { TrangDanhSach } from "@/components/trang/DanhSachChuDe";
export const metadata: Metadata = { title: "80 chủ đề" };
export default function Trang() {
  return <TrangDanhSach />;
}
