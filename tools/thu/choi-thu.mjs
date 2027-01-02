// Chơi thử bản 3D từ đầu tới cuối, tự động, không cần máy vẽ:  node tools/thu/choi-thu.mjs [thư mục bản dựng] [tên phần ...]
// Mỗi phần chạy trong một tiến trình riêng, nối với nhau bằng kho lưu, đúng như tắt game rồi mở lại. In ĐẠT hoặc HỎNG từng bước, thoát 1 nếu có bước hỏng.
import { spawnSync } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';
import { webcrypto } from 'crypto';
import { moGame } from './may-gia.mjs';

const TEP = fileURLToPath(import.meta.url), GOC = path.resolve(path.dirname(TEP), '../..');
const KHOA = 'anni6m.tien-trinh';
const VIEC = ['Nhặt bó hoa', 'Nhấp một ngụm', 'Thắp đèn lên cây', 'Nhặt dải ảnh', 'Bật đĩa lên nghe', 'Lắc quả cầu'];
let hong = 0, dat = 0;
const kiem = (ten, ok, them = '') => { ok ? dat++ : hong++; console.log(`${ok ? 'ĐẠT ' : 'HỎNG'}  ${ten}${!ok && them !== '' ? '  → ' + (typeof them === 'string' ? them : JSON.stringify(them)).slice(0, 700) : ''}`); return ok; };
const loiThat = (m) => m.lois.filter((l) => !/EXT_color_buffer|KHR_parallel|Not implemented|OES_texture/.test(l));
const gon = (t) => { const x = structuredClone(t); delete x.luc; return x; };
/** Chỗ khác nhau giữa hai bản lưu. */
const khac = (a, b, d = '', r = []) => { if (r.length > 12) return r; if (a && b && typeof a === 'object' && typeof b === 'object') { for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) khac(a[k], b[k], d + '.' + k, r); } else if (!Object.is(a, b) && !(typeof a === 'number' && Math.abs(a - b) < 1e-9)) r.push(`${d}: ${JSON.stringify(a)?.slice(0, 60)} ≠ ${JSON.stringify(b)?.slice(0, 60)}`); return r; };

// ---------- Tay chơi ----------
const tang = (m) => (m.thu().vt.y > 5.5 ? 2 : m.thu().vt.y > 2.6 ? 1 : 0);
const di = async (m, x, z, n = 1500) => { const t = m.thu(); t.di(x, z); let yen = 0, cu = t.vt.clone(); return m.toi(() => { const d = cu.distanceTo(t.vt); cu = t.vt.clone(); yen = d < 0.004 ? yen + 1 : 0; return yen > 9; }, n); };
const cach = (m, x, z) => Math.hypot(m.thu().vt.x - x, m.thu().vt.z - z);
const nutViec = (m) => [...m.doc.querySelectorAll('.cho-nut button')].map((b) => b.textContent);
const cham = async (m, x, y, z) => { const t = m.thu(), p = t.vt.clone().set(x, y, z).project(t.may), W = m.doc.getElementById('khung').clientWidth, H = m.doc.getElementById('khung').clientHeight, X = ((p.x + 1) / 2) * W, Y = ((1 - p.y) / 2) * H; m.re('pointerdown', X, Y); await m.chay(1); m.re('pointerup', X, Y); await m.chay(2); return [X, Y]; };
const lenLau = async (m) => { if (tang(m) !== 0) return tang(m) === 1; await di(m, -4.4, -1.2); if (!m.bam('Lên tầng trên')) return false; await m.toi(() => m.thu().vt.y > 3 && m.thu().vt.x < -6, 400); await m.chay(60); return tang(m) === 1; };
const xuongLau = async (m) => { if (tang(m) === 2) { m.bam('Xuống nhà'); await m.toi(() => tang(m) === 1, 200); await m.chay(30); } if (tang(m) !== 1) return tang(m) === 0; await di(m, -7.0, -1.1); if (!m.bam('Xuống tầng dưới')) return false; await m.toi(() => m.thu().vt.y < 0.6, 400); await m.chay(60); return tang(m) === 0; };
const lenNoc = async (m) => { if (tang(m) === 2) return true; if (tang(m) === 0 && !(await lenLau(m))) return false; await di(m, -5, -0.6); if (!m.bam('Lên sân thượng')) return false; await m.toi(() => tang(m) === 2, 400); await m.chay(30); return tang(m) === 2; };
const toiTang = (m, t) => (t === 0 ? xuongLau(m) : t === 1 ? (tang(m) === 2 ? xuongNua(m) : lenLau(m)) : lenNoc(m));
const xuongNua = async (m) => { m.bam('Xuống nhà'); await m.toi(() => tang(m) === 1, 200); await m.chay(30); return tang(m) === 1; };
const yen = (m) => kiem('không có lỗi nào trong máy', !loiThat(m).length, loiThat(m).slice(0, 3).join('\n'));
/** So bản đang chơi với bản lưu, rồi trả kho cho lần mở sau. */
const nhoLai = (m) => { m.roi(); const k = khac(gon(m.luu()), gon(m.thu().tt())); kiem('đã ghi đủ vào máy', !k.length, k); };

const moKN = async (m, i) => {
  const t = m.thu(); await m.toi(() => t.kn.cho3(i), 600);
  const c = t.kn.cho3(i); if (!kiem(`kỷ niệm ${i + 1} có chỗ`, !!c)) return;
  kiem(`tới đúng tầng ${c.tang}`, await toiTang(m, c.tang), { tang: tang(m), vt: t.vt });
  await di(m, c.x, c.z); await m.chay(12);
  if (!kiem(`thấy nút "${VIEC[i]}"`, nutViec(m).includes(VIEC[i]), { nut: nutViec(m), vt: t.vt, c })) return;
  m.bam(VIEC[i]); m.bam(VIEC[i]); await m.toi(() => m.doc.querySelector('.the-kn'), 200);
  kiem('thẻ kỷ niệm hiện ra', !!m.doc.querySelector('.the-kn'));
  m.bam('Cất vào hộp'); await m.chay(30);
  kiem(`đã nhớ ${i + 1} trên 6`, t.kn.xong === i + 1 && m.chu('.chip-kn') === (i === 5 ? 'Có thư' : `${i + 1}/6`), m.chu('.chip-kn'));
  kiem('thẻ đã đóng', !m.doc.querySelector('.the-kn'));
};
const tab = (m, ten) => m.bam([...m.doc.querySelectorAll('.khay3 [role=tab]')].find((b) => b.textContent === ten) ?? {});
const o = (m, ten) => m.bam([...m.doc.querySelectorAll('.khay3 button.o')].find((b) => b.querySelector('.o-ten')?.textContent === ten) ?? {});

