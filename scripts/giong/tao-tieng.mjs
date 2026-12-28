// Tạo file tiếng còn thiếu vào public/am. Dừng lúc nào cũng được, chạy lại sẽ làm tiếp.
// Dùng: npm run tieng [-- <từ bài> <đến bài> <số câu tối đa>]
import { existsSync, mkdirSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";
import { amTiet, bienThanh3 } from "./doc-am.mjs";
import { can, GOC, napGiong } from "./bo-giong.mjs";
import { danhSach } from "./danh-sach.mjs";

const { createMp3Encoder } = can("wasm-media-encoders");
const [tu = 1, den = 80, toiDa = Infinity] = process.argv.slice(2).map(Number);
// cao: đổi cao độ để hai người cùng giới nghe khác nhau; toc: đọc chậm hơn nói thường một chút cho người học.
const KIEU = { nu: { bo: "nu", cao: 1, toc: 0.94 }, nu2: { bo: "nu", cao: 1.09, toc: 0.92 }, nam: { bo: "nam", cao: 1, toc: 0.92 }, nam2: { bo: "nam", cao: 0.92, toc: 0.96 } };
const duong = (m) => path.join(GOC, "public/am", m.slice(-2), `${m}.mp3`);

function chinh(x, cao) {
  let s = x;
  if (cao !== 1) {
    s = new Float32Array(Math.floor(x.length / cao));
    for (let i = 0; i < s.length; i++) {
      const p = i * cao;
      const k = Math.floor(p);
      s[i] = x[k] + (p - k) * ((x[k + 1] ?? 0) - x[k]);
    }
  }
  // Cắt khoảng lặng hai đầu, đưa mọi câu về cùng độ to.
  const nguong = 0.012;
  let a = 0;
  let b = s.length - 1;
  while (a < b && Math.abs(s[a]) < nguong) a++;
  while (b > a && Math.abs(s[b]) < nguong) b--;
  s = s.slice(Math.max(0, a - 1100), Math.min(s.length, b + 2600));
  let nang = 0;
  let n = 0;
  let dinh = 0;
  for (const v of s) {
    dinh = Math.max(dinh, Math.abs(v));
    if (Math.abs(v) > 0.02) { nang += v * v; n++; }
  }
  const he = Math.min(0.13 / Math.sqrt(nang / Math.max(1, n)), 0.95 / dinh);
  return s.map((v) => v * he);
}
const ds = danhSach(tu, den);
// CHIA=0/2 và CHIA=1/2: hai tiến trình chạy song song, mỗi bên làm một nửa.
const [phan, soPhan] = (process.env.CHIA ?? "0/1").split("/").map(Number);
const thieu = ds.filter((x, i) => i % soPhan === phan && !existsSync(duong(x.m)));
console.log(`Cần ${ds.length} câu, còn thiếu ${thieu.length}.`);
const bo = {};
const ma = await createMp3Encoder();
const t0 = Date.now();
let xong = 0;
let giay = 0;
const bo_qua = [];
for (const x of thieu.slice(0, toiDa)) {
  const k = KIEU[x.giong];
  const am = amTiet(x.zh);
  if (!am) { bo_qua.push(x.zh); continue; }
  bo[k.bo] ??= napGiong(k.bo);
  const s = chinh(bo[k.bo].doc(k.bo === "nu" ? bienThanh3(am) : am, k.toc / k.cao), k.cao);
  ma.configure({ sampleRate: bo[k.bo].hz, channels: 1, bitrate: 32 });
  const f = duong(x.m);
  mkdirSync(path.dirname(f), { recursive: true });
  const ra = Buffer.concat([Buffer.from(ma.encode([s])), Buffer.from(ma.finalize())]);
  writeFileSync(`${f}.tam`, ra);
  renameSync(`${f}.tam`, f);
  giay += s.length / bo[k.bo].hz;
  if (++xong % 50 === 0) console.log(`bài ${x.bai}: ${xong}/${thieu.length}, ${Math.round((Date.now() - t0) / 60000)} phút, còn khoảng ${Math.round(((Date.now() - t0) / xong) * (thieu.length - xong) / 60000)} phút`);
}
console.log(`Xong ${xong} file, ${giay.toFixed(0)} giây tiếng, mất ${((Date.now() - t0) / 1000).toFixed(0)} giây.${bo_qua.length ? ` Bỏ qua ${bo_qua.length} câu có tiếng nước ngoài: ${bo_qua.join(" / ")}` : ""}`);
