// Đóng gói content/ thành src/data/. Dùng: npm run noi-dung [-- 01 02 …] (có số thì chỉ kiểm tra các bài đó).
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { docChuDe, docDanhMuc } from "./doc-noi-dung.mjs";
import { catManh, docCoBan, mucLuc } from "./co-ban.mjs";
import { napPinyin } from "./phien-am.mjs";
import { lamTuDien } from "./tu-dien.mjs";
import { lapBang } from "../src/lib/tach-tu.ts";

const goc = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const doc = (p) => readFileSync(path.join(goc, p), "utf8");
napPinyin(JSON.parse(doc("content/pinyin-sua.json")));
const cap = docDanhMuc(doc("content/danh-muc.txt"));
const chi = process.argv.slice(2);
const kq = [];
let soLoi = 0;
const thieu = [];
for (const c of cap)
  for (const t of c.chuDe) {
    const f = `content/chu-de/${t.ma}.txt`;
    if (!existsSync(path.join(goc, f))) {
      thieu.push(t.ma);
      continue;
    }
    const { cd, loi, canhBao } = docChuDe(t.ma, doc(f));
    Object.assign(cd, { cap: c.so, tenViet: t.tenViet, tenTrung: t.tenTrung });
    kq.push(cd);
    if (chi.length && !chi.includes(t.ma)) continue;
    soLoi += loi.length;
    for (const l of loi) console.log(`LỖI  ${t.ma}: ${l}`);
    for (const l of canhBao) console.log(`nhắc ${t.ma}: ${l}`);
  }
// Trùng lặp giữa các chủ đề
const trung = (ten, lay) => {
  const co = new Map();
  for (const cd of kq)
    for (const x of lay(cd)) {
      if (co.has(x) && (!chi.length || chi.includes(cd.ma))) console.log(`TRÙNG ${ten}: "${x}" ở ${co.get(x)} và ${cd.ma}`);
      else if (!co.has(x)) co.set(x, cd.ma);
    }
};
trung("từ", (c) => c.tuVung.map((t) => t.zh));
trung("mẫu câu", (c) => c.mauCau.map((t) => t.zh));
trung("lời thoại", (c) => c.hoiThoai.flatMap((h) => h.luot.map((l) => l.zh)).filter((z) => z.length > 8));
trung("ngữ pháp", (c) => c.nguPhap.map((g) => g.cauTruc));

const coBan = docCoBan(doc("content/co-ban.txt"));
soLoi += coBan.loi.length;
for (const l of coBan.loi) console.log(`LỖI  câu cơ bản, ${l}`);

if (soLoi) {
  console.log(`\n${soLoi} lỗi, chưa ghi dữ liệu.`);
  process.exit(1);
}
const ghi = (p, d) => writeFileSync(path.join(goc, "src/data", p), JSON.stringify(d));
mkdirSync(path.join(goc, "src/data/chu-de"), { recursive: true });
for (const cd of kq) ghi(`chu-de/${cd.ma}.json`, cd);
ghi("co-ban-muc.json", mucLuc(coBan));
ghi("chi-muc.json", {
  cap: cap.map(({ chuDe, ...c }) => ({ ...c, ma: chuDe.map((t) => t.ma) })),
  chuDe: kq.map((c) => ({
    ma: c.ma, cap: c.cap, tenViet: c.tenViet, tenTrung: c.tenTrung, mucTieu: c.mucTieu[0], tinhHuong: c.tinhHuong,
    so: { tu: c.tuVung.length, mau: c.mauCau.length, hoiThoai: c.hoiThoai.length, nguPhap: c.nguPhap.length, baiTap: c.baiTap.length },
    thucChien: { ten: c.thucChien.ten, boiCanh: c.thucChien.boiCanh },
  })),
});
ghi("tu-vung.json", kq.flatMap((c) => c.tuVung.map((t) => ({ ...t, cd: c.ma }))));
ghi("mau-cau.json", kq.flatMap((c) => c.mauCau.map(({ id, zh, py, vi, hoanCanh }) => ({ id, zh, py, vi, hoanCanh, cd: c.ma }))));
ghi("ngu-phap.json", kq.flatMap((c) => c.nguPhap.map((g) => ({ ...g, cd: c.ma }))));
ghi("phan-xa.json", kq.flatMap((c) => c.baiTap.filter((b) => b.loai === "tl" || b.loai === "viet").map((b) => ({ ...b, cd: c.ma }))));
const { bang, thieu: chuaCoNghia } = lamTuDien(kq, doc("content/tu-dien.txt"), goc, coBan.bai);
ghi("tu-dien.json", bang);
const { tach } = lapBang(bang);
ghi("co-ban.json", coBan.bai.map((b) => ({ ...b, cau: b.cau.map((c) => ({ ...c, ...catManh(c.zh, tach) })) })));
for (const [t, d] of chuaCoNghia) console.log(`CHƯA CÓ NGHĨA: "${t}" trong "${d}", thêm vào content/tu-dien.txt`);
console.log(`Đã ghi ${kq.length}/80 chủ đề, ${kq.reduce((s, c) => s + c.tuVung.length, 0)} từ.${thieu.length ? ` Chưa có: ${thieu.join(" ")}` : ""}`);
