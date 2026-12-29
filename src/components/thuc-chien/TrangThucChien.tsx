"use client";
import Link from "next/link";
import { useState } from "react";
import { heThongDongVai, type BoiCanhVai } from "@/lib/ai/loi-nhac";
import { useTienDo } from "@/lib/kho";
import type { ChuDe } from "@/lib/kieu";
import { hinhBai } from "@/lib/hinh";
import { mauCap } from "@/lib/mau";
import { ChatAI, ChuaCoAI, useTinhTrangAI } from "../ai/ChatAI";
import { CongTac, CongTacHien } from "../Han";
import { ChonMot, DangTai } from "../ui";
import { KichBan } from "./KichBan";
import { PhanNhanh } from "./PhanNhanh";

const CHE_DO = [
  { gia: "kichban", ten: "1. Theo kịch bản" },
  { gia: "nhanh", ten: "2. Phân nhánh" },
  { gia: "ai", ten: "3. Tự do với AI" },
] as const;
type CheDo = (typeof CHE_DO)[number]["gia"];
const MO_TA: Record<CheDo, string> = {
  kichban: "Vào vai A hoặc B trong hội thoại của bài. App nói vai còn lại, bạn chọn câu hoặc tự gõ.",
  nhanh: "Mỗi câu bạn chọn dẫn sang một hướng khác. Có nhiều kết thúc, thử tìm hết.",
  ai: "AI đóng vai người bản xứ và phản ứng theo đúng điều bạn viết. Cần khóa API.",
};

export function TrangThucChien({ cd }: { cd: ChuDe }) {
  const [cheDo, setCheDo] = useState<CheDo>("kichban");
  return (
    <>
      <p className="mb-3 text-[0.925rem]"><Link href="/hoi-thoai" className="text-lam hover:underline">Thực chiến giao tiếp</Link> <span className="text-nhat">/ Chủ đề {cd.ma}</span></p>
      <header className={`khoi ${mauCap(cd.cap)} flex items-center gap-4 p-4 sm:p-5`}>
        <span aria-hidden className="grid size-20 shrink-0 place-items-center rounded-2xl bg-white/20 text-5xl">{hinhBai(cd.ma)}</span>
        <h1 className="text-2xl leading-tight font-bold sm:text-3xl">{cd.tenViet} <span lang="zh-Hans" className="khai block text-xl font-normal">{cd.tenTrung}</span></h1>
      </header>
      <div className="mt-5"><ChonMot nhan="Chế độ" gia={cheDo} dat={setCheDo} muc={[...CHE_DO]} /></div>
      <div className="mt-3 mb-4 flex flex-wrap items-center justify-between gap-3"><p className="max-w-[60ch] text-nhat">{MO_TA[cheDo]}</p>{cheDo !== "ai" && <CongTacHien />}</div>
      {cheDo === "kichban" ? <KichBan cd={cd} /> : cheDo === "nhanh" ? <PhanNhanh cd={cd} /> : <TuDo cd={cd} />}
    </>
  );
}

function TuDo({ cd }: { cd: ChuDe }) {
  const tt = useTinhTrangAI();
  const { hoSo } = useTienDo();
  const [doKho, setDoKho] = useState<"vua" | "kho">("vua");
  const [batNgo, setBatNgo] = useState(true);
  const [dao, setDao] = useState(false);
  if (!tt) return <DangTai />;
  const tc = cd.thucChien;
  const dongVai: BoiCanhVai = {
    chuDe: `${cd.tenTrung} (${cd.tenViet})`, boiCanh: tc.boiCanh, vaiBan: dao ? tc.vaiApp : tc.vaiBan, vaiApp: dao ? tc.vaiBan : tc.vaiApp,
    mucTieu: dao ? "Phản ứng tự nhiên với người đối diện, giữ cuộc trò chuyện đi tiếp" : tc.mucTieu, doKho, batNgo,
  };
  return (
    <div className="flex flex-col gap-4">
      <div className="the flex flex-col gap-3 p-4 sm:p-5">
        <p className="max-w-[72ch]"><b>Bối cảnh:</b> {tc.boiCanh}</p>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <ChonMot nhan="Vai của bạn" gia={dao ? "app" : "ban"} dat={(x) => setDao(x === "app")} muc={[{ gia: "ban", ten: `Vai: ${tc.vaiBan}` }, { gia: "app", ten: `Vai: ${tc.vaiApp}` }]} />
          <ChonMot nhan="Độ khó" gia={doKho} dat={setDoKho} muc={[{ gia: "vua", ten: "HSK4–5" }, { gia: "kho", ten: "HSK5–6" }]} />
          <CongTac bat={batNgo} dat={setBatNgo}>Có tình huống bất ngờ</CongTac>
        </div>
      </div>
      {tt.bat && !hoSo.tatAI ? (
        <ChatAI key={`${doKho}${batNgo}${dao}`} tt={tt} yeuCau={{ dongVai }} moDau="（对话开始，请你先开口。）" goiY="Trả lời bằng tiếng Trung. Viết 结束 để dừng và nghe nhận xét." />
      ) : <ChuaCoAI tt={tt} loiNhac={`${heThongDongVai(dongVai)}\n\nBắt đầu đi, bạn nói trước.`} />}
    </div>
  );
}
