// Làm nhẹ cảnh: lưới bóng thô, lưới thưa cho chỗ xa, chia ô, đo khung hình và tự giảm nét.
import * as T from 'three';

/** Lớp riêng cho đồ đổ bóng: máy bóng chỉ nhìn lớp này, nên lưới thô đổ bóng thay lưới đẹp. */
export const LOP_BONG = 2;
/** Lớp riêng cho gương phòng thay đồ: gương chỉ soi căn phòng, váy và nhân vật, không vẽ lại cả nhà. */
export const LOP_GUONG = 3;
const v = new T.Vector3(),
  n3 = new T.Vector3();

/** Gộp các đỉnh nằm chung một ô lập phương, bỏ tam giác dẹt. `giu`: giữ màu, pháp tuyến để vẽ thật; không giữ thì chỉ để đổ bóng. */
export function rut(g: T.BufferGeometry, o: number, giu: boolean, m?: T.Matrix4): T.BufferGeometry {
  const p = g.getAttribute('position'),
    n = giu ? g.getAttribute('normal') : null,
    ix = g.index,
    dem = ix ? ix.count : p.count;
  // bảng băm phẳng thay cho Map: khoá vượt 31 bit nên Map chậm gấp mấy lần
  const so = p.count;
  let to = 16;
  while (to < so * 2) to *= 2;
  const moi = new Int32Array(so).fill(-1),
    khoa = new Float64Array(to).fill(-1),
    o2 = new Int32Array(to),
    goc = new Int32Array(so),
    vt = new Float64Array(so * 3),
    nt = new Float64Array(n ? so * 3 : 0),
    sl = new Int32Array(so),
    ia = ix?.array,
    e = m?.elements,
    thang = (p as T.BufferAttribute).isBufferAttribute && !p.normalized ? p.array : null,
    buoc = p.itemSize;
  let co = 0,
    nr = 0;
  const lay = (i: number) => {
    if (moi[i] >= 0) return moi[i];
    let x = thang ? thang[i * buoc] : p.getX(i),
      y = thang ? thang[i * buoc + 1] : p.getY(i),
      z = thang ? thang[i * buoc + 2] : p.getZ(i);
    if (e) {
      const w = 1 / (e[3] * x + e[7] * y + e[11] * z + e[15]),
        x1 = (e[0] * x + e[4] * y + e[8] * z + e[12]) * w,
        y1 = (e[1] * x + e[5] * y + e[9] * z + e[13]) * w;
      z = (e[2] * x + e[6] * y + e[10] * z + e[14]) * w;
      x = x1;
      y = y1;
    }
    const a1 = Math.round(x / o) + 4096,
      a2 = Math.round(y / o) + 4096,
      a3 = Math.round(z / o) + 4096;
    let k = (a1 * 8192 + a2) * 8192 + a3,
      h = Math.imul(a1, 73856093) ^ Math.imul(a2, 19349663) ^ Math.imul(a3, 83492791);
    if (n) {
      n3.fromBufferAttribute(n, i);
      const a = Math.abs(n3.x),
        b = Math.abs(n3.y),
        c = Math.abs(n3.z),
        d = a >= b && a >= c ? (n3.x > 0 ? 0 : 1) : b >= c ? (n3.y > 0 ? 2 : 3) : n3.z > 0 ? 4 : 5;
      k = k * 6 + d;
      h ^= Math.imul(d + 1, 50331653);
    }
    h = (h ^ (h >>> 15)) & (to - 1);
    while (khoa[h] !== k && khoa[h] !== -1) h = (h + 1) & (to - 1);
    let j: number;
    if (khoa[h] === k) j = o2[h];
    else {
      j = co++;
      khoa[h] = k;
      o2[h] = j;
      goc[j] = i;
    }
    vt[j * 3] += x;
    vt[j * 3 + 1] += y;
    vt[j * 3 + 2] += z;
    sl[j]++;
    if (n) {
      nt[j * 3] += n3.x;
      nt[j * 3 + 1] += n3.y;
      nt[j * 3 + 2] += n3.z;
    }
    return (moi[i] = j);
  };
  const ra = new Uint32Array(dem);
  for (let i = 0; i < dem; i += 3) {
    const a = lay(ia ? ia[i] : i),
      b = lay(ia ? ia[i + 1] : i + 1),
      c = lay(ia ? ia[i + 2] : i + 2);
    if (a !== b && b !== c && a !== c) {
      ra[nr++] = a;
      ra[nr++] = b;
      ra[nr++] = c;
    }
  }
  for (let j = 0; j < co; j++) {
    vt[j * 3] /= sl[j];
    vt[j * 3 + 1] /= sl[j];
    vt[j * 3 + 2] /= sl[j];
  }
  const q = new T.BufferGeometry();
  q.setAttribute('position', new T.BufferAttribute(new Float32Array(vt.subarray(0, co * 3)), 3));
  if (n) {
    for (let j = 0; j < co; j++) {
      const l = Math.hypot(nt[j * 3], nt[j * 3 + 1], nt[j * 3 + 2]) || 1;
      nt[j * 3] /= l;
      nt[j * 3 + 1] /= l;
      nt[j * 3 + 2] /= l;
    }
    q.setAttribute('normal', new T.BufferAttribute(new Float32Array(nt.subarray(0, co * 3)), 3));
    for (const [ten, a] of Object.entries(g.attributes)) {
      if (ten === 'position' || ten === 'normal') continue;
      const s = a.itemSize,
        r = new Float32Array(co * s),
        th = (a as T.BufferAttribute).isBufferAttribute && !a.normalized ? a.array : null;
      for (let j = 0; j < co; j++) for (let k = 0; k < s; k++) r[j * s + k] = th ? th[goc[j] * s + k] : a.getComponent(goc[j], k);
      q.setAttribute(ten, new T.BufferAttribute(r, s));
    }
  }
  const cs = ra.subarray(0, nr);
  q.setIndex(new T.BufferAttribute(co > 65535 ? new Uint32Array(cs) : new Uint16Array(cs), 1));
  q.computeBoundingSphere();
  q.userData.goc = goc.slice(0, co);
  return q;
}

