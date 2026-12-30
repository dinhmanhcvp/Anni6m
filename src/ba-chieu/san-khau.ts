// Sân khấu cưới: một nơi riêng, chỉ dựng khi bước vào và bỏ hết khi rời đi.
// Số đo theo bản đã duyệt: gốc ở giữa bục chính, thảm chạy ra trước theo +Z tới z = 15. Cả nơi này đặt xa nhà (z + SK_Z) để không lẫn với va chạm của nhà.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Khoi, matCong, ngau, type V3 } from './khoi';
import { QuangDen, type Quang } from './quang';
import { napGlb } from './kho-glb';
import { CHO_SK } from '../du-lieu/san-khau';
import { canhDao } from './la-cay';
import { LOP_BONG } from './nhe';
import { NguoiDoi } from './man';

export const SK_Z = 400;
const PI = Math.PI,
  kep = T.MathUtils.clamp,
  muot = T.MathUtils.smoothstep,
  tron = T.MathUtils.lerp;
/** Nơi đứng ở cuối thảm: Ngọc Anh bên phải, Mận bên trái (file man.ts). */
export const CHO_DUNG = { ngocAnh: { x: 0.38, z: 1.35 }, man: { x: -0.38, z: 1.35 } };

/** Nhiễu mượt một chiều, hệ số lấy sẵn. */
const onS = (s: number) => {
  const g = ngau(Math.floor(s * 977) + 3),
    k = [1, 2.1, 3.7, 6.3].map((f) => [(0.5 + g() * 0.5) / Math.pow(f, 0.7) / 2.2, (0.6 + g()) * f, g() * 7]);
  return (x: number) => {
    let r = 0;
    for (const [a, b, c] of k) r += a * Math.sin(x * b + c);
    return r;
  };
};
const mau3 = (h: string): V3 => {
  const c = new T.Color(h);
  return [c.r, c.g, c.b];
};

/** Tối hay sáng: sóng sáng lan từ giữa bục ra; lúc tối chỉ có vũng sáng dưới chân nhân vật. */
const uK = { sang: { value: 0 }, chan: { value: new T.Vector3() }, gioS: { value: 0 } };
const CHE = `float dK = length(vSK - vec3(0., 1.6, ${SK_Z - 1}.)); float lanK = smoothstep(0., 1., uSang * 4.2 - dK * .17); lanK *= smoothstep(0., .12, uSang);
 float rK = length(vSK.xz - uChan.xz), vungK = (smoothstep(1.55, .55, rK) + .22 * smoothstep(3.6, .8, rK)) * smoothstep(1.5, .5, abs(vSK.y - uChan.y));`;
function phuToi(m: T.Material, den = 'vec3(.155,.098,.118)', phat = false) {
  m.onBeforeCompile = (s) => {
    s.uniforms.uSang = uK.sang;
    s.uniforms.uChan = uK.chan;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vSK;')
      .replace(
        '#include <project_vertex>',
        '#include <project_vertex>\n{ vec4 qK = vec4(transformed, 1.);\n#ifdef USE_INSTANCING\n qK = instanceMatrix * qK;\n#endif\n vSK = (modelMatrix * qK).xyz; }',
      );
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vSK; uniform float uSang; uniform vec3 uChan;')
      .replace(
        '#include <opaque_fragment>',
        `${CHE}\n outgoingLight *= ${phat ? 'mix(.8, 1., lanK)' : `mix(${den} + vec3(.86,.88,1.) * vungK, vec3(1.), lanK)`};\n#include <opaque_fragment>`,
      );
  };
  m.customProgramCacheKey = () => 'san-khau' + den + phat;
  return m;
}
const vatLieu = (tt: T.MeshLambertMaterialParameters = {}) =>
  phuToi(new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide, ...tt })) as T.MeshLambertMaterial;
/** Lụa: sáng lên ở mép nghiêng như có lớp tuyết mịn. */
const lua = () => {
  const m = vatLieu();
  const cu = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => {
    cu.call(m, s, r);
    s.fragmentShader = s.fragmentShader.replace(
      'float dK =',
      '{ float fr = 1. - abs(dot(normalize(vViewPosition), normal)); outgoingLight += diffuseColor.rgb * vec3(.34,.27,.25) * fr * fr; }\nfloat dK =',
    );
  };
  m.customProgramCacheKey = () => 'san-khau-lua';
  return m;
};
/** Voan: trong ở giữa, sáng ở viền; vẽ một lượt, không ghi độ sâu. */
const voan = (mo: number) => {
  const m = new T.MeshLambertMaterial({
    color: '#ffffff',
    vertexColors: true,
    side: T.DoubleSide,
    transparent: true,
    depthWrite: false,
    forceSinglePass: true,
    emissive: '#f4dfe0',
    emissiveIntensity: 0.2,
  });
  phuToi(m, 'vec3(.34,.235,.25)');
  const cu = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => {
    cu.call(m, s, r);
    s.fragmentShader = s.fragmentShader.replace(
      '#include <opaque_fragment>',
      `float frV = 1. - abs(dot(normalize(vViewPosition), normal)); diffuseColor.a = clamp(${mo.toFixed(2)} + vColor.r * .0 + frV * frV * .62 + (1. - vColor.g) * 1.6, 0., .96);\n#include <opaque_fragment>`,
    );
  };
  m.customProgramCacheKey = () => 'san-khau-voan' + mo;
  return m;
};

