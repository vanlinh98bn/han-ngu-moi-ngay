"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { COI_SUPABASE, dangKyTaiKhoan, dangNhap } from "@/lib/dong-bo/supabase";
import { ChonMot, DauTrang, Nut, NutLink } from "../ui";

export function TrangDangNhap() {
  const router = useRouter();
  const [che, setChe] = useState<"vao" | "moi">("vao");
  const [email, setEmail] = useState("");
  const [mk, setMk] = useState("");
  const [bao, setBao] = useState("");
  const [dang, setDang] = useState(false);
  if (!COI_SUPABASE)
    return (
      <>
        <DauTrang ten="Tài khoản" moTa="Bản này chưa nối Supabase nên chưa có đăng ký và đăng nhập. App vẫn dùng đủ, tiến độ lưu trên trình duyệt này." />
        <section className="the max-w-3xl p-5 sm:p-6">
          <h2 className="font-semibold">Bật tài khoản và đồng bộ (dành cho người quản lý app)</h2>
          <ol className="mt-2 list-decimal space-y-1.5 pl-5">
            <li>Tạo một dự án ở supabase.com, gói miễn phí là đủ.</li>
            <li>Mở SQL Editor, dán và chạy nội dung file <code>supabase/thiet-lap.sql</code>.</li>
            <li>Vào Project Settings, phần API, chép Project URL và khóa anon.</li>
            <li>Đặt vào <code>.env.local</code> (hoặc biến môi trường của Vercel): <code>NEXT_PUBLIC_SUPABASE_URL</code> và <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>.</li>
            <li>Khởi động lại app. Trang này sẽ thành biểu mẫu đăng nhập.</li>
          </ol>
          <div className="mt-4 flex flex-wrap gap-2"><NutLink href="/">Học ngay không cần tài khoản</NutLink><NutLink href="/ho-so" kieu="phu">Chuyển máy bằng file sao lưu</NutLink></div>
        </section>
      </>
    );
  const gui = async () => {
    setDang(true);
    setBao("");
    try {
      if (che === "vao") {
        const loi = await dangNhap(email, mk);
        if (loi) setBao(/invalid/i.test(loi) ? "Email hoặc mật khẩu không đúng." : /confirm/i.test(loi) ? "Email chưa xác nhận. Mở thư xác nhận rồi đăng nhập lại." : `Chưa đăng nhập được: ${loi}`);
        else router.push("/ho-so");
      } else {
        const { loi, choXacNhan } = await dangKyTaiKhoan(email, mk);
        if (loi) setBao(`Chưa đăng ký được: ${loi}`);
        else if (choXacNhan) setBao("Đã gửi thư xác nhận tới email của bạn. Bấm link trong thư rồi quay lại đăng nhập.");
        else router.push("/ho-so");
      }
    } catch {
      setBao("Không kết nối được. Kiểm tra mạng rồi thử lại.");
    } finally {
      setDang(false);
    }
  };
  return (
    <div className="mx-auto max-w-md">
      <DauTrang ten={che === "vao" ? "Đăng nhập" : "Đăng ký"} moTa="Để học tiếp trên máy khác. Tiến độ trên máy này sẽ được gộp vào tài khoản." />
      <ChonMot nhan="Chế độ" gia={che} dat={(x) => (setChe(x), setBao(""))} muc={[{ gia: "vao", ten: "Đã có tài khoản" }, { gia: "moi", ten: "Tạo tài khoản mới" }]} />
      <form className="mt-4 flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); void gui(); }}>
        <label className="font-medium">Email<input type="email" required autoComplete="email" className="o-nhap mt-1.5 font-normal" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label className="font-medium">Mật khẩu {che === "moi" && <span className="font-normal text-nhat">(ít nhất 8 ký tự)</span>}<input type="password" required minLength={8} autoComplete={che === "vao" ? "current-password" : "new-password"} className="o-nhap mt-1.5 font-normal" value={mk} onChange={(e) => setMk(e.target.value)} /></label>
        <p role="status" className="text-lam-dam empty:hidden">{bao}</p>
        <Nut type="submit" disabled={dang}>{dang ? "Đang gửi…" : che === "vao" ? "Đăng nhập" : "Đăng ký"}</Nut>
      </form>
    </div>
  );
}
