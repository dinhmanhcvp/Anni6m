// Góc sông núi: bến đá, chèo thuyền giữa hai vách núi, qua hang có đèn vàng, ra đầm sen thả hoa đăng lúc chiều. Một nơi riêng, chỉ dựng khi bước vào và bỏ hết khi rời đi.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Khoi, matCong, ngau, type V3 } from './khoi';
import { QuangDen, type Quang } from './quang';
import {
  boVan,
  buiCay,
  CHANG,
  chatNui,
  chatNuoc,
  choCay,
  DAI,
  fb,
  ganNuoc,
  khomLau,
  layLau,
  luoiMau,
  mau3,
  ngang,
  nui,
  pha,
  rong,
  tai,
  toiBo,
  toNui,
  uS,
  type MatLuoi,
} from './song-nuoc';
import { bongSen, cauDa, coTrang, dinhNuoc, laSen, maiCheo, nonLa, thuyenNan, THUYEN } from './thuyen';

export const NB_Z = -800;
const PI = Math.PI,
  kep = T.MathUtils.clamp,
  muot = T.MathUtils.smoothstep,
  tron = T.MathUtils.lerp;
const O = new T.Object3D(),
  C = new T.Color(),
  C2 = new T.Color();
const TV = new T.Vector3();
const nghi = () => new Promise((r) => setTimeout(r, 0));

interface Dang {
  x: number;
  z: number;
  k: number;
  a: number;
  vx?: number;
  vz?: number;
  lon?: number;
}
const THEM_DANG = 14;
/** Đèn trong hang: [mét đường sông, lệch ngang, cao]. */
const DEN_HANG: [number, number, number][] = [
  [130, -1, 0.24],
  [134, 1, 0.3],
  [138.5, -1, 0.2],
  [142, 1, 0.26],
  [146, -1, 0.3],
  [150, 1, 0.22],
];
/** Mặt trong của hang ở mét `s`, góc `a` (0 bên phải, π bên trái). */
function vomHang(s: number, a: number): V3 {
  const c = tai(s),
    k = Math.sin(a),
    x = Math.cos(a),
    n = fb(s * 0.34, a * 1.5 + 9, 2, 3) - 0.5,
    n2 = fb(s * 1.3, a * 5, 5, 2) - 0.5,
    rx = rong(s) + 0.35 + n * 1.1 + n2 * 0.4,
    ry = 3.25 + n * 1.5 + n2 * 0.7 + 0.5 * Math.sin(s * 0.5);
  return [c.x - c.hz * x * rx, k ** 0.8 * ry - 0.4, c.z + c.hx * x * rx];
}
/** Đèn đặt ngay trên gờ đá, nhô khỏi vách một gang tay. */
const diemDen = DEN_HANG.map(([s, b, a]) => {
  const p = vomHang(s, b > 0 ? a : PI - a),
    c = tai(s),
    dx = c.x - p[0],
    dz = c.z - p[2],
    l = Math.hypot(dx, dz);
  return [p[0] + (dx / l) * 0.3, p[1] + 0.05, p[2] + (dz / l) * 0.3] as V3;
});
/** Ánh đèn hắt vào một điểm trong hang. */
const anhDen = (p: V3, n?: V3) => {
  let t = 0;
  for (const d of diemDen) {
    const dx = d[0] - p[0],
      dy = d[1] - p[1],
      dz = d[2] - p[2],
      r2 = dx * dx + dy * dy + dz * dz,
      c = n ? Math.max(0.12, (dx * n[0] + dy * n[1] + dz * n[2]) / Math.sqrt(r2 + 0.01)) : 1;
    t += c / (1 + 1.1 * r2);
  }
  return t;
};

export class NinhBinh {
  readonly canh = new T.Scene();
  readonly g = new T.Group();
  /** Thuyền của hai đứa; mũi quay về +z của nhóm này. */
  readonly thuyen = new T.Group();
  readonly cheo = new T.Group();
  private bo: { dispose(): void }[] = [];
  readonly nang = new T.DirectionalLight('#fff6e6', 2.1);
  private tren = new T.HemisphereLight('#e6f0ee', '#5d7a4c', 1.5);
  private denHang = new T.PointLight('#ffb066', 0, 7, 1.6);
  private quang = new QuangDen(64);
  private ds: { o: T.Object3D; s0: number; s1: number }[] = [];
  private uTroi = { a: { value: new T.Color() }, b: { value: new T.Color() }, c: { value: new T.Color() }, k: { value: 0 }, t: { value: 0 } };
  private nhapNho: { o: T.InstancedMesh; d: Dang[]; co: number } | null = null;
  private quangYen: Quang[] = [];
  private tan: { o: T.InstancedMesh; x: number; z: number; n: number }[] = [];
  private coMo!: T.Mesh;
  private dem = 0;
  /** Cây rậm tới đâu: máy yếu thì thưa bớt. */
  private day = 1;
  private lang: { o: T.Mesh; tuoi: number }[] = [];
  private iLang = 0;
  private choLang = 0;
  /** Đang ở mét thứ mấy của dòng sông. */
  s = 0;

  private constructor(moiTruong: T.Texture | null, bongCo: number) {
    this.canh.environment = moiTruong;
    this.canh.environmentIntensity = 0.55;
    this.canh.background = new T.Color('#dbe6e1');
    this.canh.fog = new T.Fog('#dbe6e1', 16, 105);
    this.g.position.z = NB_Z;
    this.canh.add(this.g);
    this.nang.castShadow = true;
    this.nang.shadow.mapSize.set(bongCo, bongCo);
    const c = this.nang.shadow.camera;
    c.left = c.bottom = -3.4;
    c.right = c.top = 3.4;
    c.near = 1;
    c.far = 30;
    this.nang.shadow.bias = -0.0006;
    this.nang.shadow.normalBias = 0.02;
    this.canh.add(this.nang, this.nang.target, this.tren, this.denHang);
    this.g.add(this.quang.luoi, this.thuyen);
  }
  static async mo(moiTruong: T.Texture | null, bongCo: number, day = 1): Promise<NinhBinh> {
    const n = new NinhBinh(moiTruong, bongCo);
    n.day = day;
    for (const f of [n.troi, n.matNuoc, n.hang, n.nuiNon, n.boSong, n.ben, n.thuyenMinh, n.damSen, n.dongVat]) {
      f.call(n);
      await nghi();
    }
    n.g.updateMatrixWorld(true);
    n.g.traverse((o) => {
      o.raycast = () => {};
      if (o !== n.thuyen && !o.userData.dong) {
        let p: T.Object3D | null = o;
        while (p && p !== n.thuyen) p = p.parent;
        if (!p) o.matrixAutoUpdate = false;
      }
    });
    n.dat(CHANG.ben);
    return n;
  }
  private them(g: T.BufferGeometry | T.BufferGeometry[], m: T.Material, tt: { s0?: number; s1?: number; do?: boolean; nhan?: boolean } = {}): T.Mesh {
    let q: T.BufferGeometry;
    if (Array.isArray(g)) {
      for (const x of g) if (x.getAttribute('uv')) x.deleteAttribute('uv');
      q = mergeGeometries(g)!;
      g.forEach((x) => x.dispose());
    } else q = g;
    const o = new T.Mesh(q, m);
    o.castShadow = !!tt.do;
    o.receiveShadow = !!tt.nhan;
    this.g.add(o);
    this.bo.push(q, m);
    if (tt.s0 !== undefined) this.ds.push({ o, s0: tt.s0, s1: tt.s1! });
    return o;
  }
  private rai(g: T.BufferGeometry, m: T.Material, ds: { m: T.Matrix4; c?: T.Color }[], s0: number, s1: number): T.InstancedMesh {
    const I = new T.InstancedMesh(g, m, ds.length);
    ds.forEach((d, i) => {
      I.setMatrixAt(i, d.m);
      if (d.c) I.setColorAt(i, d.c);
    });
    I.computeBoundingSphere();
    this.g.add(I);
    this.bo.push(I);
    this.ds.push({ o: I, s0, s1 });
    return I;
  }

