import type { Metadata } from "next";
import { TrangGiaSu } from "@/components/trang/GiaSu";
export const metadata: Metadata = { title: "Gia sư Linh – 老师" };
export default function Trang() {
  return <TrangGiaSu />;
}
