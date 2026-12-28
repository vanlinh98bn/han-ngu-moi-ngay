// Ba tiếng báo ngắn (đúng, sai, xong bài) vào public/bao.
import { mkdirSync, writeFileSync } from "node:fs";
import { can, GOC } from "./bo-giong.mjs";
const HZ = 22050;
const ma = await can("wasm-media-encoders").createMp3Encoder();
mkdirSync(`${GOC}/public/bao`, { recursive: true });
for (const [ten, not] of Object.entries({ dung: [660, 880], sai: [233, 185], xong: [523, 659, 784, 1047] })) {
  const s = new Float32Array(Math.round(HZ * (not.length * 0.1 + 0.3)));
  not.forEach((f, k) => {
    const d = Math.round(k * 0.1 * HZ);
    for (let i = 0; i < 0.35 * HZ && d + i < s.length; i++) {
      const t = i / HZ;
      s[d + i] += 0.16 * Math.min(1, t / 0.01) * Math.exp(-t * 11) * (Math.sin(2 * Math.PI * f * t) + 0.25 * Math.sin(4 * Math.PI * f * t));
    }
  });
  ma.configure({ sampleRate: HZ, channels: 1, bitrate: 48 });
  writeFileSync(`${GOC}/public/bao/${ten}.mp3`, Buffer.concat([Buffer.from(ma.encode([s])), Buffer.from(ma.finalize())]));
}