const vlBong = new T.MeshBasicMaterial({ color: '#000000' }),
  tamGiac = (g: T.BufferGeometry) => (g.index ? g.index.count : g.getAttribute('position').count) / 3;
/** Gom mọi thứ đổ bóng trong nhóm thành một lưới bóng thô duy nhất, gắn vào chính nhóm đó nên ẩn hiện theo nhóm. */
export function gomBong(goc: T.Object3D, o: number, bo?: (m: T.Mesh) => boolean): void {
  for (const _ of gomBongDan(goc, o, bo));
}
/** Như trên, dừng sau mỗi lưới để rải ra nhiều khung. Bóng cũ tắt dần, bóng mới hiện ở chặng cuối. */
export function* gomBongDan(goc: T.Object3D, o: number, bo?: (m: T.Mesh) => boolean): Generator<undefined, void> {
  goc.updateWorldMatrix(true, true);
  const nguoc = goc.matrixWorld.clone().invert(),
    m4 = new T.Matrix4(),
    p: number[] = [],
    ix: number[] = [];
  const ds: T.Mesh[] = [];
  const tim = (x: T.Object3D) => {
    if (x !== goc && x.userData.bongRieng) return;
    if (x instanceof T.Mesh && x.castShadow && !(x instanceof T.SkinnedMesh) && x.name !== 'bong-tho') ds.push(x);
    for (const c of x.children) tim(c);
  };
  tim(goc);
  for (const x of ds) {
    if (bo?.(x)) {
      x.castShadow = false;
      continue;
    }
    if (x instanceof T.InstancedMesh) {
      x.castShadow = false;
      const q = new T.InstancedMesh(rut(x.geometry, o * 0.7, false), vlBong, x.count);
      q.instanceMatrix = x.instanceMatrix;
      q.computeBoundingSphere();
      q.castShadow = true;
      q.name = 'bong-tho';
      q.layers.set(LOP_BONG);
      q.raycast = () => {};
      x.add(q);
      continue;
    }
    x.castShadow = false;
    m4.multiplyMatrices(nguoc, x.matrixWorld);
    const g = rut(x.geometry, o, false, m4),
      a = p.length / 3,
      q = g.getAttribute('position').array,
      hai = (x.material as T.Material).side === T.DoubleSide && x.name !== 'la';
    for (let i = 0; i < q.length; i++) p.push(q[i]);
    const l = g.index!.array,
      lat = m4.determinant() < 0;
    for (let i = 0; i < l.length; i += 3) {
      const [b, c, d] = [l[i] + a, l[i + (lat ? 2 : 1)] + a, l[i + (lat ? 1 : 2)] + a];
      ix.push(b, c, d);
      if (hai) ix.push(b, d, c);
    }
    yield;
  }
  if (!ix.length) return;
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setIndex(p.length / 3 > 65535 ? new T.Uint32BufferAttribute(ix, 1) : new T.Uint16BufferAttribute(ix, 1));
  const s = new T.Mesh(g, vlBong);
  s.castShadow = true;
  s.name = 'bong-tho';
  s.layers.set(LOP_BONG);
  s.raycast = () => {};
  goc.add(s);
}

