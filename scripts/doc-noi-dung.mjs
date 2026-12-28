// Đọc file nội dung (định dạng: content/HUONG-DAN-SOAN.md) và kiểm tra chất lượng cơ bản.
import { phienAm } from "./phien-am.mjs";

const NHAN = ["sach", "thuong", "khau", "lichsu", "thanmat", "congso"];
const LOAI = ["chon", "dien", "xep", "sua", "vt", "tv", "tunhien", "ht", "tl", "viet"];
const SAC_THAI = { than: "Thân mật", thuong: "Thông dụng", trong: "Trang trọng" };
// Một số chữ phồn thể hay lẫn vào bài giản thể.
const PHON_THE = /[們個來時說對沒過還這會為學國開關門問間見現覺話語讓請謝麼樣點電車東馬飛魚鳥龍買賣讀寫書畫聽錢歲歡愛難離應該實際經濟發頭顏題類願顧]/;


const tach = (s, dau) => s.split(dau).map((x) => x.trim()).filter(Boolean);
const cot = (s) => s.split("|").map((x) => x.trim());
const capNghia = (s) =>
  tach(s, ";").map((x) => {
    const i = x.indexOf("=");
    return i < 0 ? { zh: x, vi: "" } : { zh: x.slice(0, i).trim(), vi: x.slice(i + 1).trim() };
  });

function xaoTron(ds, hat) {
  let h = 2166136261;
  for (const c of hat) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const rnd = () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) + 0x9e3779b9) >>> 0) / 2 ** 32;
  const a = ds.map((v, i) => [v, i]);
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return { luaChon: a.map((x) => x[0]), dapAn: a.findIndex((x) => x[1] === 0) };
}

