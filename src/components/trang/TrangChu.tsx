"use client";
import Link from "next/link";
import { CAP, CHU_DE, timChuDe, TONG_BAI } from "@/lib/du-lieu";
import { useDaMo, useTienDo } from "@/lib/kho";
import { PHAN } from "@/lib/kieu";
import { chuoiLienTuc, congNgay, dauTuan, homNay } from "@/lib/ngay";
import { BAC, bacHoc, cauSaiConLai, denHan, phanKeTiep, soPhanXong, tongXp, trangThai } from "@/lib/tien-do";
import { BieuDoHoc } from "../BieuDo";
import { hinhBai } from "@/lib/hinh";
import { DangTai, Thanh } from "../ui";

export function TrangChu() {
  const d = useTienDo();
  if (!useDaMo()) return <DangTai />;
  const nay = homNay();
  const xong = CHU_DE.filter((c) => trangThai(d, c.ma) === "xong");
  const dang = CHU_DE.filter((c) => trangThai(d, c.ma) === "dang").sort((a, b) => d.bai[b.ma].t - d.bai[a.ma].t);
  const chua = CHU_DE.filter((c) => trangThai(d, c.ma) === "chua");
  const tiep = dang[0] ?? chua[0] ?? CHU_DE[0];
  const phan = phanKeTiep(d, tiep.ma);
  const capNay = CAP[tiep.cap - 1];
  const the = denHan(d, nay);
  const tuOn = the.filter((x) => x[0] === "v").length;
  const tuHoc = Object.keys(d.the).filter((x) => x[0] === "v").length;
  const phutNay = Math.floor((d.ngay[nay] ?? 0) / 60);
  const dau = dauTuan(nay);
  const phutTuan = Math.round(Array.from({ length: 7 }, (_, i) => d.ngay[congNgay(dau, i)] ?? 0).reduce((a, b) => a + b, 0) / 60);
  const chuoi = chuoiLienTuc((x) => (d.ngay[x] ?? 0) >= 60, nay);
  const baiXong = CHU_DE.reduce((s, c) => s + soPhanXong(d, c.ma), 0);
  const saiCon = cauSaiConLai(d).length;
  const xp = tongXp(d);
  const bac = bacHoc(xp);
  const deXuat = chua.filter((c) => c.ma !== tiep.ma).slice(0, 3);
  const so = [
    ["Chủ đề hoàn thành", xong.length, `/${CHU_DE.length}`], ["Bài đã học", baiXong, `/${TONG_BAI}`], ["Từ đã học", tuHoc, ""], ["Từ cần ôn", tuOn, ""],
    ["Chuỗi ngày học", chuoi, " ngày"], ["Học trong tuần", phutTuan, " phút"],
  ] as const;
  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold sm:text-[1.75rem]">Xin chào{d.hoSo.ten ? `, ${d.hoSo.ten}` : ""}</h1>
          <p className="text-nhat">Cấp độ hiện tại: cấp {capNay.so}, {capNay.tenViet.toLowerCase()}</p>
        </div>
        {!d.hoSo.ten && <Link href="/ho-so" className="text-[0.95rem] text-lam underline underline-offset-4">Đặt tên và mục tiêu học</Link>}
      </header>

      <section className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <div className="flex flex-col gap-4 rounded-2xl bg-lam p-5 text-white sm:p-7">
          <div className="flex items-start gap-4">
            <span aria-hidden className="grid size-20 shrink-0 place-items-center rounded-2xl bg-white/15 text-5xl">{hinhBai(tiep.ma)}</span>
            <div className="min-w-0">
              <p className="text-[0.925rem] text-white/85">Bài học tiếp theo</p>
              <h2 className="text-xl font-bold">{tiep.ma}. {tiep.tenViet}</h2>
              <p lang="zh-Hans" className="khai text-lg text-white/90">{tiep.tenTrung}</p>
            </div>
          </div>
          <p>Bài {phan}: {PHAN[phan - 1].ten}. <span className="text-white/85">Đã xong {soPhanXong(d, tiep.ma)}/6 bài của chủ đề.</span></p>
          <div role="progressbar" aria-label="Tiến độ chủ đề" aria-valuemin={0} aria-valuemax={6} aria-valuenow={soPhanXong(d, tiep.ma)} className="h-2.5 overflow-hidden rounded-full bg-white/25"><div className="h-full rounded-full bg-white" style={{ width: `${(soPhanXong(d, tiep.ma) / 6) * 100}%` }} /></div>
          <div className="flex flex-wrap gap-2.5">
            <Link href={`/chu-de/${tiep.ma}/${phan}`} className="inline-flex min-h-13 w-full items-center justify-center rounded-2xl border-b-4 border-[#b9d3f5] bg-white px-8 text-lg font-bold text-lam-dam hover:bg-lam-nhat active:translate-y-0.5 active:border-b-2 sm:w-auto">{dang.length ? "Học tiếp" : "Bắt đầu học"}</Link>
          </div>
        </div>
        <div className="the flex flex-col gap-3 p-5 sm:p-6">
          <p className="flex items-baseline justify-between gap-2"><span className="font-bold">{BAC[bac].ten} <span lang="zh-Hans" className="khai font-normal text-lam">{BAC[bac].trung}</span></span><span className="text-[0.9rem] text-nhat tabular-nums">{BAC[bac + 1] ? `${xp}/${BAC[bac + 1].tu} điểm` : `${xp} điểm`}</span></p>
          <Thanh co={xp - BAC[bac].tu} tong={(BAC[bac + 1]?.tu ?? xp) - BAC[bac].tu} nhan="Điểm tới bậc sau" />
          <h2 className="mt-2 font-semibold">Mục tiêu hôm nay</h2>
          <p className="text-3xl font-bold tabular-nums">{phutNay}<span className="text-lg font-medium text-nhat">/{d.hoSo.mucTieuPhut} phút</span></p>
          <Thanh co={Math.min(phutNay, d.hoSo.mucTieuPhut)} tong={d.hoSo.mucTieuPhut} nhan="Mục tiêu phút học hôm nay" />
          <ul className="mt-1 flex flex-col gap-1.5 text-[0.95rem]">
            <li>{the.length ? <Link href="/on-tap" className="text-lam underline underline-offset-4">Ôn {the.length} thẻ đến hạn</Link> : "Không có thẻ nào đến hạn"}</li>
            <li>{saiCon ? <Link href="/on-tap" className="text-lam underline underline-offset-4">Làm lại {saiCon} câu từng sai</Link> : "Không còn câu sai nào chờ làm lại"}</li>
          </ul>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {([["/tro-choi", "🎮", "Trò chơi", "Chớp tai, ghép cặp"], ["/tro-choi?bai=" + tiep.ma, "🎧", "Luyện tai", "12 câu chỉ nghe"], ["/hoi-thoai/" + tiep.ma, "🎭", "Vào vai", "Nói chuyện có tiếng"], ["/on-tap", "🔁", "Ôn tập", the.length ? `${the.length} thẻ đang chờ` : "Chưa có thẻ đến hạn"]] as const).map(([href, hinh, ten, mo]) => (
          <Link key={ten} href={href} className="the border-b-4 p-4 transition hover:-translate-y-0.5 hover:border-lam"><span aria-hidden className="text-4xl">{hinh}</span><span className="mt-2 block font-bold">{ten}</span><span className="text-[0.9rem] text-nhat">{mo}</span></Link>
        ))}
      </section>

      <dl className="the grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
        {so.map(([ten, gia, duoi]) => (
          <div key={ten} className="flex flex-col-reverse px-5 py-4">
            <dt className="text-[0.9rem] text-nhat">{ten}</dt>
            <dd className="text-2xl font-bold tabular-nums">{gia}<span className="text-base font-medium text-nhat">{duoi}</span></dd>
          </div>
        ))}
      </dl>

      <section className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <div className="the p-5 sm:p-6"><BieuDoHoc ngay={d.ngay} nay={nay} mucTieu={d.hoSo.mucTieuPhut} /></div>
        <div className="the p-5 sm:p-6">
          <h2 className="font-semibold">{dang.length ? "Đang học dở" : "Nên học trước"}</h2>
          <DsNgan ds={dang.length ? dang.slice(0, 4) : [tiep]} />
          {deXuat.length > 0 && <><h2 className="mt-5 font-semibold">Chủ đề mới gợi ý</h2><DsNgan ds={deXuat} /></>}
        </div>
      </section>
    </div>
  );
}
function DsNgan({ ds }: { ds: NonNullable<ReturnType<typeof timChuDe>>[] }) {
  const d = useTienDo();
  return (
    <ul className="mt-2 divide-y divide-vien">
      {ds.map((c) => (
        <li key={c.ma}>
          <Link href={`/chu-de/${c.ma}/${phanKeTiep(d, c.ma)}`} className="flex min-h-12 items-center justify-between gap-3 py-2 hover:text-lam">
            <span>{c.ma}. {c.tenViet}</span><span className="text-[0.9rem] whitespace-nowrap text-nhat tabular-nums">{soPhanXong(d, c.ma)}/6 bài</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