/** Chia một lưới lớn trải khắp vườn thành từng ô, để ô ngoài khung hình khỏi phải vẽ. */
export function chiaO(m: T.Mesh, co: number): T.Mesh[] {
  const g = m.geometry as T.BufferGeometry,
    p = g.getAttribute('position'),
    ix = g.index;
  if (!ix || m instanceof T.InstancedMesh) return [m];
  const xo = new Map<string, number[]>();
  for (let i = 0; i < ix.count; i += 3) {
    const a = ix.getX(i),
      b = ix.getX(i + 1),
      c = ix.getX(i + 2),
      k = Math.floor((p.getX(a) + p.getX(b) + p.getX(c)) / 3 / co) + ',' + Math.floor((p.getZ(a) + p.getZ(b) + p.getZ(c)) / 3 / co);
    let x = xo.get(k);
    if (!x) xo.set(k, (x = []));
    x.push(a, b, c);
  }
  if (xo.size < 2) return [m];
  const cha = m.parent!;
  const ra = [...xo.values()].map((ds) => {
    const q = new T.BufferGeometry();
    for (const [t, a] of Object.entries(g.attributes)) q.setAttribute(t, a);
    q.setIndex(p.count > 65535 ? new T.Uint32BufferAttribute(ds, 1) : new T.Uint16BufferAttribute(ds, 1));
    const b = new T.Box3();
    for (const i of ds) b.expandByPoint(v.fromBufferAttribute(p, i));
    q.boundingBox = b;
    q.boundingSphere = b.getBoundingSphere(new T.Sphere());
    const x = new T.Mesh(q, m.material);
    x.name = m.name;
    if (m.userData.trang) x.userData.trang = m.userData.trang;
    x.position.copy(m.position);
    x.quaternion.copy(m.quaternion);
    x.scale.copy(m.scale);
    x.castShadow = m.castShadow;
    x.receiveShadow = m.receiveShadow;
    cha.add(x);
    return x;
  });
  cha.remove(m);
  return ra;
}