export function docChuDe(ma, vanBan) {
  const loi = [];
  const canhBao = [];
  const cd = {
    ma, mucTieu: [], tinhHuong: "", ketQua: [], tuVung: [], mauCau: [], hoiThoai: [],
    khauNgu: [], nguPhap: [], baiTap: [], thucChien: null,
  };
  let phan = "";
  let hienTai = null;
  const can = (o, n, dong) => {
    if (o.length !== n || o.some((x) => !x)) loi.push(`cần ${n} cột đủ chữ, có ${o.length}: ${dong.slice(0, 70)}`);
  };
  for (const tho of vanBan.split(/\r?\n/)) {
    const dong = tho.trim();
    if (!dong || dong.startsWith("#")) continue;
    if (dong.startsWith("@")) {
      const [ten, ...duoi] = dong.split(" ");
      phan = ten.slice(1);
      const dau = duoi.join(" ").trim();
      if (phan === "hoithoai") {
        const o = cot(dau);
        can(o, 5, dong);
        hienTai = { tenTrung: o[0], tenViet: o[1], boiCanh: o[2], nhanVat: { A: o[3], B: o[4] }, luot: [], chuY: [] };
        cd.hoiThoai.push(hienTai);
      } else if (phan === "thucchien") {
        const o = cot(dau);
        can(o, 5, dong);
        hienTai = null;
        cd.thucChien = { ten: o[0], boiCanh: o[1], vaiBan: o[2], vaiApp: o[3], mucTieu: o[4], nut: {}, ketThuc: {} };
      }
      continue;
    }
    if (phan === "muctieu") cd.mucTieu.push(dong.replace(/^- /, ""));
    else if (phan === "ketqua") cd.ketQua.push(dong.replace(/^- /, ""));
    else if (phan === "tinhhuong") cd.tinhHuong += (cd.tinhHuong ? " " : "") + dong;
    else if (phan === "tuvung") {
      const o = cot(dong);
      can(o, 8, dong);
      if (!SAC_THAI[o[7]]) loi.push(`sắc thái lạ "${o[7]}": ${o[0]}`);
      cd.tuVung.push({
        id: `v${ma}-${String(cd.tuVung.length + 1).padStart(2, "0")}`, zh: o[0], py: phienAm(o[0] ?? ""), loai: o[1], vi: o[2],
        cum: capNghia(o[3] ?? ""), vd: { zh: o[4], py: phienAm(o[4] ?? ""), vi: o[5] }, ghiChu: o[6], sacThai: o[7],
      });
    } else if (phan === "maucau") {
      const o = cot(dong);
      can(o, 6, dong);
      cd.mauCau.push({
        id: `m${ma}-${String(cd.mauCau.length + 1).padStart(2, "0")}`, zh: o[0], py: phienAm(o[0] ?? ""), vi: o[1], hoanCanh: o[2],
        thayDuoc: o[3], thay: capNghia(o[4] ?? ""), phanBiet: o[5],
      });
    } else if (phan === "hoithoai") {
      const m = dong.match(/^([AB]): (.*)$/);
      if (m) {
        const o = cot(m[2]);
        can(o, 2, dong);
        hienTai.luot.push({ vai: m[1], zh: o[0], py: phienAm(o[0] ?? ""), vi: o[1] });
      } else if (dong.startsWith("* ")) {
        const o = cot(dong.slice(2));
        can(o, 2, dong);
        hienTai.chuY.push({ zh: o[0], giai: o[1] });
      } else loi.push(`hội thoại, dòng lạ: ${dong.slice(0, 60)}`);
    } else if (phan === "khaungu") {
      if (dong.startsWith("? ")) cd.khauNgu.push({ y: dong.slice(2), cach: [] });
      else if (dong.startsWith("- ")) {
        const o = cot(dong.slice(2));
        can(o, 4, dong);
        if (!NHAN.includes(o[0])) loi.push(`nhãn khẩu ngữ lạ: ${o[0]}`);
        cd.khauNgu.at(-1).cach.push({ nhan: o[0], zh: o[1], py: phienAm(o[1] ?? ""), vi: o[2], khi: o[3] });
      } else loi.push(`khẩu ngữ, dòng lạ: ${dong.slice(0, 60)}`);
    } else if (phan === "nguphap") {
      if (dong.startsWith("= ")) {
        const o = cot(dong.slice(2));
        can(o, 3, dong);
        cd.nguPhap.push({
          id: `g${ma}-${cd.nguPhap.length + 1}`, cauTruc: o[0], yNghia: o[1], cachDung: o[2], viDu: [], loiSai: [],
        });
      } else if (dong.startsWith("+ ")) {
        const o = cot(dong.slice(2));
        can(o, 2, dong);
        cd.nguPhap.at(-1).viDu.push({ zh: o[0], py: phienAm(o[0] ?? ""), vi: o[1] });
      } else if (dong.startsWith("x ")) {
        const o = cot(dong.slice(2));
        can(o, 3, dong);
        cd.nguPhap.at(-1).loiSai.push({ sai: o[0], dung: o[1], giai: o[2] });
      } else loi.push(`ngữ pháp, dòng lạ: ${dong.slice(0, 60)}`);
    } else if (phan === "baitap") docBaiTap(cd, cot(dong), dong, loi);
    else if (phan === "thucchien") {
      const tc = cd.thucChien;
      if (dong.startsWith("= ")) {
        const o = cot(dong.slice(2));
        can(o, 3, dong);
        hienTai = { zh: o[1], py: phienAm(o[1] ?? ""), vi: o[2], chon: [] };
        tc.nut[o[0]] = hienTai;
      } else if (dong.startsWith("> ")) {
        const o = cot(dong.slice(2));
        can(o, 5, dong);
        const diem = { "+": 2, "=": 1, "-": 0 }[o[0]];
        if (diem === undefined) loi.push(`dấu lựa chọn lạ: ${o[0]}`);
        hienTai.chon.push({ diem, zh: o[1], py: phienAm(o[1] ?? ""), vi: o[2], nhanXet: o[3], toi: o[4] });
      } else if (dong.startsWith("! ")) {
        const o = cot(dong.slice(2));
        can(o, 4, dong);
        if (!["tot", "vua", "xau"].includes(o[1])) loi.push(`loại kết thúc lạ: ${o[1]}`);
        tc.ketThuc[o[0]] = { loai: o[1], tieuDe: o[2], nhanXet: o[3] };
      } else loi.push(`thực chiến, dòng lạ: ${dong.slice(0, 60)}`);
    } else loi.push(`phần lạ "${phan}": ${dong.slice(0, 60)}`);
  }
  kiemTra(cd, vanBan, loi, canhBao);
  return { cd, loi, canhBao };
}

