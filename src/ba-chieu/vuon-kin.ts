// Vườn bí mật sau cánh cửa nhỏ phủ dây leo: bờ giậu kín quanh một khoảng cỏ, sáu luống tròn, ghế đôi dưới dây đèn, lúc nào cũng chạng vạng.
// Mỗi kỷ niệm đã mở thì một luống nở loài hoa hiếm của kỷ niệm ấy; chưa mở thì luống còn mầm.
// Một nơi riêng, tải khi bấm cửa và bỏ hết khi về, nên vườn nhà không nặng thêm.
import * as T from 'three';
import { hoaHiem } from '../du-lieu/vuon';
import { haiMat, layGio, vienMem } from './chat-lieu';
import { DomDom } from './dom-dom';
import { hinhCay } from './gieo';
import { hinhHiem, mauQuang, tamHiem, tuSang } from './hoa-hiem';
import { napGlb, saoGlb } from './kho-glb';
import { Khoi, ngau, nhieu, tron, type V3 } from './khoi';
import { bongHoa, chumLa, hoaDep, phuTan, type Khom } from './la-cay';
import { LOP_BONG } from './nhe';
import { QuangDen, type Quang } from './quang';

export const VK_Z = -400;
const R_DI = 5.3,
  R_GIAU = 6.75,
  R_LUONG = 0.92,
  CAO_LUONG = 0.2;
/** Sáu luống xếp vòng, chừa lối vào phía nam và chỗ ghế phía bắc. */
export const LUONG_KIN = [-126, -80, -33, 33, 80, 126].map((d) => {
  const a = (d * Math.PI) / 180;
  return { x: Math.sin(a) * 4.25, z: -Math.cos(a) * 4.25 };
});
export const GHE_KIN = { x: 0, z: -4.75, y: 0.44, a: 0 };
export const VAO_KIN = { x: 0, z: 4.4, toi: 1.9 };

export const caoVK = (x: number, z: number) => (nhieu(x * 0.5 + 3, z * 0.5) - 0.5) * 0.05 * T.MathUtils.smoothstep(Math.hypot(x, z), 1.6, 3);
/** Giữ nhân vật trong vườn, không giẫm lên luống, không đi xuyên ghế. */
export function dayVK(p: T.Vector3, n = 3) {
  for (let l = 0; l < n; l++) {
    const z = p.z - VK_Z,
      r = Math.hypot(p.x, z);
    if (r > R_DI) {
      p.x *= R_DI / r;
      p.z = VK_Z + (z * R_DI) / r;
    }
    for (const q of [...LUONG_KIN.map((c) => [c.x, c.z, R_LUONG + 0.3]), ...[-0.42, 0, 0.42].map((x) => [x, GHE_KIN.z - 0.08, 0.42])]) {
      const a = p.x - q[0],
        b = p.z - VK_Z - q[1],
        d = Math.hypot(a, b);
      if (d >= q[2]) continue;
      const k = d > 0.01 ? q[2] / d : 0;
      p.x = q[0] + (k ? a * k : 0);
      p.z = VK_Z + q[1] + (k ? b * k : q[2]);
    }
  }
}
/** Giữ ống kính phía trong bờ giậu: chạm giậu thì kéo vào và nâng lên cao, nhìn xuống. */
export function giuMayVK(p: T.Vector3) {
  const z = p.z - VK_Z,
    r = Math.hypot(p.x, z),
    R = R_GIAU - 0.95;
  if (r > R) {
    const d = r - R;
    p.x *= R / r;
    p.z = VK_Z + (z * R) / r;
    p.y += Math.min(1.5, d * 0.55);
  }
  p.y = Math.max(p.y, 0.25);
}
/** Luống đứng gần nhất, hoặc -1. */
export function ganLuongKin(x: number, z: number): number {
  let r = -1,
    g = R_LUONG + 0.95;
  LUONG_KIN.forEach((c, i) => {
    const d = Math.hypot(x - c.x, z - VK_Z - c.z);
    if (d < g) {
      g = d;
      r = i;
    }
  });
  return r;
}

const nghi = () => new Promise((r) => setTimeout(r, 0));
const LA_TOI = ['#3f6f4a', '#4a7c50', '#356246'],
  LA_SANG = ['#7fb065', '#93c070', '#6da15e'];

