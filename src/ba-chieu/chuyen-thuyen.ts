// Chuyến thuyền: hai người ngồi cạnh nhau, nhân vật chính chèo; máy quay đi theo thuyền, không chui vào vách.
import * as T from 'three';
import { Khoi } from './khoi';
import { nghieng, NguoiDoi } from './man';
import { CHANG, DAI, NB_Z, NinhBinh } from './ninh-binh';
import { rong, tai } from './song-nuoc';
import { THUYEN } from './thuyen';
import type { NguoiMoi } from './nguoi-glb';

const kep = T.MathUtils.clamp,
  muot = T.MathUtils.smoothstep,
  dan = (k: number, dt: number) => 1 - Math.exp(-k * dt);
const a1 = new T.Vector3(),
  a2 = new T.Vector3(),
  q1 = new T.Quaternion(),
  q2 = new T.Quaternion(),
  q3 = new T.Quaternion(),
  XUONG = new T.Vector3(0, -1, 0);

/** Đưa bàn tay tới một chỗ trong hệ của `goc` bằng hai khớp vai và khuỷu. */
class HaiTay {
  private x = new Map<string, T.Object3D>();
  constructor(private goc: T.Object3D) {
    for (const k of ['chest', 'spine', 'neck', 'head', 'arm_L', 'arm_R', 'forearm_L', 'forearm_R', 'hand_L', 'hand_R']) {
      const o = goc.getObjectByName(k);
      if (o) this.x.set(k, o);
    }
  }
  xuong(ten: string) {
    return this.x.get(ten);
  }
  cho(ten: string, r = new T.Vector3()) {
    return this.goc.worldToLocal(this.x.get(ten)!.getWorldPosition(r));
  }
  private quay(ten: string, tu: T.Vector3, toi: T.Vector3) {
    const o = this.x.get(ten)!;
    this.goc.getWorldQuaternion(q1).invert();
    o.parent!.getWorldQuaternion(q2).premultiply(q1).invert();
    o.getWorldQuaternion(q3).premultiply(q1);
    q3.premultiply(q1.setFromUnitVectors(tu.normalize(), toi.normalize())).premultiply(q2);
    o.quaternion.copy(q3);
    o.updateWorldMatrix(false, true);
  }
  dua(ben: 'L' | 'R', toi: T.Vector3, cuc: T.Vector3) {
    const S = this.cho('arm_' + ben),
      kh = this.cho('forearm_' + ben),
      l1 = S.distanceTo(kh),
      l2 = kh.distanceTo(this.cho('hand_' + ben, a1)),
      D = toi.clone().sub(S),
      l = Math.min(D.length(), (l1 + l2) * 0.985);
    D.normalize();
    const a = (l1 * l1 - l2 * l2 + l * l) / (2 * l),
      c = cuc.clone();
    c.addScaledVector(D, -c.dot(D)).normalize();
    const E = S.clone()
      .addScaledVector(D, a)
      .addScaledVector(c, Math.sqrt(Math.max(0, l1 * l1 - a * a)));
    this.quay('arm_' + ben, a1.copy(kh).sub(S), a2.copy(E).sub(S));
    this.cho('forearm_' + ben, kh);
    this.quay('forearm_' + ben, this.cho('hand_' + ben, a1).sub(kh), a2.copy(S).addScaledVector(D, l).sub(kh));
  }
}
/** Hai quai áo phao vòng qua vai, gắn vào xương ngực. */
function quaiPhao(r: number, d: number, h: number): T.BufferGeometry {
  const k = new Khoi();
  for (const s of [-1, 1])
    k.ong(
      [
        [s * r * 0.62, -h * 0.1, d * 1.12],
        [s * r * 0.64, h * 0.34, d * 0.95],
        [s * r * 0.66, h * 0.62, d * 0.1],
        [s * r * 0.64, h * 0.34, -d * 0.95],
        [s * r * 0.62, -h * 0.1, -d * 1.1],
      ],
      0.027,
      { mau: '#f9793c', seg: 8, doan: 16, dep: 0.75 },
    );
  return k.luoi('mo')!;
}
/** Áo phao cam: lấy chính phần thân áo đang mặc, phồng ra thành ba múi có đai đen, nên lúc nào cũng vừa người. */
function aoPhao(x: T.SkinnedMesh, day: number, tu = 0, den = 1): T.SkinnedMesh | null {
  const g = x.geometry as T.BufferGeometry,
    p = g.getAttribute('position'),
    n = g.getAttribute('normal'),
    xs = g.getAttribute('skinIndex'),
    tl = g.getAttribute('skinWeight'),
    ix = g.getIndex()!,
    ten = x.skeleton.bones.map((b) => b.name),
    N = p.count,
    than = new Uint8Array(N);
  let y0 = 1e9,
    y1 = -1e9;
  for (let i = 0; i < N; i++) {
    let w = 0,
      t = 0;
    for (let j = 0; j < 4; j++) {
      const k = ten[xs.getComponent(i, j)] ?? '';
      if (/^(chest|spine|hips)/.test(k)) w += tl.getComponent(i, j);
      if (/arm|hand|khuyu/.test(k)) t += tl.getComponent(i, j);
    }
    if (w > 0.6 && t < 0.3) {
      than[i] = 1;
      y0 = Math.min(y0, p.getY(i));
      y1 = Math.max(y1, p.getY(i));
    }
  }
  const lo = y0 + (y1 - y0) * tu,
    hi = y0 + (y1 - y0) * den;
  for (let i = 0; i < N; i++) if (than[i] && (p.getY(i) < lo || p.getY(i) > hi)) than[i] = 0;
  // gộp các đỉnh trùng chỗ để mép không hở
  const so = new Int32Array(N).fill(-1),
    khoa = new Map<string, number>(),
    goc: number[] = [];
  for (let i = 0; i < N; i++) {
    if (!than[i]) continue;
    const k = `${p.getX(i).toFixed(4)},${p.getY(i).toFixed(4)},${p.getZ(i).toFixed(4)}`;
    let q = khoa.get(k);
    if (q === undefined) {
      khoa.set(k, (q = goc.length));
      goc.push(i);
    }
    so[i] = q;
  }
  const I: number[] = [],
    canh = new Map<string, number>();
  for (let i = 0; i < ix.count; i += 3) {
    const t = [so[ix.getX(i)], so[ix.getX(i + 1)], so[ix.getX(i + 2)]];
    if (t.some((q) => q < 0) || t[0] === t[1] || t[1] === t[2] || t[0] === t[2]) continue;
    I.push(...t);
    for (let j = 0; j < 3; j++) {
      const a = t[j],
        b = t[(j + 1) % 3],
        k = a < b ? a + ',' + b : b + ',' + a;
      canh.set(k, (canh.get(k) ?? 0) + 1);
    }
  }
  if (!I.length) return null;
  const M = goc.length,
    mep = new Uint8Array(M),
    P = new Float32Array(M * 3),
    Ng = new Float32Array(M * 3),
    C = new Float32Array(M * 3),
    J = new Uint16Array(M * 4),
    W = new Float32Array(M * 4);
  canh.forEach((c, k) => {
    if (c === 1) for (const q of k.split(',')) mep[+q] = 1;
  });
  // một đơn vị trong lưới dài bao nhiêu mét
  x.updateWorldMatrix(true, false);
  x.skeleton.update();
  const u = new T.Vector3(),
    v = new T.Vector3();
  let a = goc[0],
    b = goc[0];
  for (const i of goc) {
    if (p.getY(i) < p.getY(a)) a = i;
    if (p.getY(i) > p.getY(b)) b = i;
  }
  x.getVertexPosition(a, u).applyMatrix4(x.matrixWorld);
  x.getVertexPosition(b, v).applyMatrix4(x.matrixWorld);
  const mot = u.distanceTo(v) / Math.hypot(p.getX(a) - p.getX(b), p.getY(a) - p.getY(b), p.getZ(a) - p.getZ(b));
  // vuốt phẳng ve áo, cúc, nếp gấp bên dưới để múi phao căng tròn
  const ke: number[][] = Array.from({ length: M }, () => []);
  canh.forEach((c, k) => {
    const [i, j] = k.split(',').map(Number);
    ke[i].push(j);
    ke[j].push(i);
    void c;
  });
  let D = new Float32Array(M * 3),
    V = new Float32Array(M * 3);
  for (let q = 0; q < M; q++) {
    D.set([p.getX(goc[q]), p.getY(goc[q]), p.getZ(goc[q])], q * 3);
    V.set([n.getX(goc[q]), n.getY(goc[q]), n.getZ(goc[q])], q * 3);
  }
  for (let lan = 0; lan < 9; lan++) {
    const D2 = D.slice(),
      V2 = V.slice();
    for (let q = 0; q < M; q++)
      for (let j = 0; j < 3; j++) {
        let d = 0,
          e = 0;
        for (const z of ke[q]) {
          d += D[z * 3 + j];
          e += V[z * 3 + j];
        }
        const m = ke[q].length || 1;
        if (!mep[q]) D2[q * 3 + j] = D[q * 3 + j] * 0.4 + (d / m) * 0.6;
        V2[q * 3 + j] = V[q * 3 + j] * 0.4 + (e / m) * 0.6;
      }
    D = D2;
    V = V2;
  }
  for (let q = 0; q < M; q++) {
    const i = goc[q],
      t = (D[q * 3 + 1] - lo) / (hi - lo),
      mui = Math.abs(Math.sin(t * Math.PI * 3)),
      o = ((mep[q] ? 0.35 : 0.62 + 0.38 * Math.sqrt(mui)) * day) / mot,
      l = Math.hypot(V[q * 3], V[q * 3 + 1], V[q * 3 + 2]) || 1;
    for (let j = 0; j < 3; j++) {
      // vuốt xong vẫn phải nằm ngoài áo: lấy chỗ nhô hơn giữa áo thật và áo đã vuốt
      const nn = V[q * 3 + j] / l;
      Ng[q * 3 + j] = nn;
    }
    const nhoi = Math.max(0, (p.getX(i) - D[q * 3]) * Ng[q * 3] + (p.getY(i) - D[q * 3 + 1]) * Ng[q * 3 + 1] + (p.getZ(i) - D[q * 3 + 2]) * Ng[q * 3 + 2]);
    for (let j = 0; j < 3; j++) P[q * 3 + j] = D[q * 3 + j] + Ng[q * 3 + j] * (o + nhoi * 0.8);
    C.set([t, mui, 0], q * 3);
    for (let j = 0; j < 4; j++) {
      J[q * 4 + j] = xs.getComponent(i, j);
      W[q * 4 + j] = tl.getComponent(i, j);
    }
  }
  const r = new T.BufferGeometry();
  r.setAttribute('position', new T.BufferAttribute(P, 3));
  r.setAttribute('normal', new T.BufferAttribute(Ng, 3));
  r.setAttribute('aMui', new T.BufferAttribute(C, 3));
  r.setAttribute('skinIndex', new T.BufferAttribute(J, 4));
  r.setAttribute('skinWeight', new T.BufferAttribute(W, 4));
  r.setIndex(I);
  r.computeVertexNormals();
  const vl = new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.72, side: T.DoubleSide });
  // đai đen và sắc cam tính theo độ cao nên đường đai thẳng, không phụ thuộc lưới
  vl.onBeforeCompile = (q) => {
    q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aMui; varying float vMui;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMui = aMui.x;');
    q.fragmentShader = q.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vMui;')
      .replace(
        '#include <color_fragment>',
        `{ float b = vMui * 3., d = abs(b - floor(b + .5)), co = step(.3, vMui) * step(vMui, .8); vec3 cam = mix(vec3(.80,.125,.022), vec3(.96,.25,.065), smoothstep(.05, .5, d));
 diffuseColor.rgb = mix(cam, vec3(.021,.021,.026), co * (1. - smoothstep(.085, .105, d))); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.95,.62,.10), co * smoothstep(.085,.10,d) * (1. - smoothstep(.115,.13,d))); }`,
      );
  };
  vl.customProgramCacheKey = () => 'ao-phao';
  const o = new T.SkinnedMesh(r, vl);
  o.bind(x.skeleton, x.bindMatrix);
  o.frustumCulled = false;
  o.castShadow = o.receiveShadow = true;
  o.name = 'ao_phao';
  x.parent!.add(o);
  return o;
}
const timLuoi = (g: T.Object3D, ten: RegExp) => {
  let r: T.SkinnedMesh | null = null;
  g.traverse((x) => {
    if (x instanceof T.SkinnedMesh && (ten.test(x.name) || ten.test((x.material as T.Material).name)) && !r) r = x;
  });
  return r as T.SkinnedMesh | null;
};

