"use client";
// Đồng bộ tiến độ giữa các máy bằng mã, không cần tài khoản. Cùng cách làm với app HSK 4.
// Máy chủ: netlify/functions/dong-bo-han-ngu.mjs trong kho hsk4-app.
//
// - Bật ở Hồ sơ: máy tạo mã 16 ký tự và link ".../#dong-bo/<mã>". Mở link đó trên máy kia một lần là xong.
// - Tiến độ đổi thì vài giây sau tự gửi lên. Mở app hoặc quay lại app thì tự hỏi có bản mới hơn không.
// - Hai máy cùng học lúc mất mạng thì tự gộp (tronTienDo), không mất phần đã học.
import { useSyncExternalStore } from "react";
import { GOC } from "../goc";
import { khiSua, layTienDo, thayTienDo } from "../kho";
import { docTienDo, tronTienDo, type TienDo } from "../tien-do";

const API = "https://hsk4-app.netlify.app/api/dong-bo-han-ngu";
const WEB = "https://vanlinh98bn.github.io/han-ngu-moi-ngay";
const KHOA = "hnmn.dong-bo";
const CHU_MA = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // không có I, O, 0, 1 cho khỏi đọc nhầm
const MAU_MA = /^[A-HJ-NP-Z2-9]{16}$/;
const MAU_LINK = /^#dong-bo\/([A-Za-z0-9-]+)/;
const CHO_GUI = 4000;
const GIAN_CACH = 30_000;
const GIOI_HAN_KEEPALIVE = 60_000; // lúc đóng trang, trình duyệt chỉ gửi nốt được thân dưới 64 KB

/** `phien`: bản trên máy chủ mà máy này đang giữ. `ban`: còn thay đổi chưa gửi. */
type Noi = { ma: string; phien: number; ban: boolean; luc?: string };
type BanMayChu = { phien: number; capNhat?: string; duLieu?: { tienDo: string }; loi?: string };
export type DongBo = { noi: Noi | null; tt: "" | "gui" | "tai" | "loi" | "mat-mang"; bao: string };

let noi: Noi | null = null;
let kho: DongBo = { noi: null, tt: "", bao: "" };
const BAN_DAU = kho;
const nghe = new Set<() => void>();
let daBat = false, dangChay = false, suaKhiGui = false, lanGui = 0;
let hen: ReturnType<typeof setTimeout> | undefined;
let henBao: ReturnType<typeof setTimeout> | undefined;

const phat = (s: Partial<DongBo> = {}) => {
  kho = { ...kho, ...s, noi: noi && { ...noi } };
  nghe.forEach((f) => f());
};
export const useDongBo = () => useSyncExternalStore((f) => (nghe.add(f), () => void nghe.delete(f)), () => kho, () => BAN_DAU);
export function baoTin(bao: string) {
  clearTimeout(henBao);
  phat({ bao });
  henBao = setTimeout(() => phat({ bao: "" }), 7000);
}

function docNoi(): Noi | null {
  try {
    const v = JSON.parse(localStorage.getItem(KHOA) ?? "null");
    if (MAU_MA.test(v?.ma)) return { ma: v.ma, phien: Number(v.phien) || 0, ban: !!v.ban, luc: v.luc };
  } catch {}
  return null;
}
function luu() {
  try {
    if (noi) localStorage.setItem(KHOA, JSON.stringify(noi));
    else localStorage.removeItem(KHOA);
  } catch {}
  phat();
}
export const maDep = (ma: string) => ma.replace(/(.{4})(?=.)/g, "$1-");
const maGon = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, "");
/** Luôn trỏ về bản trên mạng, vì máy khác không mở được localhost. */
export const linkNoi = (ma: string) => `${GOC ? location.origin + GOC : WEB}/#dong-bo/${maDep(ma)}`;

/** Giữ mã trên thanh địa chỉ để "Thêm vào màn hình chính" (iPhone có kho lưu riêng) mở ra vẫn còn tiến độ. */
export function ganMaVaoDiaChi() {
  if (!daBat) return;
  const moi = noi ? `#dong-bo/${maDep(noi.ma)}` : "";
  if (moi ? location.hash === moi : !MAU_LINK.test(location.hash)) return;
  history.replaceState(history.state, "", location.pathname + location.search + moi);
}

