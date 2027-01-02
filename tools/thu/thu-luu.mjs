// Thử lưu và mở lại: tắt giữa chừng, bản lưu cũ, bản hỏng, kho gần đầy, kho bị chặn.
//   node tools/thu/thu-luu.mjs [thư mục bản dựng] [chữ lọc tên ca]
import { spawnSync, spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import { fileURLToPath } from 'url';
import { moGame } from './may-gia.mjs';
const TEP = fileURLToPath(import.meta.url), GOC = path.resolve(path.dirname(TEP), '../..'), KHOA = 'anni6m.tien-trinh', TRUOC = 'anni6m.ban-truoc';
const CU = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(path.dirname(TEP), 'ban-luu-cu.json.gz'))));
const gon = (t) => { const x = structuredClone(t); delete x.luc; delete x.dem; delete x.cai.goiY; return x; };
const khac = (a, b, d = '', r = []) => { if (r.length > 8) return r; if (a && b && typeof a === 'object' && typeof b === 'object') { for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) khac(a[k], b[k], d + '.' + k, r); } else if (!Object.is(a, b) && !(typeof a === 'number' && Math.abs(a - b) < 1e-9)) r.push(`${d}: ${JSON.stringify(a)?.slice(0, 50)} ≠ ${JSON.stringify(b)?.slice(0, 50)}`); return r; };

