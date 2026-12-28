// Soát mọi chữ có từ hai cách đọc trong dữ liệu: in các cách đọc ít gặp kèm ngữ cảnh.
// node scripts/soat-pinyin.mjs [--tu 31]
import { readdirSync, readFileSync } from "node:fs";
import { mangPhienAm, napPinyin } from "./phien-am.mjs";
napPinyin(JSON.parse(readFileSync("content/pinyin-sua.json", "utf8")));
const k = process.argv.indexOf("--tu");
const tu = k < 0 ? 1 : Number(process.argv[k + 1]);
const m = new Map();
const di = (x) => {
  if (Array.isArray(x)) return x.forEach(di);
  if (!x || typeof x !== "object") return;
  if (typeof x.zh === "string" && typeof x.py === "string") {
    const ds = mangPhienAm(x.zh);
    ds.forEach((c, i) => {
      if (!c.isZh) return;
      const d = m.get(c.origin) ?? m.set(c.origin, new Map()).get(c.origin);
      const o = ds.map((y) => y.origin);
      (d.get(c.pinyin) ?? d.set(c.pinyin, new Set()).get(c.pinyin)).add(o.slice(Math.max(0, i - 2), i).join("") + "[" + c.origin + "]" + o.slice(i + 1, i + 3).join(""));
    });
  }
  Object.values(x).forEach(di);
};
for (const f of readdirSync("src/data/chu-de")) if (parseInt(f) >= tu) di(JSON.parse(readFileSync("src/data/chu-de/" + f, "utf8")));
for (const [c, d] of m) {
  if (d.size < 2) continue;
  const ds = [...d].sort((a, b) => b[1].size - a[1].size);
  console.log(c, ds.map(([p, s]) => `${p}(${s.size}) ${[...s].slice(0, 12).join(" ")}`).join("  ||  "));
}
