// Soạn các chặng học tương tác từ chính nội dung của chủ đề. Mỗi bước là một màn hình, một việc.
import { chuanTrung, coChuHan, tron } from "./cham";
import type { Cau, ChuDe, HoiThoai, KhauNgu, MauCau, NguPhap, TuVung } from "./kieu";

type CauHoi = { id: string; zh: string; py: string; vi: string };
export type BuocChon = CauHoi & {
  k: "chon"; loi: string; nghe: boolean; de?: string; deTrung?: string; luaChon: string[]; trung: boolean; dapAn: number; giai?: string; pyChon?: string[]; docDe?: boolean;
};
export type BuocXep = CauHoi & { k: "xep"; nghe: boolean; manh: string[]; pyManh?: string[]; cach?: string[] };
export type BuocDungSai = CauHoi & { k: "dungsai"; hien: string; dung: boolean };
export type BuocGo = CauHoi & { k: "go" };
export type BuocGhep = { k: "ghep"; cap: { id: string; zh: string; vi: string; py?: string }[] };
export type BuocThoai = { k: "thoai"; h: HoiThoai; tu: number; den: number; py?: boolean };
/** Thẻ của phần Giao tiếp hằng ngày: một câu, kèm pinyin và lúc dùng. */
export type BuocCoBan = { k: "cb"; moi: string; c: CauHoi; khi: string };
export type Buoc =
  | { k: "tu"; tu: TuVung } | { k: "mau"; m: MauCau } | { k: "np"; g: NguPhap } | { k: "kn"; n: KhauNgu }
  | BuocCoBan | BuocThoai | BuocGhep | BuocChon | BuocXep | BuocDungSai | BuocGo;
export type BuocHoi = Exclude<Buoc, { k: "tu" | "mau" | "np" | "kn" | "thoai" | "cb" }>;
export const laCauHoi = (b: Buoc): b is BuocHoi => !["tu", "mau", "np", "kn", "thoai", "cb"].includes(b.k);

/** Số chặng của mỗi phần 1–5; phần 6 là bộ bài tập riêng. */
const SO_CHANG = [3, 2, 2, 1, 1];
export const soChang = (phan: number) => SO_CHANG[phan - 1] ?? 0;
type Rnd = () => number;

export function tachTu(zh: string): string[] {
  const s = zh.replace(/（[^）]*）/g, "");
  const kq = typeof Intl !== "undefined" && "Segmenter" in Intl
    ? [...new Intl.Segmenter("zh", { granularity: "word" }).segment(s)].filter((x) => x.isWordLike).map((x) => x.segment)
    : (s.match(/[\p{Script=Han}]{1,2}|[A-Za-z0-9]+/gu) ?? []);
  return kq;
}
export const xepDuoc = (zh: string) => {
  const n = tachTu(zh).length;
  return n >= 3 && n <= 9;
};
const goDuoc = (zh: string) => /^[\p{Script=Han}，。！？、]+$/u.test(zh) && chuanTrung(zh).length >= 3 && chuanTrung(zh).length <= 10;

/** Đáp án đúng trộn với hai câu nhiễu dài gần bằng nhau, không trùng nhau. */
function tronDapAn(dung: string, khac: string[], rnd: Rnd, n = 2) {
  const loc = [...new Set(khac)].filter((x) => x !== dung);
  const gan = loc.sort((a, b) => Math.abs(a.length - dung.length) - Math.abs(b.length - dung.length)).slice(0, n + 3);
  const luaChon = tron([dung, ...tron(gan, rnd).slice(0, n)], rnd);
  return { luaChon, dapAn: luaChon.indexOf(dung) };
}
const goc = (id: string, c: Cau): CauHoi => ({ id, zh: c.zh, py: c.py, vi: c.vi });
const ngheChon = (id: string, c: Cau, khac: string[], rnd: Rnd): BuocChon => ({ k: "chon", loi: "Nghe rồi chọn nghĩa đúng", nghe: true, trung: false, ...goc(id, c), ...tronDapAn(c.vi, khac, rnd) });
const nghiaChon = (id: string, c: Cau, khac: string[], rnd: Rnd): BuocChon => ({ k: "chon", loi: "Nói ý này bằng tiếng Trung", nghe: false, de: c.vi, trung: true, ...goc(id, c), ...tronDapAn(c.zh, khac, rnd) });
const xepCau = (id: string, c: Cau, nghe: boolean, rnd: Rnd): BuocXep => {
  const manh = tachTu(c.zh);
  let t = tron(manh, rnd);
  for (let i = 0; i < 4 && t.join() === manh.join(); i++) t = tron(manh, rnd);
  return { k: "xep", nghe, manh: t, ...goc(id, c) };
};
const dungSai = (id: string, c: Cau, khac: string[], rnd: Rnd): BuocDungSai => {
  const dung = rnd() < 0.5;
  const sai = tronDapAn(c.vi, khac, rnd, 1).luaChon.find((x) => x !== c.vi);
  return { k: "dungsai", dung: dung || !sai, hien: dung || !sai ? c.vi : sai, ...goc(id, c) };
};
const dien = (t: TuVung, khac: TuVung[], rnd: Rnd): BuocChon | null => {
  const i = t.vd.zh.indexOf(t.zh);
  if (i < 0) return null;
  return {
    k: "chon", loi: "Chọn từ hợp với chỗ trống", nghe: false, trung: true, id: t.id, ...t.vd, de: t.vd.vi,
    deTrung: `${t.vd.zh.slice(0, i)}___${t.vd.zh.slice(i + t.zh.length)}`, ...tronDapAn(t.zh, khac.map((x) => x.zh), rnd), giai: `${t.zh} (${t.py}): ${t.vi}`,
  };
};

