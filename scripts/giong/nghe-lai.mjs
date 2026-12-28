// Máy nghe lại: nhận dạng một mẫu ngẫu nhiên các file đã tạo rồi so âm với câu gốc.
// Dùng: node scripts/giong/nghe-lai.mjs <số câu> <từ bài> <đến bài>
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { pinyin } from "pinyin-pro";
import { can, GOC, KHO } from "./bo-giong.mjs";
import { danhSach } from "./danh-sach.mjs";
const s = can("sherpa-onnx-node");
const { MPEGDecoder } = await import(`file:///${KHO.replace(/\\/g, "/")}/node_modules/mpg123-decoder/index.js`);
const [so = 30, tu = 1, den = 80] = process.argv.slice(2).map(Number);
const d = `${KHO}/sherpa-onnx-paraformer-zh-small-2024-03-09`;
const asr = new s.OfflineRecognizer({ featConfig: { sampleRate: 16000, featureDim: 80 }, modelConfig: { paraformer: { model: `${d}/model.int8.onnx` }, tokens: `${d}/tokens.txt`, numThreads: 2 } });
const giai = new MPEGDecoder();
await giai.ready;
const am = (z) => pinyin(z.replace(/[^\p{Script=Han}]/gu, ""), { toneType: "none", type: "array" });
const xa = (a, b) => {
  let t = b.map((_, i) => i + 1);
  t.unshift(0);
  a.forEach((x, i) => { const n = [i + 1]; b.forEach((y, j) => n.push(Math.min(t[j + 1] + 1, n[j] + 1, t[j] + (x === y ? 0 : 1)))); t = n; });
  return t[b.length];
};
const co = danhSach(tu, den).map((x) => ({ ...x, f: path.join(GOC, "public/am", x.m.slice(-2), `${x.m}.mp3`) })).filter((x) => existsSync(x.f));
const mau = co.sort(() => Math.random() - 0.5).slice(0, so);
const tong = {};
for (const x of mau) {
  await giai.reset();
  const r = giai.decode(readFileSync(x.f));
  const st = asr.createStream();
  st.acceptWaveform({ samples: r.channelData[0], sampleRate: r.sampleRate });
  asr.decode(st);
  const nghe = asr.getResult(st).text;
  const a = am(x.zh);
  const lech = xa(a, am(nghe));
  const t = (tong[x.giong] ??= { cau: 0, am: 0, lech: 0, giay: 0 });
  t.cau++; t.am += a.length; t.lech += lech; t.giay += r.samplesDecoded / r.sampleRate;
  if (lech) console.log(`${x.giong} lệch ${lech}/${a.length}: ${x.zh} → ${nghe}`);
}
for (const [g, t] of Object.entries(tong)) console.log(`${g}: ${t.cau} câu, đúng ${(100 - (t.lech / t.am) * 100).toFixed(1)}% âm tiết, ${(t.am / t.giay).toFixed(1)} chữ/giây`);
