"use client";
import { Copy, RefreshCw, Share2, Smartphone } from "lucide-react";
import { useState } from "react";
import { baoTin, batMoi, chuTrangThai, keo, linkNoi, maDep, noiVaoMa, tatDongBo, useDongBo } from "@/lib/dong-bo/ma";
import { Nut } from "./ui";

/** Đồng bộ điện thoại và máy tính bằng mã, không cần tài khoản. */
export function TheDongBo() {
  const s = useDongBo();
  const [ma, setMa] = useState("");
  const [hoi, setHoi] = useState(false);
  const dang = s.tt === "gui" || s.tt === "tai";
  const link = s.noi ? linkNoi(s.noi.ma) : "";
  const chiaSe = typeof navigator !== "undefined" && "share" in navigator;
  const gui = async () => {
    if (chiaSe) return void navigator.share({ title: "Đồng bộ Hán Ngữ Mỗi Ngày", text: "Mở link này trên máy kia để học tiếp:", url: link }).catch(() => {});
    try {
      await navigator.clipboard.writeText(link);
      baoTin("Đã chép link. Gửi sang điện thoại rồi mở trên điện thoại.");
    } catch {
      baoTin("Chưa chép được. Bấm vào ô link rồi chép bằng tay.");
    }
  };
  return (
    <section className="mau-lam overflow-hidden rounded-[1.25rem] border-2 border-(--m) bg-giay lg:col-span-2">
      <h2 className="flex items-center gap-3 bg-(--m) px-5 py-3.5 text-xl font-bold text-white"><span aria-hidden className="text-3xl">📱</span> Đồng bộ điện thoại và máy tính</h2>
      <div className="p-5 sm:p-6">
        {!s.noi ? (
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <h3 className="font-bold">Máy này đang có tiến độ</h3>
              <p className="mt-1 mb-3 text-nhat">Bật ở đây, rồi mở link nhận được trên máy kia một lần. Sau đó hai máy tự cập nhật cho nhau.</p>
              <Nut disabled={dang} onClick={() => void batMoi()}><Smartphone size={18} aria-hidden /> Bật đồng bộ trên máy này</Nut>
            </div>
            <form onSubmit={(e) => { e.preventDefault(); void noiVaoMa(ma); }}>
              <h3 className="font-bold">Đã bật ở máy khác</h3>
              <p className="mt-1 mb-3 text-nhat">Nhập mã đang hiện ở máy đó. Máy này có tiến độ rồi thì được gộp chung, không mất.</p>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input className="o-nhap uppercase" value={ma} onChange={(e) => setMa(e.target.value)} placeholder="ABCD-EFGH-JKLM-NPQR" aria-label="Mã đồng bộ" autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={24} />
                <Nut type="submit" kieu="phu" disabled={dang || !ma.trim()} className="shrink-0">Nối máy</Nut>
              </div>
            </form>
          </div>
        ) : (
          <>
            <p>Máy này đang tự đồng bộ. Mở link dưới đây trên máy kia, hoặc vào Hồ sơ ở máy kia rồi nhập mã.</p>
            <p className="mt-4 rounded-2xl bg-(--n) px-4 py-3 text-center text-xl font-bold tracking-wider text-(--d) sm:text-2xl" aria-label="Mã đồng bộ của máy này">{maDep(s.noi.ma)}</p>
            <input readOnly value={link} aria-label="Link đồng bộ" onFocus={(e) => e.target.select()} className="o-nhap mt-3 text-[0.9rem]" />
            <div className="mt-3 flex flex-wrap gap-2">
              <Nut onClick={() => void gui()}>{chiaSe ? <Share2 size={18} aria-hidden /> : <Copy size={18} aria-hidden />}{chiaSe ? "Gửi link" : "Chép link"}</Nut>
              <Nut kieu="phu" disabled={dang} onClick={() => void keo()}><RefreshCw size={18} aria-hidden /> Đồng bộ ngay</Nut>
              {!hoi && <Nut kieu="chu" onClick={() => setHoi(true)}>Tắt đồng bộ</Nut>}
            </div>
            {hoi && <div className="mt-3 rounded-2xl bg-do-nhat p-4"><p>Tắt trên máy này? Tiến độ vẫn còn, chỉ không tự cập nhật với máy kia nữa.</p><div className="mt-2 flex gap-2"><Nut onClick={() => (setHoi(false), tatDongBo())}>Tắt trên máy này</Nut><Nut kieu="phu" onClick={() => setHoi(false)}>Để nguyên</Nut></div></div>}
            <p className="mt-4 text-[0.95rem] text-nhat">Giữ kín mã và link: ai có cũng xem và sửa được tiến độ của bạn.</p>
          </>
        )}
        <p role="status" className="mt-2 font-medium text-lam-dam empty:hidden">{chuTrangThai(s)}</p>
      </div>
    </section>
  );
}
