import type { Metadata } from "next";
import { TrangTongHop } from "@/components/trang/OnTap";
import { CHU_DE } from "@/lib/du-lieu";
export const metadata: Metadata = { title: "Ôn tổng hợp" };
export const dynamicParams = false;
export const generateStaticParams = () => Array.from({ length: Math.ceil(CHU_DE.length / 5) }, (_, i) => ({ so: String(i + 1) }));
export default async function Trang({ params }: { params: Promise<{ so: string }> }) {
  return <TrangTongHop so={Number((await params).so)} />;
}
