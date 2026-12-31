// Đọc content/co-ban.txt (40 tình huống, học cả câu) và bắt lỗi câu dài quá mức của chặng.
import { mangPhienAm, phienAm } from "./phien-am.mjs";

const soChu = (zh) => (zh.match(/\p{Script=Han}/gu) ?? []).length;
const CHU_NGU = new Set(["我", "你", "您", "他", "她", "我们"]);
const LUC = new Set(["今天", "明天", "昨天", "现在", "每天", "晚上", "下午", "周末", "最近", "以前", "以后"]);
const TOI_DA_MANH = 6;
/** Các tổ hợp không được cắt rời: 一点儿, 尝尝, 包不包, 打不开, 说说. */
const LIEN = /^(?:有?一?点儿|(\p{Script=Han})\1|(\p{Script=Han})不\2|\p{Script=Han}不(?:了|开|去|好))$/u;
const DUOI = /^[的了得吗吧呢啊]$/;

/** Mảnh để xếp câu, kèm pinyin đúng như trong câu. Câu dài thì ghép các từ liền nhau cho còn tối đa 6 mảnh. */
export function catManh(zh, tach) {
  const am = mangPhienAm(zh).filter((x) => x.isZh).map((x) => x.pinyin);
  let p = 0;
  const tu = (zh.match(/\p{Script=Han}+/gu) ?? []).map((d) => tach(d).map((w) => [w, am.slice(p, (p += w.length)).join(" ")]));
  for (const v of tu)
    for (let i = 0; i < v.length; i++)
      for (const n of [3, 2]) {
        const g = v.slice(i, i + n);
        if (g.length === n && LIEN.test(g.map((x) => x[0]).join(""))) { v.splice(i, n, [g.map((x) => x[0]).join(""), g.map((x) => x[1]).join(" ")]); break; }
      }
  while (tu.flat().length > TOI_DA_MANH) {
    // Ghép hai mảnh ngắn nhất đứng cạnh nhau trong cùng một vế.
    let hay = null;
    tu.forEach((v, i) => v.forEach((_, k) => {
      if (!k) return;
      const dai = v[k - 1][0].length + v[k][0].length + (DUOI.test(v[k][0]) ? -2 : /[的了得吗吧呢啊]$/.test(v[k - 1][0]) ? 2 : 0);
      if (!hay || dai < hay.dai) hay = { i, k, dai };
    }));
    if (!hay) break;
    const v = tu[hay.i];
    v.splice(hay.k - 1, 2, [v[hay.k - 1][0] + v[hay.k][0], `${v[hay.k - 1][1]} ${v[hay.k][1]}`]);
  }
  const manh = tu.flat();
  const w = manh.map((m) => m[0]);
  const doi = (CHU_NGU.has(w[0]) && LUC.has(w[1])) || (LUC.has(w[0]) && CHU_NGU.has(w[1]));
  return { manh, ...(doi ? { cach: [[w[1], w[0], ...w.slice(2)].join("")] } : {}) };
}
export function docCoBan(vanBan) {
  const loi = [];
  const cap = [];
  const bai = [];
  for (const [so, tho] of vanBan.split(/\r?\n/).entries()) {
    const dong = tho.trim();
    if (!dong || dong.startsWith("#")) continue;
    const bao = (l) => loi.push(`dòng ${so + 1}: ${l}: ${dong.slice(0, 60)}`);
    const cot = (s, n) => { const o = s.split("|").map((x) => x.trim()); if (o.length !== n || o.some((x) => !x)) bao(`cần ${n} cột`); return o; };
    const b = bai.at(-1);
    if (dong.startsWith("LEVEL")) {
      const o = cot(dong, 4);
      cap.push({ so: Number(o[0].slice(6)), ten: o[1], moTa: o[2], dai: Number(o[3]), ma: [] });
    } else if (dong.startsWith("BAI ")) {
      const o = cot(dong.slice(4), 4);
      const ma = `c${String(bai.length + 1).padStart(2, "0")}`;
      cap.at(-1).ma.push(ma);
      bai.push({ ma, cap: cap.at(-1).so, hinh: o[0], ten: o[1], cau: [], thoai: { tenTrung: "", tenViet: o[1], boiCanh: o[2], nhanVat: { A: o[3], B: "你" }, luot: [], chuY: [] } });
    } else if (/^[AB]: /.test(dong)) {
      const [zh, vi] = cot(dong.slice(3), 2);
      if (b.thoai.luot.at(-1)?.vai === dong[0]) bao("hai lượt liền của một người");
      for (const v of zh.split(/[。！？]/)) if (soChu(v) > cap.at(-1).dai) bao(`câu dài quá ${cap.at(-1).dai} chữ`);
      b.thoai.luot.push({ vai: dong[0], zh, py: phienAm(zh), vi });
    } else if (dong.startsWith("= ")) {
      const [zh, vi, khi] = cot(dong.slice(2), 3);
      if (soChu(zh) > cap.at(-1).dai) bao(`câu dài quá ${cap.at(-1).dai} chữ`);
      b.cau.push({ id: `m${b.ma}-${b.cau.length + 1}`, zh, py: phienAm(zh), vi, khi });
    } else bao("dòng lạ");
  }
  for (const b of bai) {
    if (b.cau.length !== 5) loi.push(`${b.ma}: cần đúng 5 câu nên thuộc, có ${b.cau.length}`);
    if (b.thoai.luot.length < 5) loi.push(`${b.ma}: hội thoại ngắn quá`);
    if (b.thoai.luot.filter((l, i) => i && l.vai === "B").length < 2) loi.push(`${b.ma}: người học cần đáp ít nhất 2 lượt`);
  }
  const cau = bai.flatMap((b) => b.cau.map((c) => c.zh));
  for (const z of new Set(cau.filter((c, i) => cau.indexOf(c) !== i))) loi.push(`câu lặp ở hai bài: ${z}`);
  return { cap: cap.map(({ so, ten, moTa, ma }) => ({ so, ten, moTa, ma })), bai, loi };
}
export const mucLuc = ({ cap, bai }) => ({ cap, bai: bai.map(({ ma, cap: c, hinh, ten, cau }) => ({ ma, cap: c, hinh, ten, zh: cau[0].zh })) });