async function goi(kieu: "GET" | "PUT", ma: string, phien = 0, giuKetNoi = false) {
  const body = kieu === "PUT" ? JSON.stringify({ phien, duLieu: { tienDo: JSON.stringify(layTienDo()) } }) : undefined;
  const r = await fetch(API, {
    method: kieu, body, cache: "no-store", headers: { "Content-Type": "application/json", "X-Ma-Dong-Bo": ma },
    keepalive: giuKetNoi && (body?.length ?? 0) < GIOI_HAN_KEEPALIVE,
  });
  return { so: r.status, ban: (await r.json().catch(() => ({}))) as BanMayChu };
}
/** Bản hỏng thì báo lỗi, không bao giờ ghi đè tiến độ trên máy bằng dữ liệu rỗng. */
function docBan(b: BanMayChu): TienDo {
  const d = docTienDo(JSON.parse(b.duLieu?.tienDo ?? "null"));
  if (!d) throw new Error("ban-hong");
  return d;
}
function apDung(d: TienDo, b: BanMayChu, ban: boolean) {
  thayTienDo(d);
  if (!noi) return;
  noi = { ...noi, phien: b.phien, ban, luc: b.capNhat };
  luu();
}
const ttLoi = (e: unknown) => (e instanceof TypeError ? "mat-mang" : "loi") as DongBo["tt"];

function henGui() {
  clearTimeout(hen);
  hen = setTimeout(() => void gui(), Math.max(CHO_GUI, lanGui + GIAN_CACH - Date.now()));
}
async function gui(giuKetNoi = false): Promise<void> {
  clearTimeout(hen);
  if (!noi?.ban) return;
  if (dangChay) return giuKetNoi ? undefined : henGui();
  dangChay = true;
  suaKhiGui = false;
  lanGui = Date.now();
  phat({ tt: "gui" });
  const ma = noi.ma;
  let gopLai = false;
  try {
    const { so, ban } = await goi("PUT", ma, noi.phien, giuKetNoi);
    if (noi?.ma !== ma) return phat({ tt: "" });
    if (so === 200) {
      noi = { ...noi, phien: ban.phien, luc: ban.capNhat, ban: suaKhiGui };
      luu();
      phat({ tt: "" });
      if (suaKhiGui) henGui();
    } else if (so === 409 && ban.phien > 0) {
      apDung(tronTienDo(layTienDo(), docBan(ban)), ban, true); // máy khác gửi trước: gộp rồi gửi lại
      gopLai = true;
    } else if (so === 409) {
      noi = { ...noi, phien: 0 };
      luu();
      gopLai = true;
    } else phat({ tt: "loi" });
  } catch (e) {
    phat({ tt: ttLoi(e) });
  } finally {
    dangChay = false;
  }
  if (gopLai) await gui();
}
/** Hỏi máy chủ có bản mới hơn không; máy này còn thay đổi thì gửi lên. */
export async function keo(): Promise<void> {
  if (!noi || dangChay) return;
  dangChay = true;
  phat({ tt: "tai" });
  const ma = noi.ma;
  try {
    const { so, ban } = await goi("GET", ma);
    if (noi?.ma !== ma) return phat({ tt: "" });
    if (so === 200) {
      if (ban.phien > noi.phien) apDung(noi.ban ? tronTienDo(layTienDo(), docBan(ban)) : docBan(ban), ban, noi.ban);
    } else if (so === 404) {
      noi = { ...noi, phien: 0, ban: true }; // máy chủ chưa có dữ liệu: gửi lại bản của máy này
      luu();
    } else return phat({ tt: "loi" });
    phat({ tt: "" });
  } catch (e) {
    return phat({ tt: ttLoi(e) });
  } finally {
    dangChay = false;
  }
  if (noi?.ban) await gui();
}

