import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TrangChuDe } from "@/components/chu-de/TrangChuDe";
import { CHU_DE, taiChuDe, timChuDe } from "@/lib/du-lieu";

type P = { params: Promise<{ ma: string; phan: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => CHU_DE.flatMap((c) => [1, 2, 3, 4, 5, 6].map((p) => ({ ma: c.ma, phan: String(p) })));
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { ma } = await params;
  const c = timChuDe(ma);
  return { title: c ? `${c.ma}. ${c.tenViet}` : "Chủ đề", description: c?.tinhHuong };
}
export default async function Trang({ params }: P) {
  const { ma, phan } = await params;
  if (!timChuDe(ma)) notFound();
  return <TrangChuDe key={`${ma}-${phan}`} cd={await taiChuDe(ma)} phan={Number(phan)} />;
}
