// Biển số nhà cạnh cửa chính: tấm men bầu dục viền đồng. Chưa đặt số thì biển là một bó hoa vẽ tay.
import * as T from 'three';
import { Khoi, type V3 } from './khoi';
import { hoaHong } from './do';
import { phien } from './khoi';
import { docBien } from '../luu';
import { h, hinhNho } from '../giao-dien/chung';
import { amThanh } from '../am-thanh';

const W = 0.36,
  H = 0.235,
  nua = Math.PI / 2;
const canh = (g: CanvasRenderingContext2D, x: number, y: number, r: number, a: number, mau: string) => {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.fillStyle = mau;
  g.beginPath();
  g.moveTo(0, 0);
  g.bezierCurveTo(r * 0.75, -r * 0.25, r * 0.6, -r, 0, -r * 1.05);
  g.bezierCurveTo(-r * 0.6, -r, -r * 0.75, -r * 0.25, 0, 0);
  g.fill();
  g.restore();
};
function hoa(g: CanvasRenderingContext2D, x: number, y: number, r: number, mau: string, dam: string) {
  for (let i = 0; i < 5; i++) canh(g, x, y, r, (i / 5) * Math.PI * 2 + 0.2, mau);
  for (let i = 0; i < 5; i++) canh(g, x, y, r * 0.5, (i / 5) * Math.PI * 2 + 0.2, dam);
  g.fillStyle = '#e8b04c';
  g.beginPath();
  g.arc(x, y, r * 0.2, 0, 7);
  g.fill();
}
/** Mặt biển: số ở giữa kẹp hai nhành lá, hoặc cành hoa khi để trống. */
export function veMatBien(c: HTMLCanvasElement, so: string) {
  c.width = 384;
  c.height = 256;
  const g = c.getContext('2d')!;
  const n = g.createLinearGradient(0, 0, 0, 256);
  n.addColorStop(0, '#fffdf6');
  n.addColorStop(1, '#f8ebd9');
  g.fillStyle = n;
  g.fillRect(0, 0, 384, 256);
  g.strokeStyle = '#7f9fc0';
  g.lineWidth = 3;
  g.beginPath();
  g.ellipse(192, 128, 166, 102, 0, 0, 7);
  g.stroke();
  g.lineWidth = 1.2;
  g.beginPath();
  g.ellipse(192, 128, 159, 95, 0, 0, 7);
  g.stroke();
  const nhanh = (x: number, y: number, s: number, d: number) => {
    g.strokeStyle = '#7d9f72';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + s * d * 0.55, y + 4, x + s * d, y - d * 0.3);
    g.stroke();
    for (let i = 1; i <= 5; i++) {
      const t = i / 5.4,
        X = x + s * d * (1.1 * t * (1 - t) + t * t),
        Y = y + 8 * t * (1 - t) - d * 0.3 * t * t;
      for (const q of [-1, 1]) canh(g, X, Y, d * 0.17, s * (nua - 0.25) + q * 0.95, q > 0 ? '#8fb283' : '#a9c597');
    }
  };
  if (so) {
    g.fillStyle = '#4f6f94';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const ho = getComputedStyle(document.documentElement).getPropertyValue('--tieu-de') || 'Georgia, serif';
    let co = 116;
    do g.font = `600 ${co}px ${ho}`;
    while (g.measureText(so).width > 232 && (co -= 4) > 40);
    g.fillText(so, 192, 118);
    nhanh(182, 192, -1, 74);
    nhanh(202, 192, 1, 74);
    hoa(g, 192, 190, 17, '#eea3a6', '#d9697e');
  } else {
    nhanh(172, 140, -1, 112);
    nhanh(212, 140, 1, 112);
    hoa(g, 192, 122, 44, '#f0a9aa', '#dd7383');
    hoa(g, 134, 142, 25, '#a9bfe0', '#7f9fc9');
    hoa(g, 250, 142, 25, '#f6cf9a', '#e6a765');
    hoa(g, 160, 174, 17, '#f7d3cf', '#e79aa0');
    hoa(g, 226, 174, 17, '#d9c6e8', '#b296cf');
  }
}
export class BienNha {
  readonly nhom = new T.Group();
  private c = document.createElement('canvas');
  private anh: T.CanvasTexture;
  private so: string | null = null;
  constructor(at: V3) {
    this.anh = new T.CanvasTexture(this.c);
    this.anh.colorSpace = T.SRGBColorSpace;
    this.anh.anisotropy = 4;
    const k = new Khoi(),
      vien = (r: number, z: number): V3[] => Array.from({ length: 32 }, (_, i): V3 => [Math.cos((i / 32) * nua * 4) * W * r, Math.sin((i / 32) * nua * 4) * H * r, z]);
    k.them(new T.CylinderGeometry(0.5, 0.5, 0.016, 48), { at: [0, 0, 0.006], xoay: [nua, 0, 0], co: [W, 1, H], mau: '#fff6e8' });
    k.ong(vien(0.5, 0.014), 0.0085, { mau: '#dba84f', vl: 'kim', kin: true, doan: 64, seg: 8 });
    for (const s of [-1, 1]) k.cau(0.0075, { at: [s * W * 0.452, 0, 0.0165], co: [1, 1, 0.6], mau: '#dba84f', vl: 'kim', seg: 10 });
    // cụm hồng nhỏ vắt trên đỉnh biển
    hoaHong(k, 0.027, '#e58a8f', { at: [0, H * 0.5 + 0.004, 0.024], xoay: [nua * 0.75, 0, 0] });
    for (const s of [-1, 1]) {
      hoaHong(k, 0.018, '#f6c9bd', { at: [s * 0.037, H * 0.5 - 0.004, 0.022], xoay: [nua * 0.75, s * 0.4, 0] });
      for (const q of [0, 1]) k.them(phien(0.045, 0.022, 0.4), { at: [s * (0.045 + q * 0.016), H * 0.5 - 0.006 - q * 0.008, 0.018], xoay: [0.3, 0, -s * (1.3 + q * 0.45)], mau: q ? '#a5c48f' : '#7da073', vl: 'la' });
    }
    const g = k.ra({ do: false }),
      m = new T.Mesh(new T.CircleGeometry(0.5, 48).scale(W * 0.985, H * 0.985, 1), new T.MeshStandardMaterial({ map: this.anh, roughness: 0.32 }));
    m.position.z = 0.0152;
    m.receiveShadow = true;
    this.nhom.add(g, m);
    this.nhom.position.set(...at);
    this.nhom.name = 'bien-nha';
  }
  cap(so = '') {
    if (so === this.so) return;
    this.so = so;
    veMatBien(this.c, so);
    this.anh.needsUpdate = true;
  }
}
export function moBienNha(noi: { so: string; doi: (s: string) => void; dong: () => void }): HTMLElement {
  const xem = h('canvas', { class: 'xem-bien' }),
    o = h('input', { type: 'text', class: 'o-bien', maxlength: 6, value: noi.so, placeholder: 'Số nhà', 'aria-label': 'Số nhà', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false' });
  veMatBien(xem, noi.so);
  o.addEventListener('input', () => {
    const s = docBien(o.value);
    if (s !== o.value) o.value = s;
    veMatBien(xem, s);
  });
  const xong = () => {
    amThanh.phat('dat');
    noi.doi(docBien(o.value));
    noi.dong();
  };
  o.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.key === 'Enter') xong();
  });
  return h(
    'div',
    { class: 'tam', role: 'dialog', 'aria-label': 'Biển số nhà' },
    h('header', {}, h('h2', {}, 'Biển số nhà'), h('button', { type: 'button', class: 'nut', 'aria-label': 'Đóng', onclick: noi.dong }, hinhNho('dong'))),
    xem,
    h('div', { class: 'chia' }, o, h('button', { type: 'button', class: 'nut-dai chinh', onclick: xong }, 'Gắn biển')),
    h('p', {}, 'Để trống thì biển là một cành hoa.'),
  );
}
