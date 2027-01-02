// Bộ nặn hình: ghép nhiều khối nhỏ (hộp bo tròn, tiện, gối, ống, lá...) thành vài lưới lớn, mỗi chất liệu một lưới.
// Màu nằm ngay trên đỉnh nên cả món đồ chỉ tốn vài lượt vẽ.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { chatLieu, type Vl } from './chat-lieu';

export type V3 = [number, number, number];
export type V2 = [number, number];
export interface Tt {
  mau?: string;
  vl?: Vl;
  at?: V3;
  xoay?: V3;
  co?: number | V3;
  /** Tối dần xuống đáy khối, 0..1 (giả bóng râm mềm). */
  toi?: number;
  /** Sáng dần lên đỉnh khối. */
  sang?: number;
  /** Màu ở đỉnh khối, chuyển dần từ mau. */
  mauTren?: string;
  /** Giữ nguyên uv của khối thay vì chiếu theo mặt. */
  uv?: boolean;
  /** Cỡ hoa văn: số mét cho một lần lặp. */
  hoaVan?: number;
}

/** Số ngẫu nhiên có hạt giống, để cảnh lúc nào cũng dựng ra giống nhau. */
export function ngau(hat = 1) {
  let s = (hat * 2654435761) >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const bam = (x: number, y: number, z = 0) => {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
};
const muot = (t: number) => t * t * (3 - 2 * t);
export function nhieu(x: number, y: number, z = 0): number {
  const X = Math.floor(x),
    Y = Math.floor(y),
    Z = Math.floor(z),
    u = muot(x - X),
    v = muot(y - Y),
    w = muot(z - Z);
  const l = (a: number, b: number, t: number) => a + (b - a) * t;
  return l(
    l(l(bam(X, Y, Z), bam(X + 1, Y, Z), u), l(bam(X, Y + 1, Z), bam(X + 1, Y + 1, Z), u), v),
    l(l(bam(X, Y, Z + 1), bam(X + 1, Y, Z + 1), u), l(bam(X, Y + 1, Z + 1), bam(X + 1, Y + 1, Z + 1), u), v),
    w,
  );
}
export const tron = (a: string, b: string, t: number) => '#' + new T.Color(a).lerp(new T.Color(b), t).getHexString();

class Xo {
  p: number[] = [];
  n: number[] = [];
  u: number[] = [];
  c: number[] = [];
  i: number[] = [];
}
const _v = new T.Vector3(),
  _n = new T.Vector3(),
  _m3 = new T.Matrix3(),
  _c = new T.Color(),
  _c2 = new T.Color();
const maTran = (tt: Tt) => {
  const s = tt.co ?? 1;
  return new T.Matrix4().compose(
    new T.Vector3(...(tt.at ?? [0, 0, 0])),
    new T.Quaternion().setFromEuler(new T.Euler(...(tt.xoay ?? [0, 0, 0]), 'YXZ')),
    typeof s === 'number' ? new T.Vector3(s, s, s) : new T.Vector3(...s),
  );
};

export class Khoi {
  xo = new Map<Vl, Xo>();
  private chong: T.Matrix4[] = [new T.Matrix4()];

  /** Đặt một nhóm khối vào vị trí riêng. */
  nhom(tt: Pick<Tt, 'at' | 'xoay' | 'co'>, f: () => void) {
    this.chong.push(this.chong[this.chong.length - 1].clone().multiply(maTran(tt)));
    f();
    this.chong.pop();
    return this;
  }

  them(g: T.BufferGeometry, tt: Tt = {}) {
    const vl = tt.vl ?? 'mo';
    let x = this.xo.get(vl);
    if (!x) this.xo.set(vl, (x = new Xo()));
    const p = g.getAttribute('position'),
      n = g.getAttribute('normal'),
      uv = g.getAttribute('uv'),
      gc = g.getAttribute('color');
    const m = this.chong[this.chong.length - 1].clone().multiply(maTran(tt));
    _m3.getNormalMatrix(m);
    const dau = x.p.length / 3,
      lat = m.determinant() < 0;
    g.computeBoundingBox();
    const bb = g.boundingBox!,
      H = Math.max(1e-6, bb.max.y - bb.min.y);
    const s = tt.co ?? 1,
      sx = typeof s === 'number' ? s : s[0],
      sy = typeof s === 'number' ? s : s[1],
      sz = typeof s === 'number' ? s : s[2];
    const dx = (bb.max.x - bb.min.x) * sx,
      dy = H * sy,
      dz = (bb.max.z - bb.min.z) * sz,
      hv = 1 / (tt.hoaVan ?? 1);
    const lx = dx >= dy && dx >= dz,
      ly = !lx && dy >= dz; // trục dài nhất: vân gỗ chạy theo trục này
    const du = bam(dau * 0.013, dx * 7.1, dz * 3.3);
    _c.set(tt.mau ?? '#ffffff');
    if (tt.mauTren) _c2.set(tt.mauTren);
    for (let i = 0; i < p.count; i++) {
      const X = p.getX(i),
        Y = p.getY(i),
        Z = p.getZ(i),
        t = (Y - bb.min.y) / H;
      _v.set(X, Y, Z).applyMatrix4(m);
      x.p.push(_v.x, _v.y, _v.z);
      _n.set(n.getX(i), n.getY(i), n.getZ(i));
      const ax = Math.abs(_n.x),
        ay = Math.abs(_n.y),
        az = Math.abs(_n.z);
      _n.applyMatrix3(_m3).normalize();
      x.n.push(_n.x, _n.y, _n.z);
      if (tt.uv && uv) x.u.push(uv.getX(i), uv.getY(i));
      else {
        const a = X * sx,
          b = Y * sy,
          c = Z * sz;
        let U: number, V: number;
        if (ax >= ay && ax >= az) {
          U = c;
          V = b;
          if (ly) [U, V] = [b, c];
        } else if (ay >= az) {
          U = a;
          V = c;
          if (!lx && dz > dx) [U, V] = [c, a];
        } else {
          U = a;
          V = b;
          if (ly) [U, V] = [b, a];
        }
        x.u.push(U * hv + du, V * hv + du * 3.7);
      }
      let r = _c.r,
        gg = _c.g,
        b = _c.b;
      if (tt.mauTren) {
        r += (_c2.r - r) * t;
        gg += (_c2.g - gg) * t;
        b += (_c2.b - b) * t;
      }
      let k = 1;
      if (tt.toi) k *= 1 - tt.toi * (1 - t) * (1 - t);
      if (tt.sang) k *= 1 + tt.sang * t;
      if (gc) {
        r *= gc.getX(i);
        gg *= gc.getY(i);
        b *= gc.getZ(i);
      }
      x.c.push(r * k, gg * k, b * k);
    }
    const ix = g.getIndex(),
      N = ix ? ix.count : p.count;
    for (let i = 0; i < N; i += 3) {
      const a = dau + (ix ? ix.getX(i) : i),
        b = dau + (ix ? ix.getX(i + 1) : i + 1),
        c = dau + (ix ? ix.getX(i + 2) : i + 2);
      if (lat) x.i.push(a, c, b);
      else x.i.push(a, b, c);
    }
    return this;
  }

  // ---------- Các khối hay dùng ----------
  hop(w: number, h: number, d: number, tt: Tt & { bo?: number; seg?: number } = {}) {
    const nho = Math.min(w, h, d),
      bo = tt.bo ?? 0.02;
    return this.them(
      bo <= 0.004 || nho < 0.013
        ? new T.BoxGeometry(w, h, d)
        : new RoundedBoxGeometry(w, h, d, tt.seg ?? (nho < 0.045 || bo < 0.013 ? 1 : 2), Math.min(tt.bo ?? 0.02, w * 0.499, h * 0.499, d * 0.499)),
      tt,
    );
  }
  cau(r: number, tt: Tt & { seg?: number } = {}) {
    const s = tt.seg ?? (r < 0.012 ? 8 : 16);
    return this.them(new T.SphereGeometry(r, s, Math.ceil(s * 0.7)), tt);
  }
  /** Tiện tròn: mỗi điểm là [bán kính, độ cao], từ dưới lên. */
  tien(ds: V2[], tt: Tt & { seg?: number } = {}) {
    return this.them(
      new T.LatheGeometry(
        ds.map(([r, y]) => new T.Vector2(Math.max(r, 0.0001), y)),
        tt.seg ?? 24,
      ),
      tt,
    );
  }
  tru(r: number, h: number, tt: Tt & { seg?: number; bo?: number; dinh?: number } = {}) {
    const R = tt.dinh ?? r,
      b = Math.min(tt.bo ?? 0.01, r * 0.9, R * 0.9, h * 0.45);
    return this.tien(
      [
        [0, 0],
        [r - b, 0],
        [r - b * 0.3, b * 0.3],
        [r, b],
        [R, h - b],
        [R - b * 0.3, h - b * 0.3],
        [R - b, h],
        [0, h],
      ],
      tt,
    );
  }
  /** Ống cong đi qua các điểm; r có thể là một số hoặc hàm theo 0..1. */
  ong(ds: V3[], r: number | ((t: number) => number), tt: Tt & { seg?: number; doan?: number; dep?: number; kin?: boolean } = {}) {
    return this.them(ongCong(ds, r, tt.doan ?? Math.max(6, ds.length * 4), tt.seg ?? 8, tt.dep ?? 1, tt.kin), tt);
  }
  goi(w: number, h: number, d: number, tt: Tt & { phong?: number; bo?: number } = {}) {
    return this.them(goi(w, h, d, tt.phong ?? 0.5, tt.bo), tt);
  }
  tam(hinh: T.Shape, day: number, tt: Tt & { vat?: number; cong?: number } = {}) {
    const v = tt.vat ?? 0.008;
    const g = new T.ExtrudeGeometry(hinh, {
      depth: Math.max(0.001, day - v * 2),
      bevelEnabled: v > 0,
      bevelSize: v,
      bevelThickness: v,
      bevelSegments: v < 0.013 ? 1 : 2,
      curveSegments: tt.cong ?? 12,
    });
    g.translate(0, 0, v);
    return this.them(g, tt);
  }

  luoi(vl: Vl): T.BufferGeometry | null {
    const x = this.xo.get(vl);
    if (!x) return null;
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(x.p, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(x.n, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(x.u, 2));
    g.setAttribute('color', new T.Float32BufferAttribute(x.c, 3));
    g.setIndex(x.p.length / 3 > 65535 ? new T.Uint32BufferAttribute(x.i, 1) : new T.Uint16BufferAttribute(x.i, 1));
    return g;
  }
  /** Xuất ra một nhóm, mỗi chất liệu một lưới. */
  ra(tt: { do?: boolean; nhan?: boolean } = {}): T.Group {
    const n = new T.Group();
    for (const vl of this.xo.keys()) {
      const m = new T.Mesh(this.luoi(vl)!, chatLieu(vl));
      m.castShadow = (tt.do ?? true) && vl !== 'kinh' && vl !== 'den';
      m.receiveShadow = (tt.nhan ?? true) && vl !== 'den';
      m.name = vl;
      n.add(m);
    }
    return n;
  }
}

/** Ống có bán kính thay đổi, hai đầu khép tròn; dep làm bẹt tiết diện (cho lọn tóc, dải ruy băng). */
export function ongCong(ds: V3[], r: number | ((t: number) => number), doan: number, seg: number, dep = 1, kin = false): T.BufferGeometry {
  const c = new T.CatmullRomCurve3(
      ds.map((d) => new T.Vector3(...d)),
      kin,
      'centripetal',
    ),
    fr = c.computeFrenetFrames(doan, kin),
    R = typeof r === 'number' ? () => r : r;
  const p: number[] = [],
    n: number[] = [],
    u: number[] = [],
    ix: number[] = [];
  const L = c.getLength();
  const vong = (P: T.Vector3, k: number, rr: number, t: number, doc = 0) => {
    const N = fr.normals[k],
      B = fr.binormals[k],
      G = fr.tangents[k];
    for (let j = 0; j <= seg; j++) {
      const a = (j / seg) * Math.PI * 2,
        ca = Math.cos(a),
        sa = Math.sin(a);
      p.push(P.x + (N.x * ca + B.x * sa * dep) * rr, P.y + (N.y * ca + B.y * sa * dep) * rr, P.z + (N.z * ca + B.z * sa * dep) * rr);
      const v = _v.set(N.x * ca * dep + B.x * sa + G.x * doc, N.y * ca * dep + B.y * sa + G.y * doc, N.z * ca * dep + B.z * sa + G.z * doc).normalize();
      n.push(v.x, v.y, v.z);
      u.push(t * L, j / seg);
    }
  };
  const P = new T.Vector3();
  let hang = 0;
  if (!kin)
    for (const f of [
      [1, 0.02],
      [0.7, 0.7],
    ]) {
      c.getPointAt(0, P).addScaledVector(fr.tangents[0], -R(0) * f[0] * Math.min(1, dep));
      vong(P, 0, R(0) * f[1], 0, -f[0] * 1.5);
      hang++;
    }
  for (let i = 0; i <= doan; i++) {
    const t = i / doan;
    c.getPointAt(t, P);
    vong(P, i, R(t), t);
    hang++;
  }
  if (!kin)
    for (const f of [
      [0.7, 0.7],
      [1, 0.02],
    ]) {
      c.getPointAt(1, P).addScaledVector(fr.tangents[doan], R(1) * f[0] * Math.min(1, dep));
      vong(P, doan, R(1) * f[1], 1, f[0] * 1.5);
      hang++;
    }
  for (let i = 0; i < hang - 1; i++)
    for (let j = 0; j < seg; j++) {
      const a = i * (seg + 1) + j,
        b = a + seg + 1;
      ix.push(a, a + 1, b, b, a + 1, b + 1);
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
  g.setIndex(ix);
  return g;
}

/** Gối, nệm: hộp bo tròn phồng ở giữa, mép thon lại. */
export function goi(w: number, h: number, d: number, phong = 0.5, bo?: number): T.BufferGeometry {
  const N = 14,
    M = 14,
    p: number[] = [],
    ix: number[] = [],
    e = bo ?? 3.2;
  // siêu elip: hai nửa trên dưới
  const mu = (v: number, k: number) => Math.sign(v) * Math.pow(Math.abs(v), k);
  for (let i = 0; i <= M; i++) {
    const f = (i / M) * Math.PI - Math.PI / 2;
    for (let j = 0; j <= N * 2; j++) {
      const a = (j / (N * 2)) * Math.PI * 2;
      const cf = mu(Math.cos(f), 2 / e),
        sf = mu(Math.sin(f), 2 / 2.4),
        X = cf * mu(Math.cos(a), 2 / (e * 1.3)),
        Z = cf * mu(Math.sin(a), 2 / (e * 1.3));
      const day = 1 - phong * 0.55 * Math.pow(Math.max(Math.abs(X), Math.abs(Z)), 3);
      p.push((X * w) / 2, ((sf * h) / 2) * day, (Z * d) / 2);
    }
  }
  const S = N * 2 + 1;
  for (let i = 0; i < M; i++)
    for (let j = 0; j < N * 2; j++) {
      const a = i * S + j,
        b = a + S;
      ix.push(a, b, a + 1, b, b + 1, a + 1);
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setIndex(ix);
  g.computeVertexNormals();
  lienMep(g, S, M);
  return g;
}
function lienMep(g: T.BufferGeometry, S: number, M: number) {
  const n = g.getAttribute('normal');
  for (let i = 0; i <= M; i++) {
    const a = i * S,
      b = a + S - 1;
    const x = n.getX(a) + n.getX(b),
      y = n.getY(a) + n.getY(b),
      z = n.getZ(a) + n.getZ(b),
      l = Math.hypot(x, y, z) || 1;
    n.setXYZ(a, x / l, y / l, z / l);
    n.setXYZ(b, x / l, y / l, z / l);
  }
  for (let j = 0; j < S; j++) {
    n.setXYZ(j, 0, -1, 0);
    n.setXYZ(M * S + j, 0, 1, 0);
  }
}

/** Mặt cong theo hàm: f(u, v) trả về điểm. Dùng cho thân váy, cánh hoa, mái tóc. */
export function matCong(f: (u: number, v: number) => V3, nu: number, nv: number, khepU = false, mau?: (u: number, v: number) => V3): T.BufferGeometry {
  const p: number[] = [],
    uv: number[] = [],
    ix: number[] = [],
    c: number[] = [];
  for (let i = 0; i <= nv; i++)
    for (let j = 0; j <= nu; j++) {
      p.push(...f(j / nu, i / nv));
      uv.push(j / nu, i / nv);
      if (mau) c.push(...mau(j / nu, i / nv));
    }
  const S = nu + 1;
  for (let i = 0; i < nv; i++)
    for (let j = 0; j < nu; j++) {
      const a = i * S + j,
        b = a + S;
      ix.push(a, a + 1, b, b, a + 1, b + 1);
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  if (mau) g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
  g.setIndex(ix);
  g.computeVertexNormals();
  if (khepU) {
    const n = g.getAttribute('normal');
    for (let i = 0; i <= nv; i++) {
      const a = i * S,
        b = a + nu,
        x = n.getX(a) + n.getX(b),
        y = n.getY(a) + n.getY(b),
        z = n.getZ(a) + n.getZ(b),
        l = Math.hypot(x, y, z) || 1;
      n.setXYZ(a, x / l, y / l, z / l);
      n.setXYZ(b, x / l, y / l, z / l);
    }
  }
  return g;
}

/** Phiến lá hoặc cánh hoa: dài theo +Y, cong về +Z. */
export function phien(dai: number, rong: number, cong = 0.3, gap = 0.25, tt: { mui?: number; nu?: number; nv?: number; bung?: number } = {}): T.BufferGeometry {
  const mui = tt.mui ?? 1,
    bung = tt.bung ?? 0.45;
  return matCong(
    (u, v) => {
      const s = u * 2 - 1,
        be = (Math.pow(Math.sin(Math.PI * Math.pow(v, Math.log(0.5) / Math.log(bung))), 0.8 * mui + (v > bung ? 0.15 : 0)) * rong) / 2;
      const x = s * be;
      return [x, v * dai * Math.cos(cong * v), dai * Math.sin(cong * v) * v * 0.8 + Math.abs(s) * be * gap];
    },
    tt.nu ?? 2,
    tt.nv ?? 4,
    false,
    (u, v) => {
      const k = 0.82 + 0.18 * v + (Math.abs(u - 0.5) < 0.1 ? 0.1 : 0);
      return [k, k, k];
    },
  );
}
/** Khối bồng như tán lá, đám mây: cầu lồi lõm, trên sáng dưới tối. */
export function bong(r: number, hat: number, lom = 0.22, chiTiet = 3, det = 1): T.BufferGeometry {
  const g = new T.IcosahedronGeometry(1, chiTiet),
    p = g.getAttribute('position'),
    c: number[] = [];
  const gop = new Map<number, V3>();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i),
      k = 1 + (nhieu(x * 1.9 + hat * 7.3, y * 1.9 + hat * 3.1, z * 1.9) - 0.5) * lom * 2 + (nhieu(x * 4.7 + hat, y * 4.7, z * 4.7 + hat) - 0.5) * lom * 0.8;
    p.setXYZ(i, x * k * r, y * k * r * det, z * k * r);
    const s = 0.74 + 0.26 * (y * 0.5 + 0.5) + (k - 1) * 0.5;
    c.push(s, s, s);
  }
  g.computeVertexNormals();
  const n = g.getAttribute('normal');
  for (let i = 0; i < p.count; i++) {
    const kh = khoaDinh(p, i),
      v = gop.get(kh) ?? [0, 0, 0];
    v[0] += n.getX(i);
    v[1] += n.getY(i);
    v[2] += n.getZ(i);
    gop.set(kh, v);
  }
  for (let i = 0; i < p.count; i++) {
    const v = gop.get(khoaDinh(p, i))!,
      l = Math.hypot(...v) || 1;
    n.setXYZ(i, v[0] / l, v[1] / l, v[2] / l);
  }
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
  return g;
}

const so4 = (x: number) => Math.round(x * 1e4) + 65536;
/** Khoá chỗ đứng của một đỉnh, làm tròn 0,1 mm, dùng trong khoảng 6 m quanh gốc. Là số nên nhanh hơn ghép chuỗi nhiều lần. */
export const khoaDinh = (p: T.BufferAttribute | T.InterleavedBufferAttribute, i: number) => (so4(p.getX(i)) * 131072 + so4(p.getY(i))) * 131072 + so4(p.getZ(i));
