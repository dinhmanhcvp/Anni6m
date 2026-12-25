// Nhân vật 3D: đầu, tóc từng lọn, váy xếp ly bay theo bước, mặt vẽ bằng canvas nên trang điểm đổi được ngay.
import * as T from 'three';
import type { NhanVat } from '../luu';
import { Khoi, matCong, ngau, nhieu, tron, type V3 } from './khoi';
import { chatLieu, dongHo, vienMem } from './chat-lieu';
import { hoaNho, duongChi } from './do';
import { no } from './nha';

const nua = Math.PI / 2, kep = T.MathUtils.clamp, DAU: V3 = [0, 1.235, 0];
/** Bề mặt đầu theo hướng (a: vòng quanh, 0 là trước mặt; f: từ đỉnh xuống cằm 0..PI). */
function matDau(a: number, f: number, them = 0): V3 {
  const y = Math.cos(f), s = Math.sin(f); let x = Math.sin(a) * s, z = Math.cos(a) * s; const d = Math.max(0, -y);
  x *= 1 - .2 * Math.pow(d, 2.4) + .05 * Math.exp(-(((y + .34) / .3) ** 2)); z *= z > 0 ? 1 - .1 * Math.pow(d, 2) : 1 - .25 * d; if (z > 0) z -= .05 * Math.exp(-(((y - .12) / .22) ** 2)) * Math.exp(-((x / .75) ** 2));
  const R = 1 + them; return [x * .188 * R, y * (y > 0 ? .205 : .186) * R, z * .178 * R];
}
export const CO_MAT = .44; // bề rộng vùng mặt chiếu lên canvas, mét

