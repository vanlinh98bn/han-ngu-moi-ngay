import { NutLink, Trong } from "@/components/ui";
export default function KhongThay() {
  return (
    <Trong tieuDe="Không có trang này">
      <p className="mb-4">Đường dẫn có thể đã gõ sai. 80 chủ đề đều nằm trong danh sách chủ đề.</p>
      <NutLink href="/chu-de" className="!text-white !no-underline">Mở danh sách chủ đề</NutLink>
    </Trong>
  );
}