/** Dải vải xếp nếp treo giữa hai điểm A, B, võng xuống từ s0 (mép trên) tới s1 (mép dưới). */
function vong(
  A: V3,
  B: V3,
  s0: number,
  s1: number,
  wa: number,
  wb: number,
  da: V3,
  db: V3,
  mau: string,
  nep: number,
  amp: number,
  bung: number,
  hat: number,
): T.BufferGeometry {
  const a = new T.Vector3(...A),
    b = new T.Vector3(...B),
    h = b.clone().sub(a).setY(0).normalize(),
    n = new T.Vector3(-h.z, 0, h.x);
  if (n.z < 0) n.negate();
  const o1 = onS(hat),
    o2 = onS(hat + 0.3),
    o3 = onS(hat + 0.6),
    [r, g, bl] = mau3(mau),
    nv = nep * 5,
    nu = 18;
  const p = new T.Vector3();
  const f0 = (U: number, V: number) => Math.sin(2 * PI * nep * V + 2.2 * o2(U * 2.2 + V * 3)) * (0.65 + 0.35 * o3(V * 17));
  return matCong(
    (V, U) => {
      const Vv = V + 0.018 * o1(V * 22),
        e = Math.pow(Math.sin(PI * U), 0.6) || 0;
      p.copy(a).lerp(b, U);
      const w = (Vv - 0.5) * tron(wa, wb, U);
      p.x += tron(da[0], db[0], U) * w;
      p.y += tron(da[1], db[1], U) * w;
      p.z += tron(da[2], db[2], U) * w;
      const s = s0 + (s1 - s0) * Math.pow(kep(Vv, 0, 1), 0.85);
      p.y -= s * 4 * U * (1 - U);
      p.addScaledVector(n, amp * f0(U, V) * (0.45 + 0.55 * e) + bung * e * Math.pow(Math.max(0, Math.sin(PI * V)), 0.8));
      return [p.x, p.y, p.z];
    },
    nv,
    nu,
    false,
    (V, U) => {
      const k = 0.86 + 0.16 * (f0(U, V) * 0.5 + 0.5);
      return [r * k, g * k * 0.985 + g * 0.015, bl * k];
    },
  );
}
/** Một cánh voan: dài L, rộng W, ngả phi0 và cong thêm bend, mép gợn sóng. */
function canhVoan(L: number, W: number, phi0: number, bend: number, gon: number, hat: number, cup = 0.25, duoi = 0.72, ns = 14, nt = 12): T.BufferGeometry {
  const ys = [0],
    zs = [0],
    N = 60,
    dl = L / N;
  for (let i = 0; i < N; i++) {
    const q = phi0 + bend * Math.pow(i / N, 1.3);
    ys.push(ys[i] + Math.cos(q) * dl);
    zs.push(zs[i] + Math.sin(q) * dl);
  }
  const o1 = onS(hat),
    o2 = onS(hat + 0.4);
  return matCong(
    (u, S) => {
      const t = u * 2 - 1,
        at = Math.abs(t),
        i = Math.min(N, Math.round(S * N)),
        q = phi0 + bend * Math.pow(S, 1.3),
        w = W * (0.1 + 0.9 * Math.pow(muot(S, 0, duoi), 0.8)) * (1 - 0.42 * Math.pow(kep((S - duoi) / (1 - duoi), 0, 1), 2.4));
      const ext = 0.16 * L * S ** 5 * (Math.cos(t * 2.4) - 0.55 + 0.28 * o1(t * 5)),
        n =
          cup * W * (1 - S * 0.8) * at ** 1.8 +
          gon * W * S ** 1.6 * (at ** 1.6 * Math.sin(9 * S + 4 * t + hat * 5) + 0.55 * S ** 3 * Math.sin(8.5 * t + hat * 9)) +
          0.1 * W * S * o2(t * 2.2 + S * 3);
      return [t * w * (1 - 0.12 * gon * S), ys[i] + ext * Math.cos(q) - n * Math.sin(q), zs[i] + ext * Math.sin(q) + n * Math.cos(q)];
    },
    nt,
    ns,
    false,
    (u, S) => {
      const e = Math.max(Math.pow(Math.abs(u * 2 - 1), 16), Math.pow(S, 24)),
        g = 1 - 0.22 * e - 0.05 * (0.5 + 0.5 * Math.sin(u * 30 + S * 4));
      return [1, g, g];
    },
  );
}
/** Dải voan đi theo đường cong. */
function daiVoan(P: V3[], w0: number, w1: number, hat: number, san = 0.4): T.BufferGeometry {
  const c = new T.CatmullRomCurve3(P.map((q) => new T.Vector3(...q))),
    N = 34,
    ds = c.getSpacedPoints(N),
    o = onS(hat),
    dau = Math.sign(P[P.length - 1][0]);
  const tt = new T.Vector3(),
    l = new T.Vector3(),
    n = new T.Vector3();
  return matCong(
    (u, s) => {
      const i = Math.round(s * N),
        v = u * 2 - 1;
      tt.copy(ds[Math.min(N, i + 1)])
        .sub(ds[Math.max(0, i - 1)])
        .normalize();
      l.set(1 - s, 0, 0.2 * (1 - s)).add(n.set(0.25 * dau * s, 0, s));
      l.addScaledVector(tt, -l.dot(tt)).normalize();
      n.crossVectors(tt, l);
      const w = tron(w0, w1, muot(s, 0, 0.8)),
        f = 0.05 * Math.sin(v * 13 + 2 * o(s * 3 + v)) + 0.1 * Math.sin(v * 5 + s * 6 + hat) + 0.05 * Math.sin(s * 26 + v * 3) * v * v;
      const p = ds[i];
      const y = p.y + l.y * v * w + n.y * f;
      return [p.x + l.x * v * w + n.x * f, Math.max(y, san + 0.02 * Math.sin(p.x * 7 + p.z * 5)), p.z + l.z * v * w + n.z * f];
    },
    12,
    N,
    false,
    (u) => {
      const g = 1 - 0.2 * Math.pow(Math.abs(u * 2 - 1), 14);
      return [1, g, g];
    },
  );
}

