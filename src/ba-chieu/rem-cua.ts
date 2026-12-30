// Rèm cửa sổ kéo được: hai tấm vải co nếp, viền hoa và nơ buộc đi theo mép vải. Mỗi cửa sổ hai lượt vẽ, chỉ tính lại khi đang kéo.
import * as T from 'three';
import { chatLieu, vienMem } from './chat-lieu';
import { hoaNho } from './do';
import { Khoi, phien, type V3 } from './khoi';
import { no } from './nha';

export interface LoRem {
  x: number;
  y: number;
  w: number;
  h: number;
  vom?: boolean;
}
const nua = Math.PI / 2,
  GO = '#b9835a',
  VANG = '#e2ad55',
  Y0 = 0.06,
  YB = 0.42,
  NEP = 6,
  NU = 44,
  NV = 18,
  /** Nắng hắt qua vải khi rèm khép, dùng chung cho mọi cửa sổ. */ nangQua = { value: 0 };
const rong = (l: LoRem) => l.w / 2 + 0.34,
  dinhRem = (l: LoRem) => l.y + l.h + 0.17;

const khoVai = new Map<string, T.Material>();
const vaiRem = () => vaiMau('#ffffff', 'lanh');
/** Vải rèm theo màu và chất: lanh (gốc), nhung có viền sáng đậm hơn, voan nhìn xuyên nhẹ. Lanh và nhung chung một cách tô. */
export function vaiMau(mau: string, chat: string): T.Material {
  const khoa = mau + chat;
  let m = khoVai.get(khoa) as T.MeshStandardMaterial | undefined;
  if (m) return m;
  const nhung = chat === 'nhung',
    voan = chat === 'voan';
  m = vienMem(
    new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: nhung ? 0.72 : 0.95, color: mau, ...(voan ? { transparent: true, opacity: 0.74, depthWrite: false, forceSinglePass: true, emissive: mau, emissiveIntensity: 0.14 } : {}) }),
    nhung ? 1.05 : 0.35,
    nhung ? '#ffe6da' : '#fff0dc',
  ) as T.MeshStandardMaterial;
  const cu = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => {
    cu.call(m, s, r);
    s.uniforms.uNangQua = nangQua;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aSoi; varying float vSoi;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n vSoi = aSoi;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vSoi; uniform float uNangQua;')
      .replace('#include <opaque_fragment>', 'outgoingLight += vec3(1., .74, .44) * vSoi * uNangQua;\n#include <opaque_fragment>');
  };
  m.customProgramCacheKey = () => 'rem-cua';
  khoVai.set(khoa, m);
  return m;
}
/** Thanh gỗ và móc vàng, đứng yên nên nằm chung với tường. */
export function thanhRem(k: Khoi, l: LoRem) {
  const y1 = dinhRem(l),
    W = rong(l);
  k.ong(
    [
      [l.x - W - 0.06, y1, 0.13],
      [l.x + W + 0.06, y1, 0.13],
    ],
    0.016,
    { mau: GO, vl: 'go', doan: 1, seg: 12 },
  );
  for (const s of [-1, 1]) {
    k.cau(0.035, { at: [l.x + s * (W + 0.08), y1, 0.13], mau: VANG, vl: 'kim' });
    k.ong(
      [
        [l.x + s * (W - 0.06), y1, 0],
        [l.x + s * (W - 0.06), y1, 0.13],
      ],
      0.009,
      { mau: VANG, vl: 'kim', doan: 1 },
    );
    const yH = Y0 + YB * (y1 - Y0 - 0.02) + 0.02;
    k.ong(
      [
        [l.x + s * (W + 0.05), yH, 0],
        [l.x + s * (W + 0.05), yH - 0.012, 0.05],
        [l.x + s * (W + 0.05), yH + 0.02, 0.072],
      ],
      0.007,
      { mau: VANG, vl: 'kim', seg: 6 },
    );
  }
}

/** Món gắn vào mép vải: chỉ dời theo điểm neo, riêng dải buộc thì thu lại quanh móc. */
interface Neo {
  a: number;
  n: number;
  s: number;
  loai: 'hoa' | 'vong' | 'no' | 'dai';
  u: number;
  v: number;
}
const em = (t: number) => t * t * (3 - 2 * t),
  kep = (t: number) => Math.min(1, Math.max(0, t));

