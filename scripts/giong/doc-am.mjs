// Đổi câu chữ Hán thành dãy âm tiết có thanh, theo đúng pinyin đã rà của app, thêm biến điệu.
import { pinyin } from "pinyin-pro";
import { LAP, mangPhienAm } from "../phien-am.mjs";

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
  return danhDauTu(kq.filter((x) => x.dau !== ""), zh);
}
/** Đánh dấu chữ nằm cùng một từ với chữ đứng trước (để biến điệu thanh 3 đúng nhóm). 不 và 一 đã biến điệu ở phien-am.mjs. */
function danhDauTu(ds, zh) {
  const noi = new Set();
  let p = 0;
  for (const t of new Intl.Segmenter("zh", { granularity: "word" }).segment(zh)) for (const [i, c] of [...t.segment].entries()) if (/\p{Script=Han}/u.test(c)) { if (i) noi.add(p); p++; }
  let k = 0;
  return ds.map((x) => (/\p{Script=Han}/u.test(x.c ?? "") ? { ...x, noi: noi.has(k++) } : { ...x, noi: false }));
}
/** Hai thanh 3 liền nhau: thanh trước đọc thành thanh 2 (giọng nam tự làm việc này). */
export function bienThanh3(ds) {
  const kq = ds.map((x) => ({ ...x }));
  // Động từ lặp thanh 3 (想想, 走走): chữ sau tuy đọc nhẹ, chữ trước vẫn đọc thành thanh 2.
  for (let i = 0; i + 1 < kq.length; i++) if (kq[i].thanh === 3 && kq[i + 1].thanh === 0 && kq[i].c === kq[i + 1].c && LAP.includes(kq[i].c)) kq[i].thanh = 2;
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