  /** Vòm trời: trắng ngà buổi sáng, hồng đào buổi chiều, mây mỏng trôi. */
  private troi() {
    const g = new T.SphereGeometry(150, 24, 14, 0, PI * 2, 0, PI * 0.56),
      m = new T.ShaderMaterial({
        side: T.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: this.uTroi,
        vertexShader: 'varying vec3 v; void main(){ v = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
        fragmentShader: `uniform vec3 a, b, c; uniform float k, t; varying vec3 v;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
void main(){ float y = max(v.y, 0.); vec3 q = mix(a, b, smoothstep(0., .22, y)); q = mix(q, c, smoothstep(.18, .75, y));
 vec2 p = v.xz / (y + .22) * 1.4 + t * .006; float m = n(p) * .55 + n(p * 2.3) * .3 + n(p * 4.9) * .15; q = mix(q, mix(vec3(1.), vec3(1.,.86,.76), k), smoothstep(.46, .80, m) * .62 * smoothstep(.02, .2, y));
 gl_FragColor = vec4(q, 1.);
#include <colorspace_fragment>
}`,
      });
    const o = this.them(g, m);
    o.frustumCulled = false;
    o.renderOrder = -2;
    o.userData.dong = true;
    o.name = 'vom-troi';
  }
  private matNuoc() {
    const nu = 12,
      P: number[] = [],
      A: number[] = [],
      I: number[] = [],
      moc: number[] = [];
    for (let s = -26; s < DAI + 42; s += s > CHANG.hang0 - 4 && s < CHANG.hang1 + 3 ? 0.7 : 2.4) moc.push(s);
    moc.forEach((s, i) => {
      const c = tai(Math.min(s, DAI)),
        du = Math.max(0, s - DAI),
        r = rong(Math.min(s, DAI)) + 1.6;
      for (let j = 0; j <= nu; j++) {
        const t = (j / nu) * 2 - 1,
          x = c.x + c.hx * du - c.hz * t * r,
          z = c.z + c.hz * du + c.hx * t * r,
          h = muot(s, CHANG.hang0 - 1, CHANG.hang0 + 3) * (1 - muot(s, CHANG.hang1 - 3, CHANG.hang1 + 1));
        P.push(x, 0, z);
        A.push(muot(Math.abs(t), 0.25, 0.95) * 0.85 * (1 - 0.5 * muot(s, CHANG.hang1, CHANG.hang1 + 14)), h, h > 0 ? Math.min(1.4, anhDen([x, 0, z]) * 1.6) : 0);
        if (i && j) {
          const k = i * (nu + 1) + j;
          I.push(k - nu - 2, k - nu - 1, k - 1, k - 1, k - nu - 1, k);
        }
      }
    });
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    g.setAttribute('aNuoc', new T.Float32BufferAttribute(A, 3));
    g.setIndex(I);
    const m = ganNuoc(chatNuoc());
    m.side = T.DoubleSide;
    this.them(g, m).name = 'mat-nuoc';
  }

