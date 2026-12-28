export const chuoiNgay = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const homNay = () => chuoiNgay(new Date());
export function congNgay(ngay: string, n: number) {
  const [y, m, d] = ngay.split("-").map(Number);
  return chuoiNgay(new Date(y, m - 1, d + n));
}
/** Chuỗi ngày liên tục; hôm nay chưa học thì vẫn giữ chuỗi tính đến hôm qua. */
export function chuoiLienTuc(coHoc: (ngay: string) => boolean, nay: string) {
  let d = coHoc(nay) ? nay : congNgay(nay, -1);
  let n = 0;
  while (coHoc(d)) {
    n++;
    d = congNgay(d, -1);
  }
  return n;
}
/** Thứ Hai của tuần chứa ngày này. */
export function dauTuan(ngay: string) {
  const [y, m, d] = ngay.split("-").map(Number);
  const thu = (new Date(y, m - 1, d).getDay() + 6) % 7;
  return congNgay(ngay, -thu);
}
