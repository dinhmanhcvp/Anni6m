// Mèo con sống trong nhà: tự đi lại quanh phòng, ngồi nhìn Ngọc Anh, về nệm ngủ, vuốt được.
// Dùng một tệp có xương và động tác (meo/meo_con) nếu có; không thì ba tệp dáng rời, chân và đuôi tự đung đưa.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { vienMem } from './chat-lieu';
import { napHoat } from './kho-glb';

export type DangMeo = 'di' | 'dung' | 'ngoi' | 'ngu' | 'vuot';
export interface NoiMeo {
  /** Ô bị chặn của lưới tìm đường đang dùng. */ chan: Uint8Array;
  NX: number;
  NZ: number;
  O: number;
  X0: number;
  Z0: number;
  phongTai(x: number, z: number, tang: number): string | null;
  cao(tang: number): number;
}
export interface Nem {
  x: number;
  y: number;
  z: number;
  tang: number;
  a: number;
  /** Nhà có mái: chỉ ra vào được qua cửa, cửa cách tâm chừng này về phía trước. */ cua?: number;
}
const TEN: Record<DangMeo, RegExp> = { di: /^(di|walk)/i, dung: /^(dung|idle|stand)/i, ngoi: /^(ngoi|sit)/i, ngu: /^(ngu|sleep)/i, vuot: /^(vuot|pet)/i };
const TOC = 0.38,
  TOC_CLIP = 0.25; // tốc độ bước mà động tác đi được vẽ, ở cỡ gốc
/** Gộp các lưới trong một khớp thành nhiều nhất ba lưới: lông, mắt bóng, bảng tên; màu nằm ở đỉnh. */
function gonKhop(g: T.Object3D) {
  g.updateMatrixWorld(true);
  const goc = g.matrixWorld.clone().invert(),
    nhom = new Map<string, T.BufferGeometry[]>(),
    bo: T.Mesh[] = [];
  g.traverse((o) => {
    if (!(o instanceof T.Mesh)) return;
    const m = o.material as T.MeshStandardMaterial,
      k = /^bang_ten/.test(m.name) ? 'bang' : /^(mat_meo|trong_mat|dom_sang|mui_meo)/.test(m.name) ? 'bong' : 'long',
      s = o.geometry as T.BufferGeometry,
      n = s.getAttribute('position').count,
      r = new T.BufferGeometry();
    for (const ten of ['position', 'normal', 'color'] as const) {
      const a = s.getAttribute(ten),
        p = new Float32Array(n * 3).fill(1);
      if (a) for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) p[i * 3 + j] = a.getComponent(i, j);
      if (ten === 'color')
        for (let i = 0; i < n; i++) {
          p[i * 3] *= m.color.r;
          p[i * 3 + 1] *= m.color.g;
          p[i * 3 + 2] *= m.color.b;
        }
      r.setAttribute(ten, new T.BufferAttribute(p, 3));
    }
    r.setIndex(Array.from(s.index!.array));
    r.applyMatrix4(new T.Matrix4().multiplyMatrices(goc, o.matrixWorld));
    if (!nhom.has(k)) nhom.set(k, []);
    nhom.get(k)!.push(r);
    bo.push(o);
  });
  for (const o of bo) o.removeFromParent();
  for (const [k, ds] of nhom) {
    const m = new T.Mesh(mergeGeometries(ds), VL[k as keyof typeof VL]());
    m.castShadow = k === 'long';
    m.receiveShadow = true;
    g.add(m);
  }
}
const khoVl = new Map<string, T.Material>(),
  vl = (k: string, f: () => T.Material) => () => {
    let m = khoVl.get(k);
    if (!m) khoVl.set(k, (m = f()));
    return m;
  };
const VL = {
  long: vl('long', () => vienMem(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: T.DoubleSide }), 0.3, '#fff2e6')),
  bong: vl('bong', () => new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.16 })),
  bang: vl('bang', () => new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.55 })),
};

