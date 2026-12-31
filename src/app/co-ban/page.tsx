import type { Metadata } from "next";
import { TrangCoBan } from "@/components/trang/CoBan";
export const metadata: Metadata = { title: "Giao tiếp hằng ngày" };
export default function Trang() {
  return <TrangCoBan />;
}
