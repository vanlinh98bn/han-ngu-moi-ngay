import type { Metadata } from "next";
import { TrangOnTap } from "@/components/trang/OnTap";
export const metadata: Metadata = { title: "Ôn tập" };
export default function Trang() {
  return <TrangOnTap />;
}
