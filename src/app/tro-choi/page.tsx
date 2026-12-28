import type { Metadata } from "next";
import { Suspense } from "react";
import { TrangTroChoi } from "@/components/hoc/TroChoi";
import { DangTai } from "@/components/ui";
export const metadata: Metadata = { title: "Trò chơi" };
export default function Trang() {
  return <Suspense fallback={<DangTai />}><TrangTroChoi /></Suspense>;
}