export class RemCua {
  readonly nhom = new T.Group();
  /** 0 là vén, 1 là khép. */ k = 0;
  dich = 0;
  /** Chỗ đứng trước cửa sổ. */ readonly cho = new T.Vector3();
  /** Hướng từ cửa sổ vào phòng. */ readonly ra = new T.Vector3(0, 0, 1);
  private vai!: T.Mesh;
  private hoa!: T.Mesh;
  private neo: Neo[] = [];
  private goc0!: Float32Array;
  private soi!: Float32Array;
  private lac = 0;
  private da = -1;
  constructor(
    readonly ma: string,
    private l: LoRem,
    readonly tuong: T.Object3D,
    readonly tang: 0 | 1,
  ) {
    this.nhom.name = 'rem-cua';
    tuong.updateWorldMatrix(true, false);
    tuong.localToWorld(this.cho.set(l.x, 0, 0.55));
    this.ra.transformDirection(tuong.matrixWorld);
  }
  /** Đổi vải, giữ nguyên nếp và hoa viền. */
  doiVai(m: T.Material) {
    if (this.vai) this.vai.material = m;
  }
  /** Điểm trên tấm vải bên s, u từ mép tường vào giữa cửa, v từ gấu lên thanh. */
  private f(s: number, u: number, v: number, k: number): V3 {
    const l = this.l,
      W = rong(l),
      H = dinhRem(l) - Y0 - 0.02,
      t = 1 - v,
      that = Math.exp(-(((v - YB) / 0.16) ** 2)),
      duoi = v < YB,
      w0 =
        (duoi ? 0.2 + 0.1 * ((YB - v) / YB) : 0.46 - 0.26 * Math.pow(t / (1 - YB), 1.6)) * (1 - that * 0.1),
      w1 = W + 0.045 + 0.012 * Math.sin(v * 5 + s);
    // trên kéo trước, gấu theo sau
    const q = em(kep(k * 1.3 - t * 0.3)),
      w = w0 + (w1 - w0) * q,
      a = u * NEP * nua * 4,
      bien = 0.026 * (0.7 + 0.3 * t) * (1 - q) + (0.03 + 0.012 * t) * q,
      song = Math.sin(a) + 0.25 * q * Math.sin(a * 2 + 1.1 + s),
      dua = this.lac * t * t * 0.05;
    return [
      l.x + s * (W + 0.02 - u * w) + dua * s,
      Y0 + v * H,
      0.115 + song * bien + 0.012 * Math.sin(u * 9 + v * 5) * (1 - q * 0.4) + (s > 0 ? 0.012 * q * u : 0) + (0.042 + 0.046 * em(kep((l.y + 0.3 - Y0 - v * H) / 0.28))) * q + Math.abs(dua) * 0.4,
    ];
  }
  /** Dựng vải và treo lên tường; gọi sau khi tường đã gom xong lưới. */
  treo() {
    const n = (NU + 1) * (NV + 1) * 2,
      ix: number[] = [],
      mau = new Float32Array(n * 3),
      soi = (this.soi = new Float32Array(n)),
      m = new T.Color(),
      l = this.l;
    [-1, 1].forEach((s, b) => {
      const o = (b * n) / 2;
      for (let i = 0; i <= NV; i++)
        for (let j = 0; j <= NU; j++) {
          const p = o + i * (NU + 1) + j,
            u = j / NU,
            v = i / NV,
            q = 0.83 + 0.17 * Math.sin(u * NEP * nua * 4) - 0.05 * (1 - v);
          m.set('#fff8ec').multiplyScalar(q);
          mau.set([m.r, m.g * (0.985 + 0.015 * q), m.b * (0.95 + 0.05 * q)], p * 3);
          const c = this.f(s, u, v, 1),
            dx = Math.abs(c[0] - l.x),
            y = c[1] - l.y,
            cao = l.vom ? l.h - l.w / 2 + Math.sqrt(Math.max(0, (l.w / 2) ** 2 - Math.min(dx, l.w / 2) ** 2)) : l.h,
            mem = (e: number) => em(kep(e / 0.3 + 0.5));
          soi[p] = mem(l.w / 2 - dx) * mem(y) * mem(cao - y) * (0.7 + 0.3 * q);
          if (i < NV && j < NU) {
            const d = p + NU + 1;
            if (s > 0) ix.push(p, d, p + 1, d, d + 1, p + 1);
            else ix.push(p, p + 1, d, d, p + 1, d + 1);
          }
        }
    });
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3).setUsage(T.DynamicDrawUsage));
    g.setAttribute('normal', new T.BufferAttribute(new Float32Array(n * 3), 3).setUsage(T.DynamicDrawUsage));
    g.setAttribute('color', new T.BufferAttribute(mau, 3));
    g.setAttribute('aSoi', new T.BufferAttribute(new Float32Array(n), 1).setUsage(T.DynamicDrawUsage));
    g.setIndex(ix);
    this.vai = new T.Mesh(g, vaiRem());
    this.vai.receiveShadow = true;
    // hoa viền, vòng treo, nơ, dải buộc: gộp một lưới, mỗi món nhớ khoảng đỉnh của mình
    const P: number[] = [],
      N: number[] = [],
      C: number[] = [],
      I: number[] = [];
    const them = (e: Omit<Neo, 'a' | 'n'>, ve: (k: Khoi) => void) => {
      const k = new Khoi(),
        a = P.length / 3;
      ve(k);
      for (const x of k.xo.values()) {
        const o = P.length / 3;
        P.push(...x.p);
        N.push(...x.n);
        C.push(...x.c);
        for (const i of x.i) I.push(i + o);
      }
      this.neo.push({ ...e, a, n: P.length / 3 - a });
    };
    for (const s of [-1, 1]) {
      for (let i = 1; i < 14; i++)
        them({ s, loai: 'hoa', u: 0.985, v: i / 14 }, (k) => {
          hoaNho(k, 0.02, i % 2 ? '#e58a8f' : '#f6c9bd', { at: [0, 0, 0.012], xoay: [nua, 0, 0] });
          for (const d of [0, 0.35]) k.them(phien(0.034, 0.018, 0.3), { at: [-s * 0.012, -0.02, 0.012 + d * 0.002], xoay: [0, d * 2, i % 2 ? 2 + d : -2 - d], mau: '#8fae7e' });
        });
      for (let i = 0; i < 7; i++)
        them({ s, loai: 'vong', u: (i + 0.25) / 6.5, v: 1 }, (k) =>
          k.tien(
            [
              [0.02, -0.004],
              [0.026, 0],
              [0.02, 0.004],
            ],
            { at: [0, 0.016, 0], xoay: [0, 0, nua], mau: '#dba84f', seg: 12 },
          ),
        );
      them({ s, loai: 'dai', u: 0.5, v: YB }, (k) =>
        k.ong(
          [
            [-0.13, 0.01, 0.1],
            [0, 0, 0.16],
            [0.13, 0.01, 0.1],
          ],
          0.022,
          { mau: '#d9697e', dep: 0.4, doan: 14 },
        ),
      );
      them({ s, loai: 'no', u: 0.5, v: YB }, (k) => no(k, [0, 0, 0.17], 0.085, '#d9697e'));
    }
    this.goc0 = new Float32Array(P);
    const h = new T.BufferGeometry();
    h.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3).setUsage(T.DynamicDrawUsage));
    h.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
    h.setAttribute('color', new T.Float32BufferAttribute(C, 3));
    h.setIndex(I);
    this.hoa = new T.Mesh(h, chatLieu('la'));
    this.hoa.receiveShadow = true;
    const W = rong(l),
      y1 = dinhRem(l),
      cau = new T.Sphere(new T.Vector3(l.x, y1 / 2, 0.12), Math.hypot(W + 0.2, y1 / 2 + 0.1));
    for (const x of [this.vai, this.hoa]) {
      x.geometry.boundingSphere = cau;
      x.raycast = () => {};
      this.nhom.add(x);
    }
    this.tinh();
    this.tuong.add(this.nhom);
    this.nhom.updateMatrixWorld(true);
  }
  private tinh() {
    const g = this.vai.geometry as T.BufferGeometry,
      p = g.getAttribute('position') as T.BufferAttribute,
      a = g.getAttribute('aSoi') as T.BufferAttribute,
      n = p.count,
      k = this.k;
    [-1, 1].forEach((s, b) => {
      const o = (b * n) / 2;
      for (let i = 0; i <= NV; i++)
        for (let j = 0; j <= NU; j++) {
          const c = this.f(s, j / NU, i / NV, k);
          p.setXYZ(o + i * (NU + 1) + j, c[0], c[1], c[2]);
        }
    });
    const q = em(kep((k - 0.55) / 0.45));
    for (let i = 0; i < n; i++) a.setX(i, this.soi[i] * q);
    g.computeVertexNormals();
    p.needsUpdate = a.needsUpdate = g.getAttribute('normal').needsUpdate = true;
    const h = (this.hoa.geometry as T.BufferGeometry).getAttribute('position') as T.BufferAttribute,
      x = h.array as Float32Array,
      W = rong(this.l),
      thao = em(kep(k / 0.3)),
      yH = Y0 + YB * (dinhRem(this.l) - Y0 - 0.02);
    for (const e of this.neo) {
      let c = this.f(e.s, e.u, e.v, k),
        cx = 1;
      if (e.loai === 'no' || e.loai === 'dai') {
        // tháo nơ: dải buộc thu về móc bên tường, nơ rũ xuống cạnh đó
        const d = this.f(e.s, e.u, e.v, 0);
        c = [d[0] + (this.l.x + e.s * (W + 0.05) - d[0]) * thao, d[1] + (yH - 0.035 - d[1]) * thao, 0];
        if (e.loai === 'dai') cx = 1 - 0.72 * thao;
        c[2] = -0.06 * thao;
      }
      for (let i = e.a * 3; i < (e.a + e.n) * 3; i += 3) {
        x[i] = this.goc0[i] * cx + c[0];
        x[i + 1] = this.goc0[i + 1] + c[1];
        x[i + 2] = this.goc0[i + 2] + (e.loai === 'vong' ? 0.13 : c[2] + (e.loai === 'hoa' ? 0.014 * thao : 0));
      }
    }
    h.needsUpdate = true;
  }
  cap(dt: number, khep: boolean) {
    this.dich = khep ? 1 : 0;
    if (!this.vai) return;
    if (this.da < 0) {
      // lần đầu lấy ngay theo bản lưu
      this.da = 9;
      if (this.k !== this.dich) {
        this.k = this.dich;
        this.tinh();
      }
      return;
    }
    const truoc = this.k,
      lac0 = this.lac;
    if (this.k !== this.dich) this.k = this.dich > this.k ? Math.min(1, this.k + dt / 1.25) : Math.max(0, this.k - dt / 1.1);
    this.da += dt;
    const dang = this.k !== truoc;
    if (dang) this.da = 0;
    // vải còn đưa nhẹ sau khi dừng tay
    this.lac = dang ? Math.sin(this.k * nua * 2) * (this.dich ? 1 : -1) : this.da < 1.4 ? Math.sin(this.da * 5.2) * 0.42 * Math.exp(-this.da * 2.6) * (this.dich ? 1 : -1) : 0;
    if (dang || lac0 !== this.lac) this.tinh();
  }
  /** Tia chạm vào khung rèm thì trả khoảng cách, không thì -1. */
  cham(tia: T.Ray): number {
    for (let o: T.Object3D | null = this.tuong; o; o = o.parent) if (!o.visible) return -1;
    const m = this.tuong.matrixWorld.clone().invert(),
      r = tia.clone().applyMatrix4(m);
    if (r.direction.z > -0.02) return -1;
    const t = (0.12 - r.origin.z) / r.direction.z;
    if (t < 0) return -1;
    const x = r.origin.x + r.direction.x * t - this.l.x,
      y = r.origin.y + r.direction.y * t;
    return Math.abs(x) < rong(this.l) + 0.04 && y > 0.1 && y < dinhRem(this.l) + 0.08 ? t : -1;
  }
}