// ---------- Vẽ mặt ----------
export type MatKieu = 'mo' | 'nham' | 'cuoi';
export function veMat(c: HTMLCanvasElement, n: NhanVat, kieu: MatKieu, nhin: [number, number] = [0, 0]) {
  const W = c.width, g = c.getContext('2d')!, s = W / 1024; g.setTransform(s, 0, 0, s, 0, 0); g.clearRect(0, 0, 1024, 1024); g.translate(512, 512);
  const toc = tron(n.toc.mau, '#3a241c', .35), mem = (x: number, y: number, r: number, m: string, a: number, det = 1) => { const q = new T.Color(m), k = `${q.getHexString()}`; g.save(); g.translate(x, y); g.scale(1, det); const l = g.createRadialGradient(0, 0, 0, 0, 0, r); l.addColorStop(0, '#' + k + Math.round(a * 255).toString(16).padStart(2, '0')); l.addColorStop(1, '#' + k + '00'); g.fillStyle = l; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.restore(); };
  // má hồng, bóng mũi, bóng cổ
  for (const q of [-1, 1]) { mem(q * 232, 184, 112, n.ma.mau, .26 + .5 * n.ma.dam, .62); g.strokeStyle = n.ma.mau; g.globalAlpha = .55 * n.ma.dam; g.lineWidth = 6; g.lineCap = 'round'; for (const d of [-26, 0, 26]) { g.beginPath(); g.moveTo(q * 234 + d + 7, 178); g.lineTo(q * 234 + d - 7, 199); g.stroke(); } g.globalAlpha = 1; }
  mem(0, 146, 24, '#e79c82', .42, .6); mem(-4, 118, 15, '#fffaf0', .5); g.fillStyle = 'rgba(190,110,90,.5)'; for (const q of [-1, 1]) { g.beginPath(); g.ellipse(q * 11, 146, 4.5, 3, q * .3, 0, 7); g.fill(); }
  for (const q of [-1, 1]) {
    g.save(); g.translate(q * 163, 62); g.scale(q * 1.24, 1.24); // vẽ mắt phía ngoài hướng +x
    if (n.mat.dam > .02) { mem(4, -42, 105, n.mat.mau, .8 * n.mat.dam, .55); }
    // lông mày
    g.strokeStyle = toc; g.globalAlpha = .78; g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); g.moveTo(-58, -122); g.quadraticCurveTo(10, -156, 74, -122); g.stroke(); g.globalAlpha = 1;
    if (kieu === 'mo') {
      const mi = () => { g.beginPath(); g.moveTo(-70, 14); g.bezierCurveTo(-58, -48, -20, -76, 14, -74); g.bezierCurveTo(56, -72, 80, -32, 84, 2); g.bezierCurveTo(74, 48, 38, 70, 6, 70); g.bezierCurveTo(-32, 70, -58, 48, -70, 14); g.closePath(); };
      g.save(); mi(); g.fillStyle = '#fffdf9'; g.fill(); g.clip(); const x = 8 + nhin[0] * 14 * q, y = 2 + nhin[1] * 10; const l = g.createLinearGradient(0, y - 62, 0, y + 62); l.addColorStop(0, '#3c2219'); l.addColorStop(.5, '#7b4a30'); l.addColorStop(1, '#d59a62'); g.fillStyle = l; g.beginPath(); g.ellipse(x, y, 53, 61, 0, 0, 7); g.fill(); g.strokeStyle = '#3a2018'; g.lineWidth = 6; g.stroke();
      g.strokeStyle = 'rgba(255,214,150,.4)'; g.lineWidth = 3; for (let i = 0; i < 15; i++) { const a = .25 + i / 14 * 2.65; g.beginPath(); g.moveTo(x + Math.cos(a) * 27, y + Math.sin(a) * 32); g.lineTo(x + Math.cos(a) * 45, y + Math.sin(a) * 53); g.stroke(); } g.fillStyle = '#26130f'; g.beginPath(); g.ellipse(x, y - 2, 25, 31, 0, 0, 7); g.fill(); mem(x, y + 38, 38, '#ffd9a0', .55, .6);
      g.fillStyle = 'rgba(70,35,30,.3)'; g.fillRect(-90, -84, 190, 34); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(x - 19 * q, y - 25, 16, 20, 0, 0, 7); g.fill(); g.beginPath(); g.arc(x + 21 * q, y + 22, 8.5, 0, 7); g.fill(); g.beginPath(); g.arc(x + 9 * q, y - 34, 5, 0, 7); g.fill(); g.restore();
      // viền mi trên, mi cong, mí
      g.fillStyle = '#3a211b'; g.beginPath(); g.moveTo(-74, 18); g.bezierCurveTo(-62, -56, -22, -88, 14, -86); g.bezierCurveTo(60, -84, 88, -40, 100, -4); g.bezierCurveTo(84, -34, 54, -66, 14, -68); g.bezierCurveTo(-20, -69, -54, -42, -74, 18); g.fill(); g.strokeStyle = '#3a211b'; for (const [a, b, e, f, w] of [[84, -30, 118, -48, 9], [68, -54, 98, -80, 8], [44, -74, 64, -104, 7]]) { g.lineWidth = w; g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo((a + e) / 2 + 6, (b + f) / 2 + 6, e, f); g.stroke(); }
      g.strokeStyle = 'rgba(150,90,72,.55)'; g.lineWidth = 5; g.beginPath(); g.moveTo(-54, -72); g.quadraticCurveTo(10, -120, 74, -74); g.stroke(); g.strokeStyle = 'rgba(120,70,58,.55)'; g.lineWidth = 4.5; g.beginPath(); g.moveTo(-34, 68); g.quadraticCurveTo(8, 84, 58, 58); g.stroke(); mem(78, 48, 24, n.ma.mau, .35);
    } else { g.strokeStyle = '#3a211b'; g.lineWidth = 13; g.beginPath(); if (kieu === 'nham') { g.moveTo(-70, 8); g.quadraticCurveTo(8, 52, 88, 2); } else { g.moveTo(-70, 26); g.quadraticCurveTo(8, -58, 84, 24); } g.stroke(); g.lineWidth = 8; if (kieu === 'nham') for (const [a, b, e, f] of [[86, 4, 112, 14], [66, 18, 86, 38], [40, 27, 50, 50]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(e, f); g.stroke(); } else for (const [a, b, e, f] of [[82, 20, 108, 8], [66, -2, 90, -20]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(e, f); g.stroke(); } }
    g.restore();
  }
  // miệng, nhỏ và gần mũi
  g.translate(0, 34); g.scale(.86, .86);
  const moi = tron('#e39a90', n.moi.mau, n.moi.dam); g.lineCap = 'round';
  if (kieu === 'cuoi') { g.fillStyle = '#9c4148'; g.beginPath(); g.moveTo(-46, 210); g.quadraticCurveTo(0, 222, 46, 210); g.quadraticCurveTo(34, 262, 0, 262); g.quadraticCurveTo(-34, 262, -46, 210); g.fill(); g.save(); g.clip(); g.fillStyle = '#fffaf5'; g.fillRect(-46, 206, 92, 18); g.fillStyle = '#ef8f8c'; g.beginPath(); g.ellipse(0, 262, 26, 18, 0, 0, 7); g.fill(); g.restore(); g.strokeStyle = moi; g.lineWidth = 9; g.beginPath(); g.moveTo(-48, 208); g.quadraticCurveTo(0, 222, 48, 208); g.quadraticCurveTo(34, 266, 0, 266); g.quadraticCurveTo(-34, 266, -48, 208); g.stroke(); }
  else { g.fillStyle = moi; g.beginPath(); g.moveTo(-42, 216); g.bezierCurveTo(-24, 204, -10, 201, 0, 209); g.bezierCurveTo(10, 201, 24, 204, 42, 216); g.bezierCurveTo(22, 240, 10, 244, 0, 244); g.bezierCurveTo(-10, 244, -22, 240, -42, 216); g.fill(); g.strokeStyle = tron(moi, '#7a2c33', .55); g.lineWidth = 6; g.beginPath(); g.moveTo(-52, 211); g.quadraticCurveTo(-26, 224, 0, 219); g.quadraticCurveTo(26, 224, 52, 211); g.stroke(); mem(6, 232, 15, '#ffffff', .5, .5); }
  if (n.diem.id) { g.fillStyle = n.diem.mau; for (const q of [-1, 1]) for (const [x, y, r] of [[250, 150, 14], [282, 170, 10], [222, 172, 9]]) { g.save(); g.translate(q * x, y); g.beginPath(); if (n.diem.id === 'trai-tim') { g.moveTo(0, r); g.bezierCurveTo(-r * 2, -r * .4, -r * .6, -r * 1.5, 0, -r * .4); g.bezierCurveTo(r * .6, -r * 1.5, r * 2, -r * .4, 0, r); } else if (n.diem.id === 'ngoi-sao') for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - nua, R = i % 2 ? r * .5 : r * 1.2; g.lineTo(Math.cos(a) * R, Math.sin(a) * R); } else for (let i = 0; i < 5; i++) { const a = i * 1.2566; g.moveTo(Math.cos(a) * r * .6 + r * .5, Math.sin(a) * r * .6); g.arc(Math.cos(a) * r * .6, Math.sin(a) * r * .6, r * .5, 0, 7); } g.fill(); g.restore(); } }
}