function changTu(cd: ChuDe, k: number, rnd: Rnd): Buoc[] {
  const w = cd.tuVung.slice((k - 1) * 5, k === SO_CHANG[0] ? undefined : k * 5);
  const nghia = cd.tuVung.map((t) => t.vi);
  const chu = cd.tuVung.map((t) => t.zh);
  const kq: Buoc[] = [];
  w.forEach((t, i) => {
    kq.push({ k: "tu", tu: t });
    if (i % 2) kq.push(ngheChon(w[i - 1].id, w[i - 1], nghia, rnd), nghiaChon(t.id, t, chu, rnd));
  });
  kq.push(ngheChon(w.at(-1)!.id, w.at(-1)!, nghia, rnd));
  kq.push({ k: "ghep", cap: w.slice(0, 5).map((t) => ({ id: t.id, zh: t.zh, vi: t.vi })) });
  const vd = cd.tuVung.map((t) => t.vd.vi);
  const tt = tron(w, rnd);
  kq.push(...tt.map((t) => dien(t, cd.tuVung, rnd)).filter((x) => x !== null).slice(0, 2));
  kq.push(...tt.filter((t) => xepDuoc(t.vd.zh)).slice(0, 2).map((t, i) => xepCau(t.id, t.vd, i === 1, rnd)));
  kq.push(ngheChon(tt[0].id, tt[0].vd, vd, rnd), dungSai(tt[1].id, tt[1].vd, vd, rnd));
  return kq;
}
function changMau(cd: ChuDe, k: number, rnd: Rnd): Buoc[] {
  const nua = Math.ceil(cd.mauCau.length / 2);
  const m = cd.mauCau.slice((k - 1) * nua, k * nua);
  const nghia = cd.mauCau.map((x) => x.vi);
  const chu = cd.mauCau.map((x) => x.zh);
  const kq: Buoc[] = [];
  m.forEach((x, i) => {
    kq.push({ k: "mau", m: x });
    kq.push(i % 2 === 0 ? ngheChon(x.id, x, nghia, rnd) : xepDuoc(x.zh) ? xepCau(x.id, x, false, rnd) : nghiaChon(x.id, x, chu, rnd));
  });
  const t = tron(m, rnd);
  kq.push(...t.slice(0, 2).map((x): BuocChon => ({ k: "chon", loi: "Lúc này nên nói câu nào?", nghe: false, de: x.hoanCanh, trung: true, ...goc(x.id, x), ...tronDapAn(x.zh, chu, rnd) })));
  kq.push(...t.filter((x) => xepDuoc(x.zh)).slice(0, 2).map((x) => xepCau(x.id, x, true, rnd)));
  kq.push(...t.filter((x) => goDuoc(x.zh)).slice(0, 1).map((x): BuocGo => ({ k: "go", ...goc(x.id, x) })));
  kq.push(dungSai(t[t.length - 1].id, t[t.length - 1], nghia, rnd));
  return kq;
}
function changThoai(cd: ChuDe, k: number, rnd: Rnd): Buoc[] {
  const h = cd.hoiThoai[k - 1];
  const nghia = h.luot.map((l) => l.vi);
  const kq: Buoc[] = [];
  for (let i = 0; i < h.luot.length; i += 3) {
    const den = h.luot.length - i <= 4 ? h.luot.length : i + 3;
    kq.push({ k: "thoai", h, tu: i, den });
    const l = i + Math.floor(rnd() * (den - i));
    kq.push(rnd() < 0.6 ? ngheChon(`h${cd.ma}-${k}-${l}`, h.luot[l], nghia, rnd) : dungSai(`h${cd.ma}-${k}-${l}`, h.luot[l], nghia, rnd));
    if (den === h.luot.length) break;
  }
  const dap = tron(h.luot.map((_, i) => i).slice(1), rnd).slice(0, 2);
  kq.push(...dap.map((i): BuocChon => ({
    k: "chon", loi: `${h.nhanVat[h.luot[i].vai].split(",")[0]} đáp lại thế nào?`, nghe: false, deTrung: h.luot[i - 1].zh, trung: true, ...goc(`h${cd.ma}-${k}-d${i}`, h.luot[i]),
    ...tronDapAn(h.luot[i].zh, h.luot.filter((l, j) => l.vai === h.luot[i].vai && Math.abs(j - i) > 1).map((l) => l.zh), rnd),
  })));
  kq.push(...tron(h.luot.map((l, i) => ({ l, i })).filter((x) => xepDuoc(x.l.zh)), rnd).slice(0, 2).map((x, n) => xepCau(`h${cd.ma}-${k}-x${x.i}`, x.l, n === 0, rnd)));
  return kq;
}
function changKhauNgu(cd: ChuDe, rnd: Rnd): Buoc[] {
  return cd.khauNgu.flatMap((n, i): Buoc[] => {
    const nghia = cd.khauNgu.flatMap((x) => x.cach.map((c) => c.vi));
    const c = tron(n.cach, rnd);
    const hoi = c.slice(0, 2).map((x, j): BuocChon => ({ k: "chon", loi: n.y, nghe: false, de: `Hoàn cảnh: ${x.khi}`, trung: true, ...goc(`k${cd.ma}-${i}-${j}`, x), ...tronDapAn(x.zh, n.cach.map((y) => y.zh), rnd), giai: x.khi }));
    return [{ k: "kn", n }, ...hoi, ngheChon(`k${cd.ma}-${i}-n`, c.at(-1)!, nghia, rnd)];
  });
}
function changNguPhap(cd: ChuDe, rnd: Rnd): Buoc[] {
  const nghia = cd.nguPhap.flatMap((g) => g.viDu.map((v) => v.vi));
  return cd.nguPhap.flatMap((g): Buoc[] => {
    const v = tron(g.viDu, rnd);
    const kq: Buoc[] = [{ k: "np", g }, xepDuoc(v[0].zh) ? xepCau(g.id, v[0], false, rnd) : ngheChon(g.id, v[0], nghia, rnd)];
    const l = g.loiSai[0];
    // Chỉ hỏi khi hai câu đều là câu tiếng Trung trọn vẹn, không kèm ghi chú.
    if (l && coChuHan(l.sai) && !/[/a-zà-ỹ（(]/i.test(l.sai + l.dung)) {
      const luaChon = tron([l.dung, l.sai], rnd);
      kq.push({ k: "chon", loi: "Câu nào đúng?", nghe: false, trung: true, id: g.id, zh: l.dung, py: "", vi: "", luaChon, dapAn: luaChon.indexOf(l.dung), giai: l.giai });
    }
    if (v[1]) kq.push(xepDuoc(v[1].zh) ? xepCau(g.id, v[1], true, rnd) : ngheChon(g.id, v[1], nghia, rnd));
    return kq;
  });
}
export function soanChang(cd: ChuDe, phan: number, chang: number, rnd: Rnd = Math.random): Buoc[] {
  return [changTu, changMau, changThoai, (c: ChuDe, _k: number, r: Rnd) => changKhauNgu(c, r), (c: ChuDe, _k: number, r: Rnd) => changNguPhap(c, r)][phan - 1](cd, chang, rnd);
}
/** Từ và mẫu câu của một chặng, để đưa vào lịch ôn khi học xong. */
export const theCuaChang = (ds: Buoc[]) => ds.flatMap((b) => (b.k === "tu" ? [b.tu.id] : b.k === "mau" ? [b.m.id] : b.k === "cb" ? [b.c.id] : []));

/** Buổi luyện tai: 12 câu, chỉ nghe rồi trả lời. */
export function soanNghe(cd: ChuDe, rnd: Rnd = Math.random): BuocHoi[] {
  const luot = cd.hoiThoai.flatMap((h, a) => h.luot.map((l, i) => ({ id: `h${cd.ma}-${a + 1}-${i}`, zh: l.zh, py: l.py, vi: l.vi })));
  const cau = tron([...luot, ...cd.mauCau], rnd);
  const nghia = [...luot, ...cd.mauCau].map((x) => x.vi);
  const tu = tron(cd.tuVung, rnd);
  const dung = new Set<string>();
  const lay = (n: number, f: (x: Cau) => boolean) => cau.filter((x) => !dung.has(x.id) && f(x)).slice(0, n).map((x) => (dung.add(x.id), x));
  const go = lay(3, (x) => goDuoc(x.zh));
  const xep = lay(3, (x) => xepDuoc(x.zh));
  return [
    ...tu.slice(0, 2).map((t): BuocChon => ({ ...ngheChon(t.id, t, [], rnd), loi: "Bạn vừa nghe từ nào?", trung: true, ...tronDapAn(t.zh, cd.tuVung.map((x) => x.zh), rnd) })),
    ...lay(3, () => true).map((x) => ngheChon(x.id, x, nghia, rnd)),
    ...lay(1, () => true).map((x) => dungSai(x.id, x, nghia, rnd)),
    ...xep.map((x) => xepCau(x.id, x, true, rnd)),
    ...go.map((x): BuocGo => ({ k: "go", ...goc(x.id, x) })),
  ];
}
/** Chấm câu gõ theo tai: 他/她/它 và 的/地/得 đọc giống nhau nên không bắt lỗi. */
const theoTai = (s: string) => chuanTrung(s).replace(/[她它]/g, "他").replace(/[地得]/g, "的");
export const dungTai = (a: string, b: string) => theoTai(a) === theoTai(b);
