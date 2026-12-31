// Giao tiếp hằng ngày: 40 tình huống. Học thẳng cả câu, không học từ lẻ; luôn có pinyin, không bắt gõ chữ.
import muc from "@/data/co-ban-muc.json";
import type { Buoc, BuocChon, BuocXep } from "./bai-hoc";
import { tron } from "./cham";
import type { Cau, HoiThoai } from "./kieu";
import type { TienDo } from "./tien-do";

export type CauCoBan = Cau & { id: string; khi: string; manh: [zh: string, py: string][]; cach?: string[] };
export type BaiCoBan = { ma: string; cap: number; hinh: string; ten: string; cau: CauCoBan[]; thoai: HoiThoai };
export type BaiCoBanGon = Pick<BaiCoBan, "ma" | "cap" | "hinh" | "ten"> & { zh: string };
export const CAP_CO_BAN = muc.cap as { so: number; ten: string; moTa: string; ma: string[] }[];
export const BAI_CO_BAN = muc.bai as BaiCoBanGon[];
export const maOn = (cap: number) => `o${cap}`;
export const xongCoBan = (d: TienDo, ma: string) => Boolean(d.bai[ma]?.phan[1]);
export const baiCoBanKe = (d: TienDo) => BAI_CO_BAN.find((b) => !xongCoBan(d, b.ma));

type Rnd = () => number;
const goc = (id: string, c: Cau) => ({ id, zh: c.zh, py: c.py, vi: c.vi });
/** Đáp án đúng trộn với hai câu nhiễu khác nghĩa, khác cách đọc, ưu tiên câu dài gần bằng để không đoán được theo độ dài. */
function nhieu(c: Cau, kho: Cau[], rnd: Rnd) {
  const gan = tron(kho, rnd).filter((x) => x.zh !== c.zh).sort((a, b) => Math.abs(a.zh.length - c.zh.length) - Math.abs(b.zh.length - c.zh.length));
  const kq: Cau[] = [];
  for (const x of [...tron(gan.slice(0, 5), rnd), ...gan.slice(5)]) {
    if (kq.length === 2) break;
    if ([c, ...kq].every((y) => y.vi !== x.vi && y.py !== x.py)) kq.push(x);
  }
  return tron([c, ...kq], rnd);
}
const ngheNghia = (c: CauCoBan, kho: Cau[], rnd: Rnd): BuocChon => {
  const ds = nhieu(c, kho, rnd);
  return { k: "chon", loi: "Nghe rồi chọn nghĩa đúng", nghe: true, trung: false, ...goc(c.id, c), luaChon: ds.map((x) => x.vi), dapAn: ds.indexOf(c) };
};
const chonCau = (c: CauCoBan, kho: Cau[], rnd: Rnd): BuocChon => {
  const ds = nhieu(c, kho, rnd);
  return { k: "chon", loi: "Muốn nói ý này thì nói câu nào?", nghe: false, de: c.vi, trung: true, ...goc(c.id, c), luaChon: ds.map((x) => x.zh), pyChon: ds.map((x) => x.py), dapAn: ds.indexOf(c) };
};
const xepDuoc = (c: CauCoBan) => c.manh.length >= 3;
const xep = (c: CauCoBan, rnd: Rnd): BuocXep => {
  let m = tron(c.manh, rnd);
  for (let i = 0; i < 4 && m.map((x) => x[0]).join() === c.manh.map((x) => x[0]).join(); i++) m = tron(c.manh, rnd);
  return { k: "xep", nghe: false, manh: m.map((x) => x[0]), pyManh: m.map((x) => x[1]), cach: c.cach, ...goc(c.id, c) };
};
/** Câu đáp chung chung (好, 行, 没事…) hợp với gần như mọi câu hỏi nên không được làm đáp án nhiễu. */
const CHUNG = /^(?:好|行|可以|对|谢谢|那|没|不|马上|哦|真的|你)/;
/** Vào vai: người kia nói, người học chọn câu đáp đúng tình huống. */
function vaoVai(b: BaiCoBan, tatCa: BaiCoBan[], rnd: Rnd): BuocChon[] {
  const kho = tatCa.filter((x) => x.ma !== b.ma).flatMap((x) => x.thoai.luot.filter((l) => l.vai === "B" && !CHUNG.test(l.zh)));
  return b.thoai.luot.flatMap((l, i, a): BuocChon[] => {
    if (l.vai !== "B" || !i) return [];
    const ds = nhieu(l, kho, rnd);
    return [{ k: "chon", loi: "Đến lượt bạn đáp", nghe: false, docDe: true, deTrung: a[i - 1].zh, de: a[i - 1].vi, trung: true, ...goc(`h${b.ma}-${i}`, l), luaChon: ds.map((x) => x.zh), pyChon: ds.map((x) => x.py), dapAn: ds.indexOf(l) }];
  });
}
/** Một bài: nghe cả đoạn, học từng câu, vào vai đáp lại, rồi nhắc hai câu của bài cũ. */
export function soanCoBan(b: BaiCoBan, tatCa: BaiCoBan[], rnd: Rnd = Math.random): Buoc[] {
  const kho = tatCa.filter((x) => x.cap === b.cap).flatMap((x) => x.cau);
  const vi = tatCa.findIndex((x) => x.ma === b.ma);
  const cu = tron(tatCa.slice(Math.max(0, vi - 4), vi).flatMap((x) => x.cau), rnd).slice(0, 2);
  return [
    { k: "thoai", h: b.thoai, tu: 0, den: b.thoai.luot.length, py: true },
    ...b.cau.flatMap((c, i): Buoc[] => [{ k: "cb", moi: `Câu ${i + 1}/${b.cau.length}`, c, khi: c.khi }, i % 2 && xepDuoc(c) ? xep(c, rnd) : ngheNghia(c, b.cau, rnd)]),
    ...vaoVai(b, tatCa, rnd),
    ...cu.map((c, i) => (i ? ngheNghia(c, kho, rnd) : chonCau(c, kho, rnd))),
  ];
}
/** Kiểm tra nhẹ cuối mỗi chặng: 12 câu, toàn câu đã học. */
export function soanOn(ds: BaiCoBan[], rnd: Rnd = Math.random): Buoc[] {
  const kho = ds.flatMap((b) => b.cau);
  const cau = tron(kho, rnd);
  const x = cau.filter(xepDuoc).slice(0, 3);
  const con = cau.filter((c) => !x.includes(c));
  const vai = tron(ds, rnd).slice(0, 3).map((b) => tron(vaoVai(b, ds, rnd), rnd)[0]);
  return [...con.slice(0, 3).map((c) => ngheNghia(c, kho, rnd)), ...con.slice(3, 6).map((c) => chonCau(c, kho, rnd)), ...x.map((c) => xep(c, rnd)), ...vai];
}