  // ---- hang --------------------------------------------------------------
  private hang() {
    const s0 = CHANG.hang0,
      s1 = CHANG.hang1,
      T0 = mau3('#3a3129'),
      T1 = mau3('#6f5f4d'),
      AM = mau3('#ffb878'),
      sangNgoai = (s: number) => 0.75 * Math.exp(-(s - s0) * 0.55) + 0.75 * Math.exp(-(s1 - s) * 0.55),
      NG = mau3('#cfdccb');
    const to = (p: V3, n: V3, s: number) => {
      const q = fb(p[0] * 1.6, p[1] * 0.7, p[2] * 1.6, 3),
        da = pha(T0, T1, muot(q, 0.3, 0.7)),
        d = Math.min(1.7, anhDen(p, n) * 2.9),
        g = sangNgoai(s);
      return { mau: [0, 1, 2].map((i) => da[i] * (0.30 + NG[i] * g * 1.5 + AM[i] * d * 2.5)) as V3, xanh: 0 };
    };
    const vo = luoiMau(
      (u, v) => vomHang(s0 - 0.2 + (s1 - s0 + 0.4) * v, u * PI),
      34,
      78,
      (p, n, _u, v) => to(p, n, s0 + (s1 - s0) * v),
      false,
      true,
    );
    // măng đá rủ từ trần
    const r = ngau(31),
      g: T.BufferGeometry[] = [vo.g];
    for (let i = 0; i < 64; i++) {
      const s = s0 + 1 + r() * (s1 - s0 - 2),
        a = PI * (0.18 + 0.64 * r()),
        p = vomHang(s, a),
        giua = Math.abs(a - PI / 2) < 0.5,
        h = Math.max(0.16, Math.min(giua ? 0.7 : 1.4, 0.3 + r() * r() * 1.7, p[1] - 2.35 + 1.2 * Math.max(0, Math.abs(a - PI / 2) - 0.55))),
        w = 0.06 + h * 0.12;
      g.push(
        luoiMau(
          (u, v) => {
            const k = w * (1 - v) ** 0.75 * (1 + 0.25 * Math.sin(v * 13 + i)) + 0.004;
            return [p[0] + Math.cos(u * 2 * PI) * k, p[1] + 0.25 - v * (h + 0.25), p[2] + Math.sin(u * 2 * PI) * k];
          },
          7,
          5,
          (q, n) => to(q, n, s),
          true,
          true,
        ).g,
      );
    }
    const m = chatNui(0, 0.55, { side: T.DoubleSide, emissive: '#ffffff' });
    // màu đã có sẵn ánh đèn: không nhận đèn của cảnh nữa
    const cu = m.onBeforeCompile;
    m.onBeforeCompile = (s, q) => {
      cu.call(m, s, q);
      s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight = diffuseColor.rgb;\n#include <opaque_fragment>');
    };
    m.customProgramCacheKey = () => 'nui-hang';
    this.them(g, m, { s0: 62, s1: 190 }).name = 'hang';
    // bóng đèn trên đế đá
    const k = new Khoi();
    for (const d of diemDen) {
      k.cau(0.07, { mau: '#fff0cf', at: d, seg: 10 });
      k.tru(0.085, 0.09, { mau: '#4a3b2d', at: [d[0], d[1] - 0.13, d[2]], seg: 8, bo: 0.01 });
    }
    this.them(k.luoi('mo')!, new T.MeshBasicMaterial({ vertexColors: true }), { s0: 90, s1: 190 });
  }
  /** Vách núi có cửa hang: mép đá dày quanh cửa rồi ngả dần thành sườn núi. `ra` = 1 là cửa ra phía đầm sen. */
  private cuaHang(ra: boolean): MatLuoi {
    const s = ra ? CHANG.hang1 : CHANG.hang0,
      c = tai(s),
      h = ra ? 1 : -1,
      W = 15,
      H = 21;
    return luoiMau(
      (u, v) => {
        const a = PI * u,
          p = vomHang(s, a),
          px = -((p[0] - c.x) * c.hz) + (p[2] - c.z) * c.hx,
          k = v ** 1.5,
          ex = Math.cos(a) * W * (1 + 0.16 * (fb(u * 5, 1, ra ? 4 : 8) - 0.5)),
          ey = Math.sin(a) ** 0.7 * H * (1 + 0.3 * (fb(u * 4, 3, ra ? 4 : 8) - 0.5)),
          x = tron(px, ex, k),
          y = tron(p[1], ey, k),
          go = (fb(x * 0.45, y * 0.16, 3 + h, 3) - 0.5) * 3.2 * muot(v, 0.05, 0.4) + (fb(x * 1.4, y * 0.5, 7 + h, 2) - 0.5) * 0.9 * muot(v, 0, 0.12),
          lo = 0.15 + 0.9 * Math.sin(Math.min(1, v * 5) * PI * 0.5) - 13 * Math.max(0, v - 0.42) ** 1.7 - 0.9 + go;
        return [c.x - c.hz * x + c.hx * lo * h, y - 0.02, c.z + c.hx * x + c.hz * lo * h];
      },
      52,
      26,
      (p, n, _u, v) => {
        const r = toNui(H, 0.16 * muot(v, 0.1, 0.5) - 0.5 * (1 - muot(v, 0, 0.1)))(p, n),
          t = 0.36 + 0.64 * muot(v, 0, 0.09);
        return { mau: r.mau.map((q) => q * t) as V3, xanh: v < 0.09 ? 0 : r.xanh };
      },
      false,
      !ra,
    );
  }

  // ---- núi và cây ----------------------------------------------------------
  private nuiNon() {
    const r = ngau(5),
      ds: { m: MatLuoi; s: number; cay: number; co: number; xa: boolean }[] = [];
    const kiem = (x: number, z: number, R: number, kc: number) => {
      // đẩy núi ra cho tới khi chân núi không chạm nước
      const q = toiBo(x, z);
      return q - R * 1.22 > kc;
    };
    const dung = (s: number, ben: number, R: number, H: number, hat: number, kc: number, cay: number, co: number, xa = false) => {
      for (let d = rong(s) + R; d < 90; d += 0.6) {
        const [x, z] = ngang(s, ben * d);
        if (!kiem(x, z, R, kc)) continue;
        ds.push({ m: nui(x, z, R, H, hat, xa ? 0.62 : 1), s, cay, co, xa });
        return;
      }
    };
    // hai vách sát sông
    const GAN: [number, number, number, number, number][] = [
      [30, -1, 7.5, 15, 1],
      [36, 1, 7, 13, 2],
      [47, -1, 8.5, 20, 3],
      [53, 1, 8, 18, 4],
      [64, -1, 8, 16, 5],
      [71, 1, 9, 22, 6],
      [82, -1, 9, 21, 7],
      [90, 1, 8, 17, 8],
      [100, -1, 8, 18, 9],
      [108, 1, 8.5, 20, 10],
    ];
    for (const [s, b, R, H, h] of GAN) dung(s, b, R, H, h, 0.7 + (h % 3) * 0.5, 400, 0.8);
    // lớp sau, mờ trong sương
    const XA: [number, number, number, number, number][] = [
      [14, -1, 11, 26, 21],
      [16, 1, 12, 24, 22],
      [40, -1, 12, 33, 23],
      [44, 1, 12, 30, 24],
      [60, 1, 13, 36, 25],
      [76, -1, 13, 36, 26],
      [98, 1, 12, 31, 27],
      [2, -1, 12, 24, 28],
      [114, -1, 12, 27, 29],
      [86, 1, 13, 34, 30],
    ];
    for (const [s, b, R, H, h] of XA) dung(s, b, R, H, h, 13, 95, 1.7, true);
    // thượng nguồn sau lưng bến
    for (const [x, z, R, H, h] of [
      [-22, 24, 9, 17, 51],
      [3, 46, 11, 25, 52],
      [-26, 50, 12, 31, 53],
      [30, 40, 11, 24, 54],
      [34, 8, 9, 19, 55],
    ])
      ds.push({ m: nui(x, z, R, H, h, 0.75), s: 1, cay: h % 5 === 1 || h === 55 ? 220 : 110, co: h % 5 === 1 || h === 55 ? 0.95 : 1.6, xa: !(h % 5 === 1 || h === 55) });
    // quanh đầm sen
    const het = tai(DAI);
    for (const [x, z, R, H, h] of [
      [-25, 12, 8.5, 17, 31],
      [25, 6, 8, 15, 32],
      [-29, -12, 9, 22, 33],
      [30, -14, 10, 24, 34],
      [-15, -40, 9, 20, 35],
      [14, -45, 10, 23, 36],
      [-36, -42, 12, 32, 37],
      [37, -44, 13, 34, 38],
      [0, -72, 13, 30, 39],
      [-26, -76, 14, 38, 40],
      [27, -78, 14, 36, 41],
      [44, 22, 12, 27, 42],
      [-44, 26, 12, 29, 43],
      [-28, 38, 9, 19, 44],
      [27, 42, 9, 18, 45],
      [52, 52, 13, 30, 46],
      [-46, 56, 13, 31, 47],
      [33, 24, 8, 16, 48],
    ])
      ds.push({ m: nui(het.x + x, het.z + z, R, H, h, h > 36 ? 0.62 : 0.9), s: DAI, cay: h > 36 && h < 42 ? 110 : 210, co: h > 36 && h < 42 ? 1.9 : 1, xa: h > 36 && h < 42 });
    ds.push({ m: this.cuaHang(false), s: CHANG.hang0 - 8, cay: 380, co: 0.85, xa: false }, { m: this.cuaHang(true), s: CHANG.hang1 + 8, cay: 380, co: 0.85, xa: false });

    const chat = chatNui(-1, 0.42),
      la = chatNui(1, 0.62, { side: T.DoubleSide }),
      bui = [buiCay(3, 32, 0.6), buiCay(8, 32, 0.6), buiCay(5, 20, 0.66)],
      cum = [
        [0, 42, -99, 78],
        [42, 60, -99, 100],
        [60, 80, 0, 112],
        [80, 99, 8, 130],
        [99, 140, 30, 150],
        [140, 400, 134, 999],
      ],
      T0 = [mau3('#4f8246'), mau3('#6a9c4e'), mau3('#3f7348'), mau3('#85b25a'), mau3('#5b8f52')];
    this.bo.push(...bui, la);
    cum.forEach(([a, b, s0, s1], ci) => {
      const nhom = ds.filter((d) => d.s >= a && d.s < b);
      nhom.forEach((d, i) => {
        const cay: { m: T.Matrix4; c: T.Color; k: number }[] = [];
        for (const q of choCay(d.m, d.cay, ci * 40 + i + 3, (x, y, z, nx, nz) => {
          // chỉ trồng ở phía nhìn ra sông
          let best = 1e9,
            bx = 0,
            bz = 0;
          for (let s = 0; s <= DAI; s += 9) {
            const c = tai(s),
              k = Math.hypot(c.x - x, c.z - z);
            if (k < best) ((best = k), (bx = c.x), (bz = c.z));
          }
          return ((bx - x) * nx + (bz - z) * nz) / best > -0.35 || y > 9;
        })) {
          const k = d.co * (0.62 + 0.75 * r()) * (q.y < 2 ? 1.15 : 1);
          O.position.set(q.x + q.nx * k * 0.12, q.y + k * (0.1 + 0.25 * q.ny), q.z + q.nz * k * 0.12);
          O.rotation.set((r() - 0.5) * 0.5, r() * 6.28, (r() - 0.5) * 0.5);
          O.scale.set(k, k * (0.8 + 0.35 * r()), k);
          O.updateMatrix();
          const c = T0[Math.floor(r() * 5)],
            e = 0.85 + 0.5 * r();
          cay.push({ m: O.matrix.clone(), c: new T.Color(c[0] * e, c[1] * e, c[2] * e), k });
        }
        if (!cay.length) return;
        // bụi to đứng trước: ở xa chỉ vẽ phần đầu danh sách là đủ dày
        cay.sort((u, v) => v.k - u.k);
        d.m.g.computeBoundingSphere();
        const b0 = d.m.g.boundingSphere!.center;
        this.tan.push({ o: this.rai(bui[d.xa ? 2 : i % 2], la, cay, s0, s1), x: b0.x, z: b0.z, n: cay.length });
      });
      this.them(
        nhom.map((d) => d.m.g),
        chat,
        { s0, s1 },
      );
    });
  }

