"use client";
import { Nut, Trong } from "@/components/ui";
export default function LoiTrang() {
  return (
    <Trong tieuDe="Trang này vừa bị lỗi">
      <p className="mb-4">Tiến độ học vẫn còn trên máy. Tải lại trang là học tiếp được.</p>
      <Nut onClick={() => location.reload()}>Tải lại trang</Nut>
    </Trong>
  );
}
