import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { lapBang, type BangTu } from "../src/lib/tach-tu";
import { tocDoc } from "../src/lib/ma-am";

const bang = JSON.parse(readFileSync("src/data/tu-dien.json", "utf8")) as BangTu;
const { tach, tra } = lapBang(bang);

test("tra từ: mọi chữ Hán trong app đều có pinyin và nghĩa", () => {
  const co = new Set(bang.tu.map((t) => t[0]));
  const doan = new Set<string>();
  const di = (x: unknown) => { if (typeof x === "string") for (const m of x.match(/\p{Script=Han}+/gu) ?? []) doan.add(m); else if (x && typeof x === "object") Object.values(x).forEach(di); };
  for (const f of readdirSync("src/data/chu-de")) di(JSON.parse(readFileSync(`src/data/chu-de/${f}`, "utf8")));
  di(JSON.parse(readFileSync("src/data/chi-muc.json", "utf8")));
  di(["每日汉语", "词汇", "句型", "对话", "口语", "语法", "练习"]);
  const thieu = new Set([...doan].flatMap(tach).filter((t) => !co.has(t)));
  assert.deepEqual([...thieu], []);
  for (const [zh, py, vi] of [...bang.tu, ...bang.cum]) assert.ok(py && vi && !vi.includes("|"), zh);
});
test("tra từ: tách theo nghĩa, không cắt ngang từ và tên người", () => {
  assert.deepEqual(tach("你也是小林的朋友吧"), ["你", "也", "是", "小林", "的", "朋友", "吧"]);
  assert.deepEqual(tach("阿玲知道"), ["阿玲", "知道"]);
  const c = "请问，您怎么称呼？";
  const k = tra(c, c.indexOf("呼"))!;
  assert.equal(c.slice(k.dau, k.cuoi), "称呼");
  assert.equal(k.cum?.[0], "怎么称呼");
  assert.equal(tra(c, 2), null);
});
test("giọng đọc: câu nhanh hơn từ lẻ, đọc chậm thì dưới tốc độ gốc", () => {
  assert.ok(tocDoc("我要一个中杯拿铁，热的。", false) > tocDoc("中杯", false));
  assert.ok(tocDoc("中杯", true) < 1);
});
