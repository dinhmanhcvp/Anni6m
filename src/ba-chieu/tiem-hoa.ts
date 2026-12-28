// Tiệm hoa ở cuối lối đá: mô hình pho/*.glb, tự tách mặt tiền, trần và từng vách để khi vào trong thì nhìn thấy được.
import * as T from 'three';
import { Khoi, ngau, tron } from './khoi';
import { TIEM } from './dat';
import { napGlb, saoGlb } from './kho-glb';
import { gomBong } from './nhe';
import type { Vat } from './do-dat';

const SX = TIEM.x, ZT = TIEM.z + 2.2, NEN2 = .06; // ZT: mặt tiền; lòng tiệm 6 x 5 m về phía -Z
export const trongTiem = (x: number, z: number) => Math.abs(x - SX) < 2.9 && z > ZT - 4.95 && z < ZT + .02;
export const caoTiem = (x: number, z: number): number | null => (trongTiem(x, z) ? NEN2 : Math.abs(x - SX) < 5.2 && z >= ZT && z < ZT + 1.75 ? .03 : null);
function bang(chu: string, w: number, h: number, co: number, nen = '#fff6e6', muc = '#a4594f'): T.Mesh {
  const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * h / w); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  const ve = () => { const g = c.getContext('2d')!; g.fillStyle = nen; g.fillRect(0, 0, c.width, c.height); g.strokeStyle = '#d9a06a'; g.lineWidth = 7; g.strokeRect(20, 20, c.width - 40, c.height - 40); g.fillStyle = muc; g.font = `500 ${co}px Mali, "Quicksand", cursive`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(chu, c.width / 2, c.height / 2 + co * .04); t.needsUpdate = true; }; ve(); void document.fonts?.load?.(`500 ${co}px Mali`, chu).then(ve);
  return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: t, roughness: .9 }));
}

