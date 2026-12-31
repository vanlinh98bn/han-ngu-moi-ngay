// Từ điển "chạm để tra": từ và cụm trong bài + content/tu-dien.txt → src/data/tu-dien.json
import { existsSync } from "node:fs";
import path from "node:path";
import { lapBang } from "../src/lib/tach-tu.ts";
import { duongAm } from "../src/lib/ma-am.ts";
import { phienAm } from "./phien-am.mjs";

const HAN = /\p{Script=Han}+/gu;
const chiHan = (z) => /^\p{Script=Han}+$/u.test(z);
export function docTuDien(chu) {
  return chu.split(/\r?\n/).filter((d) => d.trim() && !d.startsWith("#")).map((d, i) => {
    const [zh, py, vi, ...du] = d.split("|").map((x) => x.trim());
    if (!chiHan(zh) || !py || !vi || du.length) throw new Error(`content/tu-dien.txt, mục ${i + 1} sai dạng chữ|pinyin|nghĩa: ${d}`);
    return [zh, py, vi];
  });
}
export function lamTuDien(kq, chuTuDien, goc, coBan = []) {
  const tieng = (zh) => (existsSync(path.join(goc, "public", duongAm(zh))) ? 1 : 0);
  const tu = new Map();
  for (const c of kq) for (const t of c.tuVung) if (chiHan(t.zh) && !tu.has(t.zh)) tu.set(t.zh, [t.zh, t.py, t.vi, c.ma, tieng(t.zh)]);
  for (const [zh, py, vi] of docTuDien(chuTuDien)) if (!tu.has(zh)) tu.set(zh, [zh, py, vi, 0, tieng(zh)]);
  const cum = new Map();
  for (const c of kq)
    for (const x of [...c.tuVung.flatMap((t) => t.cum), ...c.mauCau.flatMap((m) => m.thay)])
      if (chiHan(x.zh) && x.zh.length <= 12 && !tu.has(x.zh) && !cum.has(x.zh)) cum.set(x.zh, [x.zh, phienAm(x.zh), x.vi, c.ma, tieng(x.zh)]);
  // Đếm số lần gặp để từ hay dùng đứng trước.
  const doan = [];
  const di = (x) => { if (typeof x === "string") doan.push(...(x.match(HAN) ?? [])); else if (x && typeof x === "object") Object.values(x).forEach(di); };
  di(kq);
  di(coBan);
  const may = new Intl.Segmenter("zh", { granularity: "word" });
  const dem = new Map();
  for (const d of doan) for (const s of may.segment(d)) dem.set(s.segment, (dem.get(s.segment) ?? 0) + 1);
  // Máy tách không biết tên nhân vật, nên đếm thẳng trong bài.
  for (const [zh, , vi] of tu.values()) if (zh.length > 1 && vi.includes("(tên người")) dem.set(zh, doan.filter((d) => d.includes(zh)).length);
  const xep = () => ({ tu: [...tu.values()].sort((a, b) => (dem.get(b[0]) ?? 0) - (dem.get(a[0]) ?? 0)), cum: [...cum.values()] });
  // Cụm có chữ không tra riêng được (软卧, 试衣间) thì coi cả cụm là một từ.
  const tam = lapBang(xep());
  for (const [zh, c] of cum) if (tam.tach(zh).some((t) => !tu.has(t))) { tu.set(zh, c); cum.delete(zh); }
  const bang = xep();
  const { tach } = lapBang(bang);
  const thieu = new Map();
  for (const d of new Set(doan)) for (const t of tach(d)) if (!tu.has(t) && !thieu.has(t)) thieu.set(t, d);
  return { bang, thieu };
}