  // ---- bờ sông, lau sậy ------------------------------------------------------
  private boSong() {
    const A = mau3('#5b7a3c'),
      B = mau3('#93b25a'),
      D = mau3('#6b6448'),
      to = (p: V3) => ({ mau: pha(D, pha(A, B, fb(p[0] * 0.5, 1, p[2] * 0.5, 3)), muot(p[1], -0.05, 0.16)), xanh: 1 }),
      g: T.BufferGeometry[] = [],
      HO = CHANG.hang1 + 3;
    for (const b of [-1, 1])
      for (const [s0, s1, n] of [
        [b > 0 ? 17 : -26, CHANG.hang0 - 2, 74],
        [HO, DAI, 24],
      ])
        g.push(
          luoiMau(
            (u, v) => {
              const s = s0 + (s1 - s0) * v,
                d = [-0.5, 0.2, 1.1, 2.6, 5.5, 11, 20][Math.round(u * 6)],
                y = [-0.45, 0.02, 0.22, 0.42, 0.6, 0.9, 1.2][Math.round(u * 6)],
                l = (fb(s * 0.4, b * 3, u * 2, 2) - 0.5) * (u > 0 ? 1.1 : 0.3),
                [x, z] = ngang(s, b * (rong(s) + d + l));
              return [x, y + l * 0.15 * u, z];
            },
            6,
            n,
            (p) => to(p),
            false,
            b > 0,
          ).g,
        );
    const nhat = chatNui(1, 0.5, { side: T.DoubleSide });
    this.them(g, nhat, { s0: -99, s1: 999 }).name = 'bo-song';
    // lau sậy dọc mép nước và vài bụi thấp
    const r = ngau(12),
      lau: { m: T.Matrix4; c: T.Color }[][] = [[], [], []],
      bui: { m: T.Matrix4; c: T.Color }[][] = [[], [], []];
    for (let i = 0; i < 1500; i++) {
      const s = r() * (DAI - 2),
        b = r() < 0.5 ? -1 : 1;
      if ((s > CHANG.hang0 - 6 && s < HO + 3) || (b > 0 && s < 22)) continue;
      if (fb(s * 0.13, b * 5, 2, 2) < 0.45) continue;
      const d = -0.35 + r() * r() * 1.9,
        [x, z] = ngang(s, b * (rong(s) + d)),
        k = 0.75 + r() * 0.75;
      O.position.set(x, -0.08 + Math.max(0, d) * 0.14, z);
      O.rotation.set(0, r() * 6.28, 0);
      O.scale.set(k, k * (0.85 + 0.4 * r()), k);
      O.updateMatrix();
      const e = 0.8 + 0.5 * r();
      lau[s < 64 ? 0 : s < 140 ? 1 : 2].push({ m: O.matrix.clone(), c: new T.Color(e, e * 1.02, e * 0.9) });
    }
    for (let i = 0; i < 420; i++) {
      const s = r() * (DAI - 2),
        b = r() < 0.5 ? -1 : 1;
      if ((s > CHANG.hang0 - 5 && s < HO + 2) || (b > 0 && s < 24)) continue;
      const d = 1 + r() * 4.5,
        [x, z] = ngang(s, b * (rong(s) + d)),
        k = 0.4 + r() * 0.6 + d * 0.06;
      if (toiBo(x, z) < 0.5) continue;
      O.position.set(x, 0.2 + k * 0.3 + d * 0.05, z);
      O.rotation.set(0, r() * 6.28, 0);
      O.scale.set(k * 1.2, k, k * 1.2);
      O.updateMatrix();
      C.set(['#8fbf58', '#74a94e', '#a5cc68', '#5f9450'][Math.floor(r() * 4)]);
      bui[s < 64 ? 0 : s < 140 ? 1 : 2].push({ m: O.matrix.clone(), c: C.clone() });
    }
    const gl = khomLau(4),
      ml = layLau(chatNui(1, 1.4, { side: T.DoubleSide })),
      gb = buiCay(15, 44, 0.6),
      mb = chatNui(1, 0.9, { side: T.DoubleSide });
    this.bo.push(gl, ml, gb, mb);
    for (let i = 0; i < 3; i++) {
      const [a, b] = [
        [-99, 92],
        [36, 150],
        [140, 999],
      ][i];
      this.rai(gl, ml, lau[i], a, b);
      this.rai(gb, mb, bui[i], a, b);
    }
  }