/** Chia một lưới lặp thành từng cụm theo chỗ đứng, để cụm ngoài khung hình khỏi phải vẽ. */
export function chiaCum(m: T.InstancedMesh, co: number): T.InstancedMesh[] {
  const xo = new Map<string, number[]>(),
    a = m.instanceMatrix.array;
  for (let i = 0; i < m.count; i++) {
    const k = Math.floor(a[i * 16 + 12] / co) + ',' + Math.floor(a[i * 16 + 14] / co);
    let x = xo.get(k);
    if (!x) xo.set(k, (x = []));
    x.push(i);
  }
  if (xo.size < 2) return [m];
  const cha = m.parent!,
    m4 = new T.Matrix4(),
    c = new T.Color();
  const ra = [...xo.values()].map((ds) => {
    const q = new T.InstancedMesh(m.geometry, m.material, ds.length);
    ds.forEach((i, j) => {
      m.getMatrixAt(i, m4);
      q.setMatrixAt(j, m4);
      if (m.instanceColor) {
        m.getColorAt(i, c);
        q.setColorAt(j, c);
      }
    });
    q.name = m.name;
    if (m.userData.trang) q.userData.trang = m.userData.trang;
    q.position.copy(m.position);
    q.quaternion.copy(m.quaternion);
    q.scale.copy(m.scale);
    q.receiveShadow = m.receiveShadow;
    q.castShadow = m.castShadow;
    q.computeBoundingSphere();
    cha.add(q);
    return q;
  });
  for (const o of [...m.children]) ra[0].add(o);
  cha.remove(m);
  m.dispose();
  return ra;
}

/** Trộn thứ tự các bản lặp, để chỉ vẽ một phần đầu vẫn thưa đều. */
export function tron(m: T.InstancedMesh) {
  const a = m.instanceMatrix.array,
    c = m.instanceColor?.array;
  let h = 1234567;
  for (let i = m.count - 1; i > 0; i--) {
    h = (h * 1103515245 + 12345) & 0x7fffffff;
    const j = h % (i + 1);
    for (let k = 0; k < 16; k++) {
      const t = a[i * 16 + k];
      a[i * 16 + k] = a[j * 16 + k];
      a[j * 16 + k] = t;
    }
    if (c)
      for (let k = 0; k < 3; k++) {
        const t = c[i * 3 + k];
        c[i * 3 + k] = c[j * 3 + k];
        c[j * 3 + k] = t;
      }
  }
}

/** Gần thì lưới đẹp, xa thì lưới thưa; cây cỏ xa thì vẽ ít bản hơn. */
export class GanXa {
  private luoi: { m: T.Mesh; cao: T.BufferGeometry; thap: T.BufferGeometry; x: number; z: number; r: number; xa: boolean }[] = [];
  private cay: { m: T.InstancedMesh; n: number; x: number; z: number; r: number; it: number }[] = [];
  private i = 0;
  heSo = 1;
  them(goc: T.Object3D, o = 0.03, toiThieu = 1200) {
    goc.updateWorldMatrix(true, true);
    const ds: T.Mesh[] = [];
    goc.traverse((x) => {
      if (
        x instanceof T.Mesh &&
        !(x instanceof T.SkinnedMesh) &&
        x.name !== 'bong-tho' &&
        x.name !== 'dat' &&
        tamGiac(x.geometry) > toiThieu &&
        !(x instanceof T.InstancedMesh)
      )
        ds.push(x);
    });
    for (const m of ds) {
      const cao = m.geometry as T.BufferGeometry,
        thap = rut(cao, o, true);
      if (tamGiac(thap) > tamGiac(cao) * 0.75) continue;
      if (!cao.boundingSphere) cao.computeBoundingSphere();
      const s = cao.boundingSphere!.clone().applyMatrix4(m.matrixWorld);
      m.userData.cao = cao;
      this.luoi.push({ m, cao, thap, x: s.center.x, z: s.center.z, r: Math.min(s.radius, 5) * 0.7, xa: false });
    }
  }
  themCay(m: T.InstancedMesh, it: number) {
    tron(m);
    if (!m.boundingSphere) m.computeBoundingSphere();
    const s = m.boundingSphere!;
    this.cay.push({ m, n: m.count, x: s.center.x, z: s.center.z, r: s.radius, it });
  }
  /** Các lưới thưa của một nhóm, để hâm trước khi lần đầu nhìn từ xa. */
  luoiThua(goc: T.Object3D): T.Group {
    const g = new T.Group();
    for (const q of this.luoi) {
      let o: T.Object3D | null = q.m;
      while (o && o !== goc) o = o.parent;
      if (o) g.add(new T.Mesh(q.thap, q.m.material));
    }
    return g;
  }
  tatCa(xa: boolean) {
    for (const q of this.luoi) {
      q.xa = xa;
      q.m.geometry = xa ? q.thap : q.cao;
    }
  }
  /** Đổi màu nhà thì chép màu mới sang lưới thưa. */
  toMau() {
    for (const q of this.luoi) {
      const a = q.cao.getAttribute('color'),
        b = q.thap.getAttribute('color') as T.BufferAttribute | undefined,
        g = q.thap.userData.goc as number[];
      if (!a || !b) continue;
      for (let j = 0; j < g.length; j++) for (let k = 0; k < b.itemSize; k++) b.setComponent(j, k, a.getComponent(g[j], k));
      b.needsUpdate = true;
    }
  }
  /** Mỗi khung chỉ xét một phần danh sách, nên không có khung nào nặng hẳn lên. */
  cap(x: number, z: number, trong: boolean, het = false) {
    const N = this.luoi.length,
      k = het ? N : Math.min(N, 12);
    for (let j = 0; j < k; j++) {
      const q = this.luoi[(this.i = (this.i + 1) % N)],
        d = Math.hypot(q.x - x, q.z - z) - q.r,
        xa = d > (q.xa ? 4.4 : 5) * (trong ? 0.55 : 1);
      if (xa !== q.xa) {
        q.xa = xa;
        q.m.geometry = xa ? q.thap : q.cao;
      }
    }
    for (const c of this.cay) {
      const d = Math.max(0, Math.hypot(c.x - x, c.z - z) - c.r),
        t = c.r > 9 ? (trong ? c.it : 1) : T.MathUtils.clamp(1 - (d - 2) / 13, c.it, 1) * (trong ? 0.6 : 1);
      c.m.count = Math.ceil(c.n * Math.max(c.it, t) * this.heSo);
    }
  }
}

