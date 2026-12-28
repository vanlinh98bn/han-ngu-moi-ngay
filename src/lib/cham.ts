/** Bỏ dấu câu, khoảng trắng; coi 您 như 你 để không bắt lỗi mức lịch sự. */
export const chuanTrung = (s: string) =>
  s.normalize("NFKC").replace(/[\s\p{P}\p{S}]/gu, "").replace(/您/g, "你").replace(/一点儿/g, "一点").replace(/儿(?!子|女|童|媳|科)/g, "").toLowerCase();

export const dungTrung = (tra: string, chapNhan: string[]) => {
  const t = chuanTrung(tra);
  return t.length > 0 && chapNhan.some((c) => chuanTrung(c) === t);
};

/** Độ giống 0–1 theo dãy con chung dài nhất. */
export function doGiong(a: string, b: string) {
  const x = [...chuanTrung(a)];
  const y = [...chuanTrung(b)];
  if (!x.length || !y.length) return 0;
  let truoc = new Array(y.length + 1).fill(0);
  for (const cx of x) {
    const nay = [0];
    y.forEach((cy, j) => nay.push(cx === cy ? truoc[j] + 1 : Math.max(truoc[j + 1], nay[j])));
    truoc = nay;
  }
  return (2 * truoc[y.length]) / (x.length + y.length);
}

export type KetQuaSoSanh = { muc: "dung" | "gan" | "khac"; giong: number; mau: string };
export function soSanh(tra: string, chapNhan: string[]): KetQuaSoSanh {
  let tot = { giong: -1, mau: chapNhan[0] };
  for (const c of chapNhan) {
    const g = doGiong(tra, c);
    if (g > tot.giong) tot = { giong: g, mau: c };
  }
  const muc = dungTrung(tra, chapNhan) ? "dung" : tot.giong >= 0.72 ? "gan" : "khac";
  return { muc, ...tot };
}
export const coChuHan = (s: string) => /\p{Script=Han}/u.test(s);

export function tron<T>(ds: readonly T[], rnd: () => number = Math.random): T[] {
  const a = [...ds];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
