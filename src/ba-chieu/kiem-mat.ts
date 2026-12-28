// Trang kiểm phần vẽ mặt, mở bằng ?kiem-mat. Không cần WebGL: vẽ mặt ra khung thường và ghi rõ lớp nào hỏng.
import { h } from '../giao-dien/chung';
import type { NguoiMoi } from './nguoi-glb';

export async function kiemMat(goc: HTMLElement, nap: Promise<NguoiMoi>) {
  const dong: string[] = []; const doc = (c: HTMLCanvasElement) => { try { c.getContext('2d')!.getImageData(0, 0, 1, 1); return 'đọc được'; } catch (e) { return 'bị khoá (' + (e as Error).name + ')'; } };
  for (const [ten, cors] of [['ảnh rời, cách cũ', false], ['ảnh rời, có xin phép', true]] as const) { const i = new Image(); if (cors) i.crossOrigin = 'anonymous'; const ok = await new Promise<boolean>((x) => { i.onload = () => x(true); i.onerror = () => x(false); i.src = import.meta.env.BASE_URL + 'bieu-tuong-180.png?' + (cors ? 'b' : 'a'); }); const c = document.createElement('canvas'); c.width = c.height = 8; if (ok) c.getContext('2d')!.drawImage(i, 0, 0, 8, 8); dong.push(`${ten}: ${ok ? doc(c) : 'không tải được'}`); }
  let c: HTMLCanvasElement | null = null; try { const n = await nap; c = n.khungMat(); dong.push('mặt trong game: ' + (n.loiMat || 'đủ lớp, ' + doc(c))); } catch (e) { dong.push('mặt trong game: ' + (e as Error).message); }
  if (c) { c.style.cssText = 'width:300px;height:300px;border-radius:18px'; } goc.replaceChildren(h('div', { style: 'padding:24px;display:grid;gap:10px;font-size:15px' }, h('b', {}, 'Kiểm phần vẽ mặt'), ...dong.map((d) => h('span', {}, d)), ...(c ? [c] : []), h('small', {}, navigator.userAgent)));
}

/** Xem riêng tấm phối váy, mở bằng ?kiem-khay: không cần WebGL. */
export async function kiemKhay(goc: HTMLElement) {
  const { moPhoiVay } = await import('./phong-thay-do'), { cuoiMacDinh } = await import('../luu'); const b = cuoiMacDinh(); let mac = false; const hinh = () => { const c = document.createElement('canvas'); c.width = c.height = 176; const g = c.getContext('2d')!; g.fillStyle = '#f3d6cd'; g.beginPath(); g.moveTo(88, 20); g.lineTo(150, 160); g.lineTo(26, 160); g.fill(); return c; };
  goc.replaceChildren(moPhoiVay({ bo: () => b, dangMac: () => mac, mac: (o) => { mac = o; }, doi: () => {}, dong: () => {}, co: () => true, chup: hinh }));
}
