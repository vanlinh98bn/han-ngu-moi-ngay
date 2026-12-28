import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { dungTai, laCauHoi, soanChang, soanNghe, soChang, theCuaChang, type Buoc } from "../src/lib/bai-hoc";
import { SO_HINH } from "../src/lib/hinh";
import { loiDoc, maAm } from "../src/lib/ma-am";
import { bacHoc, docTienDo, RONG, tronTienDo } from "../src/lib/tien-do";
import type { ChuDe } from "../src/lib/kieu";

const cd = readdirSync(new URL("../src/data/chu-de/", import.meta.url)).map((f) => JSON.parse(readFileSync(new URL(`../src/data/chu-de/${f}`, import.meta.url), "utf8")) as ChuDe);
const ngauNhien = (g: number) => () => ((g = (g * 1103515245 + 12345) % 2147483648) / 2147483648);
const boDau = (s: string) => s.replace(/（[^）]*）/g, "").replace(/[\s\p{P}\p{S}]/gu, "");

function soat(b: Buoc, noi: string) {
  if (b.k === "chon") {
    assert.ok(b.luaChon.length >= 2 && new Set(b.luaChon).size === b.luaChon.length, `${noi}: lựa chọn ${b.luaChon}`);
    assert.ok(b.dapAn >= 0 && b.dapAn < b.luaChon.length, `${noi}: đáp án`);
    assert.ok(b.luaChon.every((l) => l && l !== "undefined"), noi);
  }
  if (b.k === "xep") assert.equal([...b.manh.join("")].sort().join(""), [...boDau(b.zh)].sort().join(""), `${noi}: mảnh ghép thiếu chữ, ${b.zh}`);
  if (b.k === "ghep") assert.ok(b.cap.length >= 4 && new Set(b.cap.map((c) => c.vi)).size === b.cap.length, `${noi}: nghĩa trùng`);
  if (b.k === "dungsai") assert.equal(b.dung, b.hien === b.vi, noi);
}
for (const c of cd)
  test(`chặng học của chủ đề ${c.ma}`, () => {
    for (let g = 1; g <= 3; g++) {
      const the: string[] = [];
      for (let p = 1; p <= 5; p++)
        for (let k = 1; k <= soChang(p); k++) {
          const ds = soanChang(c, p, k, ngauNhien(g * 100 + p * 10 + k));
          assert.ok(ds.filter(laCauHoi).length >= 4, `phần ${p} chặng ${k} chỉ có ${ds.filter(laCauHoi).length} câu hỏi`);
          ds.forEach((b) => soat(b, `${c.ma} phần ${p} chặng ${k}`));
          the.push(...theCuaChang(ds));
          if (p === 3) assert.equal(Math.max(...ds.map((b) => (b.k === "thoai" ? b.den : 0))), c.hoiThoai[k - 1].luot.length);
        }
      assert.deepEqual(the.sort(), [...c.tuVung, ...c.mauCau].map((x) => x.id).sort(), "mọi từ và mẫu câu đều được dạy");
      const n = soanNghe(c, ngauNhien(g));
      assert.ok(n.length >= 9, `luyện tai chỉ có ${n.length} câu`);
      n.forEach((b) => soat(b, `${c.ma} luyện tai`));
    }
  });
test("tên file tiếng không trùng nhau, bỏ lời dẫn trong ngoặc", () => {
  const m = new Map<string, string>();
  for (const z of cd.flatMap((c) => [...c.tuVung.flatMap((t) => [t.zh, t.vd.zh]), ...c.mauCau.map((x) => x.zh), ...c.hoiThoai.flatMap((h) => h.luot.map((l) => l.zh)), ...Object.values(c.thucChien.nut).flatMap((n) => [n.zh, ...n.chon.map((x) => x.zh)])])) {
    const k = maAm(z);
    assert.ok(!m.has(k) || m.get(k) === loiDoc(z), z);
    m.set(k, loiDoc(z));
  }
  assert.equal(loiDoc("（笑）好啊。"), "好啊。");
  assert.equal(SO_HINH, 80);
});
test("nghe rồi gõ: không bắt lỗi chữ đồng âm", () => {
  assert.ok(dungTai("她高兴的走了", "他高兴地走了。"));
  assert.ok(!dungTai("他走了", "他高兴地走了。"));
});
test("tiến độ cũ mở được, điểm và chặng trộn không mất", () => {
  const cu = docTienDo({ v: 1, hoSo: { ten: "A", t: 1 }, bai: { "01": { phan: { 1: 5 }, t: 5 } } })!;
  assert.equal(cu.hoSo.tuDoc, true);
  const b = { ...RONG, xp: { "2026-01-01": 30 }, kyLuc: { chop: 90 }, bai: { "01": { phan: {}, chang: { "2-1": 7 }, t: 7 } } };
  const t = tronTienDo({ ...cu, xp: { "2026-01-01": 50 } }, b);
  assert.deepEqual([t.xp["2026-01-01"], t.kyLuc.chop, t.bai["01"].chang?.["2-1"], t.bai["01"].phan[1]], [50, 90, 7, 5]);
  assert.deepEqual([bacHoc(0), bacHoc(200), bacHoc(1e6)], [0, 1, 6]);
});
