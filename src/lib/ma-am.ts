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
 * File tiếng đã được đọc sẵn đúng nhịp nói chuyện (khoảng 4,2 âm mỗi giây), nên phát nguyên bản cho tiếng tự nhiên.
 * Chỉ khi bật "Đọc chậm" mới kéo giãn, từ lẻ kéo ít hơn vì vốn đã đọc chậm hơn câu.
 */
export function tocDoc(zh: string, cham: boolean) {
  if (!cham) return 1;
  return (loiDoc(zh).match(/\p{Script=Han}/gu)?.length ?? 0) <= 3 ? 0.8 : 0.7;
}
