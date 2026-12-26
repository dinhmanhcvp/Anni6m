// Nhân vật từ file mô hình (public/mo-hinh/nhan-vat.glb): động tác có sẵn, thay váy áo, tóc, giày, trang điểm vẽ lên ảnh mặt.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import type { NguoiMac } from '../luu';
import { minPhapTuyen, netVien, sacNguoi } from './sac-nguoi';
import { boDo3, type MonMac3 } from '../du-lieu/tu-do-3d';

const kep = T.MathUtils.clamp, GOC = import.meta.env.BASE_URL + 'mo-hinh/';
export type NetMat = 'mo' | 'nham' | 'cuoi';
const LOP = ['ma', 'phan_mat', 'mui', 'mat_mo', 'mat_nham', 'mat_cuoi', 'may', 'mieng_ha', 'mieng_cuoi', 'son'] as const;
const napAnh = (u: string) => new Promise<HTMLImageElement | null>((x) => { const i = new Image(); i.onload = () => x(i); i.onerror = () => x(null); i.src = u; });
const giay = (n: number) => { const c = document.createElement('canvas'); c.width = c.height = n; return c; };
const NEN_DA = '#ffe6db';
/** Vật liệu nào có nét viền, màu nét, độ dày. */
const VIEN: [RegExp, string, number][] = [[/^(da|mat_mat)$/, '#b0674f', .0017], [/hoa_nhi$/, '#8a3a4a', .0020], [/_no$/, '#74263a', .0018], [/^trang$/, '#b58a78', .0014], [/giay_bup_be_mui/, '#431522', .0018]];

/** Đổi sắc phần vải có màu, giữ nguyên hoa văn trắng và độ sáng tối. */
function doiSac(goc: CanvasImageSource & { width: number; height: number }, dich: string, nguon: string): HTMLCanvasElement {
  const c = document.createElement('canvas'); c.width = goc.width; c.height = goc.height; const g = c.getContext('2d', { willReadFrequently: true })!; g.drawImage(goc, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height), a = d.data, q = new T.Color(), h = { h: 0, s: 0, l: 0 }, t = { h: 0, s: 0, l: 0 }, n = { h: 0, s: 0, l: 0 }; new T.Color(dich).getHSL(t, T.SRGBColorSpace); new T.Color(nguon).getHSL(n, T.SRGBColorSpace);
  for (let i = 0; i < a.length; i += 4) { q.setRGB(a[i] / 255, a[i + 1] / 255, a[i + 2] / 255, T.SRGBColorSpace).getHSL(h, T.SRGBColorSpace); const k = kep((h.s * (1 - Math.abs(h.l * 2 - 1)) - .1) * 6, 0, 1); let dh = Math.abs(h.h - n.h); dh = Math.min(dh, 1 - dh); if (!k || dh > .13) continue; const l = kep(h.l + (t.l - n.l) * k, 0, 1); q.setHSL(t.h, kep(h.s * (t.s / Math.max(.05, n.s)), 0, 1), l, T.SRGBColorSpace); const [r, gg, b] = [0, 0, 0]; void r; void gg; void b; const m = q.getHex(T.SRGBColorSpace); a[i] += ((m >> 16) - a[i]) * k; a[i + 1] += ((m >> 8 & 255) - a[i + 1]) * k; a[i + 2] += ((m & 255) - a[i + 2]) * k; }
  g.putImageData(d, 0, 0); return c;
}

/** Mảnh nào bị lật mặt vào trong (thể tích âm) thì lật lại. */
function latDung(g: T.BufferGeometry) {
  const p = g.getAttribute('position'), n = g.getAttribute('normal'), ix = g.index; if (!ix || !n || g.userData.dung) return; g.userData.dung = true; const cha = new Int32Array(p.count), gop = new Map<string, number>(); const goc = (i: number): number => { while (cha[i] !== i) i = cha[i] = cha[cha[i]]; return i; };
  for (let i = 0; i < p.count; i++) { const k = `${p.getX(i).toFixed(4)},${p.getY(i).toFixed(4)},${p.getZ(i).toFixed(4)}`, c = gop.get(k); if (c === undefined) gop.set(k, i); cha[i] = c ?? i; }
  for (let i = 0; i < ix.count; i += 3) { const a = goc(ix.getX(i)), b = goc(ix.getX(i + 1)), c = goc(ix.getX(i + 2)); cha[b] = a; cha[goc(c)] = a; }
  const v = new Map<number, number>(), t = new Map<number, [number, number, number, number]>(); for (let i = 0; i < p.count; i++) { const r = goc(i), q = t.get(r) ?? [0, 0, 0, 0]; q[0] += p.getX(i); q[1] += p.getY(i); q[2] += p.getZ(i); q[3]++; t.set(r, q); }
  const A = new T.Vector3(), B = new T.Vector3(), C = new T.Vector3(); for (let i = 0; i < ix.count; i += 3) { const r = goc(ix.getX(i)), q = t.get(r)!, m = _v.set(q[0] / q[3], q[1] / q[3], q[2] / q[3]); A.fromBufferAttribute(p, ix.getX(i)).sub(m); B.fromBufferAttribute(p, ix.getX(i + 1)).sub(m); C.fromBufferAttribute(p, ix.getX(i + 2)).sub(m); v.set(r, (v.get(r) ?? 0) + A.dot(B.cross(C))); }
  let doi = false; for (let i = 0; i < ix.count; i += 3) if (v.get(goc(ix.getX(i)))! < 0) { const b = ix.getX(i + 1); ix.setX(i + 1, ix.getX(i + 2)); ix.setX(i + 2, b); doi = true; } if (!doi) return; for (let i = 0; i < p.count; i++) if (v.get(goc(i))! < 0) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i)); ix.needsUpdate = n.needsUpdate = true;
}

