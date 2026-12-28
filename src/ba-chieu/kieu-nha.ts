// Kiểu mặt ngoài của căn nhà: đổi màu ngói, tường, cửa chớp, cửa chính ngay trên hình đã dựng, không phải xếp lại đồ.
import * as T from 'three';
import { amThanh } from '../am-thanh';
import { h, nut } from '../giao-dien/chung';

export interface KieuNha { id: string; ten: string; tuong: string; ngoi: string; chop: string; da: string }
export const kieuNha: KieuNha[] = [
  { id: 'do', ten: 'Mái đỏ, tường kem', tuong: '#fff0dc', ngoi: '#d9785a', chop: '#7fa892', da: '#cbb5a0' },
  { id: 'xanh', ten: 'Mái xanh, tường trắng', tuong: '#fdfbf6', ngoi: '#8c9aa6', chop: '#7e97a6', da: '#c3c6c8' },
  { id: 'hong', ten: 'Mái nâu, tường hồng', tuong: '#f8cdc2', ngoi: '#a5705f', chop: '#cb8d8c', da: '#dcb9ab' },
  { id: 'bo', ten: 'Mái rêu, tường vàng bơ', tuong: '#fbe8c2', ngoi: '#93997f', chop: '#b79373', da: '#cdb48f' },
];
type Loai = 'tuong' | 'ngoi' | 'chop' | 'da';
const hsl = { h: 0, s: 0, l: 0 }, c = new T.Color(), g = new T.Color(), d = new T.Color();
/** Màu này thuộc phần nào của mặt ngoài. */
const xet = (vl: string): Loai | null => { c.getHSL(hsl, T.SRGBColorSpace); const { h: H, s, l } = hsl; if (vl === 'go') return H > .26 && H < .48 && s > .08 ? 'chop' : null; if (vl !== 'vua') return null; if (H < .062 || H > .95) return s > .3 && l < .74 ? 'ngoi' : null; if (H < .085 && s > .45 && l < .72) return 'ngoi'; if (l > .84) return 'tuong'; return s < .42 && l > .5 && l < .84 ? 'da' : null; };
const goc = new WeakMap<T.BufferAttribute, { a: Float32Array; l: Uint8Array }>(), LOAI: Loai[] = ['tuong', 'ngoi', 'chop', 'da'];
/** Đổi màu các đỉnh theo kiểu, giữ sáng tối và lốm đốm của bản gốc. */
export function sonNha(nhom: T.Object3D[], id: string) {
  const k = kieuNha.find((q) => q.id === id) ?? kieuNha[0], k0 = kieuNha[0];
  const son = (at: T.BufferAttribute, vl: string) => { let o = goc.get(at); if (!o) { const a = Float32Array.from(at.array as Float32Array), l = new Uint8Array(at.count); for (let i = 0; i < at.count; i++) { c.setRGB(a[i * 3], a[i * 3 + 1], a[i * 3 + 2]); const q = xet(vl); l[i] = q ? LOAI.indexOf(q) + 1 : 0; } goc.set(at, o = { a, l }); }
    for (let i = 0; i < at.count; i++) { if (!o.l[i]) continue; const q = LOAI[o.l[i] - 1]; g.set(k0[q]); d.set(k[q]); at.setXYZ(i, Math.min(1, o.a[i * 3] * d.r / Math.max(.02, g.r)), Math.min(1, o.a[i * 3 + 1] * d.g / Math.max(.02, g.g)), Math.min(1, o.a[i * 3 + 2] * d.b / Math.max(.02, g.b))); } at.needsUpdate = true; };
  for (const n of nhom) n.traverse((m) => { if (m instanceof T.InstancedMesh) { if (m.instanceColor) son(m.instanceColor, 'vua'); } else if (m instanceof T.Mesh && (m.name === 'vua' || m.name === 'go')) { const a = m.geometry.getAttribute('color') as T.BufferAttribute | undefined; if (a) son(a, m.name); } });
}
/** Hình nhỏ của một kiểu, vẽ bằng canvas. */
const hinh = (k: KieuNha) => { const e = document.createElement('canvas'); e.width = e.height = 176; const v = e.getContext('2d')!; const nha = (x: number, y: number, w: number, cao: number) => { v.fillStyle = k.tuong; v.fillRect(x, y, w, cao); v.strokeStyle = 'rgba(120,80,60,.25)'; v.lineWidth = 2; v.strokeRect(x, y, w, cao); }; nha(18, 84, 140, 66); nha(52, 66, 72, 84); v.fillStyle = k.ngoi; for (const [a, b, w, q] of [[12, 84, 46, 26], [118, 84, 46, 26], [44, 66, 88, 34]] as const) { v.beginPath(); v.moveTo(a, b); v.lineTo(a + w, b); v.lineTo(a + w - 9, b - q); v.lineTo(a + 9, b - q); v.fill(); } v.fillStyle = 'rgba(255,255,255,.16)'; for (let i = 0; i < 4; i++) v.fillRect(48, 38 + i * 8, 80, 2); for (const [x, y] of [[62, 76], [100, 76], [28, 94], [134, 94], [28, 124], [134, 124], [62, 118]]) { v.fillStyle = k.chop; v.fillRect(x - 5, y, 24, 18); v.fillStyle = '#fff'; v.fillRect(x, y, 14, 18); v.fillStyle = '#cfe6ea'; v.fillRect(x + 1.5, y + 1.5, 11, 15); } v.fillStyle = k.chop; v.beginPath(); v.arc(106, 126, 9, Math.PI, 0); v.lineTo(115, 150); v.lineTo(97, 150); v.fill(); return e; };
export function moKieuNha(noi: { dang(): string; chon(id: string): void; dong(): void }): HTMLElement {
  const day = h('div', { class: 'day' }); const ve = () => day.replaceChildren(...kieuNha.map((k) => { const o = h('button', { type: 'button', class: 'o', 'aria-pressed': String(noi.dang() === k.id) }, h('span', { class: 'o-hinh' }, hinh(k)), h('span', { class: 'o-ten' }, k.ten)); o.addEventListener('click', () => { amThanh.phat('no'); noi.chon(k.id); ve(); }); return o; })); ve();
  return h('section', { class: 'khay3', role: 'dialog', 'aria-label': 'Kiểu nhà' }, h('header', {}, h('span', { class: 'ten-tay' }, 'Kiểu nhà'), nut('xong', 'Xong', noi.dong, 'chinh')), h('div', { class: 'khay3-than', style: 'min-height:0' }, day));
}
