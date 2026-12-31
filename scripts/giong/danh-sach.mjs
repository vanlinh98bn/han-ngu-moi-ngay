// Danh sách câu cần có tiếng, kèm giọng đọc. Lời đàn ông dùng giọng nam; hai người cùng giới thì người thứ hai đổi chất giọng.
import { readdirSync, readFileSync } from "node:fs";
import { loiDoc, maAm } from "../../src/lib/ma-am.ts";
import { GOC } from "./bo-giong.mjs";

const NAM = /阿明|大伟|小刘|刘哥|卢卡斯|小周|老周|小王|小林|小孙|小北|小宇|陈浩|高远|大爷|老先生|先生|师傅|爸|叔|哥|林总|赵总|李总|张总|陈老板|老板(?!娘)|快递员|警察|理发师|白导|房东|中介|店主|小男孩|陌生|经理|保安|bác trai|(?<!\p{L})(?:ông|anh|chú) |chàng trai|bạn trai|đàn ông/u;
const NU = /阿玲|周敏|小鹿|小雨|小玲|小青|小楠|安安|妈|姐|姨|娘|太太|奶奶|姑|妹|大妈|老师|客服|(?<!\p{L})(?:cô|bà|chị) |bạn gái/u;
export const laNam = (ten) => {
  const chinh = ten.split(",")[0];
  return NAM.test(chinh) && !NU.test(chinh) ? true : NU.test(chinh) ? false : NAM.test(ten) && !NU.test(ten);
};
export function danhSach(tuBai = 1, denBai = 80) {
  const kq = new Map();
  const them = (zh, giong, bai) => {
    const l = loiDoc(zh);
    const m = maAm(zh);
    if (l && !kq.has(m)) kq.set(m, { m, zh: l, giong, bai });
  };
  for (const f of readdirSync(`${GOC}/src/data/chu-de`).sort()) {
    const n = Number(f.slice(0, 2));
    if (n < tuBai || n > denBai) continue;
    const c = JSON.parse(readFileSync(`${GOC}/src/data/chu-de/${f}`, "utf8"));
    for (const h of c.hoiThoai) {
      const a = laNam(h.nhanVat.A);
      const b = laNam(h.nhanVat.B);
      const g = { A: a ? "nam" : "nu", B: a === b ? (b ? "nam2" : "nu2") : b ? "nam" : "nu" };
      h.luot.forEach((l) => them(l.zh, g[l.vai], n));
    }
    for (const t of c.tuVung) { them(t.zh, "nu", n); them(t.vd.zh, "nu", n); }
    for (const m of c.mauCau) them(m.zh, "nu", n);
    for (const k of c.khauNgu) for (const x of k.cach) them(x.zh, "nu", n);
    for (const g of c.nguPhap) { for (const v of g.viDu) them(v.zh, "nu", n); for (const l of g.loiSai) them(l.dung, "nu", n); }
    const app = laNam(c.thucChien.vaiApp) ? "nam" : "nu2";
    for (const x of Object.values(c.thucChien.nut)) { them(x.zh, app, n); x.chon.forEach((y) => them(y.zh, "nu", n)); }
  }
  // Câu cơ bản: câu nên thuộc và lời người học (B) giọng nữ, người kia (A) giọng nam.
  if (tuBai === 1 && denBai === 80)
    for (const b of JSON.parse(readFileSync(`${GOC}/src/data/co-ban.json`, "utf8"))) {
      for (const x of b.cau) them(x.zh, "nu", b.ma);
      for (const l of b.thoai.luot) them(l.zh, l.vai === "A" ? "nam" : "nu", b.ma);
    }
  return [...kq.values()];
}