// ---------- Từng phần ----------
const PHAN = {
  'mo-dau': { q: 'thu&cam&phong-bi&buoi=ngay', async f(m) {
    await m.toi(() => m.doc.querySelector('.mo-dau'), 120);
    const bi = m.doc.querySelector('.mo-dau'); kiem('phong bì hiện lần đầu', !!bi);
    bi.click(); bi.click(); await m.toi(() => m.chu('.mo-dau').includes('Về nhà thôi'), 200); kiem('mở nắp rồi có nút Về nhà thôi', m.chu('.mo-dau').includes('Về nhà thôi'));
    bi.click(); await m.chay(60); kiem('phong bì cất đi', !m.doc.querySelector('.mo-dau')); kiem('nhớ là đã mở thư', m.luu()?.daMoThu === true);
    await m.toi(() => m.chu('.nhac').includes('hiên'), 400); kiem('có gợi ý kỷ niệm đầu', m.chu('.nhac').includes('hiên'), m.chu('.nhac'));
    m.bam('0/6'); await m.chay(4); kiem('hộp kỷ niệm mở, sáu ô đều khoá', m.doc.querySelectorAll('.o-kn:disabled').length === 6); m.bam('Đóng', m.doc.querySelector('.hop-kn')); await m.chay(4);
    await moKN(m, 0);
  } },
  vuon: { q: 'thu&cam&buoi=ngay', async f(m) {
    const t = m.thu(); kiem('không hiện lại phong bì', !m.doc.querySelector('.mo-dau')); kiem('vẫn 1 kỷ niệm', m.chu('.chip-kn') === '1/6');
    await di(m, -4.6, 7.4); await m.chay(12); kiem('có nút Chăm luống hoa', nutViec(m).includes('Chăm luống hoa'), { nut: nutViec(m), vt: t.vt });
    m.bam('Chăm luống hoa'); await m.chay(90); kiem('màn vườn mở', !!t.bay());
    const [X, Y, Z] = t.bay().khu; let n = 0;
    for (const loai of [...m.doc.querySelectorAll('.vuon3 button.o')].map((b) => b.querySelector('.o-ten').textContent)) { o(m, loai); await m.chay(2); await cham(m, X - 1.6 + (n % 5) * 0.75, Y, Z - 0.8 + ((n / 5) | 0) * 0.7); n++; }
    kiem('hạt hiếm của kỷ niệm đầu có trong khay', m.doc.querySelectorAll('.vuon3 button.o.hiem').length === 1 && t.tt().vuon.filter((c) => c.loai === 'sao-dem').length === 1);
    o(m, 'Sao đêm'); await m.chay(2); await cham(m, X + 1.4, Y, Z + 1.1); kiem('hoa hiếm chỉ một khóm', t.tt().vuon.length === n && m.chu('.nhac').includes('Sao đêm'), m.chu('.nhac'));
    kiem(`gieo ${n} loại hoa`, t.tt().vuon.length === n, `${t.tt().vuon.length}/${n}`);
    tab(m, 'Tưới'); for (let i = 0; i < 3; i++) { m.bam('Tưới cả luống'); await m.chay(120); }
    kiem('tưới ba lần thì nở hết', t.tt().vuon.every((c) => c.chang === 3), t.tt().vuon.map((c) => c.chang));
    tab(m, 'Hái'); for (const c of t.tt().vuon.slice(0, 4)) { const p = [...t.canh.children]; void p; } let hai = 0;
    for (let i = 0; i < 5 && hai < 4; i++) { const truoc = t.tt().gio.length; await cham(m, X - 1.6 + i * 0.75, Y + 0.1, Z - 0.8); hai += t.tt().gio.length - truoc; }
    kiem('hái được hoa vào giỏ', t.tt().gio.length >= 3, t.tt().gio.length); m.bam('Hoàn tác'); await m.chay(3); kiem('hoàn tác trả lại một khóm', t.tt().gio.length === hai - 1);
    m.bam('Xong'); await m.chay(20); kiem('đóng màn vườn', !t.bay());
    await di(m, 6.4, 10.8); await m.toi(() => nutViec(m).includes('Ngồi xích đu'), 60); if (kiem('có nút Ngồi xích đu', m.bam('Ngồi xích đu'), nutViec(m))) { await m.toi(() => nutViec(m).includes('Đứng dậy'), 200); await m.chay(120); m.bam('Đứng dậy'); await m.chay(60); kiem('đứng dậy được', !nutViec(m).includes('Đứng dậy')); }
    await di(m, 12.5, 24.2); await m.chay(12); kiem('ngửi hoa ở tiệm', nutViec(m).includes('Ngửi hoa') || cach(m, 12.5, 24.2) < 2, { nut: nutViec(m), vt: t.vt });
    await moKN(m, 1);
  } },
  'cam-hoa': { q: 'thu&cam', async f(m) {
    const t = m.thu(), l = t.tt().nha3.mon.find((q) => q.id === 'lo-hoa' && !q.tang), n = t.tt().gio.length; kiem('giỏ hoa còn nguyên', n >= 2, n);
    await di(m, l.x, l.z); await m.chay(12); if (kiem('có nút Cắm hoa vườn', m.bam('Cắm hoa vườn'), { nut: nutViec(m), vt: t.vt })) { await m.chay(20); kiem('hoa đã vào lọ, giỏ vơi', l.hoa?.length > 0 && t.tt().gio.length === Math.max(0, n - 3), { hoa: l.hoa, gio: t.tt().gio.length }); }
    for (let i = 0; i < 6; i++) { m.bam([...m.doc.querySelectorAll('.tren button')][0]); await m.chay(20); } const b0 = t.tt().cai.buoi; for (let i = 0; i < 5 && t.tt().cai.buoi !== 'chieu'; i++) m.bam([...m.doc.querySelectorAll('.tren button')][0]); await m.chay(4); kiem('đổi trời sang chiều', t.tt().cai.buoi === 'chieu', b0);
    await moKN(m, 2);
  } },
  'thay-do': { q: 'thu&cam', async f(m) {
    const t = m.thu(); kiem('vẫn là trời chiều', t.tt().cai.buoi === 'chieu'); m.bam('Thay đồ'); await m.chay(4); await m.toi(() => m.doc.querySelectorAll('.khay3 button.o').length > 10, 60); await m.tai(600);
    kiem('tủ đồ có đủ váy', m.doc.querySelectorAll('.khay3 button.o').length === 17, m.doc.querySelectorAll('.khay3 button.o').length);
    o(m, 'Váy nhung đen'); await m.chay(3); tab(m, 'Khoác'); await m.chay(2); o(m, 'Cardigan trắng'); await m.chay(3); tab(m, 'Giày'); o(m, 'Sneaker'); await m.chay(3); m.bam([...m.doc.querySelectorAll('.khay3 .mau')][2]); tab(m, 'Tóc'); m.bam([...m.doc.querySelectorAll('.khay3 .mau')][3]);
    tab(m, 'Trang sức'); await m.tai(300); for (const x of ['Hoa tai pha lê', 'Vòng cổ pha lê', 'Vòng tay pha lê', 'Nhẫn pha lê']) { o(m, x); await m.chay(3); } m.bam([...m.doc.querySelectorAll('.khay3 .mau')][1]); await m.tai(200);
    tab(m, 'Phụ kiện'); o(m, 'Túi xám đeo chéo'); tab(m, 'Da'); m.bam([...m.doc.querySelectorAll('.khay3 .mau')][1]); tab(m, 'Bộ đã lưu'); await m.chay(2); m.bam([...m.doc.querySelectorAll('.khay3 button.o')][0]); await m.chay(3);
    const x = t.tt().mac3; kiem('mặc đúng những gì đã chọn', x.vay.id === 'vay-nhung' && x.khoac?.id === 'khoac-len-trang' && x.giay.id === 'giay-sneaker' && x.phuKien.some((p) => p.id === 'pl-tai') && x.phuKien.some((p) => p.id === 'tui-xam') && !!t.tt().boDo3[0], x);
    m.bam('Xong'); await m.chay(10);
    await toiTang(m, 1); const b = t.tt().nha3.mon.find((q) => q.id === 'ban-trang-diem' && q.tang); await di(m, b.x + Math.sin(b.a) * 0.9, b.z + Math.cos(b.a) * 0.9); await m.chay(12); if (kiem('có nút Trang điểm', m.bam('Trang điểm'), nutViec(m))) { await m.tai(400); o(m, 'Đêm Mẫu Đơn'); await m.chay(4); tab(m, 'Son môi'); await m.chay(2); m.bam([...m.doc.querySelectorAll('.khay3 .mau')][2]); await m.chay(4); kiem('bộ trang điểm đã chọn', t.tt().mac3.boTD === 'dem'); m.bam('Xong'); await m.chay(40); }
    await moKN(m, 3); await di(m, -2.0, -1.9); await di(m, -1.7, -3.4); await m.chay(20); kiem('đi được vào phòng tắm', t.vt.z < -3.1 && t.vt.y > 3, t.vt); await di(m, -1.9, -1.6);
  } },
  // Hai kiểu tóc nạp thêm: chọn trong tủ thì đúng một lưới tóc hiện ra, tắt đi mở lại vẫn còn.
  toc: { q: 'thu&cam&buoi=ngay', async f(m) {
    const t = m.thu(), hien = () => ['toc_dai', 'toc_buoc_cao', 'toc_tet'].filter((l) => t.nguoi.luoi.get(l)?.visible).join();
    m.bam('Thay đồ'); kiem('nạp được hai kiểu tóc', await m.toi(() => t.nguoi.luoi.has('toc_tet'), 1500)); tab(m, 'Tóc'); await m.chay(30);
    for (const [ten, l] of [['Buộc cao', 'toc_buoc_cao'], ['Tóc dài', 'toc_dai'], ['Tết lệch vai', 'toc_tet']]) { o(m, ten); await m.chay(6); kiem(`đổi sang ${ten}`, hien() === l, hien()); }
  } },
  'toc-lai': { q: 'thu&cam&buoi=ngay', async f(m) { const t = m.thu(); kiem('mở lại vẫn tết lệch vai', t.tt().mac3.toc.id === 'toc-tet' && t.nguoi.luoi.get('toc_tet')?.visible === true, t.tt().mac3.toc); m.bam('Thay đồ'); await m.chay(20); tab(m, 'Tóc'); await m.chay(20); o(m, 'Tóc dài'); await m.chay(6); } },
  'bay-do': { q: 'thu&cam&buoi=dem', async f(m) {
    const t = m.thu(); kiem('áo khoác, trang sức còn nguyên', t.tt().mac3.khoac?.id === 'khoac-len-trang' && t.nguoi.luoi.get('khoac_len_trang')?.visible);
    await di(m, 0.6, 1.5); await m.chay(8); m.bam('Bày đồ'); await m.chay(60); kiem('màn bày đồ mở', !!t.bay()); const n0 = t.tt().nha3.mon.length;
    for (const [ten, tb] of [['Nội thất', 'Ngồi, nằm'], ['Nội thất', 'Đèn'], ['Đồ nhỏ', 'Tranh, treo tường'], ['Đồ nhỏ', 'Lọ, đồ bày'], ['Đồ nhỏ', 'Cây']]) { tab(m, ten); await m.chay(1); kiem(`có thẻ ${ten}, ${tb}`, tab(m, tb)); await m.chay(2); m.bam([...m.doc.querySelectorAll('.khay3 button.o')][0]); await m.chay(3); void ten; m.bam('Bỏ chọn'); await m.chay(2); }
    kiem('thêm năm món', t.tt().nha3.mon.length === n0 + 5, t.tt().nha3.mon.length - n0);
    const so = t.tt().nha3.mon.find((q) => q.id === 'sofa-nhung' && !q.tang); t.bay().chonMon(so.i); await m.chay(2); m.bam([...m.doc.querySelectorAll('.chinh-mon button.o')][1]); await m.chay(4); tab(m, 'Màu'); m.bam([...m.doc.querySelectorAll('.chinh-mon .mau')][2]); await m.chay(4); if (tab(m, 'Chất liệu')) { await m.chay(2); m.bam([...m.doc.querySelectorAll('.chinh-mon button.o')][1]); } m.bam('To'); m.bam('Xoay'); await m.chay(3); kiem('sofa đổi kiểu, màu, chất, cỡ, hướng', so.kieu === 1 && so.co > 1 && so.a !== 0, t.tt().nha3.mon.find((q) => q.i === so.i));
    m.bam('Hoàn tác'); await m.chay(2); kiem('hoàn tác xoay', Math.abs(t.tt().nha3.mon.find((q) => q.i === so.i).a) < 0.01); m.bam('Bỏ chọn'); tab(m, 'Phòng'); tab(m, 'Tường'); await m.chay(2); o(m, 'Chấm bi'); tab(m, 'Sàn'); await m.chay(2); o(m, 'Gỗ óc chó'); await m.chay(4); kiem('đổi giấy dán tường và sàn', t.tt().nha3.vo.khach.tuong === 'bi' && t.tt().nha3.vo.khach.san === 'go-dam');
    // trang trí từng phần: ốp, đèn, rèm, bộ phối, hoàn tác một bước, chạm để mở đúng thẻ
    const N3 = () => t.tt().nha3, dangThe = () => [...m.doc.querySelectorAll('.khay3 [role=tab][aria-selected=true]')].map((b) => b.textContent).join('/');
    tab(m, 'Ốp chân tường'); await m.chay(2); o(m, 'Nan gỗ dọc'); m.bam([...m.doc.querySelectorAll('.tt-mau .mau')][3]); tab(m, 'Đèn trần'); o(m, 'Lồng giấy'); o(m, 'Hồng ấm'); o(m, 'Sáng'); o(m, 'Bật'); await m.chay(4);
    const dung = (p, q) => Object.entries(q).every(([k, v]) => N3().trang?.[p]?.[k] === v); kiem('đổi ốp, đèn trong phòng khách', dung('khach', { op: 'nan', 'mau-op': 'oc-cho', 'den-tran': 'long-giay', 'mau-den': 'hong', 'do-sang': 'sang', 'hat-tran': 'bat' }), N3().trang);
    const truocBo = JSON.stringify(N3()); tab(m, 'Bộ phối'); tab(m, 'Cả nhà'); o(m, 'Trắng tinh'); await m.chay(4); kiem('bộ phối cho cả nhà', ['khach', 'ngu', 'bep', 'doc', 'hoa', 'thay'].every((k) => N3().vo[k].san === 'da'), N3().vo); m.bam('Hoàn tác'); await m.chay(3); kiem('hoàn tác bộ phối trong một bước', JSON.stringify(N3()) === truocBo);
    tab(m, 'Đồ nhỏ'); tab(m, 'Gối tựa'); await m.chay(2); m.bam('Thêm 2'); m.bam([...m.doc.querySelectorAll('.chinh-mon .mau')][1]); await m.chay(3); kiem('gối tựa trên sofa', N3().mon.some((q) => q.goi === 2 && q.mauGoi && !q.tang)); m.bam('Bỏ chọn');
    tab(m, 'Phòng'); tab(m, 'Sàn'); await m.chay(50); await cham(m, -2.7, 1.62, -2.59); await m.chay(3); kiem('chạm tường mở thẻ Tường', dangThe() === 'Phòng/Tường', dangThe());
    await m.chay(40); await cham(m, -0.6, 0.2, 2.2); await m.chay(3); kiem('chạm sàn mở thẻ Sàn', dangThe() === 'Phòng/Sàn', dangThe());
    tab(m, 'Mặt ngoài'); await m.chay(20); tab(m, 'Lối đá'); m.bam([...m.doc.querySelectorAll('.tt-mau .mau')][3]); await m.chay(30); kiem('chỉnh mặt ngoài từ trong nhà, người vẫn đứng yên', N3().trang?.ngoai?.loi === 'hong' && cach(m, 0.6, 1.5) < 0.5, { t: N3().trang, vt: t.vt });
    m.bam('Xong'); await m.chay(20); await di(m, 5.2, 0.5); await m.chay(8); m.bam('Bày đồ'); await m.chay(30); tab(m, 'Bộ phối'); await m.chay(2); o(m, 'Phòng đã cất'); await m.chay(30); kiem('đổi về phòng hoa cũ', N3().trang?.hoa?.vo !== 'kem'); tab(m, 'Phòng'); await m.chay(2); if (kiem('phòng hoa có rèm', tab(m, 'Rèm'))) { await m.chay(2); o(m, 'Khép'); o(m, 'Nhung'); m.bam([...m.doc.querySelectorAll('.tt-mau .mau')][5]); await m.chay(4); kiem('đổi vải, màu và khép rèm', dung('hoa', { 'rem-chat': 'nhung', 'rem-mau': 'xanh-may' }) && N3().rem?.some((r) => r.startsWith('hoa-')), { t: N3().trang, r: N3().rem }); }
    tab(m, 'Bộ phối'); await m.chay(2); o(m, 'Phòng đã cất'); await m.chay(30); kiem('trả lại phòng hoa mới', N3().trang?.hoa?.vo === 'kem' && N3().mon.some((q) => q.id === 'ghe-dai'), N3().trang?.hoa);
    // bếp kem gỗ sồi: mở tab Bộ phối, đổi về phòng đã cất rồi đổi lại
    m.bam('Xong'); await m.chay(10); await di(m, -6.0, 0.2); await m.chay(8); m.bam('Bày đồ'); await m.chay(30); const coBan = () => N3().mon.some((q) => q.id === 'ban-an'); kiem('bếp mới có bàn ăn', coBan()); tab(m, 'Bộ phối'); await m.chay(2); o(m, 'Phòng đã cất'); await m.chay(30); kiem('đổi về bếp cũ', !coBan() && N3().trang?.bep?.vo !== 'kem'); m.bam('Hoàn tác'); await m.chay(30); kiem('trả lại bếp mới', coBan() && N3().trang.bep.vo === 'kem');
    // một chạm bày cả nhà: về hết phòng cũ rồi bày lại cả bảy phòng, hoàn tác một bước
    m.bam('Bỏ chọn'); tab(m, 'Bộ phối'); tab(m, 'Cả nhà'); await m.chay(2); o(m, 'Như ban đầu'); await m.chay(6); const phongKem = () => ['khach', 'bep', 'hoa', 'ngu', 'doc', 'thay', 'tam'].filter((k) => N3().trang?.[k]?.vo === 'kem').length; kiem('cả nhà về như ban đầu', phongKem() === 0, phongKem()); o(m, 'Cả nhà kem gỗ sồi'); await m.chay(40); kiem('một chạm bày cả bảy phòng', phongKem() === 7, phongKem()); const ma7 = N3().mon.map((q) => q.i); kiem('không có món trùng mã', new Set(ma7).size === ma7.length);
    m.bam('Xong'); await m.chay(20); await moKN(m, 4);
  } },
  'phong-kem': { q: 'thu&cam&buoi=ngay', async f(m) {
    const t = m.thu(), bo = () => m.doc.querySelector('.the-bo')?.getAttribute('aria-label'); await di(m, 5.3, -0.1); await m.chay(120);
    if (kiem('phòng hoa mới có nút Ngắm bó hoa', m.bam('Ngắm bó hoa'), nutViec(m))) { const da = new Set(); await m.chay(10); for (let i = 0; i < 15; i++) { da.add(bo()); m.bam('Bó sau'); await m.chay(6); } kiem('xem đủ 14 bó và lọ trống', da.size === 15, [...da]); m.bam('Đóng'); await m.chay(40); }
    await toiTang(m, 1); await di(m, -6.0, 0.6); await m.chay(12); kiem('giường hốc ngồi được', nutViec(m).includes('Ngồi xuống') && m.bam('Ngồi xuống'), nutViec(m)); await m.toi(() => nutViec(m).includes('Đứng dậy'), 300); kiem('ngồi rồi đứng dậy', m.bam('Đứng dậy'), nutViec(m)); await m.chay(60);
    await di(m, -4.6, 0.3); await m.chay(12); kiem('bàn sổ kỷ niệm mở scrapbook', m.bam('Mở scrapbook'), nutViec(m)); await m.chay(20); t.xepLai(); m.bam('Đóng') || m.bam('Xong') || m.bam('Gấp sổ'); await m.chay(20);
    await di(m, 4.4, -0.2); await di(m, 7.3, 0.9); await m.chay(20); kiem('tới tủ áo dài có nút Mở tủ đồ', nutViec(m).includes('Mở tủ đồ'), { nut: nutViec(m), vt: t.vt });
    await di(m, 4.3, -1.1); await m.chay(20); kiem('bàn trang điểm treo có nút Trang điểm', nutViec(m).includes('Trang điểm'), { nut: nutViec(m), vt: t.vt });
    await di(m, 4.8, 0.3); await m.chay(20); if (kiem('phối váy cưới trong phòng mới', m.bam('Phối váy cưới'), nutViec(m))) { await m.chay(30); const g = [...m.doc.querySelectorAll('.khay3 .day button.o')]; kiem('bảng phối váy có đủ dáng', g.length >= 3, g.length); m.bam('Mặc thử'); await m.chay(30); kiem('mặc được váy cưới', t.tt().mac3.vay.id === 'vay-cuoi'); m.bam('Đặt lên giá'); await m.chay(20); m.bam('Xong'); await m.chay(20); }
  } },
  noc: { q: 'thu&cam&buoi=ngay', async f(m) {
    const t = m.thu(); await moKN(m, 5); await di(m, 0.3, 0.9); await m.chay(10); if (tang(m) === 2 && kiem('có nút Ngồi ngắm trời', m.bam('Ngồi ngắm trời'), nutViec(m))) { await m.toi(() => nutViec(m).includes('Đứng dậy'), 300); m.bam('Đứng dậy'); await m.chay(60); }
    await toiTang(m, 0); await di(m, 1.35, 13.4); await di(m, 2.4, 14.2); await m.chay(12);
    if (kiem('hòm thư có nút Mở hòm thư', m.bam('Mở hòm thư'), { nut: nutViec(m), vt: t.vt })) { await m.chay(20); kiem('lá thư mở ra, đủ đoạn', m.doc.querySelectorAll('.giay-thu p').length >= 3); await m.chay(200); m.bam('Gấp thư lại'); await m.chay(20); kiem('gấp thư, trời sang đêm', !m.doc.querySelector('.la-thu') && t.kn.docThu); }
    m.bam('6/6'); await m.chay(4); kiem('hộp kỷ niệm mở được cả sáu', m.doc.querySelectorAll('.o-kn.co').length === 6); m.doc.querySelectorAll('.o-kn.co')[2].click(); await m.chay(4); kiem('xem lại thẻ thứ ba', m.chu('.the-kn').includes('Đêm treo đèn')); m.bam('Cất lại'); await m.chay(4); m.bam('Đọc lại lá thư'); await m.chay(4); kiem('đọc lại được thư', !!m.doc.querySelector('.la-thu')); m.bam('Gấp thư lại'); await m.chay(4);
  } },
  // Sau lá thư: trời tối, người đợi ở cổng, đứng cạnh nhau chụp ảnh, rồi vẫn chơi tiếp như thường; đọc lại thư thì cảnh diễn lại.
  'doan-ket': { q: 'thu&cam&buoi=ngay', async f(m) {
    const t = m.thu(), du = () => JSON.stringify([t.tt().nha3, t.tt().vuon, t.tt().mac3]), truoc = du();
    const doi = async () => { await m.toi(() => t.ket(), 900); await m.toi(() => !m.doc.querySelector('.phu-toi'), 200); return !!t.ket(); };
    if (!t.tt().kyNiem.includes(201)) { if (!t.ket()) { await di(m, 1.9, 13.5); m.bam('Mở hòm thư') || m.bam('Đọc lại lá thư'); await m.tai(600); m.bam('Gấp thư lại'); } }
    if (!kiem('có người đợi ở cổng', await doi(), m.lois.slice(0, 2))) return;
    const k = t.ket(); kiem('đứng quanh cổng vườn', Math.abs(k.x) < 1 && k.z > 9 && k.z < 12.6, [k.x, k.z]);
    await di(m, k.x - 0.1, k.z > 12 ? k.z - 1.3 : k.z + 1.5); await m.chay(20);
    kiem('lại gần thì gặp nhau', k.pha === 'gap' && t.tt().kyNiem.includes(201), { pha: k.pha, vt: t.vt });
    if (kiem('có nút Đứng cạnh nhau', m.bam('Đứng cạnh nhau'), nutViec(m))) {
      await m.toi(() => m.nut('Chụp'), 200); await m.chay(30); kiem('vào chỗ chụp', k.pha === 'chup' && !!m.doc.querySelector('.ket-chup'));
      m.bam(m.nut(/^Chụp$/)); await m.toi(() => m.doc.querySelector('.anh-ket'), 200); kiem('có tấm ảnh chung', !!m.doc.querySelector('.anh-ket'));
      m.bam('Chụp lại'); await m.chay(4); m.bam(m.nut(/^Chụp$/)); await m.toi(() => m.doc.querySelector('.anh-ket'), 200);
      m.bam(m.nut(/^Xong$/)); await m.toi(() => !m.doc.querySelector('.phu-toi') && k.pha === 'gap', 200); kiem('trả lại nút chơi', k.pha === 'gap' && !m.doc.querySelector('.anh-ket') && !m.doc.querySelector('.mo-khay'));
    }
    const cu = t.vt.clone(); await di(m, 2.6, 8.2); kiem('xong cảnh vẫn đi lại được', cu.distanceTo(t.vt) > 1, t.vt);
    t.moThu(); await m.tai(600); m.bam('Gấp thư lại'); await m.toi(() => t.ket()?.pha === 'doi', 300); await m.toi(() => !m.doc.querySelector('.phu-toi'), 200);
    kiem('đọc lại thư ngay ngoài vườn thì người ấy lại đợi', t.ket()?.pha === 'doi' && t.buoi?.() !== 'chieu', { pha: t.ket()?.pha });
    await di(m, t.ket().x + 0.3, t.ket().z > 12 ? t.ket().z - 1.3 : t.ket().z + 1.5); await m.chay(20); kiem('gặp lại lần nữa', t.ket()?.pha === 'gap', { pha: t.ket()?.pha, vt: t.vt });
    await di(m, 0, 1.2); await m.chay(60); kiem('vào nhà thì cảnh khép lại', !t.ket());
    kiem('mở được khay bày đồ', m.bam('Bày đồ')); await m.chay(6); m.bam('Đóng') || m.bam('Xong'); await m.chay(6);
    kiem('nhà, vườn, quần áo không đổi', du() === truoc);
    m.bam('6/6'); await m.chay(4); m.bam('Đọc lại lá thư'); await m.tai(600); m.bam('Gấp thư lại'); kiem('đọc lại thư thì cảnh diễn lại', await doi());
  } },
  'vuon-kin': { q: 'thu&cam&buoi=ngay', async f(m) {
    const t = m.thu(), du = () => JSON.stringify([t.tt().nha3, t.tt().vuon, { ...t.tt().mac3, cuoi: 0 }]), n = t.kn.xong; let Z = -400;
    await di(m, -8.9, 9.35); const truoc = du(); await m.chay(12); kiem('cạnh luống hoa có cánh cửa nhỏ', nutViec(m).includes('Mở cửa nhỏ'), { nut: nutViec(m), vt: t.vt });
    m.bam('Mở cửa nhỏ'); await m.toi(() => t.vk(), 3000); await m.toi(() => !m.doc.querySelector('.man-noc'), 400); await m.chay(160);
    if (!kiem('vào được vườn bí mật', !!t.vk(), m.lois.slice(0, 2))) return;
    kiem('bước vào rồi đứng lại trên lối đá', Math.abs(t.vt.x) < 0.3 && t.vt.z > Z + 1 && t.vt.z < Z + 3, t.vt);
    const L = [-126, -80, -33, 33, 80, 126].map((d) => [Math.sin(d * Math.PI / 180) * 4.25, -Math.cos(d * Math.PI / 180) * 4.25]); let du6 = 0, nut6 = [], cam = 0;
    for (const [x, z] of L) { await di(m, x * 0.68, Z + z * 0.68); await m.chay(8); const b = nutViec(m); nut6.push(b[0]); if (b.includes('Ngắm hoa') || b.includes('Xem mầm')) du6++; await di(m, x, Z + z); if (Math.hypot(t.vt.x - x, t.vt.z - Z - z) < 1.1) cam++; const p = t.may.position; if (!(p.y > 0.2 && p.y < 9 && Math.hypot(p.x, p.z - Z) < 9)) cam++; }
    kiem('tới được cả sáu luống', du6 === 6, nut6); kiem('số luống nở đúng bằng số kỷ niệm đã mở', nut6.filter((b) => b === 'Ngắm hoa').length === n, [n, nut6]); kiem('không giẫm lên luống, máy quay ở trong vườn', !cam, cam);
    m.bam(nut6[5]); await m.chay(4); kiem('bấm xem luống thì có lời', /kỷ niệm/.test(m.chu('.nhac')), m.chu('.nhac'));
    for (const [x, z] of [[9, 0], [0, 9], [-9, 0], [0, -9]]) { await di(m, x, Z + z); if (Math.hypot(t.vt.x, t.vt.z - Z) > 5.35) cam++; } kiem('không đi lọt qua bờ giậu', !cam, t.vt);
    await di(m, 0.4, Z - 3.6); await m.chay(8); kiem('có nút Ngồi ghế đôi', m.bam('Ngồi ghế đôi'), nutViec(m)); await m.toi(() => nutViec(m).includes('Đứng dậy'), 400); await m.chay(120);
    const g = t.nguoi.goc.position; kiem('ngồi trên ghế', Math.abs(g.z - (Z - 4.75)) < 0.3 && g.y > 0.02, g); m.bam('Đứng dậy'); await m.chay(120); kiem('đứng dậy được', !nutViec(m).includes('Đứng dậy'), nutViec(m));
    m.bam('Về vườn nhà'); await m.toi(() => !t.vk(), 600); await m.toi(() => !m.doc.querySelector('.man-noc'), 300); await m.chay(20);
    kiem('về đúng trước cánh cửa', !t.vk() && Math.hypot(t.vt.x + 9.2, t.vt.z - 9.35) < 0.5, t.vt); const cu = t.vt.clone(); await di(m, -7.5, 11.4); kiem('đi lại bình thường', cu.distanceTo(t.vt) > 1, t.vt);
    await di(m, -8.9, 9.35); await m.chay(12); m.bam('Mở cửa nhỏ'); await m.toi(() => t.vk(), 3000); await m.toi(() => !m.doc.querySelector('.man-noc'), 400); kiem('vào lần hai được', !!t.vk()); m.bam('Về vườn nhà'); await m.toi(() => !t.vk(), 600); await m.chay(40);
    kiem('không đụng gì vào đồ đạc, vườn, quần áo', du() === truoc, khac(JSON.parse(truoc), JSON.parse(du()))); nhoLai(m);
  } },
  'ninh-binh': { q: 'thu&cam&buoi=ngay', async f(m) {
    const t = m.thu(), du = () => JSON.stringify([t.tt().nha3, t.tt().vuon, t.tt().mac3]), truoc = du(); let cho;
    kiem('ở nhà thì không thấy nút ra bến', !m.nut('Ra bến thuyền'));
    await di(m, 0.9, 15.9); await m.chay(12); cho = [t.vt.x, t.vt.z]; kiem('lại gần biển chỉ đường thì ra được bến', m.bam('Ra bến thuyền'), nutViec(m)); await m.toi(() => t.nb(), 3000); await m.chay(20);
    if (!kiem('ra được bến thuyền', !!t.nb(), m.lois.slice(0, 2))) return;
    const n = t.nb(); kiem('hai người ngồi trên thuyền', !!n.doi && Math.abs(t.nguoi.goc.position.y - n.noi.thuyen.position.y) < 0.6);
    kiem('chưa bấm thì thuyền đứng ở bến', n.s < 8 && n.toc === 0, n.s);
    m.bam('Chèo đi'); await m.chay(120); kiem('bấm Chèo đi thì thuyền trôi', n.s > 9 && n.toc > 0.8, [n.s, n.toc]);
    m.bam('Nghỉ tay'); await m.chay(300); kiem('Nghỉ tay thì chậm dần', n.toc < 0.2, n.toc);
    n.tuDi = true; let k = 0, hong = 0; const may = t.may.position, canh = n.daXem; let gan = 9;
    while (!n.cuoiSong && k++ < 400) { await m.chay(20); if (n.lucNay) { if (n.lucNay === 'song' && n.kGan > 0.6 && m.nut('Bỏ qua')) m.bam('Bỏ qua'); gan = Math.min(gan, may.distanceTo(t.vt)); } if (![may.x, may.y, may.z].every(Number.isFinite) || may.y < 0.3) hong++; }
    kiem('đủ bốn khoảnh khắc, máy quay có lại gần, bỏ qua được', canh.size === 4 && gan < 2.6 && !n.lucNay && n.kGan < 0.1, [[...canh], gan, n.kGan]); kiem('chèo một mạch tới đầm sen', n.cuoiSong, [n.s, k]); kiem('máy quay luôn ở trên mặt nước', !hong, hong);
    await m.chay(12); const c = n.noi.nhapNho.d.length; for (let i = 0; i < 20; i++) { m.bam('Thả hoa đăng'); await m.chay(4); }
    kiem('thả hoa đăng, nhiều quá thì bông cũ lùi lại', n.noi.nhapNho.d.length === c + 14, [c, n.noi.nhapNho.d.length]);
    m.bam('Chèo lại từ bến'); await m.chay(5); kiem('quay lại bến', n.s < 8.5, n.s);
    await m.chay(12); m.bam('Về nhà'); await m.toi(() => !t.nb(), 2000); await m.chay(30);
    kiem('về đúng chỗ cũ, không đổi đồ hay nhà', du() === truoc && Math.hypot(t.vt.x - cho[0], t.vt.z - cho[1]) < 0.3, [t.vt, cho]);
    let p = 0; t.nguoi.goc.traverse((o) => (p += o.name === 'ao_phao')); kiem('cởi áo phao', p === 0);
    const cu = t.nguoi.themTep; t.nguoi.themTep = async () => false; await m.chay(12); m.bam('Ra bến thuyền'); await m.tai(200); await m.chay(40); t.nguoi.themTep = cu;
    kiem('tải hỏng thì đứng yên ở nhà, đồ vẫn nguyên', !t.nb() && du() === truoc && !m.doc.querySelector('.o-song'), nutViec(m));
    await m.toi(() => !m.doc.querySelector('.man-noc'), 300); await m.chay(12); m.bam('Ra bến thuyền'); await m.toi(() => t.nb(), 3000); await m.chay(20); kiem('ra lại lần hai được', !!t.nb()); t.sangNB(false); await m.toi(() => !t.nb(), 2000); await m.chay(20);
  } },
  cuoi: { q: 'thu&cam', async f(m) {
    const t = m.thu(); kiem('mở lại: đủ sáu kỷ niệm và đã đọc thư', t.kn.xong === 6 && t.kn.docThu && m.chu('.chip-kn') === '6/6'); const truoc = structuredClone(t.tt().mac3);
    await toiTang(m, 1); await di(m, 5.9, 1.0); await m.chay(12); if (!kiem('có nút Phối váy cưới', nutViec(m).includes('Phối váy cưới'), { nut: nutViec(m), vt: t.vt })) return;
    m.bam('Phối váy cưới'); await m.tai(900); m.bam('Mặc thử'); await m.chay(6); for (const [tb, i] of [['Thân váy', 1], ['Chân váy', 0], ['Tay áo', 2], ['Khăn voan', 2], ['Hoa', 3], ['Bục', 2]]) { tab(m, tb); await m.chay(2); m.bam([...m.doc.querySelectorAll('.khay3 button.o')][i]); await m.chay(4); } tab(m, 'Màu'); m.bam([...m.doc.querySelectorAll('.khay3 .mau')][1]); await m.chay(4);
    const c = t.tt().mac3.cuoi; kiem('phối đủ bảy phần', c.than === 'cuoi_than_v' && c.tay === 'cuoi_tay_ren' && c.khan === 'cuoi_khan_ngan' && !!c.hoa && c.buc === 'buc_tim' && c.mau !== '#ffffff', c); kiem('đang mặc váy cưới, đủ lưới', ['cuoi_than_v', 'cuoi_chan_xoe', 'cuoi_tay_ren', 'cuoi_khan_ngan'].every((l) => t.nguoi.luoi.get(l)?.visible));
    m.bam('Ra sân khấu'); await m.toi(() => t.sk(), 600); await m.chay(60); kiem('ra tới sân khấu', !!t.sk()); t.di(0, 400 + 1); await m.toi(() => t.vt.z < 402, 900); await m.chay(120); kiem('đi hết thảm, sân khấu sáng', t.sk()?.sang > 0.95, { z: t.vt.z, sang: t.sk()?.sang }); if (kiem('có nút Xoay một vòng', m.bam('Xoay một vòng'), nutViec(m))) await m.chay(100);
    m.bam('Về phòng thay đồ'); await m.toi(() => !t.sk(), 300); await m.chay(40); kiem('về phòng thay đồ', !t.sk() && tang(m) === 1); kiem('tự mặc váy rồi mới ra sân khấu thì về vẫn mặc', t.tt().mac3.vay.id === 'vay-cuoi');
    fs.writeFileSync(path.join(os.tmpdir(), 'choi-thu-truoc-cuoi.json'), JSON.stringify(truoc));
  } },
  'cuoi-lai': { q: 'thu&cam', async f(m) {
    const t = m.thu(), truoc = JSON.parse(fs.readFileSync(path.join(os.tmpdir(), 'choi-thu-truoc-cuoi.json'), 'utf8')); const thuong = () => t.tt().mac3.vay.id === truoc.vay.id && t.tt().mac3.khoac?.id === truoc.khoac?.id; kiem('mở lại thì mặc đồ thường ngày, váy đã phối còn nguyên', thuong() && !t.nguoi.luoi.get('cuoi_than_v')?.visible && t.tt().mac3.cuoi.than === 'cuoi_than_v', t.tt().mac3);
    await toiTang(m, 1); await di(m, 5.9, 1.0); await m.chay(12); m.bam('Ra sân khấu'); await m.toi(() => t.sk(), 600); await m.chay(40); kiem('ra sân khấu thì mặc váy cưới', t.tt().mac3.vay.id === 'vay-cuoi'); m.bam('Về phòng thay đồ'); await m.toi(() => !t.sk(), 300); await m.chay(40); kiem('về phòng thì thay lại đồ thường', thuong(), t.tt().mac3);
    await di(m, 5.9, 1.0); await m.chay(12); m.bam('Phối váy cưới'); await m.tai(600); m.bam('Mặc thử'); await m.chay(6); m.bam('Đặt lên giá'); await m.chay(6); kiem('đặt lên giá thì mặc lại đúng bộ trước, kể cả áo khoác', t.tt().mac3.vay.id === truoc.vay.id && t.tt().mac3.khoac?.id === truoc.khoac?.id, t.tt().mac3); m.bam('Xong'); await m.chay(10);
  } },
  so: { q: 'thu&cam', async f(m) {
    const t = m.thu(); m.bam('Sổ'); await m.chay(20); kiem('sổ mở', m.doc.getElementById('khung').textContent.length > 0 && !!m.nut('Đóng') || !!m.nut('Xong')); (m.bam('Đóng') || m.bam('Xong')); await m.chay(4);
    m.bam('Cài đặt'); await m.chay(4); const ma = m.doc.querySelector('textarea[readonly]').value; kiem('có mã lưu nhà', /^NHA1\./.test(ma)); for (const b of ['Ban ngày', 'Mưa', 'Giờ thật']) m.bam(b, m.doc.querySelector('.tam')); await m.chay(4); m.bam('Hiện số đo'); await m.chay(40); kiem('hiện số đo khung hình', /hình\/giây/.test(m.chu('.do-so'))); m.bam('Tắt số đo'); m.bam('Đóng', m.doc.querySelector('.tam')); await m.chay(3);
    const cu = gon(t.tt()); m.bam('Cài đặt'); await m.chay(2); m.bam('Làm lại từ đầu'); await m.chay(2); m.bam('Xoá hết và làm lại?'); await m.chay(30); kiem('làm lại từ đầu', t.tt().kyNiem.length === 0 && t.tt().vuon.length === 0 && m.chu('.chip-kn') === '0/6', m.chu('.chip-kn'));
    m.bam('Cài đặt'); await m.chay(2); const dan = [...m.doc.querySelectorAll('textarea')].find((x) => !x.readOnly && !x.hasAttribute('readonly')); dan.value = ma.slice(0, -3) + 'abc'; m.bam('Mở nhà từ mã'); await m.chay(2); kiem('mã sai thì báo, không đổi nhà', m.chu('.nhac').includes('chưa đúng') && t.tt().vuon.length === 0, m.chu('.nhac'));
    dan.value = ma.replace(/(.{70})/g, '$1\n'); m.bam('Mở nhà từ mã'); m.bam('Thay căn nhà hiện tại?'); await m.tai(300); const k = khac({ ...cu, cai: 0 }, { ...gon(t.tt()), cai: 0 }); kiem('mở nhà từ mã thì y như cũ', !k.length, k); kiem('quần áo hiện đúng sau khi mở từ mã', t.nguoi.luoi.get('vay_nhung')?.visible === (t.tt().mac3.vay.id === 'vay-nhung'));
    m.bam('Kiểu nhà'); await m.chay(4); tab(m, 'Hàng rào'); await m.chay(2); m.bam([...m.doc.querySelectorAll('.tt-mau .mau')][3]); tab(m, 'Tường ngoài'); m.bam([...m.doc.querySelectorAll('.tt-mau .mau')][2]); await m.chay(4); kiem('đổi màu rào, tường ngoài', t.tt().nha3.trang?.ngoai?.rao === 'hong' && t.tt().nha3.trang.ngoai['tuong-ngoai'] === 'hong', t.tt().nha3.trang); tab(m, 'Kiểu nhà'); await m.chay(2); const ds = [...m.doc.querySelectorAll('.khay3 button.o')]; kiem('có các kiểu nhà', ds.length >= 4, ds.length); m.bam(ds.find((b) => b.getAttribute('aria-pressed') !== 'true')); await m.chay(30); kiem('đổi sang nhà mái ngói thì mở lại trang', m.taiLai.so >= 1 && !!m.luu().nha3.kieu, { so: m.taiLai.so, kieu: m.luu().nha3.kieu });
  } },
  'nha-ngoi': { q: 'thu&cam&buoi=ngay', async f(m) { const t = m.thu(); kiem('nhà mái ngói, kỷ niệm còn đủ', t.kn.xong === 6); m.bam('Kiểu nhà'); await m.chay(4); for (const b of [...m.doc.querySelectorAll('.khay3 button.o')].slice(1)) { m.bam(b); await m.chay(3); } m.bam([...m.doc.querySelectorAll('.khay3 button.o')].find((b) => /mới|Hiện đại|ấm/i.test(b.textContent)) ?? [...m.doc.querySelectorAll('.khay3 button.o')][0]); await m.chay(30); m.bam('Xong'); kiem('về lại nhà mới', m.taiLai.so >= 1, m.taiLai.so); } },
};
const THU_TU = Object.keys(PHAN);

