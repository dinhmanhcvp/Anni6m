// Chỉ vẽ những gì lọt vào khung hình: cây cỏ lặp thì lọc từng cây, lưới lớn đã gộp thì lọc từng khúc.
// Nhờ vậy cả vườn chung một loại hoa chỉ tốn một lượt vẽ mà vẫn không vẽ phần sau lưng.
import * as T from 'three';

interface Cay {
  m: T.InstancedMesh;
  mt: Float32Array;
  mau: Float32Array | null;
  /** x, y, z, bán kính của từng cây. */
  cho: Float32Array;
  it: number;
  bam: number;
  dau: Dau;
}
interface Dau {
  x: number;
  y: number;
  z: number;
  hx: number;
  hy: number;
  hz: number;
  f: number;
}
export interface Khuc {
  a: number;
  n: number;
  x: number;
  y: number;
  z: number;
  r: number;
  /** Khúc chỉ vẽ khi nhóm này đang hiện (mảng tường tắt bật theo hướng nhìn). */
  g?: T.Object3D;
}
const RONG = 0.13; // nới khung hình mỗi bên (radian), để xoay nhanh không hở mép
const cau = new T.Sphere(),
  hop = new T.Box3(),
  v = new T.Vector3(),
  m4 = new T.Matrix4();
const dauMoi = (): Dau => ({ x: 1e9, y: 0, z: 0, hx: 0, hy: 0, hz: 0, f: 0 });

/** Chuẩn bị một hình lớn để lọc theo khúc: giữ thứ tự gốc, bản đang vẽ được chép lại mỗi khi khung hình đổi. */
export function chuanKhuc(g: T.BufferGeometry, ds: Khuc[]) {
  g.userData.khuc = ds;
  g.userData.day = g.index!.array.slice();
  g.userData.bamKhuc = 0;
  (g.index as T.BufferAttribute).setUsage(T.DynamicDrawUsage);
}
/** Khúc gồm những tam giác trong khoảng [a, a+n) của dãy chỉ số, kèm hình cầu bao. */
export function khucTu(p: ArrayLike<number>, ix: ArrayLike<number>, a: number, n: number, dy = 0): Khuc {
  hop.makeEmpty();
  for (let i = a; i < a + n; i++) hop.expandByPoint(v.set(p[(ix[i] + dy) * 3], p[(ix[i] + dy) * 3 + 1], p[(ix[i] + dy) * 3 + 2]));
  hop.getBoundingSphere(cau);
  return { a, n, x: cau.center.x, y: cau.center.y, z: cau.center.z, r: cau.radius };
}