function docBaiTap(cd, o, dong, loi) {
  const id = `b${cd.ma}-${String(cd.baiTap.length + 1).padStart(2, "0")}`;
  const [loai, ...x] = o;
  const n = { chon: 3, dien: 4, xep: 3, sua: 3, vt: 3, tv: 3, tunhien: 3, ht: 3, tl: 3, viet: 3 }[loai];
  if (!n) return loi.push(`loại bài tập lạ: ${loai}`);
  if (x.length !== n || x.some((c) => !c)) return loi.push(`bài tập ${loai} cần ${n} cột, có ${x.length}: ${dong.slice(0, 70)}`);
  const b = { id, loai };
  if (loai === "chon" || loai === "tunhien" || loai === "ht") {
    const lc = tach(x[1], "/");
    if (lc.length < 3) loi.push(`${id} cần ít nhất 3 lựa chọn`);
    if (new Set(lc).size !== lc.length) loi.push(`${id} có lựa chọn trùng`);
    if ((loai === "chon" || loai === "ht") && !x[0].includes("___")) loi.push(`${id} thiếu ___`);
    Object.assign(b, { de: loai === "ht" ? x[0].split("##").map((s) => s.trim()) : x[0], ...xaoTron(lc, id), giai: x[2] });
  } else if (loai === "dien") {
    if (!x[0].includes("___")) loi.push(`${id} thiếu ___`);
    Object.assign(b, { de: x[0], chapNhan: tach(x[1], "/"), goiY: x[2], giai: x[3] });
  } else if (loai === "xep") {
    const cach = x[0].split(" // ").map((c) => tach(c, " / "));
    const chuan = [...cach[0]].sort().join();
    if (cach[0].length < 4) loi.push(`${id} cần ít nhất 4 mảnh`);
    for (const c of cach) if ([...c].sort().join() !== chuan) loi.push(`${id} các cách xếp không cùng bộ mảnh`);
    let { luaChon } = xaoTron(cach[0], id);
    if (luaChon.join() === cach[0].join()) luaChon = [...luaChon.slice(1), luaChon[0]];
    Object.assign(b, { manh: luaChon, chapNhan: cach.map((c) => c.join("")), vi: x[1], giai: x[2] });
  } else if (loai === "sua" || loai === "vt") Object.assign(b, { de: x[0], chapNhan: tach(x[1], " / "), giai: x[2] });
  else if (loai === "tv") Object.assign(b, { de: x[0], chapNhan: tach(x[1], " / "), giai: x[2] });
  else Object.assign(b, { de: x[0], mau: x[1], tieuChi: tach(x[2], ";") });
  cd.baiTap.push(b);
}

