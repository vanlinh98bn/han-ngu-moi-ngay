"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { CAP, CHU_DE, khop, taiTuVung, type TuCoBai } from "@/lib/du-lieu";
import { suaDanhSach, taoDanhSach, useTienDo } from "@/lib/kho";
import type { SacThai } from "@/lib/kieu";
import { TEN_SAC_THAI } from "@/lib/kieu";
import { TheTu } from "../chu-de/TheTu";
import { CongTacHien } from "../Han";
import { ChonMot, DangTai, DauTrang, Nut, NutLink, Trong } from "../ui";

const MOT_LAN = 24;
type Loc = "het" | "thich" | "thuoc" | "canOn" | "hoc" | `ds:${string}`;

export function TrangTuVung() {
  const d = useTienDo();
  const [tu, setTu] = useState<TuCoBai[] | null>(null);
  const [tim, setTim] = useState("");
  const [cd, setCd] = useState("");
  const [sac, setSac] = useState<SacThai | "het">("het");
  const [loc, setLoc] = useState<Loc>("het");
  const [soHien, setSoHien] = useState(MOT_LAN);
  const [tenMoi, setTenMoi] = useState("");
  const [xoa, setXoa] = useState(false);
  useEffect(() => void taiTuVung().then(setTu), []);
  if (!tu) return <DangTai />;
  const ds = d.danhSach.filter((x) => !x.xoa);
  const dsNay = ds.find((x) => `ds:${x.id}` === loc);
  const kq = tu.filter(
    (t) =>
      (!cd || (cd.length === 1 ? CHU_DE.find((c) => c.ma === t.cd)?.cap === Number(cd) : t.cd === cd)) && (sac === "het" || t.sacThai === sac) &&
      (loc === "het" || (loc === "hoc" ? Boolean(d.the[t.id]) : loc.startsWith("ds:") ? Boolean(dsNay?.tu.includes(t.id)) : Boolean(d.tu[t.id]?.[loc as "thich"]))) &&
      khop(tim, t.zh, t.py, t.vi),
  );
  const doi = <T,>(f: (x: T) => void) => (x: T) => (f(x), setSoHien(MOT_LAN), setXoa(false));
  return (
    <>
      <DauTrang ten="Từ vựng" trung="词汇" moTa={`${tu.length} từ và cụm từ của 80 chủ đề, mỗi mục có cụm đi kèm và câu ví dụ. Tìm được bằng chữ Hán, pinyin không dấu hoặc nghĩa tiếng Việt.`}>
        <CongTacHien />
      </DauTrang>
      <div className="mb-5 flex flex-col gap-3">
        <div className="flex flex-wrap gap-3">
          <input type="search" className="o-nhap max-w-md flex-1" aria-label="Tra từ" placeholder="Tra từ: 缘分, yuanfen, duyên…" value={tim} onChange={(e) => doi(setTim)(e.target.value)} />
          <select className="o-nhap max-w-sm" aria-label="Lọc theo chủ đề" value={cd} onChange={(e) => doi(setCd)(e.target.value)}>
            <option value="">Tất cả chủ đề</option>
            {CAP.map((c) => (
              <optgroup key={c.so} label={`Cấp ${c.so}`}><option value={String(c.so)}>Cả cấp {c.so}</option>{CHU_DE.filter((x) => x.cap === c.so).map((x) => <option key={x.ma} value={x.ma}>{x.ma}. {x.tenViet}</option>)}</optgroup>
            ))}
          </select>
        </div>
        <ChonMot nhan="Lọc theo dấu" gia={loc} dat={doi(setLoc)} muc={[{ gia: "het" as Loc, ten: "Tất cả" }, { gia: "hoc", ten: "Đã học" }, { gia: "thich", ten: "Yêu thích" }, { gia: "canOn", ten: "Cần ôn" }, { gia: "thuoc", ten: "Đã thuộc" }, ...ds.map((x) => ({ gia: `ds:${x.id}` as Loc, ten: `${x.ten} (${x.tu.length})` }))]} />
        <ChonMot nhan="Sắc thái" gia={sac} dat={doi(setSac)} muc={[{ gia: "het" as const, ten: "Mọi sắc thái" }, ...(["than", "thuong", "trong"] as const).map((g) => ({ gia: g, ten: TEN_SAC_THAI[g] }))]} />
        <details className="text-[0.95rem]">
          <summary className="min-h-8 text-lam">Tạo danh sách từ của riêng bạn</summary>
          <form className="mt-2 flex max-w-md gap-2" onSubmit={(e) => { e.preventDefault(); if (tenMoi.trim()) { setLoc(`ds:${taoDanhSach(tenMoi.trim())}`); setTenMoi(""); } }}>
            <input className="o-nhap" aria-label="Tên danh sách" placeholder="Ví dụ: Từ dùng khi đi công tác" maxLength={60} value={tenMoi} onChange={(e) => setTenMoi(e.target.value)} />
            <Nut type="submit" disabled={!tenMoi.trim()} className="shrink-0">Tạo</Nut>
          </form>
        </details>
      </div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-nhat" role="status">{kq.length} mục</p>
        {dsNay && (xoa ? (
          <span className="flex flex-wrap items-center gap-2">Xóa danh sách “{dsNay.ten}”? Từ trong app vẫn còn. <Nut kieu="phu" onClick={() => (suaDanhSach(dsNay.id, { xoa: true }), setLoc("het"), setXoa(false))}>Xóa danh sách</Nut><Nut kieu="chu" onClick={() => setXoa(false)}>Giữ lại</Nut></span>
        ) : <Nut kieu="chu" onClick={() => setXoa(true)}>Xóa danh sách này</Nut>)}
        {loc === "canOn" && kq.length > 0 && <NutLink href="/on-tap">Ôn ngay</NutLink>}
      </div>
      {!kq.length && <Trong tieuDe="Chưa có từ nào ở đây">{loc === "het" ? "Không từ nào khớp. Thử gõ ngắn hơn hoặc bỏ bộ lọc." : "Bấm Yêu thích, Đã thuộc, Cần ôn hoặc Danh sách dưới mỗi từ để thêm vào."}</Trong>}
      <div className="grid gap-4 md:grid-cols-2">
        {kq.slice(0, soHien).map((t) => <TheTu key={t.id} tu={t} nguon={<Link href={`/chu-de/${t.cd}/1`} className="text-[0.85rem] text-lam hover:underline">Chủ đề {t.cd}</Link>} />)}
      </div>
      {kq.length > soHien && <div className="mt-6 text-center"><Nut kieu="phu" onClick={() => setSoHien(soHien + MOT_LAN)}>Xem thêm {Math.min(MOT_LAN, kq.length - soHien)} từ</Nut></div>}
    </>
  );
}