/** Dùng chung khung xương cho các lưới cùng xương, để mỗi khung chỉ gửi một lần. */
export function chungXuong(goc: T.Object3D) {
  const co: T.Skeleton[] = [];
  goc.traverse((o) => {
    if (!(o instanceof T.SkinnedMesh)) return;
    const s = o.skeleton,
      g = co.find(
        (q) =>
          q === s ||
          (q.bones.length === s.bones.length &&
            q.bones.every((b, i) => b === s.bones[i]) &&
            q.boneInverses.every((b, i) => {
              const c = s.boneInverses[i].elements;
              return b.elements.every((e, k) => Math.abs(e - c[k]) < 1e-5);
            })),
      );
    if (!g) co.push(s);
    else if (g !== s) {
      s.dispose();
      o.skeleton = g;
    }
  });
  return co.length;
}

/** Nhịp khung hình: làm tròn theo nhịp màn hình để bước đi đều, và ghi số đo cho màn hiện số. */
export class Nhip {
  private ky = 1 / 60;
  private gan: number[] = [];
  tb = 16.7;
  cham = 0;
  dt = 1 / 60;
  private du = 0;
  private xep = new Float64Array(120);
  private luot = 0;
  private giat: { t: number; ms: number; tinh: number }[] = [];
  private gio = 0;
  /** Mười giây qua: lần khựng lâu nhất, trong đó game tự tính hết bao nhiêu (phần còn lại là máy vẽ), và số lần khựng trên 40 ms. */
  khung10() {
    while (this.giat.length && this.gio - this.giat[0].t > 10000) this.giat.shift();
    let n = { ms: 0, tinh: 0 };
    for (const q of this.giat) if (q.ms > n.ms) n = q;
    return { ms: n.ms, tinh: n.tinh, lan: this.giat.length };
  }
  /** `that` tính bằng mili giây; trả về bước thời gian (giây) để tính chuyển động. */
  buoc(that: number, tinh = 0) {
    this.gio += that;
    if (that > 40 && that < 3000) this.giat.push({ t: this.gio, ms: that, tinh });
    if (this.giat.length > 400) this.giat.shift();
    const g = Math.min(0.1, Math.max(0.001, that / 1000));
    if (this.gan.length < 120) this.gan.push(that);
    else this.gan[this.luot % 120] = that;
    this.luot++;
    this.tb += (Math.min(that, 120) - this.tb) * 0.05;
    // mỗi 30 khung mới xét lại nhịp màn hình, dùng một mảng có sẵn để không sinh rác
    if (this.luot % 30 === 0) {
      const q = this.sapXep()[this.gan.length >> 2] / 1000;
      for (const k of [1 / 120, 1 / 90, 1 / 80, 1 / 60, 1 / 48, 1 / 30])
        if (Math.abs(q - k) < k * 0.12) {
          this.ky = k;
          break;
        }
    }
    const n = Math.max(1, Math.round(g / this.ky));
    let d = Math.abs(g - n * this.ky) < this.ky * 0.3 ? n * this.ky : g;
    this.du = Math.max(-0.02, Math.min(0.02, this.du + g - d));
    const bu = this.du * 0.08;
    d += bu;
    this.du -= bu;
    return (this.dt = Math.min(0.06, d));
  }
  private sapXep() {
    const n = this.gan.length,
      s = n === 120 ? this.xep : this.xep.subarray(0, n);
    for (let i = 0; i < n; i++) s[i] = this.gan[i];
    return s.sort();
  }
  /** 60 khung tệ nhất: khung chậm hơn 1,6 lần nhịp thường. */
  so() {
    const s = this.sapXep(),
      giua = s[s.length >> 1] ?? 16;
    return {
      fps: Math.round(1000 / (this.gan.reduce((a, b) => a + b, 0) / Math.max(1, this.gan.length))),
      giua,
      xau: s[Math.floor(s.length * 0.95)] ?? giua,
      ky: Math.round(1 / this.ky),
    };
  }
  xoa() {
    this.gan.length = 0;
    this.luot = 0;
    this.tb = 16.7;
  }
}
/** Đồ chuyển động (nhân vật, mèo, xích đu) tự đổ bóng bằng lưới của mình. */
export function batBong(g: T.Object3D) {
  g.traverse((o) => {
    if (o instanceof T.Mesh && o.castShadow) o.layers.enable(LOP_BONG);
  });
}
/** Món đồ nặn bằng mã: gộp đỉnh trùng và chi tiết dưới 6 mm. */
export function gonMon(g: T.Object3D, o = 0.006) {
  g.traverse((x) => {
    if (!(x instanceof T.Mesh) || x instanceof T.InstancedMesh || x.userData.giuNet || tamGiac(x.geometry) < 1500) return;
    const c = x.geometry as T.BufferGeometry,
      r = rut(c, o, true);
    if (tamGiac(r) < tamGiac(c) * 0.85) {
      r.userData = {};
      x.geometry = r;
      c.dispose();
    }
  });
}
/** Nhóm đứng yên: khỏi tính lại vị trí mỗi khung. */
export function dungYen(g: T.Object3D) {
  g.updateMatrixWorld(true);
  g.updateMatrixWorld = () => {};
}
/** Một chất liệu dùng cho cả lưới thường và lưới lặp sẽ bắt máy đổi chương trình vẽ qua lại mỗi khung: tách bản riêng cho lưới lặp. */
const sauLap = new T.MeshDepthMaterial(),
  sauXuong = new T.MeshDepthMaterial();
