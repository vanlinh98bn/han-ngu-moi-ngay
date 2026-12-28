import type { Metadata } from "next";
import { TrangDangNhap } from "@/components/trang/DangNhap";
export const metadata: Metadata = { title: "Đăng nhập" };
export default function Trang() {
  return <TrangDangNhap />;
}