/** Bốn khoảnh khắc dọc đường, hai người tự diễn; mỗi chuyến một lần. goc: lệch so với mũi thuyền, doc: cao, xa: mét. */
type Canh = 'ben' | 'song' | 'cuoi' | 'tua';
const KHOANH: { ten: Canh; s: number; giay: number; goc: number; doc: number; xa: number }[] = [
  { ten: 'ben', s: 9, giay: 5.5, goc: 0.3, doc: 0.16, xa: 1.85 },
  { ten: 'song', s: 66, giay: 6.5, goc: 0.7, doc: 0.12, xa: 1.8 },
  { ten: 'cuoi', s: 133, giay: 5, goc: 0.25, doc: 0.1, xa: 1.7 },
  { ten: 'tua', s: 143, giay: 7, goc: -0.12, doc: 0.16, xa: 1.65 },
];
export class ChuyenThuyen {
  /** Khoảnh khắc đang diễn. */
  lucNay: Canh | null = null;
  /** Máy quay đã lại gần tới đâu, 0..1. */
  kGan = 0;
  gocGan = { goc: 0.3, doc: 0.16, xa: 1.85 };
  private giay = 0;
  private daXem = new Set<Canh>();
  private ngoaiY = 0;
  private ngoaiX = 0;
  private sang = 0;
  toc = 0;
  /** Khung này mái chèo vừa chạm nước. */
  vuaCheo = false;
  /** Đang chèo đều mà không cần giữ tay. */
  tuDi = false;
  private lech = 0;
  private lac = 0;
  private pha = 0.6;
  private huong = 0;
  private tayA: HaiTay;
  private tayB: HaiTay | null = null;
  private bo: { dispose(): void }[] = [];
  private gan: T.Object3D[] = [];
  private choNga = 0;
  private phao: T.SkinnedMesh[] = [];
  private constructor(
    readonly noi: NinhBinh,
    private nguoi: NguoiMoi,
    readonly doi: NguoiDoi | null,
    ngoi: T.AnimationClip | null,
  ) {
    this.tayA = new HaiTay(nguoi.goc);
    noi.canh.add(nguoi.goc);
    const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.78, side: T.DoubleSide });
    this.bo.push(m);
    const mac = (x: T.Object3D | undefined, g: T.BufferGeometry, y: number, z: number) => {
      this.bo.push(g);
      if (!x) return;
      const o = new T.Mesh(g, m);
      o.castShadow = o.receiveShadow = true;
      // đặt theo hướng của thân lúc đứng thẳng, rồi để xương dẫn đi
      x.updateWorldMatrix(true, false);
      o.userData.y = y;
      o.userData.z = z;
      noi.canh.add(o);
      o.userData.x = x;
      this.gan.push(o);
    };
    mac(this.tayA.xuong('chest'), quaiPhao(0.15, 0.11, 0.26), 0.0, 0.01);
    const phao = (q: T.SkinnedMesh | null, day: number, tu: number, den: number) => {
      const o = q && aoPhao(q, day, tu, den);
      if (!o) return;
      this.phao.push(o);
      this.bo.push(o.geometry, o.material as T.Material);
    };
    phao(timLuoi(nguoi.goc, /dam_den_dai/), 0.04, 0.3, 1);
    if (doi) {
      noi.canh.add(doi.goc);
      this.tayB = new HaiTay(doi.goc);
      doi.ngoiThuyen(ngoi);
      mac(this.tayB.xuong('chest'), quaiPhao(0.165, 0.12, 0.28), 0.0, 0.01);
      phao(timLuoi(doi.goc, /vest_vai/), 0.032, 0.3, 0.93);
    }
    this.huong = noi.thuyen.rotation.y;
  }
  static async mo(moiTruong: T.Texture | null, bong: number, nguoi: NguoiMoi, day = 1): Promise<ChuyenThuyen> {
    const [n, d] = await Promise.all([NinhBinh.mo(moiTruong, bong, day), NguoiDoi.mo().catch(() => null)]);
    return new ChuyenThuyen(n, nguoi, d, nguoi.doanPhim('ngoi'));
  }
  get canh() {
    return this.noi.canh;
  }
  get s() {
    return this.noi.s;
  }
  get cuoiSong() {
    return this.noi.s >= CHANG.het - 0.3;
  }
  /** Thôi cảnh gần, thuyền vẫn đi tiếp. */
  boQua() {
    this.lucNay = null;
  }
  private dienCanh(dt: number, t: number) {
    if (this.lucNay) {
      this.giay -= dt;
      if (this.giay <= 0) this.lucNay = null;
    } else if (this.toc > 0.2)
      for (const k of KHOANH)
        if (!this.daXem.has(k.ten) && this.s >= k.s && this.s < k.s + 4) {
          this.daXem.add(k.ten);
          this.lucNay = k.ten;
          this.giay = k.giay;
          this.gocGan = { goc: k.goc, doc: k.doc, xa: k.xa };
        }
    const c = this.lucNay,
      dau = c ? KHOANH.find((k) => k.ten === c)!.giay - this.giay : 0;
    this.kGan = kep(this.kGan + (c ? dt / 1.5 : -dt / 1.3), 0, 1);
    // ở bến thì nhìn nhau cười; giữa sông ngoảnh ra mặt nước rồi mỉm cười; trong hang ngửa đầu cười, rồi tựa vai
    const y = c === 'ben' ? -0.62 : c === 'song' ? 1.0 : c === 'cuoi' ? -0.28 : 0,
      x = c === 'cuoi' ? -0.17 + 0.035 * Math.sin(t * 13) * Math.exp(-dau * 0.35) : c === 'song' ? -0.05 : 0;
    this.ngoaiY += (y - this.ngoaiY) * dan(2.6, dt);
    this.ngoaiX += (x - this.ngoaiX) * dan(c === 'cuoi' ? 9 : 3, dt);
    this.sang += ((c === 'ben' || c === 'cuoi' ? 1 : c === 'song' ? 0.6 : 0) - this.sang) * dan(2.4, dt);
    if (c && dau > (c === 'song' ? 2.4 : c === 'tua' ? 1.6 : 0.9)) this.nguoi.cuoi(0.4);
  }
  veBen() {
    this.daXem.clear();
    this.lucNay = null;
    this.kGan = 0;
    this.noi.dat(CHANG.ben);
    this.toc = 0;
    this.lech = this.lac = 0;
    this.huong = this.noi.thuyen.rotation.y;
  }
  /** Tới thẳng một chặng, dùng khi thử. */
  toi(s: number) {
    this.noi.dat(s, 0);
    this.huong = this.noi.thuyen.rotation.y;
  }

  /** Đi một khung. `doc`, `ngang`: tay đẩy cần; trả về góc thuyền vừa quay để máy quay xoay theo. */
  di(dt: number, t: number, doc: number, ngang: number, vt: T.Vector3, may: T.Vector3): number {
    const n = this.noi,
      het = CHANG.het - n.s,
      muon = doc > 0.1 ? 2.1 * doc : doc < -0.1 ? 0 : this.tuDi ? 1.35 : 0,
      kim = kep(het / 5, 0, 1);
    this.toc += (muon * kim - this.toc) * dan(muon > this.toc ? 0.8 : 0.5, dt);
    if (this.toc < 0.01) this.toc = 0;
    // mỗi nhịp chèo thuyền vọt lên một chút
    const phaCu = this.pha;
    this.pha += dt * (this.toc > 0.15 || muon > 0 ? 1.9 + this.toc * 0.7 : 0);
    this.vuaCheo = Math.floor(this.pha / (2 * Math.PI)) > Math.floor(phaCu / (2 * Math.PI));
    const vot = 1 + 0.16 * Math.sin(this.pha + 0.6),
      s = Math.min(CHANG.het, n.s + this.toc * vot * dt),
      r = Math.max(0.2, rong(s) - 1.7);
    this.lech = kep(this.lech + ngang * dt * 0.9 * Math.min(1, this.toc + 0.2), -Math.min(r, 3), Math.min(r, 3));
    this.lac += (ngang * 0.22 * Math.min(1, this.toc) - this.lac) * dan(1.6, dt);
    n.dat(s, this.lech, -this.lac, t);
    const g = n.thuyen.rotation.y;
    let q = g - this.huong;
    q = Math.atan2(Math.sin(q), Math.cos(q));
    this.huong = g;
    vt.copy(n.thuyen.position);
    vt.y += 0.045;
    vt.z += NB_Z;
    n.thuyen.updateMatrixWorld(true);
    n.cap(dt, t, may, this.toc);
    return q;
  }
  /** Sau khi hai người đã cử động: đặt vào ghế, tay cầm chèo, khoác áo phao. */
  ngoi(dt: number, t: number) {
    const th = this.noi.thuyen,
      n = this.nguoi,
      hang = muot(this.s, CHANG.hang0 + 1, CHANG.hang0 + 6) * (1 - muot(this.s, CHANG.hang1 - 5, CHANG.hang1)),
      dat = (o: T.Object3D, x: number, y: number, z: number, nga: number) => {
        o.position.set(x, y, z).applyMatrix4(th.matrixWorld);
        o.quaternion.setFromRotationMatrix(th.matrixWorld);
        o.rotateZ(nga);
      };
    this.dienCanh(dt, t);
    const tua = this.lucNay === 'tua' ? 1.25 : this.lucNay === 'cuoi' ? 0.25 : this.toc < 0.5 ? hang : hang * 0.55;
    this.choNga += (tua - this.choNga) * dan(1.2, dt);
    const nga = this.choNga;
    // chỗ ngồi: cô ấy bên trái hướng nhìn xuôi là +x
    dat(n.goc, 0.235 - 0.03 * nga, THUYEN.ghe - n.hong - 0.005, -0.04, 0.02 + 0.07 * nga);
    n.goc.updateMatrixWorld(true);
    const A = this.tayA,
      co = A.xuong('head');
    if (co) {
      nghieng(co, this.ngoaiY, 0.24 * nga, this.ngoaiX);
      co.updateWorldMatrix(false, true);
    }
    // mái chèo: tay trong giữ đầu cán, tay ngoài đẩy thân cán
    const c = Math.cos(this.pha),
      d = Math.sin(this.pha),
      ng = A.cho('chest'),
      T1 = new T.Vector3(ng.x + 0.02, ng.y + 0.03 + 0.03 * Math.max(0, -d), ng.z + 0.23 + 0.05 * c),
      T2 = new T.Vector3(ng.x + 0.235, ng.y - 0.15 + 0.06 * Math.max(0, -d), ng.z + 0.17 + 0.1 * c);
    A.dua('R', T1, new T.Vector3(-0.5, -1, -0.3));
    A.dua('L', T2, new T.Vector3(0.8, -0.8, -0.5));
    const h1 = th.worldToLocal(n.goc.localToWorld(A.cho('hand_R'))),
      h2 = th.worldToLocal(n.goc.localToWorld(A.cho('hand_L'))),
      hg = h2.clone().sub(h1).normalize(),
      ch = this.noi.cheo;
    ch.position.copy(h1).addScaledVector(hg, 0.02);
    ch.quaternion.setFromUnitVectors(XUONG, hg);
    ch.updateMatrixWorld(true);
    if (this.doi) {
      const o = this.doi;
      o.capNgoi(dt, nga, this.sang);
      dat(o.goc, -0.245, THUYEN.ghe - n.hong - 0.005, -0.04, -0.02);
      o.goc.updateMatrixWorld(true);
    }
    for (const g of this.gan) {
      const x = g.userData.x as T.Object3D,
        nguoi = x === this.tayA.xuong('chest') ? n.goc : this.doi!.goc;
      x.getWorldPosition(g.position);
      nguoi.getWorldQuaternion(g.quaternion);
      g.position.add(a1.set(0, g.userData.y as number, g.userData.z as number).applyQuaternion(g.quaternion));
    }
  }
  /** Giữ máy quay trong lòng sông, dưới trần hang và dưới gầm cầu. */
  giuMay(p: T.Vector3) {
    const z = p.z - NB_Z;
    let best = 1e9,
      sb = this.s;
    for (let s = this.s - 9; s <= this.s + 9; s += 0.5) {
      const c = tai(kep(s, 0, DAI)),
        k = (c.x - p.x) ** 2 + (c.z - z) ** 2;
      if (k < best) {
        best = k;
        sb = kep(s, 0, DAI);
      }
    }
    const c = tai(sb),
      lx = p.x - c.x,
      lz = z - c.z,
      n = -lx * c.hz + lz * c.hx,
      trong = sb > CHANG.hang0 - 1 && sb < CHANG.hang1 + 1,
      toiDa = rong(sb) - (trong ? 0.75 : 0.1),
      m = kep(n, -toiDa, toiDa);
    p.x += -c.hz * (m - n);
    p.z += c.hx * (m - n);
    const tran = trong ? 2.15 : tronTran(sb);
    p.y = kep(p.y, 0.45, tran);
  }
  huy() {
    for (const o of this.phao) o.removeFromParent();
    this.canh.remove(this.nguoi.goc);
    this.doi?.huy();
    for (const b of this.bo) b.dispose();
    this.noi.huy();
  }
}
const tronTran = (s: number) => {
  const c = Math.abs(s - CHANG.cau),
    h = Math.max(0, Math.min(Math.abs(s - CHANG.hang0), Math.abs(s - CHANG.hang1)) - 1);
  return Math.min(c < 1.6 ? 1.95 : 1.95 + (c - 1.6) * 1.4, 2.15 + h * 0.6, 7);
};
