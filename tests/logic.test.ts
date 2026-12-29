import { test } from "node:test";
import assert from "node:assert/strict";
import { dungTrung, soSanh } from "../src/lib/cham";
import { chamThe, theMoi } from "../src/lib/on-tap";
import { denHan, docTienDo, RONG, trangThai, tronTienDo, type TienDo } from "../src/lib/tien-do";

test("chấm: bỏ qua dấu câu, 您/你 và 儿", () => {
  assert.ok(dungTrung("你贵姓", ["您贵姓？"]));
  assert.ok(dungTrung("便宜一点吧！", ["便宜一点儿吧。"]));
  assert.ok(!dungTrung("", ["好"]));
  assert.ok(!dungTrung("我不去", ["我去"]));
});
test("chấm: câu gần đúng không bị coi là đúng", () => {
  assert.equal(soSanh("我把手机忘在车了", ["我把手机忘在车上了"]).muc, "gan");
  assert.equal(soSanh("今天天气很好", ["我把手机忘在车上了"]).muc, "khac");
});
test("lịch ôn: nhớ thì hẹn xa dần, quên thì gặp lại ngay", () => {
  let t = theMoi("2026-01-01", 1);
  assert.equal(t.den, "2026-01-02");
  t = chamThe(t, "roi", "2026-01-02", 2);
  const xa1 = t.den;
  t = chamThe(t, "roi", xa1, 3);
  assert.ok(Date.parse(t.den) - Date.parse(xa1) > Date.parse(xa1) - Date.parse("2026-01-02"));
  const quen = chamThe(t, "chua", t.den, 4);
  assert.ok(quen.muc < t.muc && quen.den <= t.den);
});
test("đến hạn: bỏ thẻ đã thuộc, thêm thẻ đánh dấu cần ôn", () => {
  const d: TienDo = { ...RONG, the: { a: { ...theMoi("2026-01-01", 1) }, b: { ...theMoi("2026-01-01", 1) }, c: { muc: 5, den: "2027-01-01", lan: 3, t: 1 } }, tu: { b: { thuoc: true, t: 1 }, c: { canOn: true, t: 1 } } };
  assert.deepEqual(denHan(d, "2026-01-05").sort(), ["a", "c"]);
});
test("trộn hai máy: giữ mọi phần đã học và điểm cao nhất, đổi chiều vẫn vậy", () => {
  const a: TienDo = { ...RONG, bai: { "01": { phan: { 1: 5 }, diem: 80, t: 5 } }, ngay: { "2026-01-01": 100 } };
  const b: TienDo = { ...RONG, bai: { "01": { phan: { 2: 9 }, diem: 60, t: 9 }, "02": { phan: { 1: 3 }, t: 3 } }, ngay: { "2026-01-01": 300 } };
  for (const r of [tronTienDo(a, b), tronTienDo(b, a)]) {
    assert.deepEqual(Object.keys(r.bai["01"].phan), ["1", "2"]);
    assert.equal(r.bai["01"].diem, 80);
    assert.ok(r.bai["02"]);
    assert.equal(r.ngay["2026-01-01"], 300);
  }
});
test("đọc file sao lưu hỏng thì từ chối", () => {
  assert.equal(docTienDo(null), null);
  assert.equal(docTienDo({ v: 2 }), null);
  assert.deepEqual(docTienDo({ v: 1 })?.bai, {});
});

test("học xong một chặng thì chủ đề đã là đang học, dù chưa xong phần nào", () => {
  assert.equal(trangThai({ ...RONG, bai: { "05": { phan: {}, chang: { "1-1": 1 }, t: 1 } } }, "05"), "dang");
  assert.equal(trangThai(RONG, "05"), "chua");
});
