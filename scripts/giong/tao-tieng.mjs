// npm run tieng                     xuất câu còn thiếu hoặc đã đổi pinyin ra .giong/kho/cau.json
// npm run tieng -- het              xuất mọi câu để đọc lại từ đầu (đổi giọng, đổi nhịp)
// npm run tieng -- nhap <thư mục>   nhận file tiếng tải về từ kho tao-tieng, ghi vào public/am
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { GOC, KHO } from "./bo-giong.mjs";
import { BANG, canTieng, conThieu, dau, duong } from "./can-tieng.mjs";

const [lenh, ...nguon] = process.argv.slice(2);
const ds = canTieng();
if (lenh === "nhap") {
  const bang = existsSync(BANG) ? JSON.parse(readFileSync(BANG, "utf8")) : {};
  const theo = new Map(ds.map((x) => [x.m, x]));
  let n = 0;
  for (const g of nguon) for (const f of readdirSync(g, { recursive: true })) {
    const m = path.basename(f, ".mp3");
    if (!f.endsWith(".mp3") || !theo.has(m)) continue;
    mkdirSync(path.dirname(duong(m)), { recursive: true });
    copyFileSync(path.join(g, f), duong(m));
    bang[m] = dau(theo.get(m).am);
    n++;
  }
  // Câu đã bỏ khỏi bài học thì bỏ luôn file tiếng.
  let bo = 0;
  const am = path.join(GOC, "public/am");
  for (const d of readdirSync(am)) for (const f of readdirSync(path.join(am, d))) if (!theo.has(f.slice(0, -4))) { rmSync(path.join(am, d, f)); bo++; }
  for (const m of Object.keys(bang)) if (!theo.has(m)) delete bang[m];
  writeFileSync(BANG, `{\n${Object.entries(bang).sort().map(([a, b]) => `"${a}":"${b}"`).join(",\n")}\n}\n`);
  console.log(`Nhận ${n} file, bỏ ${bo} file thừa, còn thiếu ${conThieu(ds).length}.`);
} else {
  const thieu = lenh === "het" ? ds : conThieu(ds);
  writeFileSync(path.join(KHO, "kho/cau.json"), `[\n${thieu.map((x) => JSON.stringify([x.m, x.giong, x.am, x.zh, x.goc, x.noi])).join(",\n")}\n]\n`);
  console.log(`Cần ${ds.length} câu, phải tạo ${thieu.length}. Đã ghi .giong/kho/cau.json.`);
}
