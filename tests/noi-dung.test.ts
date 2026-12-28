import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { dungTrung } from "../src/lib/cham";
import { LoaiDu } from "./loai";
import type { ChuDe } from "../src/lib/kieu";

const doc = <T,>(f: string) => JSON.parse(readFileSync(new URL(`../src/data/${f}`, import.meta.url), "utf8")) as T;
const chiMuc = doc<{ cap: { ma: string[] }[]; chuDe: { ma: string }[] }>("chi-muc.json");
const cd = readdirSync(new URL("../src/data/chu-de/", import.meta.url)).map((f) => doc<ChuDe>(`chu-de/${f}`));

test("khung 8 cấp, 80 mã chủ đề không trùng", () => {
  assert.equal(chiMuc.cap.length, 8);
  assert.equal(new Set(chiMuc.cap.flatMap((c) => c.ma)).size, 80);
  assert.equal(chiMuc.chuDe.length, cd.length);
});
for (const c of cd)
  test(`chủ đề ${c.ma} đủ nội dung`, () => {
    assert.ok(c.tuVung.length >= 15 && c.mauCau.length >= 10 && c.hoiThoai.length >= 2 && c.khauNgu.length >= 3 && c.nguPhap.length >= 3 && c.baiTap.length >= 10);
    for (const h of c.hoiThoai) assert.ok(h.luot.length >= 8 && h.luot.length <= 12, `hội thoại ${h.luot.length} lượt`);
    assert.deepEqual(LoaiDu.filter((l) => !c.baiTap.some((b) => b.loai === l)), []);
    for (const b of c.baiTap) {
      if ("luaChon" in b) assert.ok(b.dapAn >= 0 && new Set(b.luaChon).size === b.luaChon.length, b.id);
      if (b.loai === "xep") assert.ok(dungTrung([...b.manh].sort((x, y) => b.chapNhan[0].indexOf(x) - b.chapNhan[0].indexOf(y)).join(""), b.chapNhan) || [...b.manh.join("")].sort().join("") === [...b.chapNhan[0]].sort().join(""), b.id);
    }
    // Mọi nhánh đi được tới một kết thúc, mọi kết thúc đều mở được.
    const toi = new Set<string>();
    const di = (n: string, sau: number): void => {
      assert.ok(sau < 12, `lặp ở ${n}`);
      if (c.thucChien.ketThuc[n]) return void toi.add(n);
      assert.ok(c.thucChien.nut[n], `thiếu nút ${n}`);
      c.thucChien.nut[n].chon.forEach((x) => di(x.toi, sau + 1));
    };
    di("n1", 0);
    assert.deepEqual([...toi].sort(), Object.keys(c.thucChien.ketThuc).sort());
  });
test("từ vựng không lặp giữa các chủ đề", () => {
  const tu = cd.flatMap((c) => c.tuVung.map((t) => t.zh));
  assert.deepEqual(tu.filter((t, i) => tu.indexOf(t) !== i), []);
});
