"use client";
import { useState, type ReactNode } from "react";
import { danhDau, ghiCau } from "@/lib/kho";
import { TEN_LOAI, type BaiTap } from "@/lib/kieu";
import { Nut, Thanh } from "../ui";
import { CauHoi } from "./CauHoi";

/** Chạy lần lượt một bộ câu hỏi rồi báo kết quả. `khiXong` được gọi đúng một lần mỗi lượt làm. */
export function BoBaiTap({ cau, khiXong, sauKhiXong }: { cau: BaiTap[]; khiXong: (dung: number, tong: number) => void; sauKhiXong?: ReactNode }) {
  const [i, setI] = useState(0);
  const [kq, setKq] = useState<boolean[]>([]);
  const [luot, setLuot] = useState(0);
  if (i >= cau.length) {
    const dung = kq.filter(Boolean).length;
    return (
      <section className="the p-5 sm:p-7" role="status">
        <p aria-hidden className="text-6xl">{dung * 10 >= cau.length * 6 ? "🎉" : "💪"}</p>
        <p className="mt-2 font-bold">Kết quả</p>
        <p className="text-5xl font-bold text-lam tabular-nums">{dung}<span className="text-2xl text-nhat">/{cau.length}</span></p>
        <p className="mt-1">{dung === cau.length ? "Trọn vẹn. Giờ thử đem vào hội thoại thực chiến." : dung * 10 >= cau.length * 6 ? "Đạt. Xem lại những câu chưa đúng bên dưới." : "Nên đọc lại phần ngữ pháp và mẫu câu rồi làm lại."}</p>
        <ol className="mt-4 divide-y divide-vien border-y border-vien">
          {cau.map((c, k) => <li key={c.id} className="flex justify-between gap-3 py-2"><span>{k + 1}. {TEN_LOAI[c.loai]}</span><span className={`font-medium ${kq[k] ? "text-xanh" : "text-do"}`}>{kq[k] ? "Đạt" : "Cần ôn"}</span></li>)}
        </ol>
        <div className="mt-5 flex flex-wrap gap-3"><Nut kieu="phu" onClick={() => (setI(0), setKq([]), setLuot(luot + 1))}>Làm lại</Nut>{sauKhiXong}</div>
      </section>
    );
  }
  const c = cau[i];
  return (
    <div className="flex flex-col gap-4">
      <Thanh co={i} tong={cau.length} nhan="Tiến độ bài tập" />
      <CauHoi
        key={`${c.id}-${luot}-${i}`} bt={c} so={i + 1} tong={cau.length} cuoi={i === cau.length - 1}
        xong={(d, t) => {
          // Câu hỏi nghĩa từ (mã q…) sinh lúc làm bài: sai thì đưa từ đó vào lịch ôn, không vào danh sách câu sai.
          if (!c.id.startsWith("q")) ghiCau(c.id, d, t);
          else if (!d) danhDau("v" + c.id.slice(1), { canOn: true, thuoc: false });
          setKq((x) => [...x, d]);
        }}
        tiep={() => {
          if (i === cau.length - 1) khiXong(kq.filter(Boolean).length, cau.length);
          setI(i + 1);
        }}
      />
    </div>
  );
}