export class NguoiMoi {
  readonly goc = new T.Group();
  readonly luoi = new Map<string, T.Object3D>();
  private may!: T.AnimationMixer; private dt = new Map<string, T.AnimationAction>(); private xuong = new Map<string, T.Object3D>(); private nghi = new Map<string, T.Quaternion>();
  private lop: Partial<Record<(typeof LOP)[number], HTMLImageElement | null>> = {}; private mat!: Record<NetMat, T.CanvasTexture>; private vatMat!: T.MeshStandardMaterial;
  private chop = 2; private vui = 0; private lam: { ten: string; con: number } | null = null; private nghieng = 0; private nghiengDich = 0;
  private uToc = new T.Vector2(); private vToc = new T.Vector2(); private uVay = new T.Vector2(); private vVay = new T.Vector2(); private truoc = new T.Vector2(); private anhGoc = new Map<T.Material, T.Texture | null>(); private mauGoc = new Map<T.Material, T.Color>(); private anhMau = new Map<string, T.Texture>();
  /** Độ cao hông khi ngồi, để đặt đúng lên mặt ghế. */
  hong = .4;
  private vien: T.Mesh[] = []; private toc: T.Mesh[] = [];
  /** Máy yếu: bỏ nét viền và bóng đổ của tóc, hình vẫn nét. */
  nhe(b = true) { for (const x of this.vien) x.visible = !b; for (const x of this.toc) x.castShadow = !b; }