/** Món đặt quanh tiệm: tệp, x, z so với cửa, góc, bề ngang và sâu để cản. */
const MON: [string, number, number, number, number, number][] = [['quay_bo_hoa', 1.35, -3.1, 0, 2, .7], ['ban_hoa_bac', -1.75, -4.1, 0, 1.5, .95], ['ban_hoa_bac', -2.2, -1.7, Math.PI / 2, 1.5, .95], ['ban_hoa_bac', 1.85, .68, 0, 1.5, .95], ['xe_dap_hoa', -2.1, .82, .12, 1.6, .4], ['bang_phan', .82, 1.0, -.3, .4, .3], ['chau_hoa_lon', -3.6, .5, 0, .6, .6], ['chau_hoa_lon', 3.6, .5, 1.2, .6, .6], ['ghe_bang', 4.75, .75, -.25, 1.4, .5], ['den_duong', -4.6, 1.5, 0, .22, .22], ['den_duong', 4.1, 1.7, Math.PI, .22, .22]];
export class TiemHoa {
  readonly nhom = new T.Group(); readonly vat: Vat[] = []; readonly den: [number, number, number][] = [[SX - 1.6, ZT + 1.6, 1.9], [SX + 1.6, ZT + 1.6, 1.9], [SX, ZT - 2.2, 2.3], [SX - 4.6, ZT + 1.5, 2.6], [SX + 4.1, ZT + 1.7, 2.6]];
  readonly xo = [{ x: SX - 1.75, z: ZT - 3.5, ten: 'hồng và cẩm chướng' }, { x: SX - 1.6, z: ZT - 1.7, ten: 'tulip và oải hương' }, { x: SX + 1.85, z: ZT + 1.2, ten: 'cẩm tú cầu và hướng dương' }]; private phan: { o: T.Object3D; ra: [number, number] | null }[] = []; private quanh = new T.Group(); private cua: T.Object3D | null = null; private mo = 0;
  constructor() {
    this.nhom.name = 'tiem-hoa'; const r = ngau(501); const hop = (x: number, z: number, w: number, d: number, a = 0) => this.vat.push({ x: SX + x, z: ZT + z, w, d, a });
    // vỉa hè lát đá
    { const k = new Khoi(); for (let j = 0; j < 7; j++) { let x = -5.1 + (j % 2) * -.16; while (x < 5.1) { const w = .34 + r() * .2; if (x + w / 2 < 5.2) k.hop(w - .02, .05, .235, { at: [SX + x + w / 2, .008 + r() * .006, ZT + .12 + j * .25], mau: tron('#d9c8b4', '#bfae9e', r()), vl: 'vua', bo: .014 }); x += w; } } this.nhom.add(k.ra()); }
    { const k = new Khoi(); // biển chỉ đường cạnh cổng
      k.nhom({ at: [2.05, 0, 14.7], xoay: [0, -.25, 0] }, () => { k.hop(.07, 1.05, .07, { at: [0, .52, 0], mau: '#fffaf2', bo: .015 }); k.cau(.05, { at: [0, 1.08, 0], mau: '#fffaf2' }); const s = new T.Shape(); s.moveTo(-.36, -.13); s.lineTo(.3, -.13); s.lineTo(.44, 0); s.lineTo(.3, .13); s.lineTo(-.36, .13); s.closePath(); k.tam(s, .03, { at: [.06, .82, .04], mau: '#e8c49a', vl: 'go', vat: .006 }); }); this.nhom.add(k.ra()); const b = bang('Tiệm hoa', .54, .19, 210, '#e8c49a', '#8a4a40'); (b.material as T.MeshStandardMaterial).transparent = false; b.position.set(2.05 + .02, .82, 14.7 + .082); b.rotation.y = -.25; this.nhom.add(b); this.vat.push({ x: 2.05, z: 14.7, w: 0, d: 0, a: 0, r: .1 }); }
    for (const [x0, z0, x1, z1] of [[-3, 0, -2.84, -5], [2.84, 0, 3, -5], [-3, -4.84, 3, -5], [-3, .02, -.56, -.14], [.56, .02, 3, -.14]]) hop((x0 + x1) / 2, (z0 + z1) / 2, Math.abs(x1 - x0), Math.abs(z1 - z0)); for (const [, x, z, a, w, d] of MON) hop(x, z, w, d, a);
    this.xong = this.nap().catch(() => {});
  }
  xong: Promise<void> = Promise.resolve();
  private async nap() {
    await Promise.all([...new Set(['tiem_hoa', ...MON.map((m) => m[0])])].map((f) => napGlb('pho/' + f))); const g = saoGlb('pho/tiem_hoa'); g.position.set(SX, 0, ZT); this.nhom.add(g); this.nhom.updateMatrixWorld(true); this.tach(g); this.cua = g.getObjectByName('canh_cua') ?? null; const hien = g.getObjectByName('mai_hien'); if (hien) this.phan.push({ o: hien, ra: null });
    for (const [f, x, z, a] of MON) { const m = saoGlb('pho/' + f); m.position.set(SX + x, z < 0 ? .03 : .03, ZT + z); m.rotation.y = a; this.quanh.add(m); } this.nhom.add(this.quanh); this.nheBot();
  }
  private nheBot() { const k = [...this.phan.map((p) => p.o), this.quanh, ...(this.cua ? [this.cua] : [])]; for (const g of k) g.userData.bongRieng = true; for (const g of [...k, this.nhom]) gomBong(g, .05); this.khiXong(this.nhom); }
  khiXong: (g: T.Group) => void = () => {};
  /** Chia lưới căn tiệm theo chỗ đứng của từng tam giác: phía trên, mặt tiền, ba vách, còn lại. */
  private tach(g: T.Group) {
    const luoi: T.Mesh[] = []; g.traverse((o) => { if (o instanceof T.Mesh && !this.cuaCua(o)) luoi.push(o); }); const nh: [string, [number, number] | null][] = [['tren', null], ['truoc', [0, 1]], ['trai', [-1, 0]], ['phai', [1, 0]], ['sau', [0, -1]]], cum = new Map(nh.map(([k, ra]) => { const o = new T.Group(); this.nhom.add(o); this.phan.push({ o, ra }); return [k, o]; })); const v = [new T.Vector3(), new T.Vector3(), new T.Vector3()];
    for (const m of luoi) { const ge = m.geometry as T.BufferGeometry, p = ge.getAttribute('position'), ix = ge.index!, ra: Record<string, number[]> = { tren: [], truoc: [], trai: [], phai: [], sau: [], con: [] }; for (let i = 0; i < ix.count; i += 3) { const id = [0, 1, 2].map((k) => ix.getX(i + k)); id.forEach((q, k) => { v[k].fromBufferAttribute(p, q).applyMatrix4(m.matrixWorld); v[k].x -= SX; v[k].z -= ZT; }); const tb = v[0].clone().add(v[1]).add(v[2]).divideScalar(3), daiX = Math.max(...v.map((q) => q.x)) - Math.min(...v.map((q) => q.x)); const san = Math.max(...v.map((q) => q.y)) < .09; const k = san ? 'con' : Math.min(...v.map((q) => q.y)) > 2.72 ? 'tren' : tb.z > -.62 && tb.y > .1 ? 'truoc' : tb.x < -2.72 && daiX < .6 ? 'trai' : tb.x > 2.72 && daiX < .6 ? 'phai' : tb.z < -4.55 ? 'sau' : 'con'; ra[k].push(...id); }
      for (const [k, ds] of Object.entries(ra)) { if (k === 'con' || !ds.length) continue; const n = new T.BufferGeometry(); for (const [t, a] of Object.entries(ge.attributes)) n.setAttribute(t, a); n.setIndex(ds); const q = new T.Mesh(n, m.material); q.castShadow = q.receiveShadow = true; q.matrixAutoUpdate = false; q.matrix.copy(m.matrixWorld); cum.get(k)!.add(q); } const c = new T.BufferGeometry(); for (const [t, a] of Object.entries(ge.attributes)) c.setAttribute(t, a); c.setIndex(ra.con); m.geometry = c; m.visible = ra.con.length > 0; }
  }
  private cuaCua(o: T.Object3D | null): boolean { while (o) { if (o.name === 'canh_cua' || o.name === 'mai_hien') return true; o = o.parent; } return false; }
  cap(trong: boolean, hx: number, hz: number, vt?: T.Vector3, dt = 0) { if (vt) this.quanh.visible = Math.hypot(vt.x - SX, vt.z - ZT) < 17; for (const t of this.phan) t.o.visible = !trong || (!!t.ra && t.ra[0] * hx + t.ra[1] * hz <= .12); if (this.cua) { this.cua.visible = !trong; if (vt) { const g = Math.hypot(vt.x - SX, vt.z - ZT) < 2 ? 1 : 0; this.mo += (g - this.mo) * Math.min(1, dt * 4); this.cua.rotation.y = .35 + this.mo * 1.2; } } }
  ganXo(x: number, z: number) { let r: { ten: string } | null = null, g = 1.15; for (const b of this.xo) { const d = Math.hypot(b.x - x, b.z - z); if (d < g) { g = d; r = b; } } return r as { ten: string } | null; }
}