/** Cánh hoa có mặt trước quay đúng chiều pháp tuyến, để vật liệu hai mặt không lật tối. */
const canhXuoi = (r: number) => {
  const g = canhDao(r),
    i = g.getIndex()!;
  for (let k = 0; k < i.count; k += 3) {
    const a = i.getX(k);
    i.setX(k, i.getX(k + 1));
    i.setX(k + 1, a);
  }
  return g;
};
const CAU: [number, number, number, number][] = [
  [-3.05, 1.02, -1.9, 0.24],
  [3.35, 0.92, -1.55, 0.26],
  [-4.75, 1.32, -1, 0.2],
  [5.7, 1.52, -0.7, 0.24],
  [-6.3, 1.55, -0.9, 0.27],
  [2.75, 1.75, -5, 0.2],
  [-3.4, 2, -5.1, 0.23],
  [4.6, 2, -5, 0.2],
  [-3.15, 0.98, 5, 0.2],
  [3.2, 0.95, 6.5, 0.22],
  [-3.25, 1, 9.2, 0.2],
  [3.75, 0.7, 1, 0.17],
];
/** Các gò hoa: tâm, bán trục ngang, sâu, cao. */
const GO: [number, number, number, number, number, number][] = [];
for (const s of [-1, 1]) {
  GO.push(
    [s * 3, 0.35, -2.5, 0.75, 0.6, 0.75],
    [s * 4.1, 0.28, -1.9, 1, 0.8, 0.95],
    [s * 5.4, 0.28, -1.2, 1.1, 0.9, 1.15],
    [s * 6.9, 0.4, -1.5, 1.2, 1, 1.45],
    [s * 3.9, 0.25, -0.6, 0.75, 0.6, 0.6],
    [s * 4.9, 0.2, 0.3, 1, 0.7, 0.75],
    [s * 6.4, 0.1, 0.8, 1.3, 0.9, 1.1],
    [s * 8, 0.1, 0.4, 1, 1.4, 1.5],
    [s * 2.9, 0.95, -5.5, 0.7, 0.5, 0.75],
    [s * 4.3, 0.95, -5.5, 1, 0.6, 0.95],
    [s * 5.9, 0.95, -5.4, 1, 0.6, 0.85],
    [s * 7.4, 0.95, -5, 1, 0.8, 1.15],
    [s * 2.1, 0.55, -4, 0.42, 0.6, 0.42],
  );
  for (const z of [3.9, 5.2, 6.6, 8, 9.4, 10.8, 12.2, 13.7])
    GO.push([s * (3.55 + 0.25 * Math.sin(z)), 0.05, z, 0.85 + 0.12 * Math.sin(z * 2), 0.85, 0.78 + 0.22 * Math.sin(z * 1.7 + s)]);
  GO.push([s * 5, 0, 4.6, 1, 1, 0.85], [s * 5.2, 0, 7.4, 0.9, 1.2, 0.65]);
}

/** Độ cao mặt đi được, theo trục của sân khấu. */
export function caoSK(x: number, z: number): number {
  const r = Math.hypot(x, z + 0.4);
  return 0.235 + 0.16 * (1 - muot(r, 3.4, 4.05));
}
/** Giữ nhân vật trên thảm và bục. */
export function daySK(p: T.Vector3) {
  {
    // không đi xuyên qua người đang đứng đợi
    const a = p.x - CHO_DUNG.man.x,
      b = p.z - SK_Z - CHO_DUNG.man.z,
      r = Math.hypot(a, b);
    if (r < 0.46) {
      const k = r > 0.01 ? 0.46 / r : 0;
      p.x = CHO_DUNG.man.x + (k ? a * k : 0.46);
      p.z = SK_Z + CHO_DUNG.man.z + b * k;
    }
  }
  let x = p.x,
    z = p.z - SK_Z;
  const trongBuc = Math.hypot(x, z) < 2.95 && z > -2.2,
    trongTham = Math.abs(x) < 1.25 && z > 0 && z < 13;
  if (trongBuc || trongTham) return;
  const b = { x, z };
  {
    const r = Math.hypot(x, z);
    if (r > 2.95) {
      b.x *= 2.95 / r;
      b.z *= 2.95 / r;
    }
    if (b.z < -2.2) b.z = -2.2;
  }
  const t = { x: kep(x, -1.25, 1.25), z: kep(z, 0, 13) };
  const g = Math.hypot(b.x - x, b.z - z) < Math.hypot(t.x - x, t.z - z) ? b : t;
  p.x = g.x;
  p.z = g.z + SK_Z;
}
/** Chỗ ống kính không được chui vào: tường rèm, sàn, bậc thang phía sau. */
export function chanMaySK(x: number, y: number, z: number) {
  z -= SK_Z;
  return (
    y < 0.55 ||
    y > 7.6 ||
    Math.abs(x) > 8.9 ||
    z > 17.2 ||
    z < -6.6 ||
    (z < -3 && y < 2.4 && Math.abs(x) < 4) ||
    GO.some(([a, b, c, d, e, f]) => ((x - a) / (d + 0.15)) ** 2 + ((y - b) / (f + 0.15)) ** 2 + ((z - c) / (e + 0.15)) ** 2 < 1)
  );
}

export class SanKhau {
  readonly canh = new T.Scene();
  readonly nang = new T.DirectionalLight('#fff', 2);
  readonly tren = new T.HemisphereLight('#fff0ec', '#cfa6a4', 1);
  readonly hat = new T.DirectionalLight('#ffe9dc', 0.4);
  readonly denNguoi = new T.DirectionalLight('#fff0df', 0);
  private den = [0, 1, 2].map(() => new T.PointLight('#ffc48a', 0, 8, 1.6));
  private quang = new QuangDen(170);
  private dsQuang: Quang[] = [];
  private tia: { o: T.Mesh; k: number; toi: boolean }[] = [];
  private g = new T.Group();
  private roi: { x: number; y: number; z: number; p: number }[] = [];
  private hoaRoi!: T.InstancedMesh;
  private bui!: T.Points;
  private chieu!: T.Mesh;
  private bo: { dispose(): void }[] = [];
  /** Người đợi ở cuối thảm; tệp chưa về được thì sân khấu vẫn mở. */
  doi: NguoiDoi | null = null;
  /** 0 tối, 1 sáng hẳn; `bat` là lúc bắt đầu sáng. */
  sang = 0;
  bat = false;

