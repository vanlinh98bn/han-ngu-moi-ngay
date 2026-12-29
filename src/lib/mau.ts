/** Bảng màu của app. Mỗi tên ứng với lớp `mau-…` trong globals.css, đặt ba biến:
 *  --m màu chính (chữ trắng đọc rõ), --d đậm (chữ, viền dưới nút), --n nhạt (nền). Xanh dương là màu chủ đạo. */
export const MAU = ["lam", "cam", "la", "hong", "tim", "ngoc", "do", "man"] as const;
export type Mau = (typeof MAU)[number];
export const lopMau = (m: Mau) => `mau-${m}`;
/** Tám cấp, mỗi cấp một màu, dùng thống nhất ở mọi trang. */
export const mauCap = (cap: number) => lopMau(MAU[(cap - 1) % 8]);
/** Sáu phần của một chủ đề. */
export const mauPhan = (phan: number) => lopMau((["lam", "cam", "hong", "tim", "ngoc", "la"] as const)[(phan - 1) % 6]);
/** Màu xoay vòng cho danh sách thẻ. */
export const mauVong = (i: number) => lopMau(MAU[((i % 8) + 8) % 8]);
export const HINH_PHAN = ["📚", "💬", "🎧", "😎", "🧩", "🏆"];
export const HINH_CAP = ["👋", "🍜", "🧳", "💼", "🎭", "🧠", "🔥", "👑"];