export class VuonKin {
  readonly canh = new T.Scene();
  readonly nang = new T.DirectionalLight('#ffd2b0', 1.5);
  private tren = new T.HemisphereLight('#b9b6ee', '#7c7a58', 1.5);
  private den = [0, 1].map(() => new T.PointLight('#ffb871', 0, 7, 1.5));
  private g = new T.Group();
  private quang = new QuangDen(170);
  private dom = new DomDom(54);
  private bo: { dispose(): void }[] = [];
  private constructor(
    moiTruong: T.Texture | null,
    bongCo: number,
    private mo6: boolean[],
  ) {
    const c = this.canh;
    c.environment = moiTruong;
    c.environmentIntensity = 0.28;
    c.background = new T.Color('#6a6a9c');
    c.fog = new T.Fog('#77739f', 9, 34);
    const s = this.nang.shadow,
      q = s.camera;
    this.nang.castShadow = true;
    s.mapSize.setScalar(Math.min(1024, bongCo));
    s.bias = -0.0004;
    s.normalBias = 0.025;
    s.radius = 2.6;
    q.layers.set(LOP_BONG);
    q.near = 1;
    q.far = 20;
    q.left = q.bottom = -2.4;
    q.right = q.top = 2.4;
    this.g.position.z = VK_Z;
    this.den[0].position.set(-0.9, 1.9, VK_Z - 4.1);
    this.den[1].position.set(0.6, 1.8, VK_Z + 5.4);
    c.add(this.nang, this.nang.target, this.tren, ...this.den, this.quang.luoi, this.g);
  }
  /** Dựng từng phần, nghỉ giữa các phần; gọi lúc màn đang che. `mo6[i]` là kỷ niệm thứ i đã mở. */
  static async mo(moiTruong: T.Texture | null, bongCo: number, mo6: boolean[]): Promise<VuonKin> {
    const s = new VuonKin(moiTruong, bongCo, mo6),
      cua = napGlb('vuon/cua_vuon_bi_mat').catch(() => null);
    for (const f of [s.troi, s.dat, s.co, s.giau, s.hongLeo, s.luong, s.hoa, s.ghe, s.denDay]) {
      f.call(s);
      await nghi();
    }
    if (await cua) {
      const c = saoGlb('vuon/cua_vuon_bi_mat');
      c.position.set(0, -0.02, R_GIAU - 0.3);
      c.rotation.y = Math.PI;
      s.g.add(c);
    }
    const d = s.dom.diem;
    d.scale.set(0.5, 1, 0.68);
    d.position.z = VK_Z - 8.7 * 0.68;
    s.canh.add(d);
    s.canh.updateMatrixWorld(true);
    s.g.traverse((o) => {
      o.matrixAutoUpdate = false;
      o.raycast = () => {};
    });
    return s;
  }
  private them<M extends T.Object3D>(o: M): M {
    this.g.add(o);
    if (o instanceof T.InstancedMesh) this.bo.push(o, o.geometry, o.material as T.Material);
    return o;
  }
  /** Khối nặn bằng mã: đặt vào vườn, nhận bóng, nhớ để bỏ khi về. */
  private nan(k: Khoi) {
    const q = k.ra();
    q.traverse((w) => {
      if (!(w instanceof T.Mesh)) return;
      w.receiveShadow = true;
      this.bo.push(w.geometry);
    });
    this.g.add(q);
  }
  private troi() {
    const g = new T.SphereGeometry(30, 32, 18),
      m = new T.ShaderMaterial({
        side: T.BackSide,
        depthWrite: false,
        fog: false,
        vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
        fragmentShader: `varying vec3 p; float b(vec3 q){ return fract(sin(dot(q, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
void main(){ float h = clamp(p.y, 0., 1.); vec3 c = mix(vec3(.93, .62, .55), vec3(.55, .45, .66), smoothstep(.02, .3, h)); c = mix(c, vec3(.2, .22, .42), smoothstep(.25, .85, h));
vec3 q = p * 62.; vec3 o = floor(q); float s = b(o); float d = length(fract(q) - .5); c += vec3(1., .95, .85) * step(.978, s) * smoothstep(.34, .02, d) * smoothstep(.22, .55, h) * (.4 + .6 * b(o + 3.));
gl_FragColor = vec4(c, 1.); #include <colorspace_fragment>
}`.replace(' #include', '\n#include'),
      });
    this.bo.push(g, m);
    const o = new T.Mesh(g, m);
    o.renderOrder = -5;
    o.frustumCulled = false;
    this.g.add(o);
  }
  private dat() {
    // cỏ mềm, khoảng giữa lát đá mòn, một lối đá từ cửa tới ghế
    const N = 72,
      V = 30,
      p: number[] = [],
      c: number[] = [],
      ix: number[] = [],
      m = new T.Color(),
      la = new T.Color('#7fae5c'),
      la2 = new T.Color('#5f9150'),
      dat = new T.Color('#b79a72');
    for (let j = 0; j <= V; j++)
      for (let i = 0; i <= N; i++) {
        const r = Math.pow(j / V, 0.9) * 7.6,
          a = (i / N) * Math.PI * 2,
          x = Math.sin(a) * r,
          z = Math.cos(a) * r;
        p.push(x, caoVK(x, z) - 0.006, z);
        m.copy(la).lerp(la2, nhieu(x * 0.8, z * 0.8) * 0.9);
        const loi =
          Math.min(Math.hypot(x, z) - 1.35, Math.max(Math.abs(x + 0.14 * Math.sin(z * 1.3)) - 0.36, Math.abs(z) - 5.9)) + (nhieu(x * 3, z * 3) - 0.5) * 0.3;
        m.lerp(dat, 0.8 * (1 - T.MathUtils.smoothstep(loi, -0.05, 0.28)));
        // chân bờ giậu và chân luống tối dần
        let t = 1 - 0.5 * T.MathUtils.smoothstep(r, 5.5, 6.6);
        for (const q of LUONG_KIN) t *= 0.62 + 0.38 * T.MathUtils.smoothstep(Math.hypot(x - q.x, z - q.z), R_LUONG, R_LUONG + 0.5);
        m.multiplyScalar(t);
        c.push(m.r, m.g, m.b);
      }
    for (let j = 0; j < V; j++)
      for (let i = 0; i < N; i++) {
        const a = j * (N + 1) + i,
          b = a + N + 1;
        ix.push(a, b, a + 1, b, b + 1, a + 1);
      }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
    g.setIndex(ix);
    g.computeVertexNormals();
    const o = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }));
    o.receiveShadow = true;
    this.bo.push(g, o.material as T.Material);
    this.g.add(o);
    // đá lát
    const k = new Khoi(),
      r = ngau(31),
      da = (x: number, z: number, q: number) => {
        const s = new T.Shape(),
          n = 9,
          v = Array.from({ length: n }, (_, i) => {
            const a = (i / n) * Math.PI * 2,
              d = q * (0.86 + r() * 0.24);
            return new T.Vector2(Math.cos(a) * d, Math.sin(a) * d * 0.92);
          });
        s.moveTo((v[0].x + v[n - 1].x) / 2, (v[0].y + v[n - 1].y) / 2);
        v.forEach((w, i) => {
          const e = v[(i + 1) % n];
          s.quadraticCurveTo(w.x, w.y, (w.x + e.x) / 2, (w.y + e.y) / 2);
        });
        k.tam(s, 0.03, { at: [x, caoVK(x, z) - 0.012, z], xoay: [-Math.PI / 2, 0, r() * 6], mau: tron('#d9c7ab', '#c4b4a0', r()), vl: 'mo', vat: 0.012 });
      };
    da(0, 0, 0.42);
    for (let i = 0; i < 6; i++) da(Math.sin(i * 1.047) * 0.84, Math.cos(i * 1.047) * 0.84, 0.36);
    for (const d of [1, -1]) for (let i = 0; i < 6; i++) da(0.12 * Math.sin(i * 2.1 + d), d * (1.62 + i * 0.62) * (d < 0 ? 0.86 : 1), 0.27 + 0.05 * r());
    this.nan(k);
  }
  private co() {
    // khóm cỏ bốn lá, và hoa dại nhỏ li ti
    const p: number[] = [],
      n: number[] = [],
      c: number[] = [],
      ix: number[] = [];
    for (let i = 0; i < 5; i++) {
      const a = i * 2.4,
        h = 0.11 + 0.035 * (i % 3),
        d = 0.02 + 0.012 * i,
        s = p.length / 3,
        ca = Math.cos(a),
        sa = Math.sin(a);
      for (const [u, v, w] of [
        [-0.009, 0, 0],
        [0.009, 0, 0],
        [-0.006, h * 0.6, 0.014],
        [0.006, h * 0.6, 0.014],
        [0, h, 0.045],
      ]) {
        p.push(ca * (d + w) - sa * u, v, sa * (d + w) + ca * u);
        n.push(ca * 0.25, 0.97, sa * 0.25);
        const q = 0.62 + (v / h) * 0.5;
        c.push(q, q, q * 0.95);
      }
      ix.push(s, s + 1, s + 2, s + 1, s + 3, s + 2, s + 2, s + 3, s + 4);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
    g.setIndex(ix);
    const r = ngau(12),
      cho = (trongLoi: number) => {
        for (;;) {
          const q = Math.sqrt(r()) * 6.3,
            a = r() * 6.283,
            x = Math.sin(a) * q,
            z = Math.cos(a) * q;
          if (Math.hypot(x, z) < 1.4 + trongLoi || (Math.abs(x) < 0.46 + trongLoi && Math.abs(z) < 5.9)) continue;
          if (LUONG_KIN.some((w) => Math.hypot(x - w.x, z - w.z) < R_LUONG + 0.12)) continue;
          return [x, z];
        }
      },
      o = new T.Object3D(),
      mau = new T.Color(),
      rai = (h: T.BufferGeometry, m: T.Material, so: number, f: (i: number) => string, co: number, cao = 0) => {
        const I = new T.InstancedMesh(h, m, so);
        for (let i = 0; i < so; i++) {
          const [x, z] = cho(cao ? 0.1 : 0);
          o.position.set(x, caoVK(x, z) + cao, z);
          o.rotation.set((r() - 0.5) * 0.3, r() * 6.28, (r() - 0.5) * 0.3);
          o.scale.setScalar(co * (0.7 + r() * 0.7));
          o.updateMatrix();
          I.setMatrixAt(i, o.matrix);
          I.setColorAt(i, mau.set(f(i)));
        }
        I.receiveShadow = true;
        this.them(I);
      };
    const ms = () => haiMat(layGio(new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.85 }), 0.1)) as unknown as T.Material;
    rai(g, ms(), 2200, () => tron('#6a9c50', '#9cc76c', r()), 1);
    const H = ['#fff6ea', '#f7c9d2', '#d9c8f2', '#fbe3a4'];
    for (let j = 0; j < 2; j++) rai(hoaDep(0.03, 6, '#ffffff', '#f2c25a'), ms(), 150, (i) => H[(i + j * 2) % 4], 1, 0.075 + j * 0.03);
  }
  private giau() {
    // bờ giậu: ba tầng khối tròn, chỉ phủ lá phía trong; lõi tối bịt kẽ
    const ds: Khom[] = [],
      r = ngau(5),
      n = 30;
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.5) / n) * Math.PI * 2,
        cua = Math.abs(a) < 0.17 || Math.abs(a - Math.PI * 2) < 0.17;
      [0.5, 1.45, 2.3].forEach((y, j) => {
        if (cua && j < 2) return;
        const q = R_GIAU + 0.34 + (r() - 0.5) * 0.22 + (j === 2 ? 0.2 : 0);
        ds.push({ x: Math.sin(a + j * 0.1) * q, y: y + (r() - 0.5) * 0.2, z: Math.cos(a + j * 0.1) * q, R: 0.9 + r() * 0.14, det: 0.86 });
      });
    }
    const kin = (_: Khom, x: number, y: number, z: number) => Math.hypot(x, z) > R_GIAU + 0.55 - Math.min(0, 2.4 - y) * 1.6 || y < -0.05;
    this.them(phuTan(ds, chumLa(0.25, 0.15), 15, LA_TOI, LA_SANG, 3, { kin, luc: 0.006 }));
    const loi = new T.CylinderGeometry(R_GIAU + 0.34, R_GIAU + 0.1, 2.3, 48, 1, true),
      vl = new T.MeshStandardMaterial({ color: '#2f5238', side: T.BackSide, roughness: 1 }),
      o = new T.Mesh(loi, vl);
    o.position.y = 1.1;
    this.bo.push(loi, vl);
    this.g.add(o);
    // vài tán cây cao phía ngoài, chỉ thấy nửa trên
    const cay: Khom[] = [];
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * Math.PI * 2 + 0.3 + r() * 0.2,
        q = 9.3 + r() * 1.6;
      cay.push({ x: Math.sin(a) * q, y: 3.5 + r() * 1.5, z: Math.cos(a) * q, R: 1.9 + r() * 0.7, det: 0.84 });
    }
    this.them(
      phuTan(cay, chumLa(0.46, 0.27), 6.5, ['#38604a', '#42705a'], ['#6c9c68', '#7daa72'], 9, {
        kin: (c, x, _, z) => Math.hypot(x, z) > Math.hypot(c.x, c.z) + c.R * 0.35,
        luc: 0.008,
      }),
    );
    const lk = new T.IcosahedronGeometry(1, 2),
      lv = new T.MeshStandardMaterial({ color: '#3d6b50', roughness: 1 }),
      tren = ds.filter((c) => c.y > 1.9),
      I = new T.InstancedMesh(lk, lv, cay.length + tren.length),
      m4 = new T.Matrix4();
    [...cay, ...tren].forEach((c, i) => {
      const q = c.R * (i < cay.length ? 0.95 : 0.9);
      I.setMatrixAt(i, m4.makeScale(q, q * c.det, q).setPosition(c.x, c.y, c.z));
    });
    this.them(I);
  }
  private hongLeo() {
    // hồng leo trên bờ giậu, dày ở hai bên ghế và quanh cửa
    const ds: Khom[] = [],
      r = ngau(17);
    for (let i = 0; i < 26; i++) {
      const g = i % 2 ? 0 : Math.PI,
        a = i < 18 ? g + (r() - 0.5) * 2 : r() * 6.283,
        q = R_GIAU - 0.22;
      ds.push({ x: Math.sin(a) * q, y: 0.7 + r() * 1.9, z: Math.cos(a) * q, R: 0.42 + r() * 0.25, det: 1 });
    }
    const kin = (_: Khom, x: number, y: number, z: number) => Math.hypot(x, z) > R_GIAU - 0.28 || y < 0.2 || (z > 5.4 && Math.abs(x) < 0.8 && y < 2);
    this.them(
      phuTan(ds, bongHoa(0.075), 20, ['#e58a9c', '#f2b3bd', '#fff0ea'], ['#f4a9b6', '#fbd3d6', '#fffaf4'], 21, {
        kin,
        co: [0.75, 1.35],
        luc: 0.006,
        vien: '#ffe2dc',
      }),
    );
  }
  private luong() {
    // viền đá cuội, đất tơi, biển gỗ nhỏ cắm trước luống
    const k = new Khoi(),
      r = ngau(41);
    LUONG_KIN.forEach((c, j) => {
      const y = caoVK(c.x, c.z);
      k.nhom({ at: [c.x, y, c.z] }, () => {
        k.tien(
          [
            [0.86, 0.05],
            [0.8, CAO_LUONG - 0.01],
            [0.45, CAO_LUONG + 0.03],
            [0, CAO_LUONG + 0.045],
          ],
          { mau: '#7d5439', mauTren: '#96694a', seg: 40, vl: 'mo' },
        );
        for (let t = 0; t < 2; t++)
          for (let i = 0; i < 19; i++) {
            const a = ((i + t * 0.5) / 19) * Math.PI * 2;
            k.cau(0.1, {
              at: [Math.sin(a) * (R_LUONG - 0.05 * t), 0.055 + t * 0.105, Math.cos(a) * (R_LUONG - 0.05 * t)],
              co: [1.35 + r() * 0.3, 0.72 + r() * 0.2, 0.9],
              xoay: [0, a, 0],
              mau: tron('#e2d5c3', '#b9aca3', r()),
              mauTren: '#efe6d8',
              seg: 10,
            });
          }
        // biển gỗ quay về giữa vườn, khắc một trái tim
        const a = Math.atan2(-c.x, -c.z);
        k.nhom({ at: [Math.sin(a) * 0.98, 0, Math.cos(a) * 0.98], xoay: [0, a, 0] }, () => {
          k.tru(0.016, 0.36, { mau: '#a9794f', seg: 8 });
          k.hop(0.2, 0.13, 0.022, { at: [0, 0.37, 0.006], mau: '#d9ae78', vl: 'go', bo: 0.01 });
          const s = new T.Shape();
          s.moveTo(0, -0.032);
          s.bezierCurveTo(-0.058, 0.01, -0.03, 0.046, 0, 0.02);
          s.bezierCurveTo(0.03, 0.046, 0.058, 0.01, 0, -0.032);
          k.tam(s, 0.006, { at: [0, 0.372, 0.016], mau: this.mo6[j] ? '#d9697e' : '#b58a5c', vat: 0.002 });
        });
      });
    });
    this.nan(k);
  }
  private hoa() {
    const o = new T.Object3D(),
      ds: Quang[] = [],
      vl = tuSang(
        haiMat(layGio(vienMem(new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.5 }), 0.3), 0.16, CAO_LUONG)),
      ) as unknown as T.Material,
      mam = haiMat(
        layGio(vienMem(new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.75 }), 0.3), 0.16, CAO_LUONG),
      ) as unknown as T.Material,
      e = new T.Vector3();
    this.bo.push(vl, mam);
    LUONG_KIN.forEach((c, j) => {
      const l = hoaHiem[j],
        no = this.mo6[j],
        so = 7,
        r = ngau(60 + j),
        I = new T.InstancedMesh(no ? hinhHiem(l.id, 3) : hinhCay(l.id, l.mau[0], 1), no ? vl : mam, so),
        ra = Math.atan2(-c.x, -c.z),
        y = caoVK(c.x, c.z) + CAO_LUONG;
      for (let i = 0; i < so; i++) {
        const a = ra + (i * Math.PI * 2) / (so - 1) + 0.5,
          d = i ? 0.5 + r() * 0.08 : 0;
        o.position.set(c.x + Math.sin(a) * d, y - (i ? 0.01 : -0.03), c.z + Math.cos(a) * d);
        o.rotation.set(0, ra + (r() - 0.5) * 1.1, 0);
        o.scale.setScalar(no ? (i ? 1.02 : 1.28) * (0.94 + r() * 0.12) : 1.5 + r() * 0.4);
        o.updateMatrix();
        I.setMatrixAt(i, o.matrix);
        if (no)
          for (const q of tamHiem(l.id)) {
            e.set(...q).applyMatrix4(o.matrix);
            ds.push({ x: e.x, y: e.y, z: e.z + VK_Z, r: 0.26 * o.scale.x, mau: mauQuang.get(l.id)!, k: Math.min(0.42, 1.1 / tamHiem(l.id).length) });
          }
      }
      I.computeBoundingSphere();
      I.receiveShadow = true;
      this.g.add(I);
      this.bo.push({ dispose: () => I.dispose() });
    });
    // nhiều tâm sáng quá thì lấy đều
    const toi = 105,
      b = Math.max(1, Math.ceil(ds.length / toi));
    this.dsQuang = ds.filter((_, i) => i % b === 0).map((q) => ({ ...q, r: q.r * Math.sqrt(b) }));
  }
  private dsQuang: Quang[] = [];
  private ghe() {
    const k = new Khoi(),
      GO = '#e8cfa6',
      GO2 = '#d6b384',
      { x, z, y } = GHE_KIN;
    k.nhom({ at: [x, caoVK(x, z), z] }, () => {
      for (const s of [-1, 1]) {
        k.ong(
          [
            [s * 0.66, 0, 0.2],
            [s * 0.66, 0.3, 0.22],
            [s * 0.66, 0.62, 0.18],
            [s * 0.66, 0.66, -0.02],
            [s * 0.66, 0.64, -0.2],
          ],
          0.026,
          { mau: GO, mauTren: '#f4e3c2', seg: 10, doan: 26 },
        );
        k.ong(
          [
            [s * 0.66, 0, -0.24],
            [s * 0.66, 0.44, -0.2],
            [s * 0.64, 0.86, -0.3],
          ],
          0.028,
          { mau: GO, mauTren: '#f4e3c2', seg: 10, doan: 16 },
        );
        k.hop(0.04, 0.05, 0.4, { at: [s * 0.62, y - 0.045, 0], mau: GO2, bo: 0.012 });
      }
      for (let i = 0; i < 5; i++) k.hop(1.32, 0.026, 0.082, { at: [0, y - 0.012, 0.18 - i * 0.092], mau: i % 2 ? GO : '#efd9b4', vl: 'go', bo: 0.01 });
      // lưng ghế cong, giữa là trái tim
      const cong: V3[] = Array.from({ length: 9 }, (_, i): V3 => {
        const u = i / 4 - 1;
        return [u * 0.64, 0.86 + 0.13 * (1 - u * u), -0.3];
      });
      k.ong(cong, 0.028, { mau: GO, mauTren: '#f4e3c2', seg: 10, doan: 30 });
      k.hop(1.28, 0.036, 0.03, { at: [0, 0.56, -0.225], mau: GO2, bo: 0.01 });
      for (let i = -5; i <= 5; i++) {
        if (Math.abs(i) < 2) continue;
        const u = i / 5.6;
        k.ong(
          [
            [u * 0.64, 0.56, -0.225],
            [u * 0.64, 0.86 + 0.13 * (1 - u * u), -0.3],
          ],
          0.011,
          { mau: GO, seg: 6, doan: 2 },
        );
      }
      const tim: V3[] = Array.from({ length: 28 }, (_, i): V3 => {
        const t = (i / 28) * Math.PI * 2,
          a = Math.sin(t) ** 3,
          b = (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16;
        return [a * 0.15, 0.775 + b * 0.145, -0.275 - b * 0.02];
      });
      k.ong(tim, 0.014, { mau: '#e8a0a8', vl: 'bong', seg: 8, doan: 60, kin: true });
      // hai gối và tấm chăn nhỏ vắt tay ghế
      k.goi(0.3, 0.1, 0.28, { at: [-0.44, y + 0.13, -0.14], xoay: [1.25, 0.25, 0], mau: '#f3c3c6', vl: 'vai' });
      k.goi(0.3, 0.1, 0.28, { at: [0.44, y + 0.13, -0.14], xoay: [1.25, -0.25, 0], mau: '#fff3e2', vl: 'vai' });
    });
    this.nan(k);
  }
  private denDay() {
    // dây đèn võng từng nhịp men theo bờ giậu, không giăng ngang giữa vườn kẻo vướng ống kính
    const k = new Khoi(),
      bong: V3[] = [],
      coc = (i: number): V3 => {
        const a = (i / 12) * Math.PI * 2;
        return [Math.sin(a) * 6.24, 2.5 + (i % 2) * 0.16, Math.cos(a) * 6.24];
      };
    for (let j = 0; j < 12; j++) {
      const a = coc(j),
        b = coc(j + 1),
        ds: V3[] = [];
      for (let i = 0; i <= 10; i++) {
        const t = i / 10;
        ds.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 4 * t * (1 - t) * 0.42, a[2] + (b[2] - a[2]) * t]);
        if (i && i < 10 && i % 2) bong.push([ds[i][0], ds[i][1] - 0.075, ds[i][2]]);
      }
      k.ong(ds, 0.007, { mau: '#5d4a42', seg: 5, doan: 18 });
    }
    for (const [x, y, z] of bong) k.tru(0.013, 0.035, { at: [x, y + 0.035, z], mau: '#5d4a42', seg: 8 });
    this.nan(k);
    const g = new T.SphereGeometry(0.036, 12, 10),
      m = new T.MeshBasicMaterial({ color: '#ffe2a6' }),
      I = new T.InstancedMesh(g, m, bong.length),
      o = new T.Object3D();
    bong.forEach((b, i) => {
      o.position.set(...b);
      o.scale.set(1, 1.2, 1);
      o.updateMatrix();
      I.setMatrixAt(i, o.matrix);
    });
    I.frustumCulled = false;
    this.them(I);
    this.dsQuang.push(...bong.map(([x, y, z]) => ({ x, y, z: z + VK_Z, r: 0.3, mau: '#ffb765', k: 0.55 })));
  }
  cap(dt: number, t: number, vt: T.Vector3, yaw: number, caoMan: number) {
    const hx = Math.sin(yaw),
      hz = Math.cos(yaw);
    this.nang.position.set(vt.x + hx * 2.6 - 2.4, vt.y + 6, vt.z + hz * 2.6 + 1.4);
    this.nang.target.position.copy(vt);
    const q = 0.97 + 0.03 * Math.sin(t * 5.3);
    this.den[0].intensity = 5 * q;
    this.den[1].intensity = 3 * q;
    if (!this.quang.luoi.count) this.quang.dat(this.dsQuang);
    this.quang.luc.value = 0.72 + 0.1 * Math.sin(t * 1.3);
    this.dom.cap(dt, t, { toi: 1, ngoai: true, mua: false, cao: caoMan });
  }
  huy() {
    for (const b of this.bo) b.dispose();
    this.nang.shadow.map?.dispose();
    this.quang.luoi.geometry.dispose();
    (this.quang.luoi.material as T.Material).dispose();
    this.quang.luoi.dispose();
    this.dom.diem.geometry.dispose();
    (this.dom.diem.material as T.Material).dispose();
    this.canh.clear();
  }
}
