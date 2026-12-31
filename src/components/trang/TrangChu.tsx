"use client";
import { Check, Play } from "lucide-react";
import Link from "next/link";
import { CAP, CHU_DE, TONG_BAI } from "@/lib/du-lieu";
import { BAI_CO_BAN, baiCoBanKe, xongCoBan } from "@/lib/co-ban";
import { hinhBai } from "@/lib/hinh";
import { useDaMo, useTienDo } from "@/lib/kho";
import { PHAN } from "@/lib/kieu";
import { HINH_CAP, lopMau, mauCap, type Mau } from "@/lib/mau";
import { chuoiLienTuc, congNgay, dauTuan, homNay } from "@/lib/ngay";
import { BAC, bacHoc, cauSaiConLai, denHan, phanKeTiep, soPhanXong, tongXp, trangThai } from "@/lib/tien-do";
import { BieuDoHoc } from "../BieuDo";
import { DangTai, Thanh } from "../ui";
import { TheChuDe } from "./DanhSachChuDe";

const THU = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];

export function TrangChu() {
  const d = useTienDo();
  if (!useDaMo()) return <DangTai />;
  const nay = homNay();
  const xong = CHU_DE.filter((c) => trangThai(d, c.ma) === "xong");
  const dang = CHU_DE.filter((c) => trangThai(d, c.ma) === "dang").sort((a, b) => d.bai[b.ma].t - d.bai[a.ma].t);
  const chua = CHU_DE.filter((c) => trangThai(d, c.ma) === "chua");
  const tiep = dang[0] ?? chua[0] ?? CHU_DE[0];
  const phan = phanKeTiep(d, tiep.ma);
  const daXong = soPhanXong(d, tiep.ma);
  const the = denHan(d, nay).length;
  const tuHoc = Object.keys(d.the).filter((x) => x[0] === "v").length;
  const phutNay = Math.floor((d.ngay[nay] ?? 0) / 60);
  const mucTieu = d.hoSo.mucTieuPhut;
  const dau = dauTuan(nay);
  const tuan = THU.map((ten, i) => ({ ten, ngay: congNgay(dau, i) }));
  const coHoc = (x: string) => (d.ngay[x] ?? 0) >= 60;
  const chuoi = chuoiLienTuc(coHoc, nay);
  const baiXong = CHU_DE.reduce((s, c) => s + soPhanXong(d, c.ma), 0);
  const sai = cauSaiConLai(d).length;
  const xp = tongXp(d);
  const bac = bacHoc(xp);
  const cb = baiCoBanKe(d);
  const cbXong = BAI_CO_BAN.filter((b) => xongCoBan(d, b.ma)).length;
  const goiY = [...dang.slice(1), ...chua.filter((c) => c.ma !== tiep.ma)].slice(0, 3);
  const loi = phutNay >= mucTieu ? "Hôm nay đủ mục tiêu rồi, giỏi quá!" : the ? `Có ${the} thẻ chờ ôn, làm nhanh rồi học bài mới nhé.` : chuoi > 1 ? `${chuoi} ngày liền rồi, giữ lửa nhé!` : "Hôm nay mình học một chặng ngắn nhé!";
  return (
    <div className="flex flex-col gap-7">
      <header className="flex items-center gap-3">
        <span aria-hidden className="grid size-16 shrink-0 place-items-center rounded-full bg-nang text-4xl">🐼</span>
        <div className="the relative min-w-0 px-4 py-2.5">
          <h1 className="text-xl font-bold">Xin chào{d.hoSo.ten ? `, ${d.hoSo.ten}` : ""}!</h1>
          <p>{loi}</p>
        </div>
      </header>

      <section className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <div className="mau-lam">
          {cb ? <HocCoBan b={cb} xong={cbXong} chuDe={dang.length ? tiep : undefined} /> : <div className="khoi flex h-full flex-col gap-4 p-5 sm:p-7">
            <div className="flex items-center gap-4">
              <span aria-hidden className="grid size-24 shrink-0 place-items-center rounded-3xl bg-white/20 text-6xl">{hinhBai(tiep.ma)}</span>
              <div className="min-w-0">
                <h2 className="text-2xl leading-tight font-bold">{tiep.ma}. {tiep.tenViet}</h2>
                <p lang="zh-Hans" className="khai text-lg">{tiep.tenTrung}</p>
              </div>
            </div>
            <div>
              <p className="mb-1.5 flex justify-between gap-3 font-semibold"><span>Bài {phan}: {PHAN[phan - 1].ten}</span><span className="tabular-nums">{daXong}/6</span></p>
              <div role="progressbar" aria-label="Tiến độ chủ đề" aria-valuemin={0} aria-valuemax={6} aria-valuenow={daXong} className="flex gap-1.5">
                {PHAN.map((p) => <span key={p.so} className={`h-3 flex-1 rounded-full ${p.so <= daXong ? "bg-nang" : "bg-white/30"}`} />)}
              </div>
            </div>
            <Link href={`/chu-de/${tiep.ma}/${phan}`} className="mt-auto inline-flex min-h-15 items-center justify-center gap-2.5 rounded-2xl border-b-6 border-nang-dam bg-nang px-8 text-xl font-bold text-muc hover:brightness-105 active:translate-y-1 active:border-b-2"><Play size={24} aria-hidden fill="currentColor" />{dang.length ? "Học tiếp" : "Bắt đầu học"}</Link>
          </div>}
        </div>
        <div className="the mau-cam flex flex-col gap-4 p-5">
          <div className="flex items-center gap-4">
            <Vong phut={phutNay} dich={mucTieu} />
            <div><h2 className="text-lg font-bold">Mục tiêu hôm nay</h2><p className="text-nhat">{phutNay >= mucTieu ? "Đã đạt!" : `Còn ${mucTieu - phutNay} phút nữa`}</p></div>
          </div>
          <ol className="grid grid-cols-7 gap-1 text-center" aria-label="Các ngày đã học trong tuần">
            {tuan.map((t) => (
              <li key={t.ngay} aria-label={`${t.ten}: ${coHoc(t.ngay) ? "đã học" : "chưa học"}`}>
                <span className={`mx-auto grid size-9 place-items-center rounded-full ${coHoc(t.ngay) ? "bg-(--m) text-white" : t.ngay === nay ? "border-3 border-dashed border-(--m)" : "bg-xam"}`}>{coHoc(t.ngay) && <Check size={20} strokeWidth={3.5} aria-hidden />}</span>
                <span className={`text-[0.8rem] ${t.ngay === nay ? "font-bold text-(--d)" : "text-nhat"}`}>{t.ten}</span>
              </li>
            ))}
          </ol>
          <div className="mau-tim">
            <p className="mb-1.5 flex items-baseline justify-between gap-2"><span className="font-bold text-(--d)">{BAC[bac].ten} <span lang="zh-Hans" className="khai font-normal">{BAC[bac].trung}</span></span><span className="text-[0.9rem] text-nhat tabular-nums">{BAC[bac + 1] ? `${xp}/${BAC[bac + 1].tu} điểm` : `${xp} điểm`}</span></p>
            <Thanh co={xp - BAC[bac].tu} tong={(BAC[bac + 1]?.tu ?? xp) - BAC[bac].tu} nhan="Điểm tới bậc sau" />
          </div>
        </div>
      </section>

      <section aria-label="Luyện nhanh" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {([["/on-tap", "🔁", "Ôn tập", the ? `${the} thẻ đang chờ` : sai ? `${sai} câu làm lại` : "Chưa có thẻ nào", "la"], ["/tro-choi", "🎮", "Trò chơi", "60 giây một ván", "hong"], [`/tro-choi?bai=${tiep.ma}`, "🎧", "Luyện tai", "Nghe, không nhìn chữ", "cam"], [`/hoi-thoai/${tiep.ma}`, "🎭", "Vào vai", "Nói chuyện có tiếng", "tim"]] as [string, string, string, string, Mau][]).map(([href, hinh, ten, mo, mau]) => (
          <Link key={ten} href={href} className={`khoi ${lopMau(mau)} block p-4`}><span aria-hidden className="text-5xl">{hinh}</span><span className="mt-2 block text-lg font-bold">{ten}</span><span className="text-[0.92rem]">{mo}</span></Link>
        ))}
      </section>

      <section>
        <h2 className="mb-3 text-xl font-bold">Chọn theo cấp</h2>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {CAP.map((c) => {
            const n = c.ma.filter((m) => trangThai(d, m) === "xong").length;
            return (
              <li key={c.so} className={mauCap(c.so)}>
                <Link href={`/lo-trinh#cap-${c.so}`} className="flex h-full flex-col gap-1.5 rounded-[1.25rem] bg-(--n) p-3.5 text-(--d) transition hover:brightness-95">
                  <span className="flex items-center gap-2"><span aria-hidden className="grid size-11 place-items-center rounded-xl bg-(--m) text-2xl">{HINH_CAP[c.so - 1]}</span><b className="text-lg">Cấp {c.so}</b></span>
                  <span className="text-[0.92rem] leading-snug font-medium">{c.tenViet}</span>
                  <span className="mt-auto pt-1 text-[0.85rem] font-semibold tabular-nums">{n}/{c.ma.length} chủ đề xong</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-bold">{dang.length > 1 ? "Đang học dở" : "Chủ đề kế tiếp"}</h2>
        <ul className="grid gap-3 sm:grid-cols-3">{goiY.map((c) => <li key={c.ma}><TheChuDe c={c} /></li>)}</ul>
      </section>

      <section className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <div className="the p-5 sm:p-6"><BieuDoHoc ngay={d.ngay} nay={nay} mucTieu={mucTieu} /></div>
        <dl className="grid grid-cols-2 gap-3">
          {([["🏅", "Chủ đề xong", xong.length, `/${CHU_DE.length}`, "la"], ["📖", "Bài đã học", baiXong, `/${TONG_BAI}`, "lam"], ["🔤", "Từ đã học", tuHoc, "", "hong"], ["🔥", "Ngày liên tiếp", chuoi, "", "cam"]] as [string, string, number, string, Mau][]).map(([hinh, ten, gia, duoi, mau]) => (
            <div key={ten} className={`${lopMau(mau)} flex flex-col-reverse justify-center rounded-[1.25rem] bg-(--n) p-4 text-(--d)`}>
              <dt className="font-medium">{ten}</dt>
              <dd className="flex items-center gap-2 text-3xl font-bold tabular-nums"><span aria-hidden className="text-2xl">{hinh}</span><span>{gia}<span className="text-lg font-semibold">{duoi}</span></span></dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
/** Chưa học hết phần giao tiếp hằng ngày thì trang chủ dẫn vào đó trước. */
function HocCoBan({ b, xong, chuDe }: { b: (typeof BAI_CO_BAN)[number]; xong: number; chuDe?: (typeof CHU_DE)[number] }) {
  return (
    <div className="khoi flex h-full flex-col gap-4 p-5 sm:p-7">
      <div className="flex items-center gap-4">
        <span aria-hidden className="grid size-24 shrink-0 place-items-center rounded-3xl bg-white/20 text-6xl">{b.hinh}</span>
        <div className="min-w-0">
          <p className="font-semibold">Giao tiếp hằng ngày, bài {BAI_CO_BAN.indexOf(b) + 1}</p>
          <h2 className="text-2xl leading-tight font-bold">{b.ten}</h2>
          <p lang="zh-Hans" className="text-lg">{b.zh}</p>
        </div>
      </div>
      <div>
        <p className="mb-1.5 flex justify-between gap-3 font-semibold"><span>Đã xong</span><span className="tabular-nums">{xong}/{BAI_CO_BAN.length} bài</span></p>
        <div role="progressbar" aria-label="Tiến độ giao tiếp hằng ngày" aria-valuemin={0} aria-valuemax={BAI_CO_BAN.length} aria-valuenow={xong} className="h-3 overflow-hidden rounded-full bg-white/30"><div className="h-full rounded-full bg-nang" style={{ width: `${(xong / BAI_CO_BAN.length) * 100}%` }} /></div>
      </div>
      <Link href="/co-ban" className="mt-auto inline-flex min-h-15 items-center justify-center gap-2.5 rounded-2xl border-b-6 border-nang-dam bg-nang px-8 text-xl font-bold text-muc hover:brightness-105 active:translate-y-1 active:border-b-2"><Play size={24} aria-hidden fill="currentColor" />{xong ? "Học tiếp" : "Bắt đầu nói"}</Link>
      {chuDe && <Link href={`/chu-de/${chuDe.ma}/1`} className="text-center underline underline-offset-4">Hoặc quay lại chủ đề {chuDe.ma} đang học dở</Link>}
    </div>
  );
}
/** Vòng tròn phút học hôm nay. */
function Vong({ phut, dich }: { phut: number; dich: number }) {
  const dai = 2 * Math.PI * 42;
  return (
    <div role="progressbar" aria-label="Mục tiêu phút học hôm nay" aria-valuemin={0} aria-valuemax={dich} aria-valuenow={Math.min(phut, dich)} className="relative grid size-24 shrink-0 place-items-center">
      <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90" aria-hidden>
        <circle cx="50" cy="50" r="42" fill="none" strokeWidth="13" className="stroke-(--n)" />
        {phut > 0 && <circle cx="50" cy="50" r="42" fill="none" strokeWidth="13" strokeLinecap="round" className="stroke-(--m)" strokeDasharray={`${dai * Math.min(1, phut / dich)} ${dai}`} />}
      </svg>
      <p className="text-center leading-none font-bold tabular-nums"><span className="text-2xl">{phut}</span><span className="block text-[0.78rem] font-semibold text-nhat">/{dich} phút</span></p>
    </div>
  );
}
