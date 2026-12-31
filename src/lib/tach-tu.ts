// Tách câu tiếng Trung thành từ và tra nghĩa. Bản đóng gói (scripts/tu-dien.mjs) và app dùng chung.
/** [chữ, pinyin, nghĩa, bài có từ này hoặc 0, có file tiếng hay không] */
export type MucTu = [zh: string, py: string, vi: string, bai: string | 0, tieng: 0 | 1];
/** `tu` xếp từ hay gặp lên trước: thứ hạng cho biết nên tách theo từ nào khi có nhiều cách. */
export type BangTu = { tu: MucTu[]; cum: MucTu[] };
export type Tra = { dau: number; cuoi: number; tu: MucTu | null; cum: MucTu | null };

const DAI = 12;
const KHONG_CO = 14;
export const laHan = (c: string | undefined) => c !== undefined && /\p{Script=Han}/u.test(c);

export function lapBang({ tu, cum }: BangTu) {
  const hang = new Map(tu.map((t, i) => [t[0], { t, gia: 1 + Math.log(i + 1) }]));
  const cumTu = new Map(cum.map((c) => [c[0], c]));
  /** Cách tách có tổng giá thấp nhất: ít từ và toàn từ quen. */
  const tach = (s: string) => {
    const gia = [0];
    const lui = [0];
    for (let i = 1; i <= s.length; i++) {
      gia[i] = Infinity;
      for (let k = 1; k <= DAI && k <= i; k++) {
        const g = hang.get(s.slice(i - k, i))?.gia ?? (k === 1 ? KHONG_CO : Infinity);
        if (gia[i - k] + g < gia[i]) { gia[i] = gia[i - k] + g; lui[i] = k; }
      }
    }
    const kq: string[] = [];
    for (let i = s.length; i > 0; i -= lui[i]) kq.unshift(s.slice(i - lui[i], i));
    return kq;
  };
  /** Từ nằm ở vị trí `i` của `chu`, và cụm từ dài nhất trong bài học có chứa từ đó. */
  const tra = (chu: string, i: number): Tra | null => {
    if (!laHan(chu[i])) return null;
    let a = i;
    let b = i + 1;
    while (laHan(chu[a - 1])) a--;
    while (laHan(chu[b])) b++;
    let dau = a;
    let zh = "";
    for (const t of tach(chu.slice(a, b))) {
      zh = t;
      if (i < dau + t.length) break;
      dau += t.length;
    }
    const cuoi = dau + zh.length;
    let cum: MucTu | null = null;
    for (let x = Math.max(a, cuoi - DAI); x <= dau; x++)
      for (let y = Math.min(b, x + DAI); y >= cuoi; y--) {
        const c = y - x > zh.length ? cumTu.get(chu.slice(x, y)) : undefined;
        if (c && c[0].length > (cum?.[0].length ?? 0)) cum = c;
      }
    return { dau, cuoi, tu: hang.get(zh)?.t ?? null, cum };
  };
  return { tach, tra };
}
