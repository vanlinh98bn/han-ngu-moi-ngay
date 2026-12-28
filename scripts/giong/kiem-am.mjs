// Soát trước khi tạo tiếng: mọi âm tiết trong app đều phải có trong bộ giọng.
import { amTiet, bienThanh3 } from "./doc-am.mjs";
import { napGiong } from "./bo-giong.mjs";
import { danhSach } from "./danh-sach.mjs";
const g = { nu: napGiong("nu"), nam: napGiong("nam") };
const thieu = new Map();
const bo = [];
for (const x of danhSach()) {
  const b = x.giong.slice(0, 2) === "nu" ? "nu" : "nam";
  const am = amTiet(x.zh);
  if (!am) { bo.push(x.zh); continue; }
  for (const a of b === "nu" ? bienThanh3(am) : am) if (!g[b].co(a)) thieu.set(`${b} ${a.am}${a.thanh}`, x.zh);
}
console.log("Âm thiếu:", [...thieu], "\nBỏ qua:", bo);