// Tình huống tắt giữa chừng: q là đường link, f đưa game tới tình huống đó
const tang = '&tang=1&o=';
const LUC = {
  'giữa cầu thang': { q: '&o=-4.2,-1.2', f: async (m) => { await m.chay(12); m.bam('Lên tầng trên'); await m.chay(75); } },
  'trên sân thượng': { q: '&noc&o=0.3,1.4', f: async (m) => { await m.chay(20); } },
  'đang ngồi': { q: '&noc&o=0.3,1.4', f: async (m) => { await m.chay(20); m.bam('Ngồi ngắm trời'); await m.chay(100); } },
  'trên sân khấu cưới': { q: '&san-khau', f: async (m) => { await m.toi(() => m.thu().sk(), 900); await m.chay(30); } },
  'tủ đồ đang mở': { q: '', f: async (m) => { m.bam('Thay đồ'); await m.tai(500); m.bam([...m.doc.querySelectorAll('.khay3 button.o')][8]); await m.chay(3); } },
  'trang điểm đang mở': { q: tang + '-1.72,1', f: async (m) => { await m.chay(12); if (!m.bam('Trang điểm')) throw new Error('nút: ' + [...m.doc.querySelectorAll('button')].map((b) => b.textContent)); await m.tai(300); m.bam([...m.doc.querySelectorAll('.khay3 button.o')][1]); await m.chay(4); } },
  'đang phối váy cưới': { q: tang + '5.9,1', f: async (m) => { await m.chay(12); m.bam('Phối váy cưới'); await m.tai(600); m.bam('Mặc thử'); await m.chay(4); m.bam([...m.doc.querySelectorAll('.khay3 button.o')][2]); await m.chay(4); } },
  'phối váy trên giá': { q: tang + '5.9,1', f: async (m) => { await m.chay(12); m.bam('Phối váy cưới'); await m.tai(600); m.bam([...m.doc.querySelectorAll('.khay3 button.o')][1]); await m.chay(4); } },
  'đang trang trí': { q: tang + '0.4,1.6', f: async (m) => { await m.chay(8); m.bam('Bày đồ'); await m.chay(6); for (const t of ['Bộ phối', 'Đêm ấm', 'Đồ nhỏ', 'Gối tựa', 'Thêm 3']) { m.bam(t); await m.chay(3); } } },
  'đang kéo đồ': { q: '&o=0.5,1.5', f: async (m) => { await m.chay(8); m.bam('Bày đồ'); await m.chay(60); m.re('pointerdown', 195, 360); await m.chay(2); for (let i = 0; i < 8; i++) { m.re('pointermove', 195 + i * 8, 360 + i * 6); await m.chay(1); } } },
  'vừa bày bộ phòng khách kem': { q: '&o=-0.6,1.8', f: async (m) => { await m.chay(8); m.bam('Bày đồ'); await m.chay(4); m.bam('Bộ phối'); await m.chay(4); m.bam('Phòng khách kem'); await m.tai(700); if (m.thu().tt().nha3.trang?.khach?.vo !== 'kem' || !m.thu().tt().nha3.cat) throw new Error('chưa bày được bộ'); } },
  'vừa bày bộ phòng ngủ kem': { q: tang + '-0.4,1.2', f: async (m) => { await m.chay(8); m.bam('Bày đồ'); await m.chay(4); m.bam('Bộ phối'); await m.chay(4); m.bam('Phòng ngủ kem'); await m.tai(700); const n = m.thu().tt().nha3; if (n.trang?.ngu?.vo !== 'kem' || !n.catPhong?.ngu?.mon.length || n.cat) throw new Error('chưa bày được bộ'); } },
  'đang chăm vườn': { q: '&o=-4.6,7.4', f: async (m) => { await m.chay(12); m.bam('Chăm luống hoa'); await m.chay(60); for (let i = 0; i < 6; i++) { m.re('pointerdown', 120 + i * 30, 380); m.re('pointerup', 120 + i * 30, 380); } m.bam('Tưới'); await m.chay(2); m.bam('Tưới cả luống'); await m.chay(2); } },
  'thẻ kỷ niệm đang mở': { q: '&o=0.6,4', f: async (m) => { await m.toi(() => m.nut('Nhặt bó hoa'), 200); m.bam('Nhặt bó hoa'); await m.toi(() => m.doc.querySelector('.the-kn'), 100); } },
  'cài đặt đang mở': { q: '', f: async (m) => { m.bam('Cài đặt'); await m.chay(4); } },
};
async function thu(dist, ca, kho) {
  const r = { ten: ca.ten, loi: [] }, can = (ok, s) => { if (!ok) r.loi.push(s); };
  const m = await moGame({ dist, query: 'thu&cam&buoi=ngay' + (ca.q ?? ''), kho, chan: ca.chan ?? '', kdb: ca.kdb ?? null });
  const t = m.thu(); if (!t) { r.loi.push('không mở được: ' + m.chu('.man-che') + ' ' + m.lois.join('\n').slice(0, 500)); return r; }
  if (ca.tran) m.tranKho(m.coKho() + 5);
  await m.chay(6);
  if (ca.lam) await LUC[ca.lam].f(m);
  if (ca.giong) { const k = khac(gon(ca.giong), gon(t.tt())).filter((x) => ca.giong.mac3.vay.id !== 'vay-cuoi' || !/^\.mac3\.(vay|khoac)/.test(x)); if (ca.giong.mac3.vay.id === 'vay-cuoi') can(t.tt().mac3.vay.id === ca.giong.truocCuoi.vay.id, 'mở lại phải mặc đồ thường ngày'); can(!k.length, 'khác lúc tắt: ' + k.join('; ')); }
  if (ca.kiem) for (const [k, v] of Object.entries(ca.kiem)) can(JSON.stringify(k.split('.').reduce((o, q) => o?.[q], t.tt())) === JSON.stringify(v), `${k} phải là ${JSON.stringify(v)}, đang là ${JSON.stringify(k.split('.').reduce((o, q) => o?.[q], t.tt()))?.slice(0, 80)}`);
  if (ca.choi) {
    const mon = t.tt().nha3.mon; can(new Set(mon.map((q) => q.i)).size === mon.length, 'có hai món trùng mã');
    const x0 = t.vt.clone(); t.di(0.6, 1.4); await m.chay(200); can(t.vt.distanceTo(x0) > 1 && isFinite(t.vt.x), 'không đi được'); can(t.kn.cho3(t.kn.xong) || t.kn.xong > 5, 'kỷ niệm không có chỗ');
    for (const [b, xong] of [['Bày đồ', 'Xong'], ['Thay đồ', 'Xong']]) { can(m.bam(b), 'không có nút ' + b); await m.chay(12); can(m.bam(xong), 'không đóng được ' + b); await m.chay(4); }
  }
  if (ca.doi) await m.chay(ca.doi);
  if (ca.nhac) can(m.chu('.nhac').includes(ca.nhac), 'thiếu lời nhắn: ' + m.chu('.nhac'));
  const l = m.lois.filter((x) => !/EXT_color_buffer|KHR_parallel|OES_texture/.test(x)); if (l.length) r.loi.push('LỖI MÁY ' + l.slice(0, 2).join('\n').slice(0, 900));
  if (!ca.chan) m.roi();
  r.tt = structuredClone(t.tt()); r.kho = m.kho(); if (m.kdb) r.kdb = m.kdb; r.vt = [t.vt.x, t.vt.y, t.vt.z]; return r;
}
if (process.argv[2] === '--ca') {
  const { dist, ca, kho, ra } = JSON.parse(fs.readFileSync(process.argv[3], 'utf8')); let r;
  try { r = await thu(dist, ca, kho); } catch (e) { r = { ten: ca.ten, loi: ['VỠ ' + e.stack] }; }
  fs.writeFileSync(ra, JSON.stringify(r)); process.exit(0);
}
const a = process.argv.slice(2), dist = path.resolve(a[0] && fs.existsSync(path.join(a[0], 'the-gioi.html')) ? a.shift() : path.join(GOC, 'dist')), loc = a.join(' ');
const tam = fs.mkdtempSync('/tmp/thu-luu-'); let stt = 0, D = 0, H = 0;
const chay = (ca, kho) => new Promise((xong) => { const f = path.join(tam, ++stt + '.json'), ra = path.join(tam, stt + '.ra.json'); fs.writeFileSync(f, JSON.stringify({ dist, ca, kho, ra })); const p = spawn(process.execPath, [TEP, '--ca', f], { stdio: 'inherit' }); p.on('exit', () => { const r = fs.existsSync(ra) ? JSON.parse(fs.readFileSync(ra, 'utf8')) : { ten: ca.ten, loi: ['tiến trình dừng giữa chừng'] }; r.loi.length ? H++ : D++; console.log(r.loi.length ? 'HỎNG ' : 'ĐẠT  ', ca.ten, r.loi.length ? '\n        ' + r.loi.join('\n        ') : ''); xong(r); }); });
void spawnSync;
const ca = [];
// một bản lưu "đầy đặn" để thấy ngay phần nào rơi mất
const day = structuredClone(CU['trước khi có giỏ hoa']);
day.nha3.mon.find((m) => m.id === 'lo-hoa').hoa = [{ loai: 'hong', mau: 1 }]; day.gio = [{ loai: 'tulip', mau: 2 }]; day.kyNiem = []; day.mac3.khoac = { id: 'ao-len', mau: '#f3b8b0' }; day.mac3.boTD = 'hong'; day.cai.buoi = 'chieu';
day.vuon = [{ i: 9001, loai: 'hong', mau: 1, x: 0.3, y: 0.4, chang: 2, luc: 5 }]; day.dem = 9002;
day.nha3.trang = { khach: { op: 'nan', 'mau-op': 'soi', 'mau-tuong': 'dem' }, ngoai: { rao: 'hong', bui: 'tim' } }; day.nha3.vo.khach = { tuong: 'voi', san: 'xuong-ca' }; Object.assign(day.nha3.mon.find((m) => m.id === 'sofa-nhung'), { goi: 2, mauGoi: '#efb3ad' });
const K = (t, them = {}) => ({ [KHOA]: JSON.stringify(t), ...them });
for (const [ten, l] of Object.entries(LUC)) ca.push(async () => { const r = await chay({ ten: `tắt lúc ${ten}`, q: l.q, lam: ten }, K(day)); if (r.kho) await chay({ ten: `  mở lại sau khi tắt lúc ${ten}`, giong: r.tt, choi: 1 }, r.kho); });
for (const [ten, t] of Object.entries(CU)) ca.push(() => chay({ ten: `bản lưu cũ: ${ten}`, choi: 1, kiem: t.vuon ? { 'vuon.length': t.vuon.length, daMoThu: true } : {} }, K(t)));
if (process.env.LUU) ca.push(() => chay({ ten: 'bản lưu cũ: ' + process.env.LUU, choi: 1 }, { [KHOA]: fs.readFileSync(process.env.LUU, 'utf8') }));
const cu2 = JSON.stringify(day), moiHon = JSON.stringify({ ...day, luc: 99, cai: { ...day.cai, buoi: 'dem' } });
ca.push(
  () => chay({ ten: 'bản lưu bị cắt cụt, còn bản dự phòng', kiem: { 'cai.buoi': 'chieu' }, choi: 1 }, { [KHOA]: cu2.slice(0, 900), [TRUOC]: cu2 }),
  () => chay({ ten: 'bản lưu là chữ vớ vẩn, không còn bản nào', kiem: { 'cai.buoi': 'that' }, choi: 1 }, { [KHOA]: 'xyz{{{' }),
  () => chay({ ten: 'bản lưu là null, mảng, số', choi: 1 }, { [KHOA]: 'null', [TRUOC]: '[1,2]' }),
  () => chay({ ten: 'từng phần của bản lưu bị sai kiểu', choi: 1 }, K({ ...day, nha3: { hai: 1, mon: [null, 3, { id: 'khong-co' }, { i: 'a', id: 'sofa-nhung', x: 'NaN', z: null, a: 1e99, co: -4, kieu: 77, chat: 5 }, ...day.nha3.mon], vo: { khach: { tuong: 'la-lam', san: 7 } } }, mac3: { vay: { id: 'khong-co' }, toc: 5, phuKien: [{ id: 'pl-tai', mau: 'red' }, null], cuoi: { than: 'x' }, ma: null }, vuon: [{ loai: 'la', chang: 1.5, mau: 9.7 }, { loai: 'hong', x: 9, y: -4, chang: 9 }], kyNiem: ['a', 100, 102, 1e9], boDo3: [{}, 1, 'x'], so: { sua: { a: { manh: [{ k: 'anh' }] } }, them: ['a', 'b'] }, cai: { buoi: 'x', nhac: 'a' }, gio: 'x' })),
  () => chay({ ten: 'nhà có trước phòng tắm thì được bày đồ phòng tắm một lần', kiem: { 'nha3.tam': 1, 'nha3.trang.tam.vo': 'kem' } }, K({ ...day, nha3: { ...day.nha3, tam: undefined, trang: undefined } })),
  () => chay({ ten: 'đã dọn phòng tắm thì không bày lại', kiem: { 'nha3.tam': 1, 'nha3.trang': undefined } }, K({ ...day, nha3: { ...day.nha3, tam: 1, trang: undefined } })),
  () => chay({ ten: 'mã trang trí lạ hoặc sai kiểu', kiem: { 'nha3.trang.khach': { op: 'kieu-chua-co' } }, choi: 1 }, K({ ...day, nha3: { ...day.nha3, vo: { khach: { tuong: 'khong-co', san: 'cung-khong' } }, trang: { khach: { op: 'kieu-chua-co', 'mau-op': 7, '<b>': 'x' }, __proto__x: 3, bep: null, 'Lạ': { a: 'b' } } } })),
  () => chay({ ten: 'kho lưu mất, còn bản trong IndexedDB', kiem: { 'cai.buoi': 'dem' }, kdb: { tienTrinh: { 'moi-nhat': moiHon } }, choi: 1 }, {}),
  () => chay({ ten: 'IndexedDB mới hơn localStorage thì lấy bản mới', kiem: { 'cai.buoi': 'dem' }, kdb: { tienTrinh: { 'moi-nhat': moiHon } } }, K(day)),
  async () => { const r = await chay({ ten: 'kho gần đầy: vẫn ghi được bản đang chơi', lam: 'tủ đồ đang mở', tran: 1 }, K(day)); if (r.kho) await chay({ ten: '  mở lại sau khi kho gần đầy', giong: r.tt }, r.kho); },
  () => chay({ ten: 'riêng tư: đọc được, không ghi được', chan: 'ghi', choi: 1 }, {}),
  () => chay({ ten: 'riêng tư: không ghi được thì có lời nhắn', chan: 'ghi', lam: 'tủ đồ đang mở', doi: 470, nhac: 'không cho lưu' }, {}),
  () => chay({ ten: 'riêng tư: đọc cũng báo lỗi', chan: 'doc', choi: 1 }, {}),
  () => chay({ ten: 'cookie bị chặn hẳn: chạm vào localStorage là lỗi', chan: 'mat', choi: 1 }, {}),
);
const ds = loc ? ca.filter((f, i) => { const s = f.toString(); return s.includes(loc) || [...Object.keys(LUC).map((k) => 'tắt lúc ' + k), ...Object.keys(CU).map((k) => 'bản lưu cũ: ' + k)][i]?.includes(loc); }) : ca;
const t0 = Date.now(); await Promise.all([0, 1].map(async () => { while (ds.length) await ds.shift()(); }));
console.log(`\n${D} đạt, ${H} hỏng, ${((Date.now() - t0) / 1000).toFixed(0)} giây`); process.exit(H ? 1 : 0);
