// Đổi câu chữ Hán thành dãy âm tiết có thanh, theo đúng pinyin đã rà của app, thêm biến điệu.
import { pinyin } from "pinyin-pro";
import { mangPhienAm } from "../phien-am.mjs";

const DAU = { ā: "a1", á: "a2", ǎ: "a3", à: "a4", ē: "e1", é: "e2", ě: "e3", è: "e4", ī: "i1", í: "i2", ǐ: "i3", ì: "i4", ō: "o1", ó: "o2", ǒ: "o3", ò: "o4", ū: "u1", ú: "u2", ǔ: "u3", ù: "u4", ǖ: "v1", ǘ: "v2", ǚ: "v3", ǜ: "v4", ü: "v0", ń: "n2", ň: "n3", ǹ: "n4" };
export function soHoa(py) {
  let thanh = 0;
  const am = [...py.normalize("NFC")].map((c) => (DAU[c] ? ((thanh ||= Number(DAU[c][1])), DAU[c][0]) : c)).join("");
  return { am, thanh };
}
// Chữ cái và số đọc theo cách người Trung quen nói.
const CHU = { A: "诶1", B: "bi4", C: "xi1", D: "di4", E: "yi4", F: "ai2 fu", G: "ji4", I: "ai4", K: "kai4", M: "ai2 mu", P: "pi4", T: "ti4", V: "wei1", Z: "zei4" };
CHU.A = "ei1";
const SO = ["零", "幺", "二", "三", "四", "五", "六", "七", "八", "九"];
const latin = (s) => s.toUpperCase().split("").flatMap((c) => (CHU[c] ?? "").split(" ").filter(Boolean)).map((x) => ({ am: x.replace(/\d/, ""), thanh: Number(x.match(/\d/)?.[0] ?? 0) }));

const chuan = (s) => s.replace(/\+1/g, "加一").replace(/([A-Z]+)(\d+)/g, (_, a, b) => a + [...b].map((x) => SO[x]).join("")).replace(/\d/g, (x) => (x === "1" ? "一" : SO[x]));
/** Trả về null nếu câu có chữ tiếng Việt hoặc từ nước ngoài không đọc được. */
export function amTiet(loi) {
  const zh = chuan(loi);
  if (/[a-zà-ỹđ]{2,}/i.test(zh.replace(/[A-Z]+/g, ""))) return null;
  if (!/[\p{Script=Han}]/u.test(zh)) return null;
  const kq = [];
  for (const x of mangPhienAm(zh)) {
    if (x.isZh) kq.push({ c: x.origin, ...soHoa(x.pinyin) });
    else if (/[A-Z]/.test(x.origin)) kq.push(...latin(x.origin).map((y) => ({ c: "A", ...y })));
    else kq.push({ dau: /[。！？!?]/.test(x.origin) ? (/[？?]/.test(x.origin) ? "？" : /[！!]/.test(x.origin) ? "！" : "。") : /[，、；：,;:…—]/.test(x.origin) ? "，" : "" });
  }
  return bienDieu(kq.filter((x) => x.dau !== ""), zh);
}
function bienDieu(ds, zh) {
  const tu = [...new Intl.Segmenter("zh", { granularity: "word" }).segment(zh)];
  const noi = new Set(); // vị trí chữ cùng từ với chữ đứng trước
  let p = 0;
  for (const t of tu) for (const [i, c] of [...t.segment].entries()) if (/\p{Script=Han}/u.test(c)) { if (i) noi.add(p); p++; }
  const chu = ds.map((x) => x.dau ?? x.c).join("");
  ds.forEach((x, i) => {
    const sau = ds[i + 1];
    const truoc = ds[i - 1];
    if (x.c === "不" && x.thanh === 4 && sau?.thanh === 4) x.thanh = 2;
    if (x.c === "不" && truoc?.c && truoc.c === sau?.c) x.thanh = 0;
    if (x.c === "一" && x.am === "yi") {
      const c = chu.slice(Math.max(0, i - 1), i);
      if (truoc?.c && truoc.c === sau?.c) x.thanh = 0;
      else if (!sau || sau.dau || /[第十唯统之周期初单专二三四五六七八九零百]/.test(c) || /[二三四五六七八九月号零]/.test(sau.c)) x.thanh = 1;
      else x.thanh = sau.thanh === 4 || sau.c === "个" ? 2 : 4;
    }
  });
  return ds.map((x, i) => ({ ...x, noi: noi.has(ds.slice(0, i).filter((y) => /\p{Script=Han}/u.test(y.c ?? "")).length) }));
}
/** Hai thanh 3 liền nhau: thanh trước đọc thành thanh 2 (giọng nam tự làm việc này). */
export function bienThanh3(ds) {
  const kq = ds.map((x) => ({ ...x }));
  for (let i = 0; i < kq.length; ) {
    let j = i;
    while (j < kq.length && kq[j].thanh === 3) j++;
    const n = j - i;
    if (n >= 2) for (let k = i; k < j - 1; k++) if (n <= 3 || kq[k + 1].noi || (k - i) % 2 === 0) kq[k].thanh = 2;
    i = Math.max(j, i + 1);
  }
  return kq;
}
export { pinyin };
