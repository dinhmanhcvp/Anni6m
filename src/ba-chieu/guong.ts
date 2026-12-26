// Thay đồ và trang điểm ngay trên nhân vật 3D: tấm khay ở dưới, nhân vật đứng phía trên, rê để xoay.
import { boDo3, mauDa3, mauToc3, nhom3, type MonMac3 } from '../du-lieu/tu-do-3d';
import { mauMa, mauMat, mauMoi } from '../du-lieu/trang-phuc';
import type { Mac, NguoiMac, TienTrinh } from '../luu';
import { amThanh } from '../am-thanh';
import { cacTab, h, hangMau, nut, thanhKeo } from '../giao-dien/chung';

export interface NoiGuong { tt: () => TienTrinh; daDoi(): void; dong(): void; bao(s: string): void; soi(k: 'than' | 'mat' | 'toc' | 'chan'): void; mac(cuoi?: boolean): void; veMat(): void; chup(m: MonMac3, mau: string): HTMLCanvasElement }
const khung = (ten: string, noi: NoiGuong, than: HTMLElement) => h('section', { class: 'khay3', role: 'dialog', 'aria-label': ten }, h('header', {}, h('span', { class: 'ten-tay' }, ten), nut('xong', 'Xong', noi.dong, 'chinh')), than);

export function moTuDo3(noi: NoiGuong): HTMLElement {
  const n = () => noi.tt().mac3; let tab: (typeof nhom3)[number][0] = 'vay'; const day = h('div', { class: 'day' }), choMau = h('div', { class: 'cho-mau' });
  const dang = (m: MonMac3): Mac | undefined => (m.nhom === 'phu-kien' ? n().phuKien.find((p) => p.id === m.id) : [n().vay, n().khoac, n().toc, n().giay].find((x) => x?.id === m.id));
  const mauCua = (m: MonMac3) => (m.nhom === 'toc' ? mauToc3 : m.mau);
  const doi = (cuoi = true) => { noi.daDoi(); noi.mac(cuoi); ve(); };
  const ve = () => {
    const cuon = day.scrollLeft; day.replaceChildren(); choMau.replaceChildren();
    if (tab === 'da') { choMau.append(hangMau(mauDa3, n().da, (c) => { n().da = c; doi(false); })); return; }
    if (tab === 'bo') { noi.tt().boDo3.forEach((b, i) => { const o = h('button', { type: 'button', class: 'o' }, h('span', { class: 'o-hinh' }), h('span', { class: 'o-ten' }, b ? `Bộ ${i + 1}` : 'Chạm để lưu')); if (b) { const m = boDo3.find((x) => x.id === b.vay.id); if (m) o.firstElementChild!.append(noi.chup(m, b.vay.mau)); } o.addEventListener('click', () => { if (b) { noi.tt().mac3 = structuredClone(b); amThanh.phat('vai'); doi(); } else { noi.tt().boDo3[i] = structuredClone(n()); amThanh.phat('no'); noi.daDoi(); noi.bao(`Đã cất bộ ${i + 1}. Chạm vào để mặc lại.`); ve(); } }); day.append(o); if (b) { const x = nut('cat', `Bỏ bộ ${i + 1}`, () => { noi.tt().boDo3[i] = null; noi.daDoi(); ve(); }); day.append(x); } }); return; }
    for (const m of boDo3.filter((b) => b.nhom === tab)) {
      const d = dang(m), mau = d?.mau ?? mauCua(m)[0] ?? '#ffffff', o = h('button', { type: 'button', class: 'o', 'aria-pressed': String(!!d) }, h('span', { class: 'o-hinh' }, noi.chup(m, mau)), h('span', { class: 'o-ten' }, m.ten));
      o.addEventListener('click', () => { amThanh.phat('vai'); const v = { id: m.id, mau: mauCua(m)[0] ?? '#ffffff' }, x: NguoiMac = n(); if (m.nhom === 'phu-kien') x.phuKien = d ? x.phuKien.filter((p) => p.id !== m.id) : [...x.phuKien, v]; else if (m.nhom === 'khoac') { if (d) delete x.khoac; else { x.khoac = v; if (x.vay.id === 'ao-dai') x.vay = { id: 'vay-trang', mau: '#ffffff' }; } } else { if (d) return; x[m.nhom] = v; if (m.id === 'ao-dai') delete x.khoac; } doi(); }); day.append(o);
      if (d && mauCua(m).length) choMau.replaceChildren(hangMau(mauCua(m), d.mau, (c) => { const e = dang(m); if (e) { e.mau = c; doi(false); } }));
    }
    day.scrollLeft = cuon;
  };
  ve(); noi.soi('than');
  return khung('Tủ đồ', noi, h('div', { class: 'khay3-than' }, cacTab(nhom3, tab, (t) => { tab = t; day.scrollLeft = 0; noi.soi(t === 'toc' ? 'toc' : t === 'giay' ? 'chan' : t === 'da' || t === 'phu-kien' ? 'toc' : 'than'); ve(); }), choMau, day));
}

export function moTrangDiem3(noi: NoiGuong): HTMLElement {
  const n = () => noi.tt().mac3; let tab: 'mat' | 'ma' | 'moi' = 'mat'; const cho = h('div', { class: 'khay3-mat' }); let hen = 0;
  const doi = () => { cancelAnimationFrame(hen); hen = requestAnimationFrame(() => noi.veMat()); };
  const ve = () => { const k = tab, v = n()[k], bang = k === 'mat' ? ['#db7480', ...mauMat] : k === 'ma' ? mauMa : ['#cf3f4b', ...mauMoi]; cho.replaceChildren(hangMau(bang, v.mau, (c) => { v.mau = c; if (v.dam < .15) { v.dam = k === 'moi' ? .8 : .5; ve(); } doi(); noi.daDoi(); }), thanhKeo('Độ đậm', v.dam, (x) => { v.dam = x; doi(); }, noi.daDoi)); };
  ve(); noi.soi('mat');
  return khung('Bàn trang điểm', noi, h('div', { class: 'khay3-than' }, cacTab<'mat' | 'ma' | 'moi'>([['mat', 'Phấn mắt'], ['ma', 'Má hồng'], ['moi', 'Son môi']], tab, (t) => { tab = t; ve(); }), cho));
}