/** Lúc vẽ bóng, three dùng chung một chất cho lưới thường, lưới lặp và lưới có xương, nên khung nào cũng phải tính lại cách tô vài lần. Cho mỗi loại một chất riêng. */
export function sauRieng(goc: T.Object3D) {
  goc.traverse((o) => {
    if (!(o instanceof T.Mesh) || o.customDepthMaterial) return;
    const m = [o.material].flat()[0] as T.MeshStandardMaterial;
    if (m.alphaTest > 0 || m.alphaMap || m.displacementMap) return;
    if (o instanceof T.InstancedMesh) o.customDepthMaterial = sauLap;
    else if (o instanceof T.SkinnedMesh) o.customDepthMaterial = sauXuong;
  });
}
const khoMau = new Map<T.Material, T.Material>();
export function tachChat(goc: T.Object3D, khoLap = new Map<T.Material, T.Material>()) {
  goc.traverse((o) => {
    if (!(o instanceof T.InstancedMesh) || o.name === 'bong-tho') return;
    const m = o.material as T.Material;
    if (m.userData.lap) return;
    // lưới lặp có màu riêng từng bản cũng là một cách tô khác
    const kho = o.instanceColor ? khoMau : khoLap;
    let c = kho.get(m);
    if (!c) {
      c = m.clone();
      c.onBeforeCompile = m.onBeforeCompile;
      c.customProgramCacheKey = m.customProgramCacheKey;
      c.userData.lap = true;
      kho.set(m, c);
    }
    o.material = c;
  });
}
export function vaoGuong(g: T.Object3D) {
  g.traverse((o) => {
    if (o.name !== 'bong-tho') o.layers.enable(LOP_GUONG);
  });
}

