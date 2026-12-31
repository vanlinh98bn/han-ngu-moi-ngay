/** Phần chữ thật sự được đọc: bỏ lời dẫn trong ngoặc, dấu ngoặc kép và khoảng trắng thừa. */
export const loiDoc = (zh: string) => zh.replace(/（[^）]*）|\([^)]*\)/g, "").replace(/["“”‘’《》「」]/g, "").replace(/\s+/g, " ").trim();

/** Tên file tiếng suy ra từ chính câu chữ, nên không cần bảng tra. Tập lệnh tạo tiếng dùng chung hàm này. */
export function maAm(zh: string) {
  let a = 0xdeadbeef;
  let b = 0x41c6ce57;
  for (const c of loiDoc(zh)) {
    const n = c.codePointAt(0)!;
    a = Math.imul(a ^ n, 2654435761);
    b = Math.imul(b ^ n, 1597334677);
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36).padStart(11, "0");
}
export const duongAm = (zh: string) => {
  const m = maAm(zh);
  return `/am/${m.slice(-2)}/${m}.mp3`;
};
/**
 * File tiếng được đọc khoảng 3,3 âm tiết mỗi giây, nghe ề à; người bản xứ nói chuyện nhanh hơn nhiều.
 * Tua nhanh mà giữ nguyên độ cao giọng: câu 1,3 lần, từ lẻ 1,1 lần để còn nghe rõ thanh điệu.
 */
export function tocDoc(zh: string, cham: boolean) {
  if (cham) return 0.85;
  return (loiDoc(zh).match(/\p{Script=Han}/gu)?.length ?? 0) <= 3 ? 1.1 : 1.3;
}
