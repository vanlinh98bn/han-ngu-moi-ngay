import { redirect } from "next/navigation";
import { CHU_DE } from "@/lib/du-lieu";
export const dynamicParams = false;
export const generateStaticParams = () => CHU_DE.map((c) => ({ ma: c.ma }));
export default async function Trang({ params }: { params: Promise<{ ma: string }> }) {
  redirect(`/chu-de/${(await params).ma}/1`);
}