  private constructor(moiTruong: T.Texture | null, bongCo: number) {
    const c = this.canh;
    c.environment = moiTruong;
    c.environmentIntensity = 0.2;
    c.background = new T.Color('#1b1016');
    c.fog = new T.Fog('#2a1820', 14, 40);
    this.nang.castShadow = true;
    this.nang.shadow.mapSize.setScalar(Math.min(1024, bongCo));
    this.nang.shadow.bias = -0.0004;
    this.nang.shadow.normalBias = 0.025;
    this.nang.shadow.radius = 2.6;
    const sc = this.nang.shadow.camera;
    sc.layers.set(LOP_BONG);
    sc.near = 1;
    sc.far = 20;
    sc.left = sc.bottom = -2.6;
    sc.right = sc.top = 2.6;
    c.add(this.nang, this.nang.target, this.tren, this.hat, this.hat.target, this.denNguoi, this.denNguoi.target, ...this.den, this.quang.luoi, this.g);
    this.g.position.z = SK_Z;
  }
  /** Dựng từng phần, nghỉ giữa các phần cho máy thở; gọi lúc rèm đang che. */
  static async mo(moiTruong: T.Texture | null, bongCo: number): Promise<SanKhau> {
    const s = new SanKhau(moiTruong, bongCo);
    const nghi = () => new Promise((r) => setTimeout(r, 0));
    const tai = s.moHinh(),
      doi = NguoiDoi.mo().catch(() => null);
    for (const f of [s.rem, s.buc, s.hoaVoan, s.sangKhac]) {
      f.call(s);
      await nghi();
    }
    await tai;
    uK.sang.value = 0;
    s.g.updateMatrixWorld(true);
    s.g.traverse((o) => {
      o.matrixAutoUpdate = false;
      o.raycast = () => {};
    });
    s.doi = await doi;
    if (s.doi) {
      const { x, z } = CHO_DUNG.man;
      s.doi.goc.position.set(x, caoSK(x, z), z + SK_Z);
      s.canh.add(s.doi.goc);
    }
    return s;
  }
  /** Lấy lưới của một nút trong mô hình, đưa về số thực đúng chỗ, giữ màu đỉnh và ảnh. */
  private lay(tep: T.Group, nut: string): { g: T.BufferGeometry; anh: T.Texture | null; mau: T.Color } {
    let o: T.Mesh | null = null;
    (tep.getObjectByName(nut) ?? tep).traverse((q) => {
      if (q instanceof T.Mesh) o ??= q;
    });
    const m = o! as T.Mesh,
      s = m.geometry as T.BufferGeometry,
      r = new T.BufferGeometry(),
      n = s.getAttribute('position').count;
    for (const [k, c] of [
      ['position', 3],
      ['normal', 3],
      ['uv', 2],
      ['color', 3],
    ] as const) {
      const a = s.getAttribute(k);
      if (!a && k === 'uv') continue;
      const f = new Float32Array(n * c).fill(1);
      if (a) for (let i = 0; i < n; i++) for (let j = 0; j < c; j++) f[i * c + j] = a.getComponent(i, j);
      r.setAttribute(k, new T.BufferAttribute(f, c));
    }
    r.setIndex(s.getIndex()!.clone());
    r.applyMatrix4(m.matrixWorld);
    const vl = m.material as T.MeshStandardMaterial;
    return { g: r, anh: vl.map, mau: vl.color.clone() };
  }
  /** Thảm lụa, đèn chùm, chim giấy và đồi hoa lấy từ mô hình của bản thiết kế; rèm, bục, hoa voan nặn bằng mã. */
  private async moHinh() {
    const [san, den, chim, doi] = await Promise.all(['san_bac', 'den_chum', 'chim_giay', 'doi_hoa'].map((t) => napGlb('san-khau/' + t)));
    const mot = (q: { g: T.BufferGeometry; mau: T.Color }, m: T.Material & { color: T.Color }, nhan = false) => {
      m.color.copy(q.mau);
      return this.them(q.g, m, nhan);
    };
    mot(this.lay(san, 'lua_san'), lua(), true);
    const o = new T.Object3D(),
      lap = (g: T.BufferGeometry, m: T.Material, ds: number[][]) => {
        const I = new T.InstancedMesh(g, m, ds.length);
        ds.forEach((d, i) => {
          o.position.set(d[0], d[1], d[2]);
          o.quaternion.set(d[3], d[4], d[5], d[6]);
          o.scale.setScalar(d[7]);
          o.updateMatrix();
          I.setMatrixAt(i, o.matrix);
        });
        I.frustumCulled = false;
        this.g.add(I);
        this.bo.push(g, m, I);
        return I;
      };
    const dsDen = CHO_SK.den.map(([x, y, z, a, s]) => [x, y, z, 0, Math.sin(a / 2), 0, Math.cos(a / 2), s]),
      anhHoaLa = (t: T.Texture | null) => vatLieu({ map: t, alphaTest: 0.45 });
    const lapDen = (n: string, m: T.Material & { color: T.Color }) => {
      const q = this.lay(den, n);
      m.color.copy(q.mau);
      lap(q.g, m, dsDen);
    };
    lapDen('dong', vatLieu({ side: T.FrontSide, emissive: '#7a4a20', emissiveIntensity: 0.3 }));
    lapDen('pha_le', vatLieu({ side: T.FrontSide, emissive: '#fff0e0', emissiveIntensity: 0.3 }));
    {
      const q = this.lay(den, 'sang_nen');
      lap(q.g, phuToi(new T.MeshBasicMaterial({ color: '#ffe0a4' }), '', true), dsDen);
      const v = this.lay(den, 'vong_hoa');
      lap(v.g, anhHoaLa(v.anh), dsDen);
    }
    const day: number[] = [],
      dayChim: number[] = [];
    for (const [x, y, z, a, s] of CHO_SK.den) {
      day.push(x, y, z, x, 8.6, z);
      this.dsQuang.push({ x, y: y - 0.65 * s, z: z + SK_Z, r: 1.35 * s, mau: '#ff9f5a', k: 0.3 });
      for (const [n, R, yc, l] of [
        [10, 0.62, -0.8, 0],
        [7, 0.44, -0.48, 0.5],
        [5, 0.25, -0.2, 1],
      ])
        for (let j = 0; j < n; j += 2) {
          const b = ((j + l) * 2 * PI) / n + a;
          this.dsQuang.push({ x: x + Math.sin(b) * R * s, y: y + yc * s, z: z + Math.cos(b) * R * s + SK_Z, r: 0.17 * s, mau: '#ffb765', k: 0.6 });
        }
    }
    lap(
      this.lay(chim, 'chim').g,
      phuToi(new T.MeshLambertMaterial({ color: '#fffdf8', side: T.DoubleSide, emissive: '#fff3e6', emissiveIntensity: 0.3 }), 'vec3(.42,.34,.38)'),
      CHO_SK.chim,
    );
    for (const [x, y, z] of CHO_SK.chim) dayChim.push(x, y, z, x, 8.5, z);
    for (const [p, c, a] of [
      [day, '#8a6a4a', 1],
      [dayChim, '#e9d6c8', 0.16],
    ] as const) {
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
      const m = new T.LineBasicMaterial({ color: c, transparent: a < 1, opacity: a });
      this.g.add(new T.LineSegments(g, m));
      this.bo.push(g, m);
    }
    for (let k = 1; k <= 4; k++) {
      const q = this.lay(doi, 'cum_' + k);
      lap(
        q.g,
        anhHoaLa(q.anh),
        CHO_SK.doi.filter((d) => d[0] === k).map((d) => d.slice(1)),
      );
    }
  }
  private them(g: T.BufferGeometry | T.BufferGeometry[], m: T.Material, nhan = false) {
    const h = Array.isArray(g) ? mergeGeometries(g)! : g;
    if (Array.isArray(g)) g.forEach((q) => q.dispose());
    const o = new T.Mesh(h, m);
    o.receiveShadow = nhan;
    this.g.add(o);
    this.bo.push(h, m);
    return o;
  }