function kiemTra(cd, vanBan, loi, canhBao) {
  const it = (ten, co, can) => co < can && loi.push(`${ten}: có ${co}, cần ít nhất ${can}`);
  it("mục tiêu", cd.mucTieu.length, 3);
  it("kết quả", cd.ketQua.length, 3);
  it("tình huống (ký tự)", cd.tinhHuong.length, 80);
  it("từ vựng", cd.tuVung.length, 15);
  it("mẫu câu", cd.mauCau.length, 10);
  it("hội thoại", cd.hoiThoai.length, 2);
  it("khẩu ngữ", cd.khauNgu.length, 3);
  it("ngữ pháp", cd.nguPhap.length, 3);
  it("bài tập", cd.baiTap.length, 10);
  const phonThe = vanBan.match(PHON_THE);
  if (phonThe) loi.push(`chữ phồn thể: ${phonThe[0]}`);
  for (const l of LOAI) if (!cd.baiTap.some((b) => b.loai === l)) loi.push(`thiếu loại bài tập ${l}`);
  cd.hoiThoai.forEach((h, i) => {
    it(`hội thoại ${i + 1} (lượt)`, h.luot.length, i === 0 ? 8 : 10);
    it(`hội thoại ${i + 1} (câu đáng chú ý)`, h.chuY.length, 2);
    for (let k = 1; k < h.luot.length; k++) if (h.luot[k].vai === h.luot[k - 1].vai) loi.push(`hội thoại ${i + 1}: hai lượt ${h.luot[k].vai} liền nhau ở lượt ${k + 1}`);
    const chu = h.luot.map((l) => l.zh).join("\n");
    for (const c of h.chuY) if (!chu.includes(c.zh.replace(/[。！？]$/, ""))) canhBao.push(`câu chú ý không có trong hội thoại ${i + 1}: ${c.zh}`);
  });
  for (const k of cd.khauNgu) it(`khẩu ngữ "${k.y.slice(0, 20)}"`, k.cach.length, 3);
  for (const g of cd.nguPhap) {
    it(`ví dụ của ${g.cauTruc}`, g.viDu.length, 2);
    it(`lỗi sai của ${g.cauTruc}`, g.loiSai.length, 1);
  }
  const chuHT = cd.hoiThoai.flatMap((h) => h.luot.map((l) => l.zh)).join("\n");
  const coMat = (tu, chu) => chu.includes(tu) || (tu.length === 2 && new RegExp(`${tu[0]}.{0,4}${tu[1]}`).test(chu)) || tach(tu, /…+|\.{3}|\//).every((p) => chu.includes(p));
  const dung = cd.tuVung.filter((t) => coMat(t.zh, chuHT)).length;
  if (dung < 7) canhBao.push(`hội thoại chỉ dùng ${dung}/${cd.tuVung.length} từ vựng của bài`);
  for (const t of cd.tuVung) if (!coMat(t.zh, t.vd.zh ?? "")) canhBao.push(`ví dụ không chứa từ "${t.zh}"`);
  const tc = cd.thucChien;
  if (!tc) return loi.push("thiếu phần thực chiến");
  it("thực chiến (lượt)", Object.keys(tc.nut).length, 4);
  it("thực chiến (kết thúc)", Object.keys(tc.ketThuc).length, 3);
  const den = new Set();
  const di = (k, duong) => {
    if (tc.ketThuc[k]) return den.add(k);
    if (!tc.nut[k]) return loi.push(`thực chiến: không có nút ${k}`);
    if (duong.includes(k)) return loi.push(`thực chiến: vòng lặp ở ${k}`);
    den.add(k);
    if (tc.nut[k].chon.length < 2) loi.push(`thực chiến: nút ${k} cần ít nhất 2 lựa chọn`);
    for (const c of tc.nut[k].chon) di(c.toi, [...duong, k]);
  };
  di("n1", []);
  for (const k of [...Object.keys(tc.nut), ...Object.keys(tc.ketThuc)]) if (!den.has(k)) loi.push(`thực chiến: không đường nào tới ${k}`);
}

export function docDanhMuc(vanBan) {
  const cap = [];
  for (const d of vanBan.split(/\r?\n/)) {
    if (!d.trim() || d.startsWith("#")) continue;
    const o = cot(d);
    if (o[0].startsWith("LEVEL")) cap.push({ so: Number(o[0].slice(6)), tenViet: o[1], tenTrung: o[2], moTa: o[3], chuDe: [] });
    else cap.at(-1).chuDe.push({ ma: o[0], tenViet: o[1], tenTrung: o[2] });
  }
  return cap;
}