export class MeoCon {
  readonly goc = new T.Group();
  san = false;
  tang = 0;
  dang: DangMeo = 'ngu';
  readonly p = new T.Vector3();
  a = 0;
  private than = new T.Group();
  private roi = new Map<DangMeo, T.Object3D>();
  private dau: T.Object3D[] = [];
  private tron = new Map<string, T.AnimationMixer>();
  private nhin = 0;
  private clip = new Map<DangMeo, T.AnimationAction>();
  private dangClip: T.AnimationAction | null = null;
  private duong: T.Vector2[] = [];
  private cho = 6;
  private t = 0;
  private nhay: { tu: T.Vector3; den: T.Vector3; k: number; sau: DangMeo } | null = null;
  private denNem = false;
  private luot = 0;
  private aNem = 0;
  private doiTang = 0;
  private r = 1 + Math.floor(Math.random() * 99999);
  private tim: T.Sprite[] = [];
  private timT = 0;
  co = 1.2;
  constructor(private noi: NoiMeo) {
    this.goc.name = 'meo-con';
    this.goc.add(this.than);
    this.goc.visible = false;
  }

  async nap() {
    const ba = await Promise.all((['dung', 'ngoi', 'ngu'] as const).map(async (k) => [k, await napHoat('meo/meo_' + k)] as const));
    for (const [k, g] of ba) {
      const o = g.scene;
      o.visible = false;
      this.than.add(o);
      this.roi.set(k, o);
      for (const t of ['than', 'than_long', 'dau', 'duoi', 'chan_truoc_L', 'chan_truoc_R', 'chan_sau_L', 'chan_sau_R']) {
        const q = o.getObjectByName(t);
        if (!q) continue;
        gonKhop(q);
        if (t === 'dau' && k !== 'ngu') {
          const x = new T.Group();
          x.add(...q.children);
          q.add(x);
          this.dau.push(x);
        }
      }
      const m = new T.AnimationMixer(o);
      this.tron.set(k, m);
      for (const c of g.animations)
        for (const d of Object.keys(TEN) as DangMeo[])
          if (TEN[d].test(c.name)) {
            this.roi.set(d, o);
            this.clip.set(d, m.clipAction(c));
          }
    }
    this.clip.get('di')?.setEffectiveTimeScale(TOC / (TOC_CLIP * this.co));
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const x = c.getContext('2d')!;
    x.fillStyle = '#ef7f8e';
    x.beginPath();
    x.moveTo(32, 56);
    x.bezierCurveTo(-8, 28, 12, 2, 32, 20);
    x.bezierCurveTo(52, 2, 72, 28, 32, 56);
    x.fill();
    const m = new T.CanvasTexture(c);
    m.colorSpace = T.SRGBColorSpace;
    for (let i = 0; i < 4; i++) {
      const s = new T.Sprite(new T.SpriteMaterial({ map: m, transparent: true, depthWrite: false }));
      s.visible = false;
      s.raycast = () => {};
      this.tim.push(s);
      this.goc.add(s);
    }
    this.san = true;
    this.datDang(this.dang);
  }
  private datDang(k: DangMeo) {
    this.dang = k;
    const o = this.roi.get(k);
    if (!o) return;
    const doi = !o.visible;
    for (const q of new Set(this.roi.values())) q.visible = q === o;
    const a = this.clip.get(k);
    if (a && a !== this.dangClip) {
      a.reset();
      if (doi) {
        this.dangClip?.stop();
        a.play();
      } else {
        a.fadeIn(0.25).play();
        this.dangClip?.fadeOut(0.25);
      }
      this.dangClip = a;
    }
  }
  private so() {
    this.r = (this.r * 16807) % 2147483647;
    return this.r / 2147483647;
  }