/** Phần mỗi vật tự tính cho mình, như bản gốc của three.js. */
function tinhMinh(o: T.Object3D, ep?: boolean) {
  if (o.matrixAutoUpdate) o.updateMatrix();
  if (!o.matrixWorldNeedsUpdate && !ep) return ep;
  if (o.matrixWorldAutoUpdate) {
    if (o.parent) o.matrixWorld.multiplyMatrices(o.parent.matrixWorld, o.matrix);
    else o.matrixWorld.copy(o.matrix);
  }
  o.matrixWorldNeedsUpdate = false;
  return true;
}
/**
 * Con nào đang ẩn thì thôi tính lại chỗ đứng mỗi khung: chỉ ghi dấu, lúc hiện ra mới tính, nên lúc nào cũng đúng chỗ.
 * Dùng cho tủ quần áo trên người (người đi lại suốt nên phải ghi dấu). Đồ đạc và nhà cửa dùng `itTinhDo`.
 * Chỗ nào cần vị trí của con đang ẩn thì hỏi getWorldPosition hay updateWorldMatrix, hai hàm đó tự tính.
 */
export function itTinh(cha: T.Object3D) {
  cha.updateMatrixWorld = function (this: T.Object3D, ep?: boolean) {
    ep = tinhMinh(this, ep);
    for (const c of this.children)
      if (c.visible) c.updateMatrixWorld(ep);
      else if (ep) c.matrixWorldNeedsUpdate = true;
  };
}

/**
 * Nhánh đứng yên (đồ đạc, hai tầng nhà, tiệm hoa): con đang ẩn mà chưa dời chỗ thì cứ 24 khung mới tính lại một lần.
 * Con ẩn vừa thêm hay vừa dời thì tính ngay, vì việc gộp đồ đọc thẳng chỗ đứng của cả món đang ẩn.
 */
export function itTinhDo(cha: T.Object3D) {
  const cho = new WeakMap<T.Object3D, number>();
  let n = 0;
  cha.updateMatrixWorld = function (this: T.Object3D, ep?: boolean) {
    ep = tinhMinh(this, ep);
    n++;
    for (let i = 0; i < this.children.length; i++) {
      const c = this.children[i];
      if (!c.visible || !this.visible) {
        const p = c.position,
          q = c.quaternion,
          s = c.scale,
          k = p.x + p.y * 3.1 + p.z * 7.3 + q.x * 11.7 + q.y * 13.9 + q.z * 17.3 + q.w * 19.1 + s.x * 23.3 + s.y * 29.9 + s.z * 31.7;
        if ((n + i) % 24 && cho.get(c) === k) continue;
        cho.set(c, k);
      }
      c.updateMatrixWorld(ep);
    }
  };
}
