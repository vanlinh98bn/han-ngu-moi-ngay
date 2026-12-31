import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { laCauHoi, theCuaChang } from "../src/lib/bai-hoc";
import { BAI_CO_BAN, baiCoBanKe, CAP_CO_BAN, soanCoBan, soanOn, type BaiCoBan } from "../src/lib/co-ban";
import { RONG } from "../src/lib/tien-do";
// @ts-expect-error tập lệnh .mjs không có khai báo kiểu
import { docCoBan } from "../scripts/co-ban.mjs";

const doc = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const ds = JSON.parse(doc("src/data/co-ban.json")) as BaiCoBan[];
const ngau = (g: number) => () => ((g = (g * 1103515245 + 12345) % 2147483648) / 2147483648);

test("giao tiếp hằng ngày: 40 tình huống, câu dài dần theo chặng", () => {
  assert.deepEqual([BAI_CO_BAN.length, CAP_CO_BAN.length, ds.length], [40, 5, 40]);
  assert.deepEqual(docCoBan(doc("content/co-ban.txt")).loi, []);
  assert.ok(docCoBan(doc("content/co-ban.txt").replace("= 刚下班。", "= 我刚刚才从公司下班回到家里。")).loi.length > 0, "phải bắt được câu quá dài");
  const tb = CAP_CO_BAN.map((c) => { const z = ds.filter((b) => b.cap === c.so).flatMap((b) => b.cau.map((x) => x.zh.length)); return z.reduce((a, b) => a + b, 0) / z.length; });
  assert.ok(tb.every((x, i) => !i || x > tb[i - 1]), `độ dài trung bình ${tb}`);
});
test("giao tiếp hằng ngày: học cả câu, câu hỏi trả lời được, không bắt gõ", () => {
  for (let g = 1; g <= 30; g++) {
    const bo = [...ds.map((b, i) => [b.ma, soanCoBan(b, ds, ngau(g * 97 + i))] as const), ...CAP_CO_BAN.map((c) => [`ôn ${c.so}`, soanOn(ds.filter((b) => b.cap === c.so), ngau(g))] as const)];
    for (const [noi, buoc] of bo) {
      assert.ok(buoc.filter(laCauHoi).length >= 7 && buoc.length <= 20, `${noi}: ${buoc.length} bước`);
      for (const b of buoc) {
        assert.ok(b.k !== "go" && b.k !== "tu", noi);
        if (b.k === "chon") {
          assert.ok(b.luaChon.length === 3 && new Set(b.luaChon).size === 3 && b.luaChon[b.dapAn] === (b.trung ? b.zh : b.vi), `${noi}: ${b.luaChon}`);
          if (b.trung) assert.equal(b.pyChon?.[b.dapAn], b.py);
        }
        if (b.k === "xep") assert.ok(b.manh.length >= 3 && b.manh.length <= 6 && b.manh.length === b.pyManh?.length && [...b.manh.join("")].sort().join() === [...b.zh.replace(/\p{P}/gu, "")].sort().join(), `${noi}: ${b.zh} ${b.manh}`);
      }
    }
    for (const b of ds) assert.deepEqual(theCuaChang(soanCoBan(b, ds, ngau(g))).sort(), b.cau.map((t) => t.id).sort());
  }
});
test("giao tiếp hằng ngày: học xong bài 1 thì chuyển sang bài 2", () => {
  assert.equal(baiCoBanKe(RONG)?.ma, "c01");
  assert.equal(baiCoBanKe({ ...RONG, bai: { c01: { phan: { 1: 1 }, t: 1 } } })?.ma, "c02");
});