  static async nap(n: NguoiMac): Promise<NguoiMoi> {
    const l = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), [g, ...anh] = await Promise.all([l.loadAsync(GOC + 'nhan-vat.glb'), ...LOP.map((k) => napAnh(GOC + 'mat/' + k + '.webp'))]);
    const o = new NguoiMoi(); LOP.forEach((k, i) => { o.lop[k] = anh[i]; }); o.goc.add(g.scene); g.scene.updateMatrixWorld(true);
    const soi = new Set<T.Material>();
    g.scene.traverse((x) => { if ((x as T.Bone).isBone) { o.xuong.set(x.name, x); o.nghi.set(x.name, x.quaternion.clone()); } if (x instanceof T.Mesh) { x.castShadow = true; x.receiveShadow = true; x.frustumCulled = false; const m = x.material as T.MeshStandardMaterial; if (m.side !== T.DoubleSide) latDung(x.geometry); if (!soi.has(m)) { soi.add(m); o.anhGoc.set(m, m.map); o.mauGoc.set(m, m.color.clone()); if (m.map) m.map.anisotropy = 4; if (m.name === 'mat_mat') sacNguoi(m, 'mat'); else if (m.name === 'da') sacNguoi(m, 'da'); else if (m.name === 'toc') sacNguoi(m, 'toc'); else if (!/^(vang|bac|da_hong)$/.test(m.name)) sacNguoi(m, 'vai'); } if (m.name === 'mat_mat') o.vatMat = m; } });
    { const d = o.xuong.get('head')!.getWorldPosition(new T.Vector3()); d.y += .13; g.scene.traverse((x) => { if (!(x instanceof T.SkinnedMesh)) return; const t = (x.material as T.Material).name; if (t === 'mat_mat' || t === 'da' || /^(vai|ren_lot|ao_)/.test(t)) minPhapTuyen(x); else if (t === 'toc') minPhapTuyen(x, d, .15); }); }
    { const ds: T.Mesh[] = []; g.scene.traverse((x) => { if (x instanceof T.Mesh) ds.push(x); }); for (const x of ds) { const t = (x.material as T.Material).name, v = VIEN.find((q) => q[0].test(t)); if (v) o.vien.push(netVien(x, v[1], v[2], t === 'mat_mat' ? .045 : .014)); if (t === 'toc') o.toc.push(x); } }
    for (const x of g.scene.children[0]?.name === 'xuong' ? g.scene.children[0].children : g.scene.children) if (!(x as T.Bone).isBone) o.luoi.set(x.name, x);
    g.scene.traverse((x) => { if (x instanceof T.SkinnedMesh || (x.type === 'Group' && x !== g.scene)) { if (x.name && !o.luoi.has(x.name) && x.parent?.name !== x.name && boDo3.some((b) => b.luoi.includes(x.name) || b.luoi.includes(x.name.replace(/__tay$/, '')))) o.luoi.set(x.name, x); } });
    o.may = new T.AnimationMixer(g.scene); for (const a of g.animations) { const q = o.may.clipAction(a); q.play(); q.setEffectiveWeight(a.name === 'dung_yen' ? 1 : 0); o.dt.set(a.name, q); }
    { const q = o.dt.get('ngoi'), d = o.dt.get('dung_yen'); if (q && d) { q.setEffectiveWeight(1); d.setEffectiveWeight(0); o.may.update(.5); g.scene.updateMatrixWorld(true); o.hong = o.xuong.get('hips')!.getWorldPosition(new T.Vector3()).y - .09; q.setEffectiveWeight(0); d.setEffectiveWeight(1); o.may.update(.01); } }
    const t = () => { const x = new T.CanvasTexture(giay(1024)); x.colorSpace = T.SRGBColorSpace; x.flipY = false; x.anisotropy = 8; return x; }; o.mat = { mo: t(), nham: t(), cuoi: t() }; o.vatMat.map = o.mat.mo; o.vatMat.needsUpdate = true;
    o.thay(n); return o;
  }

  veMat(n: NguoiMac) {
    const nhuom = (k: 'phan_mat' | 'son' | 'ma', mau: string) => { const c = giay(1024), g = c.getContext('2d')!, i = this.lop[k]; if (!i) return c; g.drawImage(i, 0, 0, 1024, 1024); g.globalCompositeOperation = 'source-in'; g.fillStyle = mau; g.fillRect(0, 0, 1024, 1024); return c; };
    const son = nhuom('son', n.moi.mau), phan = nhuom('phan_mat', n.mat.mau), ma = n.ma.mau ? nhuom('ma', n.ma.mau) : null;
    for (const k of ['mo', 'nham', 'cuoi'] as const) {
      const g = (this.mat[k].image as HTMLCanvasElement).getContext('2d')!, ve = (i: CanvasImageSource | null | undefined, a = 1) => { if (!i || a <= 0) return; g.globalAlpha = Math.min(1, a); g.drawImage(i, 0, 0, 1024, 1024); g.globalAlpha = 1; };
      g.globalAlpha = 1; g.fillStyle = NEN_DA; g.fillRect(0, 0, 1024, 1024); ve(ma ?? this.lop.ma, n.ma.dam); ve(phan, n.mat.dam); ve(this.lop.mui); ve(this.lop[('mat_' + k) as 'mat_mo']); ve(this.lop.may); ve(this.lop[k === 'cuoi' ? 'mieng_ha' : 'mieng_cuoi']); if (k !== 'cuoi') ve(son, n.moi.dam); this.mat[k].needsUpdate = true;
    }
  }
  /** Mặc theo tủ đồ. */
  thay(n: NguoiMac, mat = true) {
    if (mat) this.veMat(n); const hien = new Set(['than', 'dau']); const ds: [MonMac3, string][] = []; const lay = (id: string | undefined, mau: string | undefined) => { const m = boDo3.find((b) => b.id === id); if (m) { ds.push([m, mau ?? m.mau[0] ?? '']); for (const l of m.luoi) { hien.add(l); if (!n.khoac) hien.add(l + '__tay'); } } };
    lay(n.vay.id, n.vay.mau); if (n.khoac) lay(n.khoac.id, n.khoac.mau); lay(n.toc.id, n.toc.mau); lay(n.giay.id, n.giay.mau); for (const p of n.phuKien) lay(p.id, p.mau);
    this.luoi.forEach((o, k) => { o.visible = hien.has(k); });
    this.vatMat.color.set(n.da).multiply(new T.Color(1, 1, 1)); const daM = n.da; this.goc.traverse((o) => { if (o instanceof T.Mesh && (o.material as T.Material).name === 'da') { const q = o.material as T.MeshStandardMaterial; q.color.set(daM); q.emissive.set('#d9805f'); q.emissiveIntensity = .03; } }); this.vatMat.emissive.set('#d9805f'); this.vatMat.emissiveIntensity = .03;
    for (const [m, mau] of ds) for (const l of m.luoi) for (const ten of [l, l + '__tay']) this.luoi.get(ten)?.traverse((o) => { if (!(o instanceof T.Mesh)) return; const v = o.material as T.MeshStandardMaterial, cach = m.doi?.find((d) => d.vat === v.name); if (!cach) return;
      if (cach.kieu === 'nhan') v.color.copy(this.mauGoc.get(v)!).multiply(new T.Color(mau)); else if (cach.kieu === 'thay') v.color.set(mau).multiplyScalar(cach.sang ?? 1); else { const g = this.anhGoc.get(v); if (!g) return; const k = v.name + mau; let a = this.anhMau.get(k); if (!a) { if (mau === m.mau[0]) a = g; else { a = g.clone(); a.image = doiSac(g.image as HTMLCanvasElement, mau, m.mau[0]); a.needsUpdate = true; } this.anhMau.set(k, a); } v.map = a; } });
  }
  cuoi(giay = 2) { this.vui = giay; }
  /** Làm một động tác trong vài giây rồi trở về bình thường. 0 là giữ tới khi gọi thoi(). */
  private _tay = new T.Vector3();
  tay(ten: string) { return this.xuong.get(ten)?.getWorldPosition(this._tay) ?? null; }
  dien(ten: string, giay = 0) { if (this.dt.has(ten)) { this.lam = { ten, con: giay || 1e9 }; this.dt.get(ten)!.time = 0; } }
  thoi() { this.lam = null; }
  dangDien() { return this.lam?.ten ?? null; }

  cap(dt: number, v: T.Vector3) {
    const toc = Math.hypot(v.x, v.z); if (this.lam) { this.lam.con -= dt; if (this.lam.con <= 0) this.lam = null; }
    const di = kep(toc / 1.2, 0, 1), ch = T.MathUtils.smoothstep(toc, 2.2, 3), dich: Record<string, number> = this.lam ? { [this.lam.ten]: 1 } : { dung_yen: 1 - di, di: di * (1 - ch), chay: di * ch };
    const s = 1 - Math.exp(-dt * 9); this.dt.forEach((a, k) => { a.setEffectiveWeight(a.getEffectiveWeight() + ((dich[k] ?? 0) - a.getEffectiveWeight()) * s); }); this.dt.get('di')?.setEffectiveTimeScale(kep(toc / 1.35, .6, 1.7)); this.dt.get('chay')?.setEffectiveTimeScale(kep(toc / 2.6, .8, 1.3)); this.may.update(dt);
    // tóc, váy đưa theo đà, tính trong hệ của thân
    const a = -this.goc.rotation.y, lx = v.x * Math.cos(a) + v.z * Math.sin(a), lz = -v.x * Math.sin(a) + v.z * Math.cos(a), h = Math.min(dt, .033), gx = kep((lx - this.truoc.x) / Math.max(dt, .008), -8, 8), gz = kep((lz - this.truoc.y) / Math.max(dt, .008), -8, 8); this.truoc.set(lx, lz);
    const lo = (u: T.Vector2, w: T.Vector2, c: number, n: number, k: number) => { w.x += (-u.x * c - w.x * n - gx * k - lx * k * 2) * h; w.y += (-u.y * c - w.y * n - gz * k - lz * k * 3) * h; u.addScaledVector(w, h); u.clampLength(0, .5); }; lo(this.uToc, this.vToc, 70, 7, 1); lo(this.uVay, this.vVay, 90, 8, .7);
    const gio = Math.sin(performance.now() * .0016) * .02, nghieng = (ten: string, u: T.Vector2, k: number) => { const x = this.xuong.get(ten); if (!x) return; if (!this.coTrack.has(ten)) x.quaternion.copy(this.nghi.get(ten)!); _q.setFromEuler(_e.set(-(u.y + gio) * k, 0, (u.x + gio * .6) * k)); x.quaternion.premultiply(_q); };
    for (const k of ['toc_B1', 'toc_B2']) nghieng(k, this.uToc, .5); for (const k of ['toc_L', 'toc_R', 'toc2_L', 'toc2_R']) nghieng(k, this.uToc, .4); for (const k of ['vay_B', 'vay_F', 'vay_L', 'vay_R']) if (!this.lam) nghieng(k, this.uVay, .3);
    this.nghieng += (this.nghiengDich - this.nghieng) * Math.min(1, dt * 4); const d = this.xuong.get('head'); if (d && Math.abs(this.nghieng) > .001) { _q.setFromEuler(_e.set(0, this.nghieng, 0)); d.quaternion.multiply(_q); }
    this.vui = Math.max(0, this.vui - dt); this.chop -= dt; if (this.chop < -.12) this.chop = 1.8 + Math.random() * 3.6; const m = this.vui > 0 ? this.mat.cuoi : this.chop < 0 ? this.mat.nham : this.mat.mo; if (this.vatMat.map !== m) this.vatMat.map = m;
  }
  private coTrack = { has: (_: string) => false };
  ngoanh(g: number) { this.nghiengDich = kep(g, -.7, .7); }
}
const _v = new T.Vector3(), _q = new T.Quaternion(), _e = new T.Euler();