  private rem() {
    const r = 2.2,
      W = 9.6,
      zb = -7.4,
      ds: [number, number, number, number, number][] = [];
    let d = 0;
    const them = (x: number, z: number, nx: number, nz: number) => {
      const c = ds[ds.length - 1];
      if (c) d += Math.hypot(x - c[0], z - c[1]);
      ds.push([x, z, nx, nz, d]);
    };
    const ben = (s: number) => {
      const q: [number, number, number, number][] = [];
      for (let i = 0; i <= 300; i++) q.push([-W * s, 18 - ((18 - zb - r) * i) / 300, s, 0]);
      for (let i = 1; i <= 42; i++) {
        const a = ((i / 42) * PI) / 2;
        q.push([(-W + r - r * Math.cos(a)) * s, zb + r - r * Math.sin(a), Math.cos(a) * s, Math.sin(a)]);
      }
      return q;
    };
    for (const q of ben(1)) them(...q);
    for (let i = 1; i < 200; i++) them(-W + r + ((2 * W - 2 * r) * i) / 200, zb, 0, 1);
    for (const q of ben(-1).reverse()) them(...q);
    const n = ds.length - 1,
      o1 = onS(2),
      o2 = onS(3),
      [cr, cg, cb] = mau3('#e8b6b0');
    const f = (t: number) => Math.sin((2 * PI * t) / 0.56 + 1.3 * o1(t * 0.9)) * (0.8 + 0.2 * o2(t * 2.3));
    const ge = matCong(
      (u, v) => {
        const [x, z, nx, nz, t] = ds[Math.round(u * n)],
          k = (0.75 + 0.35 * (1 - v)) * 0.12 * f(t);
        return [x + nx * k, v * 8.62, z + nz * k];
      },
      n,
      4,
      false,
      (u, v) => {
        const k = (0.74 + 0.34 * (f(ds[Math.round(u * n)][4]) * 0.5 + 0.5)) * (0.86 + 0.14 * v);
        return [cr * k, cg * k, cb * k];
      },
    );
    this.them(ge, lua());
    // rèm sẫm sau lưng, nơi bước vào
    const [er, eg, eb] = mau3('#c99a94'),
      fs = (u: number) => Math.sin(u * 190 + 1.5 * o1(u * 9));
    this.them(
      [
        matCong(
          (u, v) => [W - 2 * W * u, v * 8.62, 17.9 + 0.1 * fs(u)],
          160,
          2,
          false,
          (u) => {
            const k = 0.7 + 0.3 * fs(u);
            return [er * k, eg * k, eb * k];
          },
        ),
      ],
      vatLieu(),
    );
    this.them(
      matCong(
        (u, v) => [-W + 2 * W * u, 8.6, -7.6 + 25.8 * v],
        2,
        2,
        false,
        () => mau3('#e9bdb3'),
      ),
      phuToi(new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }), 'vec3(.05,.028,.036)'),
    );
    const H = '#f0b8ae',
      H2 = '#f6cec5',
      K = '#f8e6cf',
      top = 7.7,
      vs: T.BufferGeometry[] = [];
    for (const s of [-1, 1]) {
      const q = (x: number, y: number, z: number): V3 => [s * x, y, z],
        S = s * 0.2;
      vs.push(
        vong(q(1, top, -4.6), q(8.6, top + 0.2, -2.2), 1.6, 4, 0.9, 1.1, [s * 0.8, 0, 0.6], [s * 0.4, 0, 0.9], H, 10, 0.085, 0.5, 1 + S),
        vong(q(0.75, top + 0.1, -5.4), q(9.2, top - 0.4, -5), 2.2, 4.6, 0.7, 0.9, [s * 0.8, 0, 0.6], [s * 0.2, 0, 1], H2, 9, 0.08, 0.4, 2 + S),
        vong(q(1.7, top, -2.2), q(9.2, top + 0.2, 1.6), 1, 3.1, 1.1, 1.2, [s * 0.8, 0, 0.6], [s * 0.2, 0, 1], s > 0 ? H2 : H, 10, 0.085, 0.5, 3 + S),
        vong(q(2.2, top + 0.1, 1), q(9.3, top, 5.2), 0.9, 2.6, 1.1, 1.2, [s * 0.8, 0, 0.6], [s * 0.2, 0, 1], H, 10, 0.085, 0.5, 4 + S),
        vong(q(2.4, top + 0.1, 5), q(9.3, top, 9.2), 0.8, 2.3, 1.1, 1.2, [s * 0.8, 0, 0.6], [s * 0.2, 0, 1], H2, 9, 0.085, 0.5, 9 + S),
        vong(q(1.4, top + 0.05, -3.4), q(8.9, top - 0.3, -0.2), 2.2, 3.2, 0.35, 0.4, [s * 0.8, 0, 0.6], [s * 0.2, 0, 1], K, 7, 0.06, 0.4, 5 + S),
        vong(q(1.9, top + 0.05, -0.4), q(9.2, top - 0.3, 3.4), 1.6, 2.35, 0.3, 0.35, [s * 0.8, 0, 0.6], [s * 0.2, 0, 1], K, 6, 0.06, 0.4, 6 + S),
        vong(q(0.35, top + 0.2, -5.9), q(3.7, 1, -6.3), 0.9, 1.5, 0.5, 1.5, [s, 0, 0.2], [s * 0.9, -0.3, 0.2], H, 7, 0.08, 0.2, 7 + S),
        vong(q(0.2, top + 0.2, -5.7), q(2.5, 1.1, -5.9), 0.6, 1, 0.35, 0.8, [s, 0, 0.2], [s * 0.9, -0.3, 0.2], K, 7, 0.06, 0.2, 8 + S),
      );
    }
    vs.push(
      vong([-3.3, 8.55, -6.5], [3.3, 8.55, -6.5], 0.45, 1.55, 0.5, 0.5, [0, -0.3, 1], [0, -0.3, 1], H2, 10, 0.06, 0.3, 9.5),
      vong([-3, 8.5, -6.1], [0, 8.6, -6.1], 0.3, 1.1, 0.4, 0.4, [0, -0.3, 1], [0, -0.3, 1], K, 7, 0.05, 0.25, 9.4),
      vong([0, 8.6, -6.1], [3, 8.5, -6.1], 0.3, 1.1, 0.4, 0.4, [0, -0.3, 1], [0, -0.3, 1], K, 7, 0.05, 0.25, 9.7),
    );
    this.them(vs, lua());
  }
  private buc() {
    const k = new Khoi(),
      M = '#f6eee6';
    k.tru(4.1, 0.2, { mau: M, seg: 72, bo: 0.03 });
    k.tru(3.3, 0.18, { mau: '#fbf5ee', at: [0, 0.2, -0.4], seg: 72, bo: 0.03 });
    for (const s of [-1, 1]) {
      k.tru(2.6, 0.28, { mau: M, at: [s * 4.6, 0, -1.4], seg: 48, bo: 0.03 });
      k.tru(2.2, 0.5, { mau: M, at: [s * 7.2, 0, -3.2], seg: 44, bo: 0.03 });
      k.hop(6.2, 0.95, 1.6, { mau: M, at: [s * 5.6, 0.45, -5.6] });
    }
    for (let i = 0; i < 8; i++)
      k.hop(4.6 - 0.24 * i, 0.95, 2.4, { mau: i % 2 ? '#f3e9e0' : M, at: [0, 0.38 + 0.075 + 0.15 * i - 0.4, -3 - 0.36 * i - 1.2], bo: 0.012, seg: 1 });
    k.hop(16, 1.5, 1.4, { mau: M, at: [0, 0.6, -6.9] });
    k.hop(2.9, 0.18, 11.6, { mau: M, at: [0, 0.09, 9.4] });
    k.them(new T.PlaneGeometry(28, 30), { mau: '#c49b94', at: [0, 0, 4.5], xoay: [-PI / 2, 0, 0] });
    this.them(k.luoi('mo')!, vatLieu({ side: T.FrontSide }), true);
    const l = new Khoi();
    for (let i = 0; i < 8; i++) l.hop(4.5 - 0.24 * i, 0.014, 0.014, { mau: '#ffdfbd', at: [0, 0.335 + 0.15 * (i + 1), -3 - 0.36 * i + 0.008], bo: 0 });
    for (const [r, y, z] of [
      [4.1, 0.05, 0],
      [3.3, 0.235, -0.4],
    ])
      l.them(new T.TorusGeometry(r + 0.012, 0.012, 5, 90), { mau: '#ffd9b0', at: [0, y, z], xoay: [PI / 2, 0, 0] });
    this.them(l.luoi('mo')!, phuToi(new T.MeshBasicMaterial({ vertexColors: true }), '', true));
  }
  private hoaVoan() {
    const HV = new T.Vector3(0, 4.35, -3.5),
      m4 = new T.Matrix4(),
      q = new T.Matrix4();
    const dat = (g: T.BufferGeometry, goc: number, nga: number, x = 0, dz = 0) => {
      m4.makeRotationZ(-goc).multiply(q.makeRotationX(nga)).multiply(q.clone().makeRotationY(x));
      m4.setPosition(HV.x, HV.y, HV.z + dz);
      g.applyMatrix4(m4);
      return g;
    };
    const ng: T.BufferGeometry[] = [],
      tr: T.BufferGeometry[] = [];
    (
      [
        [-0.22, 2.55, 0.6, 0.02, 0.5, 0.34, -0.35],
        [0.34, 2.45, 0.55, 0.1, 0.42, 0.32, 0.45],
        [1.02, 2.95, 0.92, 0.14, 0.3, 0.36, -0.25],
        [1.68, 2.75, 0.86, 0.24, 0.55, 0.38, 0.35],
        [-0.95, 2.45, 0.62, 0.12, 0.95, 0.4, 0.4],
        [-1.62, 2, 0.42, 0.2, 1.35, 0.42, -0.5],
        [-2.42, 2.95, 0.86, 0.22, 0.45, 0.36, 0.3],
        [2.5, 2.5, 0.7, 0.25, 0.5, 0.36, -0.3],
        [3.14, 2.2, 0.6, 0.3, 0.5, 0.34, 0.2],
      ] as number[][]
    ).forEach(([a, L, W, n, b, r, x], i) => ng.push(dat(canhVoan(L, W, 0.05, b, r, 1.3 + i * 0.77), a, n, x)));
    (
      [
        [0.08, 1.75, 0.56, 0.34, 0.3],
        [1.3, 1.75, 0.6, 0.4, -0.3],
        [2.2, 1.45, 0.48, 0.5, 0.3],
        [-2.85, 1.75, 0.56, 0.4, -0.3],
        [-1.35, 1.45, 0.46, 0.5, 0.3],
        [-0.62, 1.7, 0.5, 0.36, -0.3],
      ] as number[][]
    ).forEach(([a, L, W, n, x], i) => ng.push(dat(canhVoan(L, W, 0, 0.55, 0.3, 7.1 + i * 0.61, 0.38), a, n, x, 0.06)));
    for (let i = 0; i < 5; i++)
      tr.push(dat(canhVoan(1.05, 0.46, -0.15, 0.45, 0.22, 14 + i * 0.5, 0.55, 0.72, 10, 9), (i * 2 * PI) / 5 + 0.3, 0.72, 0.25, 0.12));
    for (let i = 0; i < 4; i++) tr.push(dat(canhVoan(0.66, 0.36, 0.1, -0.75, 0.1, 19 + i * 0.4, 0.9, 0.6, 8, 8), (i * PI) / 2, 0.95, 0.2, 0.24));
    for (let i = 0; i < 3; i++) tr.push(dat(canhVoan(0.44, 0.26, 0.15, -1.1, 0.05, 23 + i * 0.4, 1, 0.55, 7, 7), (i * 2 * PI) / 3 + 0.5, 1.15, 0, 0.34));
    ng.push(
      daiVoan(
        [
          [0, 3.85, -3.4],
          [-0.15, 2.65, -3.05],
          [-0.75, 1.9, -2.5],
          [-1.6, 1.15, -1.9],
          [-2.55, 0.78, -1.2],
          [-3.1, 0.55, -0.5],
        ],
        0.22,
        0.62,
        2,
      ),
      daiVoan(
        [
          [0, 3.85, -3.4],
          [0.2, 2.65, -3.1],
          [0.85, 2, -2.7],
          [1.5, 1.05, -2.2],
          [2.1, 0.62, -1.5],
          [2.7, 0.45, -0.7],
        ],
        0.22,
        0.6,
        5,
      ),
    );
    this.them(ng, voan(0.3)).renderOrder = 1;
    this.them(tr, voan(0.5)).renderOrder = 2;
    const n = new Khoi();
    // đoá hoa treo bằng bốn sợi cước lên trần
    for (const [x, x1] of [
      [-1.5, -2.3],
      [-0.5, -0.8],
      [0.5, 0.8],
      [1.5, 2.3],
    ])
      n.ong([[x * 0.55, HV.y + 0.75, HV.z + 0.1], [(x + x1) / 2, (HV.y + 9.3) / 2, HV.z - 0.3], [x1, 8.62, HV.z - 0.6]], 0.004, { mau: '#f3dfd2', doan: 4, seg: 4 });
    n.cau(0.085, { mau: '#fffaf0', at: [HV.x, HV.y + 0.02, HV.z + 0.42] });
    for (let i = 0; i < 34; i++) {
      const a = i * 2.39996,
        r = 0.05 + 0.2 * Math.sqrt(i / 34),
        d: V3 = [Math.cos(a) * r * 1.5, Math.sin(a) * r * 1.5 + HV.y, HV.z + 0.77 - 0.35 * r];
      n.ong([[0, HV.y, HV.z + 0.2], [d[0] * 0.4, HV.y + (d[1] - HV.y) * 0.4, HV.z + 0.55], d], 0.004, { mau: '#e8c79a', doan: 4, seg: 4 });
      n.cau(0.021, { mau: '#fff8ec', at: d, seg: 8 });
    }
    this.them(n.luoi('mo')!, vatLieu({ side: T.FrontSide, emissive: '#fff0dc', emissiveIntensity: 0.35 }));
  }
  /** Cầu sáng, tia đèn, cánh hoa rơi, bụi sáng. */
  private sangKhac() {
    const ge = new T.SphereGeometry(1, 18, 12),
      m = phuToi(new T.MeshBasicMaterial({ color: '#ffe9cd' }), '', true),
      I = new T.InstancedMesh(ge, m, CAU.length),
      o = new T.Object3D();
    CAU.forEach(([x, y, z, r], i) => {
      o.position.set(x, y, z);
      o.scale.setScalar(r);
      o.updateMatrix();
      I.setMatrixAt(i, o.matrix);
      this.dsQuang.push({ x, y, z: z + SK_Z, r: r * 3.6, mau: '#ffbe85', k: 0.75 });
    });
    I.frustumCulled = false;
    this.g.add(I);
    this.bo.push(ge, m, I);
    const non = (r0: number, r1: number, h: number, mau: string) => {
      const g = new T.CylinderGeometry(r0, r1, h, 28, 1, true);
      g.translate(0, -h / 2, 0);
      const q = new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: T.DoubleSide,
        blending: T.AdditiveBlending,
        forceSinglePass: true,
        uniforms: { k: { value: 0 }, mau: { value: new T.Color(mau) } },
        vertexShader:
          'varying float a; varying vec3 n, w; void main(){ a = uv.y; vec4 q = modelViewMatrix * vec4(position, 1.); n = normalize(normalMatrix * normal); w = normalize(-q.xyz); gl_Position = projectionMatrix * q; }',
        fragmentShader:
          'varying float a; varying vec3 n, w; uniform float k; uniform vec3 mau; void main(){ float f = abs(dot(normalize(n), normalize(w))); gl_FragColor = vec4(mau * pow(f, 2.2) * (.18 + .82 * a * a) * k, 1.); }',
      });
      this.bo.push(g, q);
      return new T.Mesh(g, q);
    };
    const nhin = new T.Vector3();
    for (const s of [-1, 1])
      [
        [2.2, 6],
        [4.6, 4],
        [6.6, 1],
      ].forEach(([x, z], i) => {
        const c = non(0.05, 0.75, 7, '#9cc4ff');
        c.position.set(s * x, 8.4, z);
        c.quaternion.setFromUnitVectors(new T.Vector3(0, -1, 0), nhin.set(s * (-1.5 + i * 0.6), -5 + 0.3 * i, -3).normalize());
        c.renderOrder = 3;
        this.g.add(c);
        this.tia.push({ o: c, k: 0.16, toi: false });
      });
    this.chieu = non(0.12, 1.25, 8.6, '#cfe0ff');
    this.chieu.renderOrder = 3;
    this.canh.add(this.chieu);
    const hg = canhXuoi(0.04),
      hm = phuToi(new T.MeshLambertMaterial({ color: '#f9bcc6', side: T.DoubleSide, emissive: '#c96a7a', emissiveIntensity: 0.25 }), 'vec3(.2)');
    this.hoaRoi = new T.InstancedMesh(hg, hm, 90);
    this.hoaRoi.frustumCulled = false;
    this.hoaRoi.visible = false;
    this.g.add(this.hoaRoi);
    this.bo.push(hg, hm, this.hoaRoi);
    const g = ngau(6);
    for (let i = 0; i < 90; i++) this.roi.push({ x: (g() - 0.5) * 7, y: 0.3 + g() * 7, z: -2 + g() * 9, p: g() * 9 });
    {
      const g2 = canhXuoi(0.045),
        m2 = vatLieu({ vertexColors: false, color: '#fff' }),
        n = 170,
        P = new T.InstancedMesh(g2, m2, n),
        r = ngau(44),
        c = new T.Color(),
        BANG = ['#f7b6c2', '#fbd9dc', '#f3a2b4', '#fff1ea'];
      for (let i = 0; i < n; i++) {
        const tren = i % 5 < 2,
          a = r() * 6.28,
          d = 3.2 * Math.sqrt(r()),
          x = tren ? Math.sin(a) * d : (r() < 0.5 ? -1 : 1) * (0.55 + r() * 1.3),
          z = tren ? Math.cos(a) * d - 0.4 : 4.3 + r() * 9;
        if (z < -2.8) continue;
        o.position.set(x, tren ? 0.4 : 0.27 + Math.max(0, Math.abs(x) - 1.3) * 0.05, z);
        o.rotation.set(-PI / 2 + (r() - 0.5) * 0.5, (r() - 0.5) * 0.3, r() * 6.28);
        o.scale.setScalar(0.7 + r() * 0.6);
        o.updateMatrix();
        P.setMatrixAt(i, o.matrix);
        P.setColorAt(i, c.set(BANG[i % 4]));
      }
      P.frustumCulled = false;
      this.g.add(P);
      this.bo.push(g2, m2, P);
    }
    const N = 150,
      p = new Float32Array(N * 3),
      a = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      p.set([(g() - 0.5) * 13, 0.4 + g() * 6, -5 + g() * 17], i * 3);
      a[i] = g() * 6.28;
    }
    const bg = new T.BufferGeometry();
    bg.setAttribute('position', new T.BufferAttribute(p, 3));
    bg.setAttribute('a', new T.BufferAttribute(a, 1));
    const bm = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: { t: uK.gioS, sang: uK.sang, co: { value: 800 } },
      vertexShader:
        'attribute float a; uniform float t, co; varying float k; void main(){ vec3 q = position; q.x += sin(t*.3 + a)*.4; q.y += sin(t*.22 + a*2.)*.35; k = .5 + .5*sin(t*1.3 + a*5.); vec4 m = modelViewMatrix * vec4(q,1.); gl_PointSize = co * .035 / max(.6, -m.z); gl_Position = projectionMatrix * m; }',
      fragmentShader:
        'varying float k; uniform float sang; void main(){ float r = length(gl_PointCoord - .5)*2.; if (r > 1.) discard; gl_FragColor = vec4(vec3(1.,.82,.6) * (1.-r)*(1.-r) * k * mix(.55, .8, sang), 1.); }',
    });
    this.bui = new T.Points(bg, bm);
    this.bui.frustumCulled = false;
    this.bui.renderOrder = 4;
    this.g.add(this.bui);
    this.bo.push(bg, bm);
  }

  /** Mỗi khung hình: vị trí nhân vật quyết định lúc nào sáng. */
  cap(dt: number, t: number, vt: T.Vector3, yaw: number, caoMan: number, may: T.Vector3) {
    const z = vt.z - SK_Z;
    if (!this.bat && z < 4) this.bat = true;
    if (this.bat && this.sang < 1) this.sang = Math.min(1, this.sang + dt / 2.6);
    const s = muot(this.sang, 0, 1);
    uK.sang.value = this.sang;
    uK.chan.value.copy(vt);
    uK.gioS.value = t;
    const hx = Math.sin(yaw),
      hz = Math.cos(yaw);
    this.nang.position.set(vt.x + tron(hx * 2.2 + 1.6, -2.2, s), vt.y + tron(6.4, 7, s), vt.z + tron(hz * 2.2 + 0.6, 5.2, s));
    this.nang.target.position.copy(vt);
    this.nang.color.set('#e6ecff').lerp(TAM.set('#fff5ec'), s);
    this.nang.intensity = tron(2.5, 2.45, s);
    this.tren.intensity = tron(0.62, 1.42, s);
    this.hat.intensity = tron(0.5, 0.5, s);
    this.hat.position.set(vt.x + hx * 5 + hz * 2, vt.y + 3, vt.z + hz * 5 - hx * 2);
    this.hat.target.position.copy(vt);
    this.canh.environmentIntensity = tron(0.1, 0.3, s);
    (this.canh.background as T.Color).set('#1b1016').lerp(TAM.set('#6b4a4c'), s);
    const f = this.canh.fog as T.Fog;
    f.color.copy(this.canh.background as T.Color).lerp(TAM.set('#f0cfc6'), s * 0.55);
    f.near = tron(9, 16, s);
    f.far = tron(34, 70, s);
    this.den[0].position.set(-1.9, 1.5, z > 3 ? SK_Z + Math.round((z - 1) / 3) * 3 : SK_Z - 0.5);
    this.den[1].position.set(1.9, 1.5, this.den[0].position.z);
    this.den[2].position.set(0, 3.9, SK_Z - 2.2);
    this.den[0].intensity = this.den[1].intensity = tron(1.7, 1.2, s);
    this.den[2].intensity = tron(1.2, 5, s);
    this.tia.forEach((q, i) => {
      (q.o.material as T.ShaderMaterial).uniforms.k.value = q.k * (0.8 + 0.2 * Math.sin(t * 0.5 + i * 1.7)) * tron(1, 0.55, s);
    });
    this.chieu.position.set(vt.x + hx * 1.1 + 1.2, vt.y + 8.2, vt.z - 1.6);
    this.chieu.quaternion.setFromUnitVectors(XUONG, TV.copy(vt).sub(this.chieu.position).normalize());
    (this.chieu.material as T.ShaderMaterial).uniforms.k.value = 0.34 * (1 - s);
    this.chieu.visible = s < 0.99;
    if (this.sang > 0.3) {
      this.hoaRoi.visible = true;
      this.roi.forEach((c, i) => {
        c.y -= dt * 0.42;
        c.x += dt * 0.2 * Math.sin(t * 0.9 + c.p);
        if (c.y < 0.25) {
          c.y = 6.5 + Math.random() * 1.5;
          c.x = (Math.random() - 0.5) * 7;
          c.z = -2 + Math.random() * 9;
        }
        O3.position.set(c.x, c.y, c.z);
        O3.rotation.set(t * 1.6 + c.p, c.p, t * 1.1);
        O3.scale.setScalar(muot(this.sang, 0.3, 0.9) * muot(Math.hypot(c.x - may.x, c.y - may.y, c.z + SK_Z - may.z), 1.6, 3));
        O3.updateMatrix();
        this.hoaRoi.setMatrixAt(i, O3.matrix);
      });
      this.hoaRoi.instanceMatrix.needsUpdate = true;
    }
    this.doi?.cap(dt, vt, this.sang);
    if (!this.quang.luoi.count) this.quang.dat(this.dsQuang);
    this.quang.luc.value = tron(0.95, 0.72, s) * (0.96 + 0.04 * Math.sin(t * 7));
    ((this.bui.material as T.ShaderMaterial).uniforms.co as { value: number }).value = caoMan;
  }
  huy() {
    this.doi?.huy();
    for (const b of this.bo) b.dispose();
    this.nang.shadow.map?.dispose();
    this.quang.luoi.geometry.dispose();
    (this.quang.luoi.material as T.Material).dispose();
    this.quang.luoi.dispose();
    this.canh.clear();
  }
}
const TAM = new T.Color(),
  XUONG = new T.Vector3(0, -1, 0),
  TV = new T.Vector3(),
  O3 = new T.Object3D();