// ---------- Tóc ----------
let vanToc: T.Texture | null = null;
function chatToc(): T.MeshStandardMaterial {
  if (!vanToc) { const c = document.createElement('canvas'); c.width = 64; c.height = 256; const g = c.getContext('2d')!, r = ngau(6); g.fillStyle = '#d8d8d8'; g.fillRect(0, 0, 64, 256); for (let i = 0; i < 90; i++) { const v = 150 + r() * 105 | 0; g.fillStyle = `rgba(${v},${v},${v},.5)`; g.fillRect(0, r() * 256, 64, 1 + r() * 5); } vanToc = new T.CanvasTexture(c); vanToc.wrapS = vanToc.wrapT = T.RepeatWrapping; vanToc.colorSpace = T.SRGBColorSpace; vanToc.anisotropy = 4; }
  return vienMem(new T.MeshStandardMaterial({ vertexColors: true, map: vanToc, bumpMap: vanToc, bumpScale: 1.2, roughness: .42, side: T.DoubleSide }), .5, '#ffcf9f') as T.MeshStandardMaterial;
}
/** Một lọn tóc: dải dày ôm theo mặt đầu, thon ở đuôi. */
function lon(ds: V3[], rong: (t: number) => number, day: number, mau: string, tam: V3 = [0, 0, 0], doan = 18): T.BufferGeometry {
  const c = new T.CatmullRomCurve3(ds.map((d) => new T.Vector3(...d)), false, 'centripetal'), S = 8, p: number[] = [], uv: number[] = [], cl: number[] = [], ix: number[] = [], P = new T.Vector3(), t = new T.Vector3(), o = new T.Vector3(), b = new T.Vector3(), g0 = new T.Color(mau), sang = new T.Color(tron(mau, '#e8b98a', .5)), toi = g0.clone().multiplyScalar(.66), q = new T.Color(); const lech = Math.abs(ds[0][0] * 37 + ds[ds.length - 1][2] * 91) % 1;
  for (let i = 0; i <= doan; i++) { const v = i / doan; c.getPointAt(v, P); c.getTangentAt(v, t); o.set(P.x - tam[0], (P.y - tam[1]) * .25, P.z - tam[2]).normalize(); b.crossVectors(t, o).normalize(); o.crossVectors(b, t).normalize(); const w = rong(v), d = day * Math.min(1, w / .02) * (v < .06 ? .5 + v * 8 : 1);
    q.copy(toi).lerp(g0, kep(v * 5, 0, 1)); const s = Math.exp(-(((v - .24) / .1) ** 2)) * .55 + Math.max(0, v - .6) * .5; q.lerp(sang, s);
    for (let j = 0; j <= S; j++) { const a = j / S * Math.PI * 2, x = Math.cos(a) * w, y = Math.sin(a) * d; p.push(P.x + b.x * x + o.x * y, P.y + b.y * x + o.y * y, P.z + b.z * x + o.z * y); uv.push(v * 1.2, lech + Math.cos(a) * w * 7 + (a > Math.PI ? .4 : 0)); const e = .8 + .2 * Math.sin(a); cl.push(q.r * e, q.g * e, q.b * e); } }
  for (let i = 0; i < doan; i++) for (let j = 0; j < S; j++) { const a = i * (S + 1) + j, d = a + S + 1; ix.push(a, d, a + 1, d, d + 1, a + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new T.Float32BufferAttribute(cl, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
/** Điểm trên tóc: đi theo mặt đầu, phồng thêm e. */
const tren = (a: number, f: number, e: number): V3 => matDau(a, f, e);

function gopLuoi(ds: T.BufferGeometry[]): T.BufferGeometry { const k = new Khoi(); for (const g of ds) k.them(g, { uv: true }); return k.luoi('mo')!; }

const lechVay = { value: new T.Vector3() }, lechToc = { value: new T.Vector3() };
/** Phần treo phía dưới gốc đưa theo quán tính. */
function dua(m: T.Material, u: { value: T.Vector3 }, gocY: number, dai: number, ten: string): T.Material { const cu = m.onBeforeCompile, ck = m.customProgramCacheKey(); m.onBeforeCompile = (s, r) => { cu.call(m, s, r); s.uniforms.uDua = u; s.uniforms.uGio2 = dongHo; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform vec3 uDua; uniform float uGio2;').replace('#include <begin_vertex>', `#include <begin_vertex>\n float qD = clamp((${gocY.toFixed(3)} - position.y) / ${dai.toFixed(3)}, 0., 1.); qD *= qD; transformed.xz += uDua.xz * qD; transformed.y += uDua.y * qD; transformed.x += sin(uGio2 * 1.7 + position.y * 9. + position.z * 6.) * .006 * qD;`); }; m.customProgramCacheKey = () => ck + ten; return m; }

/** Vải in hoa cho váy, nền theo màu đang chọn. */
function vaiHoa(mau: string): T.Texture { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d')!; g.fillStyle = mau; g.fillRect(0, 0, 256, 256); const r = ngau(8); for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(${r() < .5 ? '255,255,255' : '120,40,50'},.05)`; g.fillRect(r() * 256, r() * 256, 1.5, 5); } const hoa = (x: number, y: number, s: number) => { for (const a of [-256, 0, 256]) for (const b of [-256, 0, 256]) { g.save(); g.translate(x + a, y + b); g.scale(s, s); g.fillStyle = '#8fae7e'; for (const q of [-1, 1]) { g.beginPath(); g.ellipse(q * 17, 12, 10, 4.5, q * .5, 0, 7); g.fill(); } g.fillStyle = '#fffaf0'; for (let i = 0; i < 5; i++) { const t = i * 1.2566 - nua; g.beginPath(); g.ellipse(Math.cos(t) * 9, Math.sin(t) * 9, 8, 6.5, t, 0, 7); g.fill(); } g.fillStyle = '#eec069'; g.beginPath(); g.arc(0, 0, 5, 0, 7); g.fill(); g.restore(); } }; for (const [x, y, s] of [[64, 64, 1.35], [192, 64, .95], [0, 160, .95], [128, 170, 1.35], [64, 236, .7], [200, 236, .8]]) hoa(x, y, s); g.fillStyle = 'rgba(255,250,240,.8)'; for (const [x, y] of [[128, 20], [20, 110], [230, 130], [90, 128], [170, 118], [40, 200], [165, 225]]) { g.beginPath(); g.arc(x, y, 3.4, 0, 7); g.fill(); } const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }

export class Nguoi {
  readonly goc = new T.Group();
  private than = new T.Group(); private dau = new T.Group(); private tay: [T.Group, T.Group][] = []; private chan: [T.Group, T.Group][] = [];
  private mat: Record<MatKieu, T.CanvasTexture>; private vatMat: T.MeshStandardMaterial;
  buoc = 0; private chop = 2; private vui = 0; private v0 = new T.Vector3(); private luc = new T.Vector3(); private tocV = new T.Vector3(); private vayV = new T.Vector3(); private nghieng = 0; private nhanh = 0; private rac: { dispose(): void }[] = [];
  constructor(n: NhanVat) {
    const t = () => { const c = document.createElement('canvas'); c.width = c.height = 768; const x = new T.CanvasTexture(c); x.colorSpace = T.SRGBColorSpace; x.anisotropy = 8; return x; };
    this.mat = { mo: t(), nham: t(), cuoi: t() }; this.vatMat = new T.MeshStandardMaterial({ map: this.mat.mo, transparent: true, roughness: .55, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, depthWrite: false });
    this.goc.add(this.than); this.than.add(this.dau); this.dau.position.set(...DAU); this.thay(n);
  }
  veMat(n: NhanVat) { for (const k of ['mo', 'nham', 'cuoi'] as const) { veMat(this.mat[k].image as HTMLCanvasElement, n, k); this.mat[k].needsUpdate = true; } }
  cuoi(giay = 2) { this.vui = giay; }

  thay(n: NhanVat) {
    this.veMat(n); for (const r of this.rac) r.dispose(); this.rac = [];
    const xoa = (g: T.Object3D) => { g.traverse((o) => { if (o instanceof T.Mesh) o.geometry.dispose(); }); g.clear(); };
    xoa(this.dau); this.than.remove(this.dau); xoa(this.than); this.than.add(this.dau); this.tay = []; this.chan = [];
    const da = n.da, daTham = tron(da, '#d98d72', .28), them = (cha: T.Object3D, k: Khoi) => { const g = k.ra(); cha.add(g); return g; };
    const luoi = (cha: T.Object3D, g: T.BufferGeometry, m: T.Material, bong = true) => { const x = new T.Mesh(g, m); x.castShadow = bong; x.receiveShadow = true; cha.add(x); return x; };

    // ---------- Đầu ----------
    { const k = new Khoi(); k.them(matCong((u, v) => matDau((u - .5) * -nua * 4, .001 + v * (Math.PI - .002)), 48, 32, true), { mau: da, vl: 'da' });
      k.them(new T.SphereGeometry(.0085, 12, 8), { at: [0, -.053, .1715], co: [1, .75, .7], mau: da, vl: 'da' }); for (const s of [-1, 1]) { k.cau(.032, { at: [s * .183, -.012, -.012], co: [.42, 1, .72], mau: tron(da, '#f0a58c', .2), vl: 'da' }); k.cau(.008, { at: [s * .2, -.05, -.004], mau: '#fff6e8', vl: 'bong' }); }
      them(this.dau, k);
      const g = matCong((u, v) => { const x = (u - .5) * CO_MAT * .86, y = (.5 - v) * CO_MAT * .92; const f = Math.acos(kep(y / (y > 0 ? .205 : .186), -.985, .985)); // chiếu thẳng từ trước
        let a = 0, b = nua * .98; for (let i = 0; i < 14; i++) { const m = (a + b) / 2; if (matDau(m, f)[0] < Math.abs(x)) a = m; else b = m; } const p = matDau(Math.sign(x) * a, f, .004); return [Math.abs(p[0] - x) < .02 ? x : p[0], p[1], p[2]]; }, 40, 40); { const p = g.getAttribute('position'), uv = g.getAttribute('uv'); for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / CO_MAT + .5, p.getY(i) / CO_MAT + .5); const nn = g.getAttribute('normal'); for (let i = 0; i < p.count; i++) { const d = Math.hypot(p.getX(i), p.getY(i), p.getZ(i)); nn.setXYZ(i, p.getX(i) / d, p.getY(i) / d, p.getZ(i) / d); } } g.index!.array.reverse(); const m = luoi(this.dau, g, this.vatMat, false); m.renderOrder = 2; }
    // ---------- Tóc ----------
    { const mau = n.toc.mau, r = ngau(19), kieu = n.toc.id, ngan = kieu === 'ngang-cam', xoan = kieu === 'xoan-loi' ? 1 : kieu === 'dai-thang' ? .15 : .5; const vat = chatToc(), vatDua = dua(chatToc(), lechToc, -.12, .6, 'toc'); this.rac.push(vat, vatDua);
      const daiSau = ngan ? -.2 : -.62, cung: T.BufferGeometry[] = [], mem: T.BufferGeometry[] = [];
      const gh = (a: number) => { const t = Math.abs(a) / Math.PI; return T.MathUtils.lerp(.62, 2.35, T.MathUtils.smoothstep(t, .1, .62)); }; const c0 = new T.Color(mau), cs = new T.Color(tron(mau, '#e8b98a', .5));
      cung.push(matCong((u, v) => { const a = (u - .5) * -nua * 4; const f = .001 + v * gh(a); return tren(a, f, .09 + .03 * Math.sin(v * 3)); }, 48, 18, true, (u, v) => { const a = (u - .5) * nua * 4; const s = .5 * Math.exp(-(((v * gh(a) - .75) / .16) ** 2)) + .05 * nhieu(u * 60, v * 3); const q = c0.clone().lerp(cs, s); return [q.r, q.g, q.b]; }));
      // lọn sau: từ đỉnh đầu ôm xuống rồi buông
      const nS = 21; for (let i = 0; i < nS; i++) { const t = i / (nS - 1) * 2 - 1, a = Math.PI + t * 1.72, lech = (r() - .5) * .04, dai = daiSau + (r() - .5) * .07 + Math.abs(t) * .06, p: V3[] = [tren(a, .35 + r() * .15, .1), tren(a, .95, .14 + r() * .04), tren(a, 1.6, .17 + r() * .04)]; const e = p[2]; const buong = ngan ? 3 : 5; for (let j = 1; j <= buong; j++) { const q = j / buong, y = e[1] + (dai - e[1]) * q, xo = 1 + .1 * q - .22 * q * q * (ngan ? 1.5 : .6), sw = Math.sin(q * 7 + i * 1.3) * .034 * xoan * (q + .2); p.push([(e[0] * xo + Math.cos(a) * sw + lech * q) * 1, y, Math.min(e[2] * (1 - .06 * q), e[2] * .97) - .008 * q + Math.sin(a) * sw]); } mem.push(lon(p, (v) => .044 * Math.pow(Math.sin(Math.PI * (.16 + .84 * v)), .55) * (1 - .12 * v), .017, tron(mau, r() < .5 ? '#2c1a14' : '#a8714c', r() * .16), [0, 0, 0], 26)); }
      // lớp trong lấp khe
      mem.push(matCong((u, v) => { const a = Math.PI + (u - .5) * 3.0, p = tren(a, 1.35, .1), y = p[1] + (daiSau + .06 - p[1]) * v; return [p[0] * (1 + .05 * v - .16 * v * v), y, p[2] * (1 - .04 * v)]; }, 24, 12, false, () => { const q = c0.clone().multiplyScalar(.62); return [q.r, q.g, q.b]; }));
      // lọn hai bên trước vai
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const a = s * (1.02 + i * .17), dai = ngan ? -.19 : -.44 + i * -.03, p: V3[] = [tren(s * .28, .28 + i * .05, .1), tren(a * .72, .8, .14), tren(a, 1.35, .15 + i * .012)], e = p[2]; for (let j = 1; j <= 4; j++) { const q = j / 4; p.push([e[0] * (1 + .03 * q - (ngan ? .1 : .16) * q * q) + Math.sin(q * 7 + i + s) * .013 * xoan, e[1] + (dai - e[1]) * q, e[2] + .035 * q + .014 * Math.cos(q * 7 + i) * xoan + (q > .4 && !ngan ? .035 : 0)]); } mem.push(lon(p, (v) => (.027 - i * .0015) * Math.pow(Math.sin(Math.PI * (.14 + .86 * v)), .6), .012, tron(mau, i % 2 ? '#a8714c' : '#2c1a14', .1), [0, 0, 0], 24)); }
      // mái thưa rẽ hai bên
      for (let i = 0; i < 15; i++) { const t = i / 14 * 2 - 1, cx = t * .86, dai = 1.27 + Math.abs(t) ** 1.6 * .3 + (i % 2) * .06 - (Math.abs(t) < .15 ? .05 : 0); cung.push(lon([tren(t * .3, .22, .1), tren(cx * .72, .58, .135), tren(cx * .95, .9, .115), tren(cx * 1.03, dai, .06)], (v) => .022 * Math.pow(Math.sin(Math.PI * (.22 + .78 * v)), .8), .008, tron(mau, i % 2 ? '#a8714c' : '#2c1a14', .07), [0, 0, 0], 14)); }
      luoi(this.dau, gopLuoi(cung), vat); luoi(this.dau, gopLuoi(mem), vatDua);
      const k = new Khoi(); if (kieu === 'buoc-cao') for (let i = 0; i < 7; i++) { const a = Math.PI + (i - 3) * .16; k.them(lon([tren(Math.PI, .5, .1), [Math.sin(a) * .1, .2, -.24], [Math.sin(a) * .2, .02, -.3], [Math.sin(a) * .2, -.22, -.25], [Math.sin(a) * .12, -.4, -.22]], (v) => .05 * Math.sin(Math.PI * (.15 + .85 * v)), .02, mau), { uv: true }); }
      const noToc = n.phuKien.find((p) => p.id === 'no-toc'); if (noToc) no(k, tren(1.95, .72, .16), .075, noToc.mau, [-.3, 1.95, -.35]); else k.nhom({ at: tren(.86, .74, .19), xoay: [nua - .55, .86, 0] }, () => { hoaNho(k, .042, '#fff8ee', { n: 6 }); hoaNho(k, .028, '#f0a3a0', { at: [-.028, .004, .048] }); hoaNho(k, .022, '#f6c9bd', { at: [.036, .002, .036] }); }); them(this.dau, k); }

    // ---------- Thân, váy ----------
    const vay = n.vay ?? n.ao ?? { id: 'hoa-nhi', mau: '#eab8b0' }, mauV = vay.mau, coHoa = vay.id === 'hoa-nhi', trangV = tron(mauV, '#ffffff', .8);
    { const k = new Khoi(); k.ong([[0, .985, -.008], [0, 1.03, -.004], [0, 1.09, .002]], .036, { mau: da, vl: 'da', seg: 14 }); k.cau(.075, { at: [0, .985, 0], co: [1, .42, .72], mau: da, vl: 'da' }); them(this.than, k);
      const van = coHoa ? vaiHoa(mauV) : null; if (van) { van.repeat.set(4.4, 4.4); this.rac.push(van); } const chat = (): T.MeshStandardMaterial => vienMem(new T.MeshStandardMaterial({ color: van ? '#ffffff' : mauV, map: van, vertexColors: true, roughness: .92, side: T.DoubleSide }), .38) as T.MeshStandardMaterial;
      const cAo = chat(), cVay = dua(chat(), lechVay, .8, .46, 'vay'); this.rac.push(cAo, cVay);
      const eo = .775; const ao = matCong((u, v) => { const a = u * nua * 4, y = eo + v * .235, t = v; const rx = T.MathUtils.lerp(.077, .104, T.MathUtils.smoothstep(t, 0, .62)) * (t > .72 ? 1 - ((t - .72) / .28) ** 2 * .42 : 1), rz = T.MathUtils.lerp(.06, .078, T.MathUtils.smoothstep(t, 0, .55)) * (t > .72 ? 1 - ((t - .72) / .28) ** 2 * .38 : 1); return [Math.cos(a) * rx, y, -Math.sin(a) * rz + (Math.sin(a) < 0 ? .007 * Math.sin(t * Math.PI) : 0)]; }, 36, 14, true, (_u, v) => { const s = .84 + .16 * v; return [s, s, s]; }); { const uv = ao.getAttribute('uv'); for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * .56, uv.getY(i) * .235); } luoi(this.than, ao, cAo);
      const N = 13, vayG = matCong((u, v) => { const a = u * nua * 4, q = Math.pow(v, .78), g = Math.pow(v, 1.2) * .024, R = .074 + .205 * q + .012 * Math.sin(v * Math.PI), l = Math.cos(a * N) * g + Math.cos(a * N * 2 + 1) * g * .14; const y = eo + .012 - v * .425 + Math.cos(a * N) * .006 * v; return [Math.cos(a) * (R + l), y, Math.sin(a) * (R * (.84 + .08 * v) + l)]; }, 104, 16, true, (u, v) => { const a = u * nua * 4, s = .93 + .1 * Math.cos(a * N) * Math.min(1, v * 2) - .1 * (1 - Math.min(1, v * 5)); return [s, s, s]; }); { const uv = vayG.getAttribute('uv'), p = vayG.getAttribute('position'); for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 1.36, (p.getY(i) - eo) * 1.05); } luoi(this.than, vayG, cVay);
      // viền ren, nơ eo, cổ áo
      const ren = new Khoi(); { const p: V3[] = []; for (let i = 0; i <= 104; i++) { const a = i / 104 * nua * 4, l = Math.cos(a * N) * .024 + Math.cos(a * N * 2 + 1) * .0034; p.push([Math.cos(a) * (.279 + l), .362 + Math.cos(a * N) * .006, Math.sin(a) * (.279 * .92 + l)]); } ren.ong(p, .0065, { mau: trangV, doan: 156, seg: 6 }); for (let i = 0; i < 104; i++) { const q = p[i], a = Math.atan2(q[0], q[2]); ren.tru(.0125, .004, { at: [q[0], q[1] - .009, q[2]], xoay: [nua, a, 0], mau: '#fffaf2', seg: 8, bo: .001 }); } const w: V3[] = p.map((q) => { const a = Math.atan2(q[2], q[0]), e = .955; return [q[0] * e, q[1] + .034, q[2] * e + Math.sin(a) * 0]; }); ren.ong(w, .0035, { mau: trangV, doan: 156, seg: 5 }); } luoi(this.than, ren.luoi('mo')!, (() => { const m = dua(vienMem(new T.MeshStandardMaterial({ vertexColors: true, roughness: .9 }), .2), lechVay, .8, .46, 'ren'); this.rac.push(m); return m; })());
      const kc = new Khoi(); const dai = tron(mauV, '#b5485a', .5); kc.tien([[.074, eo - .016], [.083, eo - .012], [.084, eo + .012], [.077, eo + .018]], { co: [1, 1, .82], mau: dai, vl: 'vai', seg: 32 }); no(kc, [0, eo, -.07], .1, dai, [0, Math.PI, 0]); no(kc, [0, .966, .094], .04, dai); for (const s of [-1, 1]) kc.them(matCong((u, v) => { const a = s * (.05 + u * 1.9), q = v * (.62 + .38 * Math.sqrt(Math.min(1, u * 4))), R = .044 + q * .066; return [Math.sin(a) * R * 1.1, 1.016 - q * q * .05 - q * .006, Math.cos(a) * R * .9 + .004]; }, 16, 6), { mau: '#fffaf2', vl: 'rem' }); for (let i = 0; i < 3; i++) kc.cau(.0062, { at: [0, .925 - i * .04, .079 - i * .003 + (i ? .001 : 0)], mau: '#fff6e8', vl: 'bong', seg: 8, co: [1, 1, .6] }); them(this.than, kc);
      // ---------- Tay ----------
      for (const s of [-1, 1]) { const vai = new T.Group(), kh = new T.Group(); vai.position.set(s * .094, .972, 0); vai.add(kh); kh.position.set(0, -.168, 0); this.than.add(vai); const k1 = new Khoi(); k1.ong([[0, .005, 0], [0, -.08, 0], [0, -.168, 0]], (t) => .029 - .005 * t, { mau: da, vl: 'da', seg: 14, doan: 8 }); them(vai, k1);
        const phong = matCong((u, v) => { const a = u * nua * 4, f = v * Math.PI * .8 + .12, r = Math.sin(f) * (.062 + .0035 * Math.cos(a * 10) * v); return [Math.cos(a) * r, .034 - v * .112, Math.sin(a) * r]; }, 40, 10, true, (u, v) => { const q = .97 + .05 * Math.cos(u * nua * 40) - .12 * v; return [q, q, q]; }); { const uv = phong.getAttribute('uv'); for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * .34, uv.getY(i) * .12); } luoi(vai, phong, cAo); const k3 = new Khoi(); k3.tien([[.029, -.004], [.036, 0], [.029, .006]], { at: [0, -.079, 0], mau: '#fffaf2', seg: 20 }); for (let i = 0; i < 14; i++) { const a = i / 14 * nua * 4; k3.tru(.008, .003, { at: [Math.cos(a) * .035, -.083, Math.sin(a) * .035], xoay: [nua, nua - a, 0], mau: '#fffaf2', seg: 7, bo: .001 }); } them(vai, k3);
        const k2 = new Khoi(); k2.ong([[0, 0, 0], [0, -.07, .004], [0, -.15, .008]], (t) => .0245 - .0075 * t, { mau: da, vl: 'da', seg: 14, doan: 8 }); k2.nhom({ at: [0, -.168, .01], xoay: [0, 0, 0] }, () => { k2.cau(.0235, { co: [.62, 1.05, .98], at: [0, -.006, 0], mau: da, vl: 'da', seg: 14 }); for (let i = 0; i < 4; i++) k2.ong([[0, -.018, -.014 + i * .0095], [s * -.002, -.036, -.0155 + i * .0102], [s * -.009, -.052 + Math.abs(i - 1.6) * .003, -.0135 + i * .0092]], (t) => .0062 - .0016 * t, { mau: da, vl: 'da', seg: 8, doan: 5 }); k2.ong([[0, .0, .017], [s * -.007, -.014, .028], [s * -.012, -.028, .028]], (t) => .0066 - .0014 * t, { mau: da, vl: 'da', seg: 8, doan: 5 }); }); if (s > 0) { k2.tien([[.0185, -.0015], [.0205, 0], [.0185, .0015]], { at: [0, -.142, .008], mau: '#eab45c', vl: 'kim', seg: 18 }); k2.cau(.005, { at: [.012, -.146, .024], mau: '#e58a8f', seg: 6 }); } them(kh, k2); this.tay.push([vai, kh]); }
      // ---------- Chân ----------
      const giay = n.giay?.mau ?? '#a5484f'; for (const s of [-1, 1]) { const h = new T.Group(), g = new T.Group(); h.position.set(s * .052, .7, 0); g.position.set(0, -.33, 0); h.add(g); this.than.add(h); const k1 = new Khoi(); k1.ong([[0, 0, 0], [0, -.18, .004], [0, -.33, 0]], (t) => .05 - .014 * t, { mau: daTham, mauTren: da, vl: 'da', seg: 14, doan: 8 }); them(h, k1); const k2 = new Khoi(); k2.ong([[0, 0, 0], [0, -.1, -.006], [0, -.3, 0]], (t) => .036 - .012 * t + .004 * Math.sin(t * 3), { mau: da, vl: 'da', seg: 14, doan: 10 }); k2.ong([[0, -.19, -.004], [0, -.3, 0]], (t) => .0315 - .004 * t, { mau: '#fffaf2', vl: 'len', seg: 14, doan: 5 }); k2.tien([[.03, -.008], [.039, -.004], [.037, .004], [.03, .008]], { at: [0, -.186, -.004], mau: '#fffaf2', seg: 20 }); for (let i = 0; i < 12; i++) { const a = i / 12 * nua * 4; k2.cau(.006, { at: [Math.cos(a) * .037, -.194, Math.sin(a) * .037 - .004], mau: '#fffaf2', seg: 6 }); }
        k2.nhom({ at: [0, -.37, .022] }, () => { k2.cau(.05, { at: [0, .036, .008], co: [.76, .56, 1.34], mau: giay, vl: 'bong', seg: 20 }); k2.cau(.046, { at: [0, .036, .038], co: [.86, .6, .98], mau: giay, vl: 'bong', seg: 20 }); k2.hop(.068, .012, .134, { at: [0, .008, .014], mau: '#6b3d34', bo: .006 }); k2.hop(.05, .02, .04, { at: [0, .012, -.04], mau: '#6b3d34', bo: .006 }); k2.ong([[-.036, .044, .012], [0, .073, .02], [.036, .044, .012]], .0052, { mau: giay, vl: 'bong', seg: 7, doan: 10, dep: 1.5 }); k2.cau(.0075, { at: [s * .034, .05, .016], mau: '#eab45c', vl: 'kim', seg: 8 }); no(k2, [0, .066, .07], .018, tron(giay, '#fff', .2), [-.7, 0, 0]); }); them(g, k2); this.chan.push([h, g]); }
    }
    void duongChi; void chatLieu;
  }

  /** v: vận tốc trên mặt đất (m/s) theo thế giới. */
  cap(dt: number, v: T.Vector3) {
    const toc = Math.hypot(v.x, v.z); this.nhanh += (kep(toc / 1.5, 0, 1.6) - this.nhanh) * Math.min(1, dt * 9); const k = this.nhanh, b = this.buoc += dt * (4.2 + toc * 3.1) * (toc > .05 ? 1 : 0); if (toc <= .05) this.buoc += (Math.round(this.buoc / Math.PI) * Math.PI - this.buoc) * Math.min(1, dt * 8);
    const s = Math.sin(b), c = Math.cos(b), t = dongHo.value, tho = Math.sin(t * 1.9);
    [-1, 1].forEach((q, i) => { const [h, g] = this.chan[i], w = Math.sin(b + (q > 0 ? Math.PI : 0)); h.rotation.x = -w * .52 * Math.min(1, k); g.rotation.x = Math.max(0, Math.sin(b + (q > 0 ? Math.PI : 0) + 1.9)) * .85 * Math.min(1, k) + .02; const [vai, kh] = this.tay[i]; vai.rotation.x = w * .5 * Math.min(1, k) + (1 - Math.min(1, k)) * (.05 + tho * .012); vai.rotation.z = q * (.24 + .05 * k + tho * .008); kh.rotation.x = -(.18 + .32 * Math.min(1, k) * (1 + w * .5)); kh.rotation.z = -q * .1; });
    this.than.position.y = Math.abs(c) * .022 * Math.min(1, k) - .012 * Math.min(1, k); this.than.rotation.z = s * .022 * Math.min(1, k); this.than.rotation.x += ((.05 * k) - this.than.rotation.x) * Math.min(1, dt * 6); this.than.rotation.y = s * .06 * Math.min(1, k); this.than.scale.set(1, 1 + tho * .0022, 1);
    this.dau.rotation.set(-.05 * k + tho * .008, -this.than.rotation.y * .8 + this.nghieng, -s * .018 * k + Math.sin(t * .6) * .012);
    // quán tính của tóc và váy, tính trong hệ của thân
    const a = -this.goc.rotation.y, lx = v.x * Math.cos(a) + v.z * Math.sin(a), lz = -v.x * Math.sin(a) + v.z * Math.cos(a), gx = kep((lx - this.v0.x) / Math.max(dt, .008), -9, 9), gz = kep((lz - this.v0.z) / Math.max(dt, .008), -9, 9); this.v0.set(lx, 0, lz); const lo = (u: T.Vector3, ve: T.Vector3, cung: number, can: number, ax: number, az: number, ay: number) => { const h = Math.min(dt, .033); ve.x += (-u.x * cung - ve.x * can + ax) * h; ve.z += (-u.z * cung - ve.z * can + az) * h; ve.y += (-u.y * cung - ve.y * can + ay) * h; u.addScaledVector(ve, h); u.clampLength(0, .16); };
    lo(lechToc.value, this.tocV, 60, 7, -gx * .22 - lx * 1.5, -gz * .22 - lz * 2.0 , toc * 1.1); lo(lechVay.value, this.vayV, 85, 8, -gx * .16 + s * .9 * k, -gz * .2 - lz * 1.4, Math.abs(c) * .5 * k + toc * .5);
    // chớp mắt, cười
    this.vui = Math.max(0, this.vui - dt); this.chop -= dt; if (this.chop < -.12) this.chop = 1.8 + Math.random() * 3.6; const m = this.vui > 0 ? this.mat.cuoi : this.chop < 0 ? this.mat.nham : this.mat.mo; if (this.vatMat.map !== m) this.vatMat.map = m; void this.luc;
  }
  /** Ngoái đầu theo góc (radian, trái phải). */
  ngoanh(g: number, dt: number) { this.nghieng += (kep(g, -.6, .6) - this.nghieng) * Math.min(1, dt * 4); }
}
