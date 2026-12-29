/** Báo cho khung app biết có việc hỏng mà người học cần biết: không tải được bài, hoặc máy không lưu được tiến độ. */
export type LoiApp = "tai" | "luu";
export const TEN_SU_KIEN = "hnmn-loi";
export const baoLoi = (loi: LoiApp) => window.dispatchEvent(new CustomEvent<LoiApp>(TEN_SU_KIEN, { detail: loi }));
