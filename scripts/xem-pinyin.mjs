// Liệt kê cách đọc của từng chữ kèm ngữ cảnh để soát chữ đa âm.
// node scripts/xem-pinyin.mjs 得 倒 [--tu 31]
import { readdirSync, readFileSync } from "node:fs";
import { mangPhienAm, napPinyin } from "./phien-am.mjs";
napPinyin(JSON.parse(readFileSync("content/pinyin-sua.json", "utf8")));
const a = process.argv.slice(2);
const k = a.indexOf("--tu");
const tu = k < 0 ? 1 : Number(a.splice(k, 2)[1]);
const m = {};
for (const f of readdirSync("content/chu-de")) {
  if (parseInt(f) < tu) continue;
  for (const s of readFileSync("content/chu-de/" + f, "utf8").match(/[\u4e00-\u9fff，。！？、；：“”]+/g) ?? []) {
    if (!a.some((x) => s.includes(x))) continue;
    const ds = mangPhienAm(s);
    ds.forEach((x, i) => {
      if (!a.includes(x.origin)) return;
      const o = ds.map((y) => y.origin);
      (m[x.origin + " " + x.pinyin] ??= new Set()).add(o.slice(Math.max(0, i - 2), i).join("") + "[" + x.origin + "]" + o.slice(i + 1, i + 3).join(""));
    });
  }
}
for (const key of Object.keys(m).sort()) console.log(`${key} (${m[key].size}): ${[...m[key]].join(" ")}`);