  /** Đường đi ngắn nhất trên lưới trống, trong cùng một phòng hoặc qua cửa. */
  private tim2(x: number, z: number): T.Vector2[] | null {
    const { chan, NX, NZ, O, X0, Z0 } = this.noi,
      o = (X: number, Z: number) => {
        const i = Math.floor((X - X0) / O),
          j = Math.floor((Z - Z0) / O);
        let r = -1,
          g = 1e9;
        for (let b = -2; b <= 2; b++)
          for (let a = -2; a <= 2; a++) {
            const I = i + a,
              J = j + b;
            if (I < 0 || J < 0 || I >= NX || J >= NZ || chan[J * NX + I]) continue;
            const d = a * a + b * b;
            if (d < g) {
              g = d;
              r = J * NX + I;
            }
          }
        return r;
      };
    const s = o(this.p.x, this.p.z),
      e = o(x, z);
    if (s < 0 || e < 0) return null;
    const tu = new Int32Array(NX * NZ).fill(-1),
      hang: number[] = [];
    const si = Math.floor((this.p.x - X0) / O),
      sj = Math.floor((this.p.z - Z0) / O);
    /* mèo nhỏ, lách được qua khe hẹp quanh chỗ đang đứng */ for (let d = 0; d < 9; d++)
      for (let b = -2; b <= 2; b++)
        for (let a = -2; a <= 2; a++) {
          const I = si + a,
            J = sj + b,
            n = J * NX + I;
          if (a * a + b * b !== d || I < 0 || J < 0 || I >= NX || J >= NZ || chan[n]) continue;
          tu[n] = n;
          hang.push(n);
        }
    for (let h = 0; h < hang.length && h < 6000; h++) {
      const c = hang[h];
      if (c === e) break;
      const i = c % NX,
        j = (c / NX) | 0;
      for (const [a, b] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
        [1, 1],
        [1, -1],
        [-1, 1],
        [-1, -1],
      ]) {
        const I = i + a,
          J = j + b;
        if (I < 0 || J < 0 || I >= NX || J >= NZ) continue;
        const n = J * NX + I;
        if (tu[n] >= 0 || chan[n] || (a && b && (chan[j * NX + I] || chan[J * NX + i]))) continue;
        tu[n] = c;
        hang.push(n);
      }
    }
    if (tu[e] < 0) return null;
    const ds: T.Vector2[] = [];
    for (let c = e; ; c = tu[c]) {
      ds.push(new T.Vector2(X0 + ((c % NX) + 0.5) * O, Z0 + (((c / NX) | 0) + 0.5) * O));
      if (tu[c] === c) break;
    }
    ds.reverse();
    return ds.filter((_, i) => i % 2 === 1 || i === ds.length - 1);
  }
  /** Đặt mèo nằm ngủ trên nệm, dùng lúc mới vào nhà. */
  datNem(n: Nem | null, x = -1, z = 1) {
    this.nhay = null;
    this.duong = [];
    if (n) {
      this.tang = n.tang;
      this.p.set(n.x, this.noi.cao(n.tang) + n.y, n.z);
      this.a = n.a;
      this.loi = n.cua ?? 0;
      this.datDang('ngu');
      this.cho = 14;
    } else {
      this.tang = 0;
      this.p.set(x, this.noi.cao(0), z);
      this.datDang('ngoi');
      this.cho = 5;
    }
  }
  /** Đang nằm trong nhà có mái: khoảng từ chỗ nằm ra cửa, không thì 0. */ private loi = 0;
  private dungLen() {
    const y = this.noi.cao(this.tang);
    if (this.p.y > y + 0.05) {
      let den: T.Vector3 | null = null;
      const { chan, NX, O, X0, Z0 } = this.noi;
      for (let d = this.loi ? this.loi : 0.35; d < 1.2 && !den; d += 0.15)
        for (let i = 0; i < (this.loi ? 1 : 12); i++) {
          const a = this.a + i * 0.5236,
            x = this.p.x + Math.sin(a) * d,
            z = this.p.z + Math.cos(a) * d,
            k = Math.floor((z - Z0) / O) * NX + Math.floor((x - X0) / O);
          if (!chan[k] && this.noi.phongTai(x, z, this.tang) === this.noi.phongTai(this.p.x, this.p.z, this.tang)) {
            den = new T.Vector3(x, y, z);
            break;
          }
        }
      if (den) {
        this.nhay = { tu: this.p.clone(), den, k: 0, sau: 'dung' };
        this.datDang(this.loi ? 'di' : 'dung');
        return true;
      }
    }
    return false;
  }

  /** Vuốt ve: mèo ngồi dậy, ngẩng lên, tim bay. */
  vuot(x: number, z: number) {
    if (this.dangDan) {
      this.dangDan = false;
      this.clip.get('di')?.setEffectiveTimeScale(TOC / (TOC_CLIP * this.co));
    }
    const ngu = this.dang === 'ngu';
    this.duong = [];
    this.denNem = false;
    if (!ngu) this.datDang('vuot');
    this.cho = ngu ? 9 : 4.5;
    if (!ngu) this.a = Math.atan2(x - this.p.x, z - this.p.z);
    this.timT = 2.4;
    return ngu;
  }

  private hoiDan: T.Vector2 | null = null;
  private dangDan = false;
  private dich = new T.Vector2();
  /** Vuốt xong thì mèo dẫn tới chỗ (x, z) cùng tầng, ngồi đợi ở đó. */
  dan(x: number, z: number) {
    this.hoiDan = new T.Vector2(x, z);
  }

  cap(dt: number, o: { x: number; z: number; tang: number; trongNha: boolean; hien: boolean; nem: Nem | null }) {
    this.goc.visible = this.san && o.hien && o.tang === this.tang;
    if (!this.san) return;
    this.t += dt;
    const y = this.noi.cao(this.tang);
    // Ngọc Anh lên xuống tầng một lúc thì mèo cũng theo: hiện ra ở gần cầu thang rồi đi tới
    if (o.trongNha && o.tang !== this.tang) {
      this.doiTang += dt;
      if (this.doiTang > 7) {
        this.doiTang = 0;
        this.tang = o.tang;
        this.nhay = null;
        this.duong = [];
        this.p.set(o.tang ? -7.2 : -4.3, this.noi.cao(o.tang), o.tang ? -0.9 : -0.9);
        this.datDang('dung');
        this.cho = 0.1;
        this.denNem = false;
      }
    } else this.doiTang = 0;
    if (this.hoiDan && !this.nhay && this.timT < 0.7) {
      const d = this.hoiDan;
      if (this.dang !== 'ngu' || !this.dungLen()) {
        this.hoiDan = null;
        const ds = this.tim2(d.x, d.y);
        if (ds?.length) {
          this.duong = ds;
          this.denNem = false;
          this.dangDan = true;
          this.dich.copy(d);
          this.clip.get('di')?.setEffectiveTimeScale((TOC * 2) / (TOC_CLIP * this.co));
        }
      }
    }
    if (this.nhay) {
      const n = this.nhay;
      n.k = Math.min(1, n.k + dt / (this.loi ? 0.95 : 0.42));
      this.p.lerpVectors(n.tu, n.den, n.k);
      // vào nhà vải thì chui qua cửa, không nhảy
      this.p.y += Math.sin(n.k * Math.PI) * (this.loi ? 0.012 : 0.16);
      this.a = Math.atan2(n.den.x - n.tu.x, n.den.z - n.tu.z);
      if (n.k >= 1) {
        if (n.sau === 'ngu') this.a = this.aNem;
        else this.luot = 0;
        this.nhay = null;
        this.datDang(n.sau);
        this.cho = n.sau === 'ngu' ? 22 + this.so() * 20 : 0.6;
      }
    } else if (this.duong.length && this.goc.visible) {
      const q = this.duong[0],
        dx = q.x - this.p.x,
        dz = q.y - this.p.z,
        d = Math.hypot(dx, dz);
      if (d < 0.1) this.duong.shift();
      else {
        const m = Math.atan2(dx, dz);
        let l = m - this.a;
        l = Math.atan2(Math.sin(l), Math.cos(l));
        this.a += l * Math.min(1, dt * 7);
        const v = TOC * (this.dangDan ? 2 : 1) * Math.max(0.25, Math.cos(l)) * dt;
        this.p.x += (dx / d) * Math.min(d, v);
        this.p.z += (dz / d) * Math.min(d, v);
        this.p.y = y;
        if (this.dang !== 'di') this.datDang('di');
      }
      if (!this.duong.length && this.dangDan) {
        this.dangDan = false;
        this.clip.get('di')?.setEffectiveTimeScale(TOC / (TOC_CLIP * this.co));
        this.a = Math.atan2(this.dich.x - this.p.x, this.dich.y - this.p.z);
        this.datDang('ngoi');
        this.cho = 16;
      } else if (!this.duong.length) {
        const cu = o.nem?.cua ?? 0;
        if (this.denNem && o.nem && Math.hypot(o.nem.x + Math.sin(o.nem.a) * cu - this.p.x, o.nem.z + Math.cos(o.nem.a) * cu - this.p.z) < (cu ? 0.3 : 1.3)) {
          this.loi = cu;
          this.nhay = { tu: this.p.clone(), den: new T.Vector3(o.nem.x, y + o.nem.y, o.nem.z), k: 0, sau: 'ngu' };
          this.aNem = o.nem.a;
          this.datDang(cu ? 'di' : 'dung');
        } else {
          this.datDang(this.so() < 0.7 ? 'ngoi' : 'dung');
          this.cho = this.dang === 'ngoi' ? 5 + this.so() * 8 : 2 + this.so() * 2;
        }
        this.denNem = false;
      }
    } else if (this.goc.visible && (this.cho -= dt) < 0) {
      this.cho = 3;
      if (this.dang === 'ngu' && this.dungLen()) return this.ve(dt, o);
      this.luot++;
      const u = this.so();
      let den: [number, number] | null = null;
      if (o.nem && o.nem.tang === this.tang && u < 0.34 && this.luot > 3) {
        const c = o.nem.cua ?? 0;
        den = [o.nem.x + Math.sin(o.nem.a) * c, o.nem.z + Math.cos(o.nem.a) * c];
        this.denNem = true;
      } else if (u < 0.62) {
        const a = this.so() * 6.28;
        den = [o.x + Math.sin(a) * 0.75, o.z + Math.cos(a) * 0.75];
      } else {
        const a = this.so() * 6.28,
          d = 0.8 + this.so() * 1.8;
        den = [o.x + Math.sin(a) * d, o.z + Math.cos(a) * d];
      }
      const ph = this.noi.phongTai(den[0], den[1], this.tang);
      if (ph) {
        const ds = this.tim2(den[0], den[1]);
        if (ds?.length) this.duong = ds;
        else this.denNem = false;
      } else this.denNem = false;
    }
    this.ve(dt, o);
  }
  private ve(dt: number, o: { x: number; z: number }) {
    this.goc.position.copy(this.p);
    this.than.rotation.y = this.a;
    // chui qua cửa nhà vải thì cúi thấp người, ra khỏi cửa mới đứng thẳng
    const trong = this.loi && this.dang !== 'ngu' && this.nhay ? (this.nhay.sau === 'ngu' ? this.nhay.k : 1 - this.nhay.k) : 0,
      cui = T.MathUtils.smoothstep(trong, 0.1, 0.45);
    this.than.scale.set(this.co * (1 - 0.3 * cui), this.co * (1 - 0.46 * cui), this.co * (1 - 0.12 * cui));
    for (const [k, m] of this.tron) if (this.roi.get(k as DangMeo)?.visible) m.update(dt);
    {
      let q = 0;
      if (this.dang === 'ngoi' || this.dang === 'dung' || this.dang === 'vuot') {
        q = Math.atan2(o.x - this.p.x, o.z - this.p.z) - this.a;
        q = Math.atan2(Math.sin(q), Math.cos(q));
        q = Math.abs(q) > 1.9 ? 0 : T.MathUtils.clamp(q, -0.75, 0.75);
      }
      this.nhin += (q - this.nhin) * Math.min(1, dt * 4);
      for (const d of this.dau) d.rotation.set(-0.1 * Math.min(1, Math.abs(this.nhin) * 3), this.nhin, 0);
    }
    if (this.timT > 0) this.timT -= dt;
    this.tim.forEach((s, i) => {
      const k = (2.4 - this.timT) / 1.5 - i * 0.22;
      s.visible = this.timT > 0 && k > 0 && k < 1;
      if (s.visible) {
        s.position.set(Math.sin(i * 2.1 + k * 3) * 0.1, 0.42 + k * 0.34, Math.cos(i * 1.7) * 0.06);
        s.scale.setScalar(0.115 * Math.sin(Math.min(1, k * 3) * 1.57));
        s.material.opacity = 1 - k * k;
      }
    });
  }
}