  // ---- bến đá, cầu, thuyền neo -------------------------------------------------
  private ben() {
    const k = new Khoi(),
      DA = '#cfc8ba';
    // sân bến lát đá, ba bậc xuống nước
    const d0 = rong(6);
    k.nhom({ at: [d0 + 5.4, 0, -2] }, () => {
      k.hop(9, 1.2, 30, { mau: DA, at: [0, -0.08, 0], bo: 0.04 });
      for (let i = 0; i < 3; i++) k.hop(0.42, 1.1, 30, { mau: i % 2 ? '#c4bcac' : '#d6cfc1', at: [-4.7 - i * 0.4, -0.22 - i * 0.16, 0], bo: 0.03, seg: 1 });
      const r = ngau(3);
      for (let x = 0; x < 6; x++)
        for (let z = 0; z < 19; z++)
          k.hop(1.42, 0.03, 1.5, { mau: ['#d9d2c5', '#cbc3b4', '#e0d9cc', '#c7c0b3'][Math.floor(r() * 4)], at: [-3.75 + x * 1.5, 0.53, -14 + z * 1.56], bo: 0 });
    });
    const s = CHANG.cau,
      c = tai(s),
      W = rong(s) + 4.2;
    k.nhom({ at: [c.x, 0, c.z], xoay: [0, Math.atan2(-c.hz, c.hx) + PI / 2, 0] }, () => cauDa(k, W));
    // một hàng thuyền neo sát nhau, nón lá để trên ghế
    const r = ngau(9);
    for (let i = 0; i < 6; i++) {
      const z = 5.4 - i * 1.34 - (i > 2 ? 3.4 : 0);
      k.nhom({ at: [d0 - 2.1 + r() * 0.25, 0.0, z], xoay: [0, PI / 2 + (r() - 0.5) * 0.14, 0] }, () => {
        thuyenNan(k, { ghe: i % 2 ? '#d9534a' : '#e0684e', phao: i % 3 === 0, hat: i + 4, nhe: true });
        if (i % 2 === 0) nonLa(k, [0.05, THUYEN.ghe + 0.05, (i - 2) * 0.3], 1, [0.1, i, 0.12]);
        else nonLa(k, [0, THUYEN.ghe + 0.03, 0.94], 1, [-0.3, 0, 0.3]);
        k.nhom({ at: [-0.42, 0.44, -0.2], xoay: [PI / 2 - 0.05, 0.1, 0] }, () => maiCheo(k, 1.5));
      });
    }
    // cột buộc thuyền và ghế đá dưới gốc cây
    for (let i = 0; i < 5; i++) {
      k.tru(0.07, 0.75, { mau: '#8a6a4a', at: [d0 + 0.75, 0.5, 6 - i * 4], seg: 9, dinh: 0.06 });
      k.ong([[d0 + 0.75, 1.1, 6 - i * 4], [d0 - 0.1, 0.7, 5.6 - i * 3.8], [d0 - 0.5, 0.5, 5.3 - i * 3.7]], 0.012, { mau: '#c9ad7c', seg: 5, doan: 8 });
    }
    for (const z of [-7.5, 3]) {
      k.hop(0.5, 0.1, 1.7, { mau: '#d8d1c4', at: [d0 + 4.4, 0.95, z], bo: 0.03 });
      for (const q of [-0.6, 0.6]) k.hop(0.4, 0.42, 0.18, { mau: '#bdb5a6', at: [d0 + 4.4, 0.72, z + q], bo: 0.03, seg: 1 });
    }
    // thân cây cổ thụ, rễ phụ buông
    const than = (x: number, z: number, h: number, hat: number) => {
      const q = ngau(hat),
        M = '#7a6650';
      k.ong([[x, 0.3, z], [x + 0.15, h * 0.4, z + 0.1], [x - 0.2, h * 0.75, z - 0.1], [x - 0.5, h, z]], (t) => 0.38 - 0.2 * t + 0.25 * Math.exp(-t * 14), { mau: M, seg: 9, doan: 8 });
      for (let i = 0; i < 5; i++) {
        const a = i * 1.26 + q(),
          l = 1.6 + q() * 1.5;
        k.ong([[x - 0.1, h * (0.55 + 0.08 * i), z], [x + Math.cos(a) * l * 0.5, h * (0.75 + 0.05 * i), z + Math.sin(a) * l * 0.5], [x + Math.cos(a) * l, h * (0.85 + 0.05 * i), z + Math.sin(a) * l]], (t) => 0.13 - 0.08 * t, { mau: M, seg: 5, doan: 5 });
      }
      for (let i = 0; i < 14; i++) {
        const a = q() * 6.28,
          l = 0.8 + q() * 1.8,
          y1 = 1.4 + q() * 1.6;
        k.ong([[x + Math.cos(a) * l, h * 0.92, z + Math.sin(a) * l], [x + Math.cos(a) * l + 0.06, (h + y1) / 2, z + Math.sin(a) * l], [x + Math.cos(a) * l, y1, z + Math.sin(a) * l + 0.05]], 0.011, { mau: '#9a8468', seg: 3, doan: 3 });
      }
    };
    const CAY: [number, number, number][] = [
      [d0 + 3.2, 7.5, 4.6],
      [d0 + 6.4, 1.2, 5.2],
      [d0 + 3.6, -9.5, 4.8],
      [d0 + 7.5, -13, 5.4],
    ];
    CAY.forEach(([x, z, h], i) => than(x, z, h, i + 2));
    const m = chatNui(0, 0.8);
    this.them(k.luoi('mo')!, m, { s0: -99, s1: 92, nhan: false }).name = 'ben';
    // tán lá
    const q = ngau(77),
      ds: { m: T.Matrix4; c: T.Color }[] = [];
    for (const [x, z, h] of CAY)
      for (let i = 0; i < 46; i++) {
        const a = q() * 6.28,
          y = q(),
          l = (1 - y * 0.6) * 3 * Math.sqrt(q()),
          e = 0.62 + q() * 0.55;
        O.position.set(x - 0.4 + Math.cos(a) * l, h + 0.1 + y * 2.3, z + Math.sin(a) * l);
        O.rotation.set(0, q() * 6.28, 0);
        O.scale.set(e * 1.15, e * 0.8, e * 1.15);
        O.updateMatrix();
        C.set(['#5f9a48', '#7fb557', '#4b8445', '#93c465'][Math.floor(q() * 4)]);
        ds.push({ m: O.matrix.clone(), c: C.clone() });
      }
    const gb = buiCay(21, 60, 0.42),
      mb = chatNui(1, 1.1, { side: T.DoubleSide });
    this.bo.push(gb, mb);
    this.rai(gb, mb, ds, -99, 92);
  }