if (process.argv[2] === '--phan') {
  const [, , , ten, dist, vao, ra] = process.argv, p = PHAN[ten], kho = fs.existsSync(vao) ? JSON.parse(fs.readFileSync(vao, 'utf8')) : {};
  const m = await moGame({ dist, query: p.q, kho });
  kiem('mở được game', !!m.thu(), m.chu('.man-che') + m.lois.join('\n'));
  if (m.thu()) {
    await m.chay(5);
    if (kho[KHOA]) { const k = khac(gon(JSON.parse(kho[KHOA])), gon(m.thu().tt())); const that = k.filter((x) => !/^\.dem:|: undefined ≠|^\.mac3\.vay\.id: "vay-cuoi"/.test(x)); kiem('mở lại y như lúc tắt', !that.length, that); }
    try { await p.f(m); } catch (e) { kiem('chạy hết phần này', false, e.stack); }
    yen(m); nhoLai(m);
  }
  fs.writeFileSync(ra, JSON.stringify(m.kho())); fs.writeFileSync(ra + '.so', JSON.stringify([dat, hong])); process.exit(0);
}
void webcrypto;
const a = process.argv.slice(2), dist = path.resolve(a[0] && fs.existsSync(path.join(a[0], 'the-gioi.html')) ? a.shift() : path.join(GOC, 'dist')), chon = a.length ? a : THU_TU;
const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'choi-thu-')); let kho = path.join(tam, 'dau.json'); let D = 0, H = 0; const t0 = Date.now();
if (process.env.LUU) fs.writeFileSync(kho, JSON.stringify({ [KHOA]: fs.readFileSync(process.env.LUU, 'utf8') }));
for (const p of chon) {
  console.log('\n== ' + p); const ra = path.join(tam, p + '.json');
  const r = spawnSync(process.execPath, [TEP, '--phan', p, dist, kho, ra], { stdio: 'inherit', timeout: 240000 });
  if (!fs.existsSync(ra + '.so')) { H++; console.log('HỎNG  phần này dừng giữa chừng, mã', r.status, r.signal ?? ''); continue; }
  const [x, y] = JSON.parse(fs.readFileSync(ra + '.so', 'utf8')); D += x; H += y; kho = ra;
}
console.log(`\n${D} đạt, ${H} hỏng, ${((Date.now() - t0) / 1000).toFixed(0)} giây. Kho lưu từng phần: ${tam}`); process.exit(H ? 1 : 0);
