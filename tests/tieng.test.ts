import assert from "node:assert/strict";
import { test } from "node:test";
// @ts-expect-error tập lệnh .mjs không có khai báo kiểu
import { canTieng, conThieu } from "../scripts/giong/can-tieng.mjs";

test("câu nào cũng có tiếng, và tiếng đọc đúng theo pinyin đang hiện", () => {
  const ds = canTieng();
  assert.ok(ds.length > 7000);
  assert.deepEqual(conThieu(ds).slice(0, 10).map((x: { zh: string }) => x.zh), []);
});