  // ---- thuyền của hai đứa ------------------------------------------------------
  private thuyenMinh() {
    const k = new Khoi();
    thuyenNan(k, { co: true, hat: 2 });
    nonLa(k, [0.16, 0.5, 1.72], 0.95, [0.06, 0.4, -0.08]);
    k.ong([[-0.24, 0.45, 2.06], [-0.24, 1.02, 2.1]], 0.011, { mau: '#d9c08a', seg: 6, doan: 2 });
    const vl = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.72, side: T.DoubleSide }),
      o = new T.Mesh(k.luoi('mo')!, vl);
    o.castShadow = o.receiveShadow = true;
    // cờ đỏ nhỏ bay ở mũi
    const co = matCong((u, v) => [-0.24 + u * 0.3, 1.0 - 0.1 * (1 - v) * (1 - u) + (v - 1) * 0.1 + 0.0 * u, 2.1], 8, 3, false, () => mau3('#e0362f')),
      mc = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide, emissive: '#c01a14', emissiveIntensity: 0.55 });
    mc.onBeforeCompile = (s) => {
      s.uniforms.uT = this.uTroi.t;
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uT;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n{ float u = (position.x + .24) / .3; transformed.z += sin(uT * 5. - u * 5.) * .035 * u; transformed.y += sin(uT * 3.3 - u * 3.) * .012 * u; }');
    };
    const c = (this.coMo = new T.Mesh(co, mc)),
      kc = new Khoi();
    maiCheo(kc);
    const gc = kc.luoi('mo')!,
      ch = new T.Mesh(gc, vl);
    ch.castShadow = true;
    this.cheo.add(ch);
    this.cheo.position.set(0.5, 0.75, 0);
    this.thuyen.add(o, c, this.cheo);
    this.bo.push(o.geometry, vl, co, mc, gc);
    // bóng thuyền đổ xuống mặt nước
    const gs = new T.PlaneGeometry(2.5, 6.4).rotateX(-PI / 2),
      ms = new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        vertexShader: 'varying vec2 v; void main(){ v = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
        fragmentShader: 'varying vec2 v; void main(){ float r = length(vec2(v.x, max(0., abs(v.y) - .45) / .55)); gl_FragColor = vec4(.012, .045, .028, .62 * (1. - smoothstep(.28, 1., r))); }',
      }),
      bs = new T.Mesh(gs, ms);
    bs.position.y = 0.055;
    bs.renderOrder = 0;
    // thuyền nghiêng và dập dềnh nhưng bóng luôn nằm phẳng trên mặt nước, không bị mặt nước cắt ngang
    bs.onBeforeRender = () => {
      const e = this.thuyen.matrixWorld.elements;
      bs.matrixWorld.makeRotationY(this.thuyen.rotation.y).setPosition(e[12], e[13] + 0.07, e[14]);
    };
    this.thuyen.add(bs);
    this.bo.push(gs, ms);
    // vệt nước sau thuyền
    const gv = new T.RingGeometry(0.925, 1, 48, 1),
      mv = new T.MeshBasicMaterial({ color: '#eef5ea', transparent: true, opacity: 0.4, depthWrite: false });
    gv.rotateX(-PI / 2);
    this.bo.push(gv, mv);
    for (let i = 0; i < 9; i++) {
      const v = new T.Mesh(gv, mv.clone());
      this.bo.push(v.material as T.Material);
      v.visible = false;
      v.userData.dong = true;
      v.renderOrder = 1;
      this.g.add(v);
      this.lang.push({ o: v, tuoi: 9 });
    }
  }

  // ---- đầm sen, hoa đăng, đình nước ----------------------------------------------
  private damSen() {
    const het = tai(DAI),
      k = new Khoi();
    const gocD: V3 = [het.x - 7.6, 0, het.z + 3.5];
    let den: V3[] = [];
    k.nhom({ at: gocD, xoay: [0, 0.6, 0], co: 0.92 }, () => (den = dinhNuoc(k)));
    this.them(k.luoi('mo')!, chatNui(0, 0.8, { side: T.DoubleSide }), { s0: 136, s1: 999 }).name = 'dinh';
    const ca = Math.cos(0.6),
      sa = Math.sin(0.6),
      ld = new Khoi(),
      q: Quang[] = [];
    for (const d of den) {
      const x = gocD[0] + (d[0] * ca + d[2] * sa) * 0.92,
        z = gocD[2] + (-d[0] * sa + d[2] * ca) * 0.92,
        y = d[1] * 0.92;
      ld.cau(0.155, { mau: '#ffcf8a', at: [x, y, z], co: [1, 1.3, 1], seg: 12 });
      q.push({ x, y, z, r: 0.75, mau: '#ffb765', k: 0.8 });
    }
    for (const d of diemDen) q.push({ x: d[0], y: d[1], z: d[2], r: 1.15, mau: '#ffa552', k: 0.9 });
    this.them(ld.luoi('mo')!, new T.MeshBasicMaterial({ vertexColors: true }), { s0: 136, s1: 999 });
    // sen: hai bên lối thuyền
    const r = ngau(17),
      la: { m: T.Matrix4; c: T.Color }[] = [],
      hoa: { m: T.Matrix4; c: T.Color }[][] = [[], [], []],
      can: T.BufferGeometry[] = [],
      kc = new Khoi();
    for (let i = 0; i < 2600 && la.length < 430; i++) {
      const s = CHANG.hang1 + 7 + r() * (DAI - CHANG.hang1 - 4 + 10),
        du = Math.max(0, s - DAI),
        b = r() < 0.5 ? -1 : 1,
        w = rong(Math.min(s, DAI)),
        d = 1.9 + r() * (w - 2.6),
        c = tai(Math.min(s, DAI)),
        x = c.x + c.hx * du - c.hz * b * d,
        z = c.z + c.hz * du + c.hx * b * d;
      if (Math.hypot(x - gocD[0], z - gocD[2]) < 3.9 || fb(x * 0.3 + 9, 1, z * 0.26, 2) < 0.5) continue;
      const kk = 0.3 + r() * 0.3,
        h = r() < 0.6 ? 0 : 0.14 + r() * 0.34;
      O.position.set(x, 0.005 + h, z);
      O.rotation.set((r() - 0.5) * (h ? 0.5 : 0.04), r() * 6.28, (r() - 0.5) * (h ? 0.5 : 0.04));
      O.scale.setScalar(kk);
      O.updateMatrix();
      const e = 0.82 + r() * 0.4;
      la.push({ m: O.matrix.clone(), c: new T.Color(e * 0.95, e, e * 0.9) });
      if (h) kc.ong([[x, -0.1, z], [x, h + 0.02, z]], 0.01, { mau: '#7fa763', seg: 4, doan: 2 });
      if (r() < 0.42) {
        const hh = 0.14 + r() * 0.5,
          x2 = x + (r() - 0.5) * 0.5,
          z2 = z + (r() - 0.5) * 0.5;
        O.position.set(x2, hh, z2);
        O.rotation.set((r() - 0.5) * 0.3, r() * 6.28, (r() - 0.5) * 0.3);
        O.scale.setScalar(0.2 + r() * 0.11);
        O.updateMatrix();
        hoa[Math.floor(r() * 3)].push({ m: O.matrix.clone(), c: new T.Color(1, 1, 1) });
        kc.ong([[x2, -0.1, z2], [x2, hh + 0.02, z2]], 0.011, { mau: '#7fa763', seg: 4, doan: 2 });
      }
    }
    can.push(kc.luoi('mo')!);
    const nhua = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }),
      gs = [bongSen('#fff3ec', '#f29bb4', 1), bongSen('#fffdf6', '#f7bfcb', 0.8), bongSen('#fff0ea', '#e97f9f', 0.45)],
      gl = laSen(1);
    this.bo.push(...gs, gl, nhua);
    this.them(can, nhua, { s0: 136, s1: 999 });
    this.rai(gl, nhua, la, 136, 999);
    hoa.forEach((h, i) => h.length && this.rai(gs[i], nhua, h, 136, 999));
    // hoa đăng thắp nến trôi trên nước
    const gd = bongSen('#ffe2c9', '#ff9fb0', 1.15),
      md = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide, emissive: '#ff9a5c', emissiveIntensity: 0.42 }),
      dd: Dang[] = [];
    for (let i = 0; i < 34; i++) {
      const s = CHANG.hang1 + 5 + (i / 34) * (DAI - CHANG.hang1 + 2),
        d = (i % 2 ? 1 : -1) * (1.0 + ((i * 0.618) % 1) * 2.6),
        [x, z] = ngang(Math.min(s, DAI), d);
      dd.push({ x, z: z - Math.max(0, s - DAI), k: 0.17 + r() * 0.05, a: r() * 6 });
    }
    const I = new T.InstancedMesh(gd, md, dd.length + THEM_DANG);
    I.userData.dong = true;
    I.frustumCulled = false;
    this.bo.push(gd, md, I);
    this.g.add(I);
    this.ds.push({ o: I, s0: 136, s1: 999 });
    I.count = dd.length;
    this.nhapNho = { o: I, d: dd, co: dd.length };
    this.quangYen = q.map((e) => ({ ...e, z: e.z + NB_Z }));
    this.datQuang();
  }

  private datQuang() {
    this.quang.dat([...this.quangYen, ...this.nhapNho!.d.map((d) => ({ x: d.x, y: 0.14, z: d.z + NB_Z, r: 0.5 * (d.lon ?? 1), mau: '#ff9a4e', k: 0.75 * (d.lon ?? 1) }))]);
  }
  /** Thả thêm một bông hoa đăng xuống nước bên mạn thuyền; đủ số thì bông thả đầu tiên lùi về làm bông mới. */
  thaDang(ben = 1) {
    const q = this.nhapNho!,
      c = tai(this.s),
      p = this.thuyen.position,
      d: Dang = { x: p.x - c.hz * 0.72 * ben + c.hx * 0.3, z: p.z + c.hx * 0.72 * ben + c.hz * 0.3, k: 0.19, a: Math.random() * 6, vx: -c.hz * 0.34 * ben + c.hx * 0.16, vz: c.hx * 0.34 * ben + c.hz * 0.16, lon: 0 };
    if (q.d.length >= q.co + THEM_DANG) q.d.splice(q.co, 1);
    q.d.push(d);
    q.o.count = q.d.length;
  }
  // ---- cò trắng -------------------------------------------------------------
  private co: { o: T.InstancedMesh; d: { s: number; r: number; y: number; a: number; v: number }[] } | null = null;
  private dongVat() {
    const gb = coTrang(true),
      gd = coTrang(false),
      md = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide, emissive: '#ffffff', emissiveIntensity: 0.12 }),
      mb = md.clone();
    mb.onBeforeCompile = (s) => {
      s.uniforms.uT = this.uTroi.t;
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uT;')
        .replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\n{ float q = abs(position.x), f = uT * 5.2 + instanceMatrix[3].y * 9.; transformed.y += step(.04, q) * (sin(f - q * 1.6) * .46 + .1) * q; transformed.y += sin(f + 2.6) * .03; }',
        );
    };
    mb.customProgramCacheKey = () => 'co-bay';
    const r = ngau(61),
      dung: { m: T.Matrix4 }[] = [];
    for (const [s, b, d] of [
      [24, -1, 0.1],
      [43, 1, 0.3],
      [44.5, 1, 0.9],
      [67, -1, 0.2],
      [86, 1, 0.2],
      [111, -1, 0.4],
      [170, 1, 0.3],
      [171.5, 1, 0.7],
      [181, -1, 0.3],
    ]) {
      const [x, z] = ngang(s, b * (rong(s) + d)),
        c = tai(s);
      O.position.set(x, 0.03, z);
      O.rotation.set(0, Math.atan2(c.x - x, c.z - z) + (r() - 0.5) * 1.6, 0);
      O.scale.setScalar(0.95 + r() * 0.3);
      O.updateMatrix();
      dung.push({ m: O.matrix.clone() });
    }
    this.rai(gd, md, dung, -99, 999);
    const ds = [
      ...Array.from({ length: 5 }, (_, i) => ({ s: 46, r: 9 + (i % 3) * 1.1, y: 6.5 + i * 0.5, a: -i * 0.17, v: 0.16 })),
      ...Array.from({ length: 4 }, (_, i) => ({ s: 88, r: 8 + (i % 2) * 1.4, y: 7.5 + i * 0.6, a: 2 - i * 0.2, v: -0.14 })),
      ...Array.from({ length: 6 }, (_, i) => ({ s: 178, r: 13 + (i % 3) * 1.2, y: 6 + i * 0.5, a: 1 - i * 0.13, v: 0.11 })),
    ];
    const I = new T.InstancedMesh(gb, mb, ds.length);
    I.userData.dong = true;
    I.frustumCulled = false;
    this.g.add(I);
    this.bo.push(gb, gd, md, mb, I);
    this.co = { o: I, d: ds };
  }
  private bayCo(t: number) {
    this.co!.d.forEach((d, i) => {
      const c = tai(d.s),
        a = d.a + t * d.v;
      O.position.set(c.x + Math.sin(a) * d.r, d.y + Math.sin(t * 0.5 + i) * 0.35, c.z + Math.cos(a) * d.r * 1.5);
      O.rotation.set(0, Math.atan2(Math.cos(a) * d.v, -Math.sin(a) * 1.5 * d.v), -Math.sign(d.v) * 0.22, 'YXZ');
      O.scale.setScalar(1.25);
      O.updateMatrix();
      this.co!.o.setMatrixAt(i, O.matrix);
    });
    O.rotation.order = 'XYZ';
    this.co!.o.instanceMatrix.needsUpdate = true;
  }
  // ---- mỗi khung hình --------------------------------------------------------
  /** Đặt thuyền ở mét thứ `s`, lệch ngang `d`. */
  dat(s: number, d = 0, lac = 0, t = 0) {
    this.s = s;
    const c = tai(s),
      o = this.thuyen;
    o.position.set(c.x - c.hz * d, -0.045 + Math.sin(t * 1.3) * 0.012, c.z + c.hx * d);
    o.rotation.set(Math.sin(t * 0.9) * 0.01, Math.atan2(c.hx, c.hz) + lac, Math.sin(t * 1.1 + 1) * 0.018);
  }
  /** Gọn chuyện trời, sương, đèn theo chỗ thuyền đang ở. */
  cap(dt: number, t: number, may: T.Vector3, toc = 0) {
    const s = this.s,
      hang = muot(s, CHANG.hang0 - 2, CHANG.hang0 + 4) * (1 - muot(s, CHANG.hang1 - 4, CHANG.hang1 + 1)),
      ch = muot(s, CHANG.hang0 + 8, CHANG.hang1 - 8);
    uS.chieu.value = ch;
    this.uTroi.t.value = t;
    this.uTroi.k.value = ch;
    this.uTroi.a.value.set('#dfe9e3').lerp(C.set('#ffdcc0'), ch);
    this.uTroi.b.value.set('#d3e2e4').lerp(C.set('#f9d2c4'), ch);
    this.uTroi.c.value.set('#a9c9da').lerp(C.set('#9dbfe0'), ch);
    uS.troi.value.set('#dbe7e2').lerp(C.set('#f6d6c6'), ch);
    const f = this.canh.fog as T.Fog;
    f.color.set('#d3e0d9').lerp(C.set('#f4d9c9'), ch).lerp(C2.set('#120f0c'), hang * 0.55);
    f.near = tron(tron(17, 24, ch), 8, hang);
    f.far = tron(tron(112, 135, ch), 60, hang);
    (this.canh.background as T.Color).copy(f.color);
    const p = this.thuyen.position;
    this.nang.color.set('#fff8ea').lerp(C.set('#ffcf9c'), ch);
    this.nang.intensity = tron(tron(2.0, 2.5, ch), 0.12, hang);
    this.nang.position.set(p.x + tron(5, -7, ch), 11, p.z + NB_Z + tron(5, 3.5, ch));
    this.nang.target.position.set(p.x, 0.3, p.z + NB_Z);
    this.tren.intensity = tron(tron(1.75, 1.35, ch), 0.28, hang);
    this.tren.color.set('#e9f2ee').lerp(C.set('#ffe3d2'), ch);
    this.canh.environmentIntensity = tron(0.5, 0.1, hang);
    // đèn gần nhất trong hang soi lên hai người
    let g = 1e9;
    for (const d of diemDen) {
      const k = Math.hypot(d[0] - p.x, d[2] - p.z);
      if (k < g) {
        g = k;
        this.denHang.position.set(tron(d[0], p.x, 0.35), 1.25, tron(d[2], p.z, 0.35) + NB_Z);
      }
    }
    this.denHang.intensity = hang * 7 * (1 - muot(g, 2.6, 5)) + hang * 1.6;
    this.quang.luc.value = (0.92 + 0.06 * Math.sin(t * 6.1) + 0.03 * Math.sin(t * 13)) * tron(0.75, 1, hang);
    this.quang.luoi.visible = s > 100;
    for (const d of this.ds) d.o.visible = s >= d.s0 && s <= d.s1;
    if (this.dem++ % 12 === 0)
      for (const q of this.tan) {
        const k = Math.hypot(q.x - p.x, q.z - p.z);
        q.o.count = Math.ceil(q.n * this.day * (k < 26 ? 1 : tron(0.62, 0.3, muot(k, 26, 80))));
      }
    if (hang < 0.9) this.bayCo(t);
    this.coMo.visible = this.coMo.getWorldPosition(TV).distanceTo(may) > 2.9;
    for (const o of this.g.children) if (o.name === 'vom-troi') (o.position.set(may.x, 0, may.z - NB_Z), o.updateMatrix(), o.updateMatrixWorld());
    if (this.nhapNho?.o.visible) {
      this.nhapNho.d.forEach((d, i) => {
        if (d.vx) {
          d.x += d.vx * dt;
          d.z += d.vz! * dt;
          d.vx *= Math.exp(-0.22 * dt);
          d.vz! *= Math.exp(-0.22 * dt);
          d.lon = Math.min(1, d.lon! + dt * 1.4);
        }
        O.position.set(d.x + Math.sin(t * 0.3 + d.a) * 0.08, 0.012 + Math.sin(t * 1.4 + d.a) * 0.008, d.z + Math.cos(t * 0.26 + d.a) * 0.08);
        O.rotation.set(Math.sin(t + d.a) * 0.04, d.a + t * 0.05, Math.cos(t * 0.9 + d.a) * 0.04);
        O.scale.setScalar(d.k * (d.lon ?? 1));
        O.updateMatrix();
        this.nhapNho!.o.setMatrixAt(i, O.matrix);
      });
      this.nhapNho.o.instanceMatrix.needsUpdate = true;
      if (this.nhapNho.d.length > this.nhapNho.co) this.datQuang();
    }
    // gợn nước toả ra khi thuyền trôi
    this.choLang -= dt * (0.35 + Math.abs(toc));
    if (this.choLang < 0) {
      this.choLang = 0.85;
      const l = this.lang[this.iLang++ % this.lang.length];
      l.tuoi = 0;
      l.o.position.set(p.x, 0.012, p.z);
      l.o.rotation.y = this.thuyen.rotation.y;
    }
    for (const l of this.lang) {
      l.tuoi += dt;
      const k = l.tuoi / 4;
      l.o.visible = k < 1;
      if (k >= 1) continue;
      l.o.scale.set(0.62 + k * 1.5, 1, 2.1 + k * 1.7);
      (l.o.material as T.MeshBasicMaterial).opacity = 0.34 * (1 - k) ** 1.5 * muot(k, 0, 0.1) * tron(1, 0.35, hang);
      l.o.updateMatrix();
      l.o.updateMatrixWorld();
    }
  }
  huy() {
    for (const b of this.bo) b.dispose();
    this.nang.shadow.map?.dispose();
    this.quang.luoi.geometry.dispose();
    (this.quang.luoi.material as T.Material).dispose();
    this.quang.luoi.dispose();
    boVan();
    this.canh.clear();
  }
}
export { CHANG, DAI, kep };
