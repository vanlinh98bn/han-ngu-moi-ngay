export type CapNghia = { zh: string; vi: string };
export type Cau = { zh: string; py: string; vi: string };
export type SacThai = "than" | "thuong" | "trong";

export type TuVung = {
  id: string; zh: string; py: string; loai: string; vi: string; cum: CapNghia[]; vd: Cau; ghiChu: string; sacThai: SacThai;
};
export type MauCau = {
  id: string; zh: string; py: string; vi: string; hoanCanh: string; thayDuoc: string; thay: CapNghia[]; phanBiet: string;
};
export type HoiThoai = {
  tenTrung: string; tenViet: string; boiCanh: string; nhanVat: { A: string; B: string };
  luot: (Cau & { vai: "A" | "B" })[]; chuY: { zh: string; giai: string }[];
};
export type NhanKhauNgu = "sach" | "thuong" | "khau" | "lichsu" | "thanmat" | "congso";
export type KhauNgu = { y: string; cach: (Cau & { nhan: NhanKhauNgu; khi: string })[] };
export type NguPhap = {
  id: string; cauTruc: string; yNghia: string; cachDung: string; viDu: Cau[]; loiSai: { sai: string; dung: string; giai: string }[];
};
type Goc = { id: string };
export type BaiTap = Goc &
  (
    | { loai: "chon" | "tunhien"; de: string; luaChon: string[]; dapAn: number; giai: string }
    | { loai: "ht"; de: string[]; luaChon: string[]; dapAn: number; giai: string }
    | { loai: "dien"; de: string; chapNhan: string[]; goiY: string; giai: string }
    | { loai: "xep"; manh: string[]; chapNhan: string[]; vi: string; giai: string }
    | { loai: "sua"; de: string; chapNhan: string[]; giai: string }
    | { loai: "vt"; de: string; chapNhan: string[]; giai: string }
    | { loai: "tv"; de: string; chapNhan: string[]; giai: string }
    | { loai: "tl" | "viet"; de: string; mau: string; tieuChi: string[] }
  );
export type LuaChonNhanh = Cau & { diem: 0 | 1 | 2; nhanXet: string; toi: string };
export type ThucChien = {
  ten: string; boiCanh: string; vaiBan: string; vaiApp: string; mucTieu: string;
  nut: Record<string, Cau & { chon: LuaChonNhanh[] }>;
  ketThuc: Record<string, { loai: "tot" | "vua" | "xau"; tieuDe: string; nhanXet: string }>;
};
export type ChuDe = {
  ma: string; cap: number; tenViet: string; tenTrung: string; mucTieu: string[]; tinhHuong: string; ketQua: string[];
  tuVung: TuVung[]; mauCau: MauCau[]; hoiThoai: HoiThoai[]; khauNgu: KhauNgu[]; nguPhap: NguPhap[]; baiTap: BaiTap[];
  thucChien: ThucChien;
};
export type ChuDeGon = {
  ma: string; cap: number; tenViet: string; tenTrung: string; mucTieu: string; tinhHuong: string;
  so: { tu: number; mau: number; hoiThoai: number; nguPhap: number; baiTap: number };
  thucChien: { ten: string; boiCanh: string };
};
export type Cap = { so: number; tenViet: string; tenTrung: string; moTa: string; ma: string[] };

export const PHAN = [
  { so: 1, ten: "Từ vựng và cụm từ", trung: "词汇" },
  { so: 2, ten: "Mẫu câu giao tiếp", trung: "句型" },
  { so: 3, ten: "Hội thoại thực tế", trung: "对话" },
  { so: 4, ten: "Khẩu ngữ tự nhiên", trung: "口语" },
  { so: 5, ten: "Ngữ pháp và cách dùng", trung: "语法" },
  { so: 6, ten: "Thực hành và kiểm tra", trung: "练习" },
] as const;
export const TEN_LOAI: Record<BaiTap["loai"], string> = {
  chon: "Chọn từ phù hợp", dien: "Điền từ vào chỗ trống", xep: "Sắp xếp câu", sua: "Sửa câu sai", vt: "Dịch Việt sang Trung",
  tv: "Dịch Trung sang Việt", tunhien: "Chọn cách nói tự nhiên", ht: "Hoàn thành hội thoại", tl: "Trả lời tình huống", viet: "Viết đoạn văn",
};
export const TEN_SAC_THAI: Record<SacThai, string> = { than: "Thân mật", thuong: "Thông dụng", trong: "Trang trọng" };
export const TEN_NHAN: Record<NhanKhauNgu, string> = {
  sach: "Sách giáo khoa", thuong: "Thông thường", khau: "Khẩu ngữ", lichsu: "Lịch sự", thanmat: "Thân mật", congso: "Công sở",
};
