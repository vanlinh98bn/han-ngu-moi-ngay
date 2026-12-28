import type { Metadata } from "next";
import { TrangThucChien } from "@/components/thuc-chien/TrangThucChien";
import { CHU_DE, taiChuDe, timChuDe } from "@/lib/du-lieu";

type P = { params: Promise<{ ma: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => CHU_DE.map((c) => ({ ma: c.ma }));
export async function generateMetadata({ params }: P): Promise<Metadata> {
  return { title: `Thực chiến: ${timChuDe((await params).ma)?.tenViet}` };
}
export default async function Trang({ params }: P) {
  return <TrangThucChien cd={await taiChuDe((await params).ma)} />;
}