export class LocNhin {
  private cay: Cay[] = [];
  private luoi: { m: T.Mesh; dau: Dau; rieng: boolean }[] = [];
  private may = new T.PerspectiveCamera();
  private kh = new T.Frustum();
  private h = new T.Vector3();
  private vi = new T.Vector3();
  private i = 0;
  heSo = 1;
  /** `it`: phần cây tối thiểu còn lại ở xa; 1 là không bớt. Các cây phải được trộn thứ tự trước. */
  themCay(m: T.InstancedMesh, it: number) {
    m.updateWorldMatrix(true, false);
    m.geometry.computeBoundingSphere();
    const n = m.count,
      mt = (m.instanceMatrix.array as Float32Array).slice(0, n * 16),
      cho = new Float32Array(n * 4),
      b = m.geometry.boundingSphere!;
    for (let i = 0; i < n; i++) {
      m4.fromArray(mt, i * 16).premultiply(m.matrixWorld);
      cau.copy(b).applyMatrix4(m4);
      cho.set([cau.center.x, cau.center.y, cau.center.z, cau.radius], i * 4);
    }
    // bóng đổ phải giữ đủ cây, kể cả cây ngoài khung hình
    for (const c of m.children) if (c instanceof T.InstancedMesh && c.instanceMatrix === m.instanceMatrix) c.instanceMatrix = new T.InstancedBufferAttribute(mt.slice(), 16);
    m.instanceMatrix.setUsage(T.DynamicDrawUsage);
    m.instanceColor?.setUsage(T.DynamicDrawUsage);
    m.frustumCulled = false;
    this.cay.push({ m, mt, mau: m.instanceColor ? (m.instanceColor.array as Float32Array).slice(0, n * 3) : null, cho, it, bam: 0, dau: dauMoi() });
  }
  /** `rieng`: từng khúc tắt bật riêng nên khung nào cũng phải soát. */
  themLuoi(m: T.Mesh, rieng = false) {
    m.frustumCulled = false;
    this.luoi.push({ m, dau: dauMoi(), rieng });
  }
  /** Vẽ bằng một máy khác (chụp ảnh, soi): lọc lại hết theo máy đó, khung sau tự lọc lại theo máy chính. */
  theoMay(may: T.PerspectiveCamera, x: number, z: number, trong: boolean) {
    for (const c of this.cay) c.dau.f = -1;
    for (const q of this.luoi) q.dau.f = -1;
    this.cap(may, x, z, trong);
    for (const c of this.cay) c.dau.f = -1;
    for (const q of this.luoi) q.dau.f = -1;
  }
  boLuoi(m: T.Mesh) {
    const i = this.luoi.findIndex((q) => q.m === m);
    if (i >= 0) this.luoi.splice(i, 1);
  }
  private suat = 0;
  /** Máy đã dời hay xoay đủ xa so với lần lọc trước chưa. Lệch ít thì mỗi khung chỉ lọc lại hai nhóm, cho dữ liệu gửi đi rải đều; lệch nhiều mới lọc ngay. */
  private doi(d: Dau, f: number) {
    const { h, vi } = this;
    if (d.f === f) {
      const x = (d.x - vi.x) ** 2 + (d.y - vi.y) ** 2 + (d.z - vi.z) ** 2,
        g = d.hx * h.x + d.hy * h.y + d.hz * h.z;
      if (x < 0.03 && g > 0.9988) return false;
      if (x < 0.3 && g > 0.9945 && this.suat-- <= 0) return false;
    }
    d.x = vi.x;
    d.y = vi.y;
    d.z = vi.z;
    d.hx = h.x;
    d.hy = h.y;
    d.hz = h.z;
    d.f = f;
    return true;
  }
  cap(may: T.PerspectiveCamera, x: number, z: number, trong: boolean) {
    const m = this.may,
      a = Math.tan(T.MathUtils.degToRad(may.fov / 2));
    may.updateMatrixWorld();
    this.vi.setFromMatrixPosition(may.matrixWorld);
    may.getWorldDirection(this.h);
    m.fov = Math.min(150, 2 * T.MathUtils.radToDeg(Math.atan(a) + RONG));
    m.aspect = Math.tan(Math.min(1.45, Math.atan(a * may.aspect) + RONG)) / Math.tan(T.MathUtils.degToRad(m.fov / 2));
    m.near = 0.01;
    m.far = may.far;
    m.updateProjectionMatrix();
    this.kh.setFromProjectionMatrix(m4.multiplyMatrices(m.projectionMatrix, may.matrixWorldInverse));
    this.san = true;
    const khoa = may.fov + may.aspect + (trong ? 1000 : 0) + this.heSo * 10000;
    this.suat = 2;
    // khởi đầu từ nhóm khác nhau mỗi khung để nhóm nào cũng tới lượt
    const N = this.cay.length;
    this.i = N ? (this.i + 2) % N : 0;
    for (let k = 0; k < N; k++) {
      const c = this.cay[(k + this.i) % N];
      if (this.doi(c.dau, khoa)) this.locCay(c, x, z, trong);
    }
    this.suat = 2;
    for (const q of this.luoi) {
      if (!q.m.visible) continue;
      const g = q.m.geometry as T.BufferGeometry;
      if (q.rieng || this.doi(q.dau, khoa + g.id * 1e5)) this.locLuoi(g, q.m.name === 'bong-tho');
      // lô ngoài khung hình thì khỏi vẽ; ai giữ lưới đó sẽ bật lại ở khung sau
      if (!g.drawRange.count && q.m.name !== 'dat') q.m.visible = false;
    }
  }
  /** Một quả cầu có lọt vào khung hình của khung trước không. */
  lot(x: number, y: number, z: number, r: number) {
    return !this.san || this.thay(x, y, z, r);
  }
  private san = false;
  private thay(x: number, y: number, z: number, r: number) {
    const p = this.kh.planes;
    // bỏ mặt gần và mặt xa cho nhanh
    for (let i = 0; i < 4; i++) {
      const n = p[i].normal;
      if (n.x * x + n.y * y + n.z * z + p[i].constant < -r - 0.2) return false;
    }
    return true;
  }
  private locCay(c: Cay, x: number, z: number, trong: boolean) {
    const { m, mt, mau, cho, it } = c,
      n = cho.length / 4,
      ra = m.instanceMatrix.array as Float32Array,
      rm = m.instanceColor?.array as Float32Array | undefined;
    let k = 0,
      b = 17;
    for (let i = 0; i < n; i++) {
      const o = i * 4;
      if (it < 1) {
        const d = Math.max(0, Math.hypot(cho[o] - x, cho[o + 2] - z) - 3.5),
          t = Math.max(it, Math.min(1, 1 - (d - 2) / 13) * (trong ? 0.6 : 1)) * this.heSo;
        if (i >= n * t) continue;
      }
      // đứng trong nhà, máy quay ở phía sân: bụi hoa sát tường nam không che căn phòng
      if (trong && this.vi.z > cho[o + 2] && cho[o + 2] > 1.9 && cho[o + 2] < 3.7 && cho[o + 1] < 2.6 && Math.abs(cho[o]) < 9) continue;
      if (!this.thay(cho[o], cho[o + 1], cho[o + 2], cho[o + 3])) continue;
      // máy quay lọt vào trong tán cây: bỏ cây đó đi, khỏi bị lá che kín màn hình; đứng trong nhà thì cây sát máy quay cũng bỏ
      const r = cho[o + 3];
      if (r > 0.95 && r < 5 && (this.vi.x - cho[o]) ** 2 + (this.vi.y - cho[o + 1]) ** 2 + (this.vi.z - cho[o + 2]) ** 2 < (trong ? r + 2.2 : r * 0.86) ** 2) continue;
      const g = i * 16,
        q = k * 16;
      for (let j = 0; j < 16; j++) ra[q + j] = mt[g + j];
      if (mau && rm) for (let j = 0; j < 3; j++) rm[k * 3 + j] = mau[i * 3 + j];
      b = Math.imul(b ^ i, 16777619);
      k++;
    }
    m.count = k;
    m.visible = k > 0;
    if (b === c.bam) return;
    c.bam = b;
    m.instanceMatrix.clearUpdateRanges();
    m.instanceMatrix.addUpdateRange(0, k * 16);
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) {
      m.instanceColor.clearUpdateRanges();
      m.instanceColor.addUpdateRange(0, k * 3);
      m.instanceColor.needsUpdate = true;
    }
  }
  private hien(q: Khuc, bong: boolean) {
    return (!q.g || q.g.visible) && (bong || this.thay(q.x, q.y, q.z, q.r));
  }
  private locLuoi(g: T.BufferGeometry, bong: boolean) {
    const ds = g.userData.khuc as Khuc[] | undefined;
    if (!ds) return;
    let b = 17,
      so = 0;
    for (let i = 0; i < ds.length; i++) {
      const q = ds[i];
      if (!this.hien(q, bong)) continue;
      b = Math.imul(b ^ i, 16777619);
      so += q.n;
    }
    if (b === g.userData.bamKhuc) return;
    g.userData.bamKhuc = b;
    const day = g.userData.day as Uint16Array | Uint32Array,
      ra = g.index!.array as Uint16Array | Uint32Array;
    let k = 0;
    for (const q of ds) {
      if (!this.hien(q, bong)) continue;
      ra.set(day.subarray(q.a, q.a + q.n), k);
      k += q.n;
    }
    g.setDrawRange(0, so);
    const ix = g.index as T.BufferAttribute;
    ix.clearUpdateRanges();
    ix.addUpdateRange(0, so);
    ix.needsUpdate = true;
  }
}
/** Nhiều cụm cùng một mẫu, cùng chất liệu thì nhập thành một lưới lặp, vì đã có phần lọc từng cây lo chỗ ngoài khung hình. */
export function nhapCay(goc: T.Object3D, ds: T.InstancedMesh[]): T.InstancedMesh[] {
  const ra: T.InstancedMesh[] = [],
    k = new Map<string, T.InstancedMesh[]>();
  goc.updateWorldMatrix(true, true);
  const nguoc = goc.matrixWorld.clone().invert(),
    a = new T.Matrix4(),
    b = new T.Matrix4(),
    c = new T.Color();
  for (const m of ds) {
    const t = `${m.name}${m.geometry.uuid}${(m.material as T.Material).uuid}${!!m.instanceColor}${m.receiveShadow}${m.layers.mask}`;
    if (m.children.length || m.renderOrder) ra.push(m);
    else if (k.has(t)) k.get(t)!.push(m);
    else k.set(t, [m]);
  }
  for (const l of k.values()) {
    const m = l[0];
    if (l.length < 2) {
      ra.push(m);
      continue;
    }
    const q = new T.InstancedMesh(
      m.geometry,
      m.material,
      l.reduce((s, x) => s + x.count, 0),
    );
    let i = 0;
    for (const x of l) {
      a.multiplyMatrices(nguoc, x.matrixWorld);
      for (let j = 0; j < x.count; j++, i++) {
        x.getMatrixAt(j, b);
        q.setMatrixAt(i, b.premultiply(a));
        if (x.instanceColor) {
          x.getColorAt(j, c);
          q.setColorAt(i, c);
        }
      }
      x.removeFromParent();
      x.dispose();
    }
    q.name = m.name;
    Object.assign(q.userData, m.userData);
    q.receiveShadow = m.receiveShadow;
    q.castShadow = m.castShadow;
    q.layers.mask = m.layers.mask;
    goc.add(q);
    ra.push(q);
  }
  return ra;
}
/** Xếp lại tam giác của một lưới trải rộng theo ô vuông để lọc từng ô. */
export function chiaKhuc(m: T.Mesh, co: number) {
  const g = m.geometry as T.BufferGeometry,
    p = g.getAttribute('position'),
    ix = g.index!;
  m.updateWorldMatrix(true, false);
  const q = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld).toArray(q, i * 3);
  const o = new Map<string, number[]>();
  for (let i = 0; i < ix.count; i += 3) {
    const t = [ix.getX(i), ix.getX(i + 1), ix.getX(i + 2)],
      k = `${Math.floor((q[t[0] * 3] + q[t[1] * 3] + q[t[2] * 3]) / 3 / co)},${Math.floor((q[t[0] * 3 + 2] + q[t[1] * 3 + 2] + q[t[2] * 3 + 2]) / 3 / co)}`,
      l = o.get(k);
    if (l) l.push(...t);
    else o.set(k, t);
  }
  const ra = p.count > 65535 ? new Uint32Array(ix.count) : new Uint16Array(ix.count),
    ds: Khuc[] = [];
  let a = 0;
  for (const l of o.values()) {
    ra.set(l, a);
    ds.push(khucTu(q, ra, a, l.length));
    a += l.length;
  }
  g.setIndex(new T.BufferAttribute(ra, 1));
  chuanKhuc(g, ds);
}
/** Tán lá nhìn từ xa: giữ ba phần tư số chiếc lá, mỗi chiếc lớn hơn một chút để tán vẫn đầy. */
export function thuaLa(g: T.BufferGeometry, giu = 0.74, co = 1.15): T.BufferGeometry {
  const p = g.getAttribute('position'),
    ix = g.index!,
    cha = new Int32Array(p.count).map((_, i) => i),
    goc = (i: number) => {
      while (cha[i] !== i) i = cha[i] = cha[cha[i]];
      return i;
    };
  for (let i = 0; i < ix.count; i += 3) {
    const a = goc(ix.getX(i));
    cha[goc(ix.getX(i + 1))] = a;
    cha[goc(ix.getX(i + 2))] = a;
  }
  const tam = new Float32Array(p.count * 4),
    q = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const a = goc(i) * 4;
    tam[a] += p.getX(i);
    tam[a + 1] += p.getY(i);
    tam[a + 2] += p.getZ(i);
    tam[a + 3]++;
  }
  for (let i = 0; i < p.count; i++) {
    const a = goc(i) * 4,
      n = tam[a + 3];
    q[i * 3] = tam[a] / n + (p.getX(i) - tam[a] / n) * co;
    q[i * 3 + 1] = tam[a + 1] / n + (p.getY(i) - tam[a + 1] / n) * co;
    q[i * 3 + 2] = tam[a + 2] / n + (p.getZ(i) - tam[a + 2] / n) * co;
  }
  const ra: number[] = [];
  for (let i = 0; i < ix.count; i += 3) {
    const a = goc(ix.getX(i));
    if ((Math.imul(a + 1, 2654435761) >>> 0) / 4294967296 < giu) ra.push(ix.getX(i), ix.getX(i + 1), ix.getX(i + 2));
  }
  const r = new T.BufferGeometry();
  for (const [t, a] of Object.entries(g.attributes)) if (t !== 'position') r.setAttribute(t, a);
  r.setAttribute('position', new T.BufferAttribute(q, 3));
  r.setIndex(ra);
  r.computeBoundingSphere();
  return r;
}