/** Bật trên máy này: tạo mã mới và gửi tiến độ hiện có lên. */
export async function batMoi() {
  const ma = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => CHU_MA[b % 32]).join("");
  phat({ tt: "gui" });
  try {
    const { so, ban } = await goi("PUT", ma);
    phat({ tt: "" });
    if (so !== 200) return baoTin(ban.loi ?? "Chưa bật được đồng bộ, thử lại sau.");
    noi = { ma, phien: ban.phien, ban: false, luc: ban.capNhat };
    luu();
    ganMaVaoDiaChi();
    baoTin("Đã bật đồng bộ. Gửi link sang máy kia rồi mở là học tiếp được.");
  } catch {
    phat({ tt: "" });
    baoTin("Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.");
  }
}
/** Nối máy này vào mã của máy khác. Máy này đã có tiến độ thì gộp chung, không mất gì. */
export async function noiVaoMa(nhap: string) {
  const ma = maGon(nhap);
  if (!MAU_MA.test(ma)) return baoTin("Mã đồng bộ gồm 16 chữ và số, ví dụ ABCD-EFGH-JKLM-NPQR.");
  if (noi?.ma === ma) return baoTin("Máy này đang dùng mã này rồi.");
  phat({ tt: "tai" });
  try {
    const { so, ban } = await goi("GET", ma);
    phat({ tt: "" });
    if (so === 404) return baoTin("Không tìm thấy mã này. Xem lại mã trên máy kia.");
    if (so !== 200) return baoTin(ban.loi ?? "Chưa nối được, thử lại sau.");
    const day = layTienDo();
    const coSan = Object.keys(day.bai).length + Object.keys(day.the).length + Object.keys(day.xp).length + day.danhSach.length > 0;
    const chung = tronTienDo(day, docBan(ban));
    noi = { ma, phien: 0, ban: false };
    apDung(chung, ban, coSan);
    ganMaVaoDiaChi();
    baoTin(coSan ? "Đã nối và gộp tiến độ của hai máy." : "Đã nối. Tiến độ trên máy này giờ giống máy kia.");
    void gui();
  } catch {
    phat({ tt: "" });
    baoTin("Chưa nối được. Kiểm tra mạng rồi thử lại.");
  }
}
export function tatDongBo() {
  clearTimeout(hen);
  noi = null;
  luu();
  ganMaVaoDiaChi();
  baoTin("Đã tắt đồng bộ trên máy này. Tiến độ vẫn còn nguyên.");
}

function moLink() {
  const ma = maGon(MAU_LINK.exec(location.hash)?.[1] ?? "");
  if (!ma || ma === noi?.ma) return false;
  history.replaceState(history.state, "", location.pathname + location.search);
  void noiVaoMa(ma);
  return true;
}
/** Gọi một lần khi app mở. */
export function khoiDongDongBo() {
  if (daBat) return;
  daBat = true;
  noi = docNoi();
  phat();
  khiSua(() => {
    if (!noi) return;
    suaKhiGui = true;
    if (!noi.ban) {
      noi = { ...noi, ban: true };
      luu();
    }
    henGui();
  });
  document.addEventListener("visibilitychange", () => void (document.visibilityState === "visible" ? keo() : gui(true)));
  window.addEventListener("pagehide", () => void gui(true));
  window.addEventListener("online", () => void keo());
  window.addEventListener("hashchange", () => void (moLink() || ganMaVaoDiaChi()));
  // Hai thẻ cùng mở: dùng chung một trạng thái nối.
  window.addEventListener("storage", (e) => {
    if (e.key !== KHOA) return;
    noi = docNoi();
    phat();
  });
  if (!moLink()) {
    ganMaVaoDiaChi();
    void keo();
  }
}

export function chuTrangThai({ noi: n, tt }: DongBo) {
  if (tt === "gui") return "Đang gửi tiến độ…";
  if (tt === "tai") return "Đang hỏi máy chủ…";
  if (tt === "mat-mang") return "Đang mất mạng. Tiến độ vẫn lưu trên máy này, có mạng sẽ tự gửi.";
  if (tt === "loi") return "Máy chủ đang lỗi. Tiến độ vẫn lưu trên máy này, app sẽ thử lại.";
  if (!n) return "";
  if (n.ban) return "Có thay đổi, sắp gửi lên.";
  return n.luc ? `Đã đồng bộ lúc ${new Date(n.luc).toLocaleString("vi-VN", { timeStyle: "short", dateStyle: "short" })}` : "Đã đồng bộ.";
}
