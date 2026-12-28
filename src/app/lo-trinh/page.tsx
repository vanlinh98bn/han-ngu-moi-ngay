import type { Metadata } from "next";
import { TrangLoTrinh } from "@/components/trang/LoTrinh";
export const metadata: Metadata = { title: "Lộ trình" };
export default function Trang() {
  return <TrangLoTrinh />;
}