/** Mọi rèm trong nhà: nhớ rèm nào đang khép, phòng nào đang dịu nắng. */
export class CacRem {
  /** Phòng đang đứng khép rèm tới đâu, 0 đến 1. */ diu = 0;
  constructor(
    readonly ds: RemCua[],
    private khep: () => string[] | undefined,
  ) {}
  treo() {
    for (const r of this.ds) r.treo();
  }
  cap(dt: number, phong: string, ban: number) {
    const k = this.khep();
    let a = 0,
      n = 0;
    for (const r of this.ds) {
      r.cap(dt, !!k?.includes(r.ma));
      if (r.ma.startsWith(phong + '-')) {
        a += r.k;
        n++;
      }
    }
    this.diu += ((n ? a / n : 0) - this.diu) * Math.min(1, dt * 3);
    nangQua.value = 0.3 * ban;
  }
  /** Rèm gần chỗ đứng nhất trong tầm với. */
  gan(x: number, z: number, tang: number, phong: string, xa = 1.95): RemCua | null {
    let r: RemCua | null = null,
      g = xa;
    for (const q of this.ds) {
      if (q.tang !== tang || !q.nhom.visible || !q.ma.startsWith(phong + '-')) continue;
      const d = Math.hypot(q.cho.x - x, q.cho.z - z);
      if (d < g) {
        g = d;
        r = q;
      }
    }
    return r;
  }
  cham(tia: T.Ray, tang: number, phong: string): { r: RemCua; d: number } | null {
    let k: { r: RemCua; d: number } | null = null;
    for (const r of this.ds) {
      if (r.tang !== tang || !r.nhom.visible || !r.ma.startsWith(phong + '-')) continue;
      const d = r.cham(tia);
      if (d >= 0 && (!k || d < k.d)) k = { r, d };
    }
    return k;
  }
}
