// Khu vườn và cảnh xung quanh: mặt đất, lối đá, hàng rào, cây, cỏ, hoa, đồi, mây.
import * as T from 'three';
import { bong, Khoi, ngau, nhieu, phien, tron, type V2, type V3 } from './khoi';
import { chatLieu, haiMat, layGio, vienMem } from './chat-lieu';
import { bonHoa, leoHong, no } from './nha';
import { canhLa, hoaNho } from './do';
import { bongHoa, chumLa, hoaDep, phuTan, type Khom } from './la-cay';
import { anhNen, traiNen, type VetToi } from './nen-dat';

const nua = Math.PI / 2;
export const RAO = { x0: -10.5, x1: 10.5, z0: -6.5, z1: 13 };
/** Hai chậu hoa hai bên bậc thềm. */
export const CHAU = { x: 1.35, r: 1.05, z: 4.62 };
export const CONG = { x: 0.4, w: 1.7 };
/** Lối đi: từ hiên nhà ra cổng rồi về phía phố. */
export const LOI: V2[] = [
  [1.35, 4.2],
  [1.4, 5.4],
  [0.7, 7.2],
  [-0.1, 9.2],
  [0.1, 11.2],
  [0.4, 13],
  [0.7, 15.2],
  [2.2, 18.5],
  [5.2, 21.5],
  [9.5, 24],
  [15, 26],
  [24, 28],
];
const loiCong = new T.CatmullRomCurve3(LOI.map(([x, z]) => new T.Vector3(x, 0, z)));
const mauLoi = loiCong.getSpacedPoints(160);
export function xaLoi(x: number, z: number): number {
  let d = 1e9;
  for (const p of mauLoi) {
    const q = (p.x - x) ** 2 + (p.z - z) ** 2;
    if (q < d) d = q;
  }
  return Math.sqrt(d);
}
/** Tâm nền tiệm hoa. */
export const TIEM = { x: 12.5, z: 21.1 };
export const CAY_HOA: V2 = [6.3, 7.1],
  LUONG = { x: -5.6, z: 8.1, w: 5.4, d: 4.4 };

/** Cao độ mặt đất. */
export function caoDat(x: number, z: number): number {
  const dx = Math.max(RAO.x0 - 1 - x, 0, x - RAO.x1 - 1),
    dz = Math.max(RAO.z0 - 1 - z, 0, z - RAO.z1 - 1),
    d = Math.hypot(dx, dz);
  if (!d)
    return (nhieu(x * 0.35, z * 0.35) - 0.5) * 0.05 * Math.min(1, Math.max(0, Math.hypot(Math.max(0, Math.abs(x) - 4), Math.max(0, Math.abs(z - 1) - 4)) / 2));
  const l = xaLoi(x, z),
    pha = Math.min(1, Math.max(0, (l - 1.2) / 4));
  const doi = Math.min(1, d / 26);
  const bangP = T.MathUtils.smoothstep(Math.hypot(Math.max(0, Math.abs(x - TIEM.x) - 4.4), Math.max(0, Math.abs(z - TIEM.z - 0.6) - 3.4)), 0.2, 3.5);
  return (
    (nhieu(x * 0.06 + 9, z * 0.06) * 3.4 * doi + (nhieu(x * 0.16, z * 0.16 + 4) - 0.5) * 0.5 * Math.min(1, d / 5) + Math.max(0, d - 14) * 0.1) * pha * bangP -
    0.035 * (1 - bangP) +
    (nhieu(x * 0.35, z * 0.35) - 0.5) * 0.05
  );
}
let nenMoi = false;
const trongNen = (x: number, z: number, le = 0) =>
  (nenMoi && Math.abs(x) < 3.5 + le && z > 0 && z < 4.12 + le) ||
  (Math.abs(x - TIEM.x) < 5.2 + le && z > TIEM.z - 2.9 - le && z < TIEM.z + 4 + le) ||
  (Math.abs(x) < 3.6 + le && Math.abs(z) < 3 + le) ||
  (x > -8.3 - le && x < 8.7 + le && z > -3 - le && z < 2.15 + le) ||
  (Math.abs(x - 1.35) < 1.35 + le && z > 0 && z < 4.5 + le);
const trongLuong = (x: number, z: number, le = 0) => Math.abs(x - LUONG.x) < LUONG.w / 2 + le && Math.abs(z - LUONG.z) < LUONG.d / 2 + le;

const XANH = ['#86b35f', '#9cc56d', '#74a457'],
  CAT = '#e8cfa2';
export const mauCo = (x: number, z: number) => {
  const a = nhieu(x * 0.22, z * 0.22),
    b = nhieu(x * 0.9 + 5, z * 0.9);
  return new T.Color(XANH[0])
    .lerp(new T.Color(XANH[1]), a)
    .lerp(new T.Color(XANH[2]), b * 0.5)
    .lerp(new T.Color('#c3cf74'), Math.max(0, nhieu(x * 0.13 + 30, z * 0.13) - 0.6) * 1.1);
};

/** `kem`: rào, cổng, hòm thư, đá lát, viền luống lấy từ mô hình sân kem gỗ sồi (nha-moi.ts), ở đây chỉ còn đất và cây. */
export function dungVuon(moi = false, kem = false) {
  nenMoi = moi;
  if (kem) Object.assign(CHAU, { x: 1.1, r: 2.3, z: 4.75 });
  const goc = new T.Group();
  goc.name = 'vuon';
  const toi: VetToi[] = [],
    khomCay: Khom[] = [],
    khomBui: Khom[] = [];
  const chan = (x: number, z: number, r: number, mem = 0.16, dam = 0.5) => toi.push({ x, z, r, mem, dam }),
    hopToi = (x: number, z: number, r: number, d: number, goc = 0, mem = 0.2, dam = 0.45) => toi.push({ x, z, r, d, goc, mem, dam });
  // ---------- Mặt đất: lưới dày ở gần, thưa ở xa ----------
  let dat: T.Mesh;
  {
    const N = 118,
      p: number[] = [],
      c: number[] = [],
      ix: number[] = [],
      uv: number[] = [],
      truc = (i: number, tam: number) => {
        const t = (i / N) * 2 - 1;
        return tam + Math.sign(t) * (Math.abs(t) * 22 + Math.pow(Math.abs(t), 4) * 70);
      };
    const q = new T.Color(),
      cat = new T.Color(CAT),
      mauDat = new T.Color('#a97c58');
    for (let j = 0; j <= N; j++)
      for (let i = 0; i <= N; i++) {
        const x = truc(i, 0),
          z = truc(j, 6),
          y = caoDat(x, z);
        p.push(x, y, z);
        uv.push(x * 0.35, z * 0.35);
        q.copy(mauCo(x, z));
        const l = xaLoi(x, z) + (nhieu(x * 2, z * 2) - 0.5) * 0.35,
          t = 1 - T.MathUtils.smoothstep(l, 0.5, 0.95);
        q.lerp(cat, t * 0.95);
        if (trongLuong(x, z, 0.1)) q.lerp(mauDat, 0.85);
        if (trongNen(x, z, 0.35)) q.multiplyScalar(0.82);
        const xa = Math.hypot(x, z - 6);
        q.lerp(new T.Color('#a9cbb0'), T.MathUtils.smoothstep(xa, 35, 85) * 0.55);
        c.push(q.r, q.g, q.b);
      }
    for (let j = 0; j < N; j++)
      for (let i = 0; i < N; i++) {
        const a = j * (N + 1) + i,
          b = a + N + 1;
        ix.push(a, b, a + 1, b, b + 1, a + 1);
      }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.setIndex(ix);
    g.computeVertexNormals();
    dat = new T.Mesh(g, chatLieu('vua').clone());
    dat.receiveShadow = true;
    dat.name = 'dat';
    goc.add(dat);
  }

  // ---------- Lối đá ----------
  if (!kem) {
    const k = new Khoi(),
      r = ngau(14),
      L = loiCong.getLength();
    let s = 0.1;
    while (s < L - 0.3) {
      const p = loiCong.getPointAt(s / L),
        t = loiCong.getTangentAt(s / L),
        xa = s > 14;
      const n = r() < 0.55 ? 2 : 3;
      let rong = -0.52;
      for (let i = 0; i < n; i++) {
        const w = (1.04 / n) * (0.86 + r() * 0.22),
          at = rong + w / 2,
          x = p.x - t.z * at,
          z = p.z + t.x * at;
        const R = w * 0.47,
          f: V2[] = [];
        const m = 9;
        for (let j = 0; j < m; j++) {
          const a = (j / m) * nua * 4;
          const q = R * (0.86 + r() * 0.24);
          f.push([Math.cos(a) * q, Math.sin(a) * q * 0.82]);
        }
        const sh = new T.Shape(new T.SplineCurve([...f, f[0]].map(([a, b]) => new T.Vector2(a, b))).getPoints(xa ? 18 : 24));
        k.tam(sh, 0.06, {
          at: [x, caoDat(x, z) - 0.032 + r() * 0.01, z],
          xoay: [-nua, Math.atan2(t.x, t.z), 0],
          mau: tron(tron('#e9d9c3', '#c9b29b', r()), '#dfb7a0', r() * 0.35),
          vl: 'vua',
          vat: 0.016,
        });
        chan(x, z, R * 0.86, 0.085, xa ? 0.5 : 0.62);
        rong += w + 0.02;
      }
      s += 0.42 + r() * 0.05;
    }
    const loi = k.ra({ do: false });
    for (const o of loi.children) o.userData.trang = 'loi';
    goc.add(loi);
  }

  // ---------- Hàng rào trắng, cổng vòm hồng leo ----------
  if (!kem) {
    const cot: { x: number; z: number; a: number }[] = [],
      buoc = 0.235;
    const canh = (x0: number, z0: number, x1: number, z1: number) => {
      const L = Math.hypot(x1 - x0, z1 - z0),
        n = Math.round(L / buoc),
        a = Math.atan2(x1 - x0, z1 - z0) + nua;
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n;
        cot.push({ x: x0 + (x1 - x0) * t, z: z0 + (z1 - z0) * t, a });
      }
      hopToi((x0 + x1) / 2, (z0 + z1) / 2, Math.abs(x1 - x0) / 2, Math.abs(z1 - z0) / 2, 0, 0.2, 0.42);
    };
    const { x0, x1, z0, z1 } = RAO,
      g0 = CONG.x - CONG.w / 2,
      g1 = CONG.x + CONG.w / 2;
    canh(x0, z0, x1, z0);
    canh(x1, z0, x1, z1);
    canh(x0, z1, x0, z0);
    canh(x0, z1, g0, z1);
    canh(g1, z1, x1, z1);
    const s = new T.Shape();
    s.moveTo(-0.052, 0);
    s.lineTo(0.052, 0);
    s.lineTo(0.052, 0.74);
    s.bezierCurveTo(0.052, 0.8, 0.02, 0.84, 0, 0.88);
    s.bezierCurveTo(-0.02, 0.84, -0.052, 0.8, -0.052, 0.74);
    s.closePath();
    const pk = new Khoi();
    pk.tam(s, 0.035, { vat: 0.01, cong: 5, mau: '#fffaf2', toi: 0.22 });
    const im = new T.InstancedMesh(pk.luoi('mo')!, chatLieu('mo'), cot.length),
      m = new T.Matrix4();
    cot.forEach((c, i) => {
      m.makeRotationY(c.a);
      m.setPosition(c.x, caoDat(c.x, c.z) + 0.02, c.z);
      im.setMatrixAt(i, m);
    });
    im.castShadow = im.receiveShadow = true;
    im.userData.trang = 'rao';
    goc.add(im);
    const k = new Khoi();
    const ray = (a0: number, b0: number, a1: number, b1: number) => {
      const L = Math.hypot(a1 - a0, b1 - b0),
        a = Math.atan2(a1 - a0, b1 - b0);
      for (const y of [0.26, 0.62])
        k.nhom({ at: [(a0 + a1) / 2, y, (b0 + b1) / 2], xoay: [0, a, 0] }, () => k.hop(0.035, 0.07, L, { at: [-0.03, 0, 0], mau: '#fffaf2', bo: 0.01 }));
      const n = Math.max(1, Math.round(L / 2.6));
      for (let i = 0; i <= n; i++) {
        const x = a0 + ((a1 - a0) * i) / n,
          z = b0 + ((b1 - b0) * i) / n;
        k.hop(0.13, 1.0, 0.13, { at: [x, 0.5, z], mau: '#fffaf2', bo: 0.02, toi: 0.2 });
        k.hop(0.17, 0.04, 0.17, { at: [x, 1.01, z], mau: '#fffaf2', bo: 0.012 });
        k.cau(0.06, { at: [x, 1.08, z], mau: '#fffaf2', seg: 12 });
        chan(x, z, 0.07, 0.2, 0.5);
      }
    };
    ray(x0, z0, x1, z0);
    ray(x1, z0, x1, z1);
    ray(x0, z1, x0, z0);
    ray(x0, z1, g0, z1);
    ray(g1, z1, x1, z1);
    // cổng vòm
    const vom = (z: number): V3[] => [
      [g0, 0, z],
      [g0, 1.5, z],
      [g0 + 0.16, 2.05, z],
      [CONG.x, 2.42, z],
      [g1 - 0.16, 2.05, z],
      [g1, 1.5, z],
      [g1, 0, z],
    ];
    for (const z of [z1 - 0.3, z1 + 0.3]) k.ong(vom(z), 0.04, { mau: '#fffaf2', doan: 44, seg: 10 });
    {
      const c = new T.CatmullRomCurve3(
        vom(0).map((p) => new T.Vector3(...p)),
        false,
        'centripetal',
      );
      for (let i = 1; i < 26; i++) {
        const p = c.getPointAt(i / 26);
        k.ong(
          [
            [p.x, p.y, z1 - 0.3],
            [p.x, p.y, z1 + 0.3],
          ],
          0.016,
          { mau: '#fffaf2', doan: 1, seg: 6 },
        );
      }
    }
    leoHong(
      k,
      [
        [g0 - 0.02, 0, z1 + 0.32],
        [g0 - 0.05, 1.2, z1 + 0.34],
        [g0 + 0.12, 2.0, z1 + 0.34],
        [CONG.x, 2.45, z1 + 0.34],
        [g1 - 0.14, 2.02, z1 + 0.34],
        [g1 + 0.05, 1.2, z1 + 0.34],
        [g1 + 0.02, 0, z1 + 0.32],
      ],
      21,
      0.8,
    );
    leoHong(
      k,
      [
        [g0, 0.1, z1 - 0.3],
        [g0 - 0.06, 1.3, z1 - 0.32],
        [g0 + 0.16, 2.1, z1 - 0.1],
        [CONG.x, 2.5, z1],
        [g1 - 0.16, 2.1, z1 - 0.1],
        [g1 + 0.06, 1.3, z1 - 0.3],
        [g1, 0.1, z1 - 0.3],
      ],
      23,
      0.8,
    );
    for (const s of [-1, 1])
      k.nhom({ at: [s < 0 ? g0 + 0.04 : g1 - 0.04, 0, z1], xoay: [0, s < 0 ? -2.0 : 2.0, 0] }, () => {
        const q = s < 0 ? 1 : -1;
        for (let i = 0; i < 6; i++) {
          const x = q * (0.07 + i * 0.135),
            h = 0.78 + 0.14 * Math.sin(((i + 0.5) / 6) * nua);
          k.hop(0.085, h, 0.03, { at: [x, 0.1 + h / 2, 0], mau: '#fffaf2', bo: 0.014, toi: 0.15 });
        }
        for (const y of [0.3, 0.66]) k.hop(0.8, 0.06, 0.03, { at: [q * 0.4, y, -0.025], mau: '#fffaf2', bo: 0.01 });
      });
    for (const x of [g0, g1]) for (const z of [z1 - 0.3, z1 + 0.3]) chan(x, z, 0.05, 0.2, 0.6);
    chan(g1 + 0.55, z1 + 0.42, 0.05, 0.18, 0.6);
    // hòm thư
    k.nhom({ at: [g1 + 0.55, 0, z1 + 0.42], xoay: [0, 0.25, 0] }, () => {
      k.hop(0.08, 0.98, 0.08, { at: [0, 0.49, 0], mau: '#fffaf2', bo: 0.015 });
      k.nhom({ at: [0, 1.08, 0] }, () => {
        k.hop(0.24, 0.2, 0.4, { mau: '#d9697e', bo: 0.03, vl: 'bong' });
        k.them(new T.CylinderGeometry(0.119, 0.119, 0.4, 32), { at: [0, 0.09, 0], xoay: [Math.PI / 2, 0, 0], mau: '#d9697e', vl: 'bong' });
        for (const z of [-0.2, 0.2]) k.them(new T.TorusGeometry(0.117, 0.008, 8, 32), { at: [0, 0.09, z], mau: '#e58c9b', vl: 'bong' });
        /* cửa trước: vòm kem, tay nắm trái tim */ k.them(new T.CylinderGeometry(0.094, 0.094, 0.012, 32), {
          at: [0, 0.09, 0.204],
          xoay: [Math.PI / 2, 0, 0],
          mau: '#fffaf2',
        });
        k.hop(0.188, 0.13, 0.012, { at: [0, 0.025, 0.204], mau: '#fffaf2', bo: 0.004 });
        k.hop(0.12, 0.012, 0.006, { at: [0, 0.1, 0.212], mau: '#b9707a', bo: 0.002 });
        k.cau(0.026, { at: [0, 0.025, 0.214], mau: '#d9697e', co: [1, 1, 0.4], seg: 14, vl: 'bong' });
        k.hop(0.015, 0.16, 0.05, { at: [0.13, 0.12, 0.02], mau: '#e9b24f', bo: 0.006 });
      });
      canhLa(
        k,
        [
          [0.04, 0, 0.04],
          [0.08, 0.4, 0.06],
          [0.03, 0.8, 0.07],
        ],
        '#7ba36c',
        12,
        0.06,
      );
    });
    const rao = k.ra();
    for (const o of rao.children) if (o.name === 'mo') o.userData.trang = 'rao';
    goc.add(rao);
  }

  // ---------- Bồn, luống, ghế, đèn ----------
  {
    const k = new Khoi(),
      r = ngau(66);
    if (moi) hopToi(0, 3.45, 3.5, 0.66, 0, 0.3, 0.5);
    else {
      k.nhom({ at: [-1.35, 0, 3.36] }, () => {
        bonDat(k, 3.6, 0.8, r);
      });
      hopToi(-1.35, 3.36, 1.8, 0.4, 0, 0.28, 0.5);
    }
    hopToi(0, 0, 3.42, 2.82, 0, 0.55, 0.5);
    hopToi(0.2, -0.42, 8.2, 2.3, 0, 0.55, 0.5);
    hopToi(LUONG.x, LUONG.z, LUONG.w / 2 + 0.05, LUONG.d / 2 + 0.05, 0, 0.22, 0.5);
    // luống trồng, viền gạch
    {
      const { x, z, w, d } = LUONG;
      const vien = (cx: number, cz: number, dai: number, doc: boolean) => {
        const n = Math.round(dai / 0.27);
        for (let i = 0; i < n; i++) {
          const q = -dai / 2 + ((i + 0.5) * dai) / n;
          k.nhom({ at: [cx + (doc ? 0 : q), 0.05, cz + (doc ? q : 0)], xoay: [0, doc ? nua : 0, 0] }, () =>
            k.hop(dai / n - 0.014, 0.15, 0.11, { mau: tron('#d98d6d', '#b8674f', r()), vl: 'vua', bo: 0.022, toi: 0.25 }),
          );
        }
      };
      if (!kem) {
        vien(x, z - d / 2, w, false);
        vien(x, z + d / 2, w, false);
        vien(x - w / 2, z, d, true);
        vien(x + w / 2, z, d, true);
      }
      for (let i = 0; i < 6; i++) {
        const zz = z - d / 2 + 0.4 + i * 0.72;
        k.ong(
          [
            [x - w / 2 + 0.22, 0, zz],
            [x, 0, zz],
            [x + w / 2 - 0.22, 0, zz],
          ],
          0.25,
          { mau: '#6b4531', mauTren: '#946548', vl: 'vua', seg: 12, doan: 18, co: [1, 0.27, 1], at: [0, 0.01, 0] },
        );
        for (let q = 0; q < 34; q++) {
          const xx = x - w / 2 + 0.3 + r() * (w - 0.6),
            R = 0.018 + r() * r() * 0.05;
          k.them(bong(R, q + i * 40, 0.3, 0, 0.8), { at: [xx, 0.05 + r() * 0.012, zz + (r() - 0.5) * 0.3], mau: tron('#6d4630', '#a87855', r()), vl: 'vua' });
        }
      }
    }
    // ghế dài dưới gốc cây
    hopToi(CAY_HOA[0] - 1.9, CAY_HOA[1] + 0.9, 0.62, 0.2, -0.55, 0.4, 0.42);
    for (const a of [-0.62, 0.62])
      for (const b of [0.22, -0.24])
        chan(CAY_HOA[0] - 1.9 + a * Math.cos(0.55) - b * Math.sin(0.55), CAY_HOA[1] + 0.9 + a * Math.sin(0.55) + b * Math.cos(0.55), 0.02, 0.1, 0.6);
    k.nhom({ at: [CAY_HOA[0] - 1.9, 0, CAY_HOA[1] + 0.9], xoay: [0, -0.55, 0] }, () => {
      for (const s of [-1, 1]) {
        k.ong(
          [
            [s * 0.62, 0, 0.22],
            [s * 0.62, 0.22, 0.2],
            [s * 0.62, 0.42, 0.22],
          ],
          0.024,
          { mau: '#fffaf2' },
        );
        k.ong(
          [
            [s * 0.62, 0, -0.24],
            [s * 0.62, 0.42, -0.18],
            [s * 0.62, 0.92, -0.27],
          ],
          0.024,
          { mau: '#fffaf2' },
        );
        k.ong(
          [
            [s * 0.62, 0.42, 0.22],
            [s * 0.62, 0.64, 0.24],
            [s * 0.62, 0.66, 0.05],
            [s * 0.62, 0.62, -0.2],
          ],
          0.02,
          { mau: '#fffaf2' },
        );
      }
      for (let i = 0; i < 4; i++) k.hop(1.36, 0.028, 0.09, { at: [0, 0.44, 0.19 - i * 0.105], mau: '#c98f63', vl: 'go', bo: 0.01 });
      for (let i = 0; i < 3; i++)
        k.hop(1.36, 0.085, 0.026, { at: [0, 0.58 + i * 0.125, -0.205 - i * 0.018], xoay: [-0.12, 0, 0], mau: '#c98f63', vl: 'go', bo: 0.01 });
      k.goi(0.34, 0.13, 0.32, { at: [-0.42, 0.6, -0.06], xoay: [1.35, 0, 0.1], mau: '#e9a59a', vl: 'vai', phong: 0.7 });
    });
    // bóng chân xích đu
    for (const a of [-0.94, 0.94]) for (const b of [-0.5, 0.5]) chan(6.4 + a, 9.9 + b, 0.06, 0.2, 0.6);
    hopToi(6.4, 9.9, 0.72, 0.2, 0, 0.5, 0.3);
    // đèn vườn
    if (!moi)
      for (const [x, z] of [
        [2.55, 5.6],
        [-1.35, 9.6],
        [1.75, 11.4],
      ] as V2[]) {
        denVuon(k, x, z);
        chan(x, z, 0.08, 0.22, 0.62);
      }
    // chậu hoa hai bên bậc
    for (const s of [-1, 1])
      k.nhom({ at: [CHAU.x + s * CHAU.r, 0, CHAU.z] }, () => {
        chan(CHAU.x + s * CHAU.r, CHAU.z, 0.13, 0.22, 0.6);
        k.tien(
          [
            [0, 0],
            [0.13, 0],
            [0.2, 0.24],
            [0.225, 0.25],
            [0.225, 0.3],
            [0.19, 0.3],
            [0.18, 0.27],
            [0, 0.27],
          ],
          { mau: '#cf7f5e', vl: 'vua', toi: 0.2, seg: 22 },
        );
        bonTron(k, 0.2, 0.28, 40 + s);
      });
    goc.add(k.ra());
  }

  // ---------- Cây ----------
  goc.add(cayHoa(CAY_HOA[0], CAY_HOA[1], 1));
  if (!moi) {
    const k = new Khoi();
    for (const [x, z, s, h] of [
      [-9.2, 4.7, 1.05, 3],
      [-8.6, -5.0, 1.2, 8],
      [9.0, -5.0, 1.15, 5],
      [9, 11.4, 0.9, 12],
      [-9, 12, 0.85, 14],
    ] as const) {
      cayTron(k, x, z, s, h, khomCay);
      chan(x, z, 0.16 * s, 0.6, 0.6);
    }
    for (const [x, z, h] of [
      [4.5, 2.75, 1],
      [8.15, 2.7, 2],
      [2.2, -3.7, 3],
      [-4.45, 2.75, 4],
      [-7.8, 2.7, 5],
    ] as const) {
      bui(k, x, z, h, khomBui);
      chan(x, z, 0.42, 0.4, 0.6);
    }
    goc.add(k.ra());
    chan(CAY_HOA[0], CAY_HOA[1], 0.3, 0.7, 0.62);
    for (let i = 0; i < khomCay.length; i += 6) {
      const la = phuTan(khomCay.slice(i, i + 6), chumLa(0.205, 0.125), 48, ['#5b9a52', '#67a557', '#4f8d50'], ['#a9d470', '#bfe083', '#94c866'], 311 + i, {
        co: [0.75, 1.35],
      });
      la.name = 'la-cay';
      goc.add(la);
    }
    const lb = phuTan(khomBui, chumLa(0.125, 0.078), 95, ['#5b9a52', '#67a557'], ['#a5d070', '#badd86'], 313, { co: [0.75, 1.3], luc: 0.02 });
    lb.name = 'la-bui';
    goc.add(lb);
  }
  // rừng thông, cây xa
  {
    const g = thongHinh(),
      tr: T.Matrix4[] = [],
      mc: T.Color[] = [],
      r = ngau(91);
    let n = 0;
    while (tr.length < 170 && n++ < 4000) {
      const a = r() * nua * 4,
        R = 27 + r() * r() * 46,
        x = Math.cos(a) * R,
        z = 6 + Math.sin(a) * R;
      if (xaLoi(x, z) < 3.2 || xaSong(x, z) < 5) continue;
      const s = 0.7 + r() * 0.8;
      tr.push(
        new T.Matrix4().compose(
          new T.Vector3(x, caoDat(x, z) - 0.1, z),
          new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), r() * 7),
          new T.Vector3(s, s * (0.9 + r() * 0.4), s),
        ),
      );
      mc.push(new T.Color(tron('#7fb37c', '#b2d6ac', Math.min(1, (R - 24) / 40 + r() * 0.25))));
    }
    const im = new T.InstancedMesh(g, chatLieu('mo'), tr.length);
    tr.forEach((m, i) => {
      im.setMatrixAt(i, m);
      im.setColorAt(i, mc[i]);
    });
    im.name = 'thong';
    goc.add(im);
  }
  // đồi xa
  {
    const k = new Khoi(),
      r = ngau(33);
    for (let i = 0; i < 15; i++) {
      const a = (i / 15) * nua * 4 + r() * 0.2,
        R = 88 + r() * 14,
        w = 24 + r() * 16;
      const mo = Math.sin(a) > 0.1;
      /* chừa chỗ cho dãy núi của canh-xa.ts */ k.them(bong(1, i + 3, 0.12, 3), {
        at: [Math.cos(a) * R * (mo ? 1.2 : 1), mo ? -17 : -6, 6 + Math.sin(a) * R * (mo ? 1.2 : 1)],
        co: [w, 14 + r() * 14, w],
        mau: tron('#a9cdb4', '#c4dfd6', r()),
      });
    }
    const n = k.ra({ do: false, nhan: false });
    goc.add(n);
  }

  // ---------- Cỏ và hoa dại ----------
  goc.add(...coXanh(), ...hoaDai());
  {
    const m = dat!.material as T.MeshStandardMaterial;
    traiNen(m, anhNen({ co: mauCo, loi: xaLoi, dat: (x, z) => (trongLuong(x, z, -0.02) ? 1 : 0), toi }));
  }
  // hồng leo, bồn hoa, khối tán: đưa rất nhẹ cùng nhịp gió với lá
  {
    const m = layGio(vienMem(new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.6 }), 0.3, '#e9f5b0'), 0.0075);
    goc.traverse((o) => {
      if (o instanceof T.Mesh && !(o instanceof T.InstancedMesh) && o.name === 'la') o.material = m;
    });
  }
  return goc;
}

function bonDat(k: Khoi, w: number, d: number, r: () => number) {
  k.them(new T.BoxGeometry(w, 0.08, d), { at: [0, 0.03, 0], mau: '#8a5f45', vl: 'vua' });
  let q = -w / 2;
  while (q < w / 2) {
    const s = 0.13 + r() * 0.1;
    k.them(bong(s / 2, q * 9 + 50, 0.12, 1, 0.7), { at: [q + s / 2, 0.06, d / 2 + 0.02], mau: tron('#e3d3bf', '#bda893', r()), vl: 'vua' });
    q += s * 0.93;
  }
  const n = Math.round(w * 75);
  for (let i = 0; i < n; i++) {
    const x = (r() - 0.5) * w * 0.96,
      z = (r() - 0.5) * d * 0.85,
      cao = 0.12 + (z < 0 ? 0.16 : 0.02) + r() * 0.1;
    k.them(phien(cao * 1.2, 0.05, 0.8), { at: [x, 0.06, z], xoay: [0.1 + r() * 0.8, r() * 7, 0], mau: tron('#5b9060', '#a9cc82', r()), vl: 'la' });
  }
  for (let i = 0; i < w * 17; i++) {
    const x = (r() - 0.5) * w * 0.94,
      z = (r() - 0.5) * d * 0.8,
      y = 0.2 + (z < 0 ? 0.22 : 0.03) + r() * 0.09,
      m = ['#e2738a', '#fff4e6', '#f6c06a', '#f3b3ab', '#b9a0dc', '#fff4e6'][Math.floor(r() * 6)];
    k.ong(
      [
        [x, 0.05, z],
        [x, y, z],
      ],
      0.005,
      { mau: '#6f9160', doan: 1, seg: 4 },
    );
    hoaNho(k, 0.055 + r() * 0.02, m, { at: [x, y, z], xoay: [0.45 + r() * 0.5, r() - 0.5, 0], n: 5 + Math.floor(r() * 3) });
  }
}
function bonTron(k: Khoi, R: number, y: number, hat: number) {
  const r = ngau(hat);
  for (let i = 0; i < 40; i++) {
    const a = r() * 7,
      q = r() * R;
    k.them(phien(0.14 + r() * 0.1, 0.06, 0.9), {
      at: [Math.cos(a) * q * 0.7, y, Math.sin(a) * q * 0.7],
      xoay: [0.2 + (q / R) * 0.9, nua - a, 0],
      mau: tron('#5b9060', '#a9cc82', r()),
      vl: 'la',
    });
  }
  for (let i = 0; i < 17; i++) {
    const a = i * 2.4,
      q = R * Math.sqrt(i / 17) * 1.05;
    hoaNho(k, 0.055, ['#e2738a', '#fff4e6', '#f3b3ab'][i % 3], {
      at: [Math.cos(a) * q, y + 0.2 - q * 0.35, Math.sin(a) * q],
      xoay: [Math.sin(a) * q * 3, 0, -Math.cos(a) * q * 3],
    });
  }
}
/** Dòng sông ngoài hàng rào, uốn từ chân núi đá xuống đồng cỏ. */
export const SONG: [number, number][] = [
  [-74, 78],
  [-60, 66],
  [-47, 60],
  [-40, 50],
  [-28, 46],
  [-22, 38],
  [-27, 30],
  [-40, 26],
  [-56, 27],
];
export function xaSong(x: number, z: number) {
  let g = 1e9;
  for (let i = 0; i < SONG.length - 1; i++) {
    const [a, b] = SONG[i],
      [c, d] = SONG[i + 1],
      t = Math.min(1, Math.max(0, ((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2)));
    g = Math.min(g, Math.hypot(x - a - (c - a) * t, z - b - (d - b) * t));
  }
  return g;
}
export function denVuon(k: Khoi, x: number, z: number) {
  k.nhom({ at: [x, 0, z] }, () => {
    k.tien(
      [
        [0, 0],
        [0.09, 0],
        [0.1, 0.03],
        [0.05, 0.08],
        [0.03, 0.14],
        [0.028, 1.35],
        [0.05, 1.38],
        [0.05, 1.41],
        [0, 1.41],
      ],
      { mau: '#5f7a6c', seg: 14 },
    );
    k.cau(0.085, { at: [0, 1.53, 0], mau: '#ffdf9f', vl: 'den', seg: 14 });
    for (let i = 0; i < 4; i++) {
      const a = i * nua;
      k.ong(
        [
          [Math.cos(a) * 0.05, 1.41, Math.sin(a) * 0.05],
          [Math.cos(a) * 0.115, 1.54, Math.sin(a) * 0.115],
          [Math.cos(a) * 0.07, 1.66, Math.sin(a) * 0.07],
        ],
        0.008,
        { mau: '#5f7a6c', seg: 6 },
      );
    }
    k.tien(
      [
        [0.1, 1.65],
        [0.11, 1.665],
        [0.04, 1.73],
        [0.015, 1.75],
        [0.02, 1.78],
        [0, 1.8],
      ],
      { mau: '#5f7a6c', seg: 14 },
    );
    no(k, [0, 1.3, 0.035], 0.06, '#e58a8f');
  });
}

/** Cây hoa hồng nhạt: thân uốn, từng cụm bông có hoa nhỏ bám ngoài. */
export function cayHoa(x: number, z: number, s: number): T.Group {
  const g = new T.Group(),
    k = new Khoi(),
    r = ngau(77);
  g.name = 'cay-hoa';
  g.position.set(x, caoDat(x, z) - 0.03, z);
  g.scale.setScalar(s);
  const THAN = '#8d6148';
  const canh: [V3[], number][] = [
    [
      [
        [0, 0, 0],
        [0.06, 0.7, 0.02],
        [-0.06, 1.4, 0.05],
        [0.05, 2.1, 0],
      ],
      0.19,
    ],
    [
      [
        [-0.03, 1.3, 0.04],
        [-0.5, 1.9, 0.1],
        [-1.15, 2.35, 0.1],
      ],
      0.1,
    ],
    [
      [
        [0.03, 1.6, 0],
        [0.55, 2.1, -0.1],
        [1.1, 2.5, -0.15],
      ],
      0.1,
    ],
    [
      [
        [0.03, 1.9, 0],
        [0.1, 2.5, 0.3],
        [0.2, 2.95, 0.55],
      ],
      0.09,
    ],
    [
      [
        [0.03, 1.9, 0],
        [-0.15, 2.6, -0.3],
        [-0.3, 3.1, -0.5],
      ],
      0.08,
    ],
  ];
  for (const [p, R] of canh)
    k.ong(p, (t) => R * (1 - 0.55 * t) * (p[0][1] === 0 ? 1 + 0.55 * Math.pow(1 - t, 6) : 1), {
      mau: THAN,
      mauTren: tron(THAN, '#c79a7c', 0.5),
      vl: 'go',
      seg: 12,
      doan: 18,
    });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * nua * 4 + 0.3;
    k.ong(
      [
        [Math.cos(a) * 0.12, 0.2, Math.sin(a) * 0.12],
        [Math.cos(a) * 0.26, 0.05, Math.sin(a) * 0.26],
        [Math.cos(a) * 0.46, -0.03, Math.sin(a) * 0.46],
      ],
      (t) => 0.07 * (1 - t * 0.8),
      { mau: THAN, vl: 'go' },
    );
  }
  const cum: [number, number, number, number][] = [
    [0, 3.05, 0, 0.92],
    [-1.15, 2.55, 0.15, 0.72],
    [1.15, 2.7, -0.15, 0.75],
    [0.3, 3.1, 0.75, 0.68],
    [-0.35, 3.3, -0.65, 0.72],
    [-0.62, 3.35, 0.45, 0.6],
    [0.72, 3.4, -0.5, 0.6],
    [0.75, 2.6, 0.6, 0.5],
    [-0.7, 2.55, -0.55, 0.52],
    [0, 3.75, 0.05, 0.58],
  ];
  cum.forEach(([a, b, c, R], i) =>
    k.them(bong(R * 0.88, i + 1, 0.12, 3, 0.86), { at: [a, b, c], mau: tron('#e58ca0', '#ec9bab', r()), mauTren: '#fbc4cb', vl: 'la' }),
  );
  g.add(k.ra());
  // hoa nhỏ phủ ngoài từng cụm
  const khom = cum.map(([a, b, c, R]) => ({ x: a, y: b, z: c, R, det: 0.88 })),
    im = phuTan(khom, bongHoa(0.092), 100, ['#ee8ba0', '#f49fb0', '#f7b0bd'], ['#ffe3e6', '#fff4f0', '#ffcdd4', '#ffd9dd'], 78, {
      co: [0.75, 1.5],
      luc: 0.013,
      vien: '#ffe6e6',
    });
  const la = phuTan(khom, chumLa(0.13, 0.06), 5, ['#8fb56a'], ['#c3d98c', '#d9b08c'], 79, { co: [0.8, 1.2], luc: 0.013 });
  la.castShadow = true;
  g.add(im, la);
  return g;
}
function cayTron(k: Khoi, x: number, z: number, s: number, hat: number, khom: Khom[]) {
  const r = ngau(hat),
    y0 = caoDat(x, z) - 0.03;
  k.nhom({ at: [x, y0, z], co: s }, () => {
    k.ong(
      [
        [0, 0, 0],
        [0.04, 0.6, 0],
        [-0.03, 1.2, 0.02],
        [0.02, 1.7, 0],
      ],
      (t) => 0.13 * (1 - 0.4 * t) + 0.1 * Math.pow(1 - t, 7),
      { mau: '#9a6f51', mauTren: '#a87d5c', vl: 'go', seg: 10, doan: 14 },
    );
    for (const [p, q] of [
      [[-0.45, 1.8, 0.08], 0.06],
      [[0.46, 1.9, -0.04], 0.055],
      [[0.06, 1.85, 0.42], 0.05],
    ] as [V3, number][])
      k.ong([[0, 1.15, 0.02], [p[0] * 0.5, 1.5, p[2] * 0.5], p], q, { mau: '#9a6f51', vl: 'go', seg: 7, doan: 6 });
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * nua * 4 + hat;
      k.ong(
        [
          [Math.cos(a) * 0.09, 0.16, Math.sin(a) * 0.09],
          [Math.cos(a) * 0.2, 0.03, Math.sin(a) * 0.2],
          [Math.cos(a) * 0.34, -0.03, Math.sin(a) * 0.34],
        ],
        (t) => 0.05 * (1 - t * 0.8),
        { mau: '#9a6f51', vl: 'go', seg: 6, doan: 5 },
      );
    }
    for (const [a, b, c, R] of [
      [0, 2.35, 0, 0.85],
      [-0.6, 1.95, 0.1, 0.56],
      [0.62, 2.05, -0.05, 0.58],
      [0.1, 2.0, 0.55, 0.52],
      [-0.1, 2.05, -0.55, 0.55],
      [0, 2.95, 0, 0.55],
    ] as const) {
      k.them(bong(R * 0.95, hat + a * 9 + b, 0.1, 3, 0.9), { at: [a, b, c], mau: tron('#4f8c4e', '#5c9a52', r()), mauTren: '#8fc065', vl: 'la' });
      khom.push({ x: x + a * s, y: y0 + b * s, z: z + c * s, R: R * s, det: 0.9 });
    }
  });
}
function bui(k: Khoi, x: number, z: number, hat: number, khom: Khom[]) {
  const r = ngau(hat + 200);
  k.nhom({ at: [x, 0, z] }, () => {
    for (let i = 0; i < 4; i++) {
      const R = 0.3 + r() * 0.16,
        a = r() * 7,
        q = i ? 0.3 : 0,
        X = Math.cos(a) * q,
        Z = Math.sin(a) * q;
      khom.push({ x: x + X, y: R * 0.6, z: z + Z, R, det: 0.85 });
      k.them(bong(R * 0.95, hat * 5 + i, 0.1, 2, 0.85), { at: [X, R * 0.6, Z], mau: '#558f4e', mauTren: '#8cbf66', vl: 'la' });
      for (let j = 0; j < 9; j++) {
        const n = new T.Vector3(r() * 2 - 1, r() * 1.4 + 0.1, r() * 2 - 1).normalize(),
          R2 = R * 1.12;
        hoaNho(k, 0.055, hat % 2 ? '#f3b3ab' : '#fff4e6', {
          at: [X + n.x * R2, R * 0.6 + n.y * R2 * 0.87, Z + n.z * R2],
          xoay: [Math.atan2(n.z, n.y), 0, -Math.asin(n.x)],
        });
      }
    }
  });
}
/** Thông xa: bốn tầng lá xòe, mép gợn mềm. */
function thongHinh(): T.BufferGeometry {
  const k = new Khoi();
  k.tru(0.16, 0.8, { mau: '#b08a6c', seg: 7 });
  const M = 14;
  for (let i = 0; i < 4; i++) {
    const R = 1.08 - i * 0.22,
      p: number[] = [],
      c: number[] = [],
      ix: number[] = [];
    for (const [q, y, m, g] of [
      [0.05, 1.22, 1.08, 0],
      [0.42, 0.62, 1, 0.03],
      [0.84, 0.2, 0.95, 0.09],
      [1, 0.02, 0.84, 0.13],
      [0.5, 0.1, 0.58, 0],
    ] as const)
      for (let a = 0; a < M; a++) {
        const t = (a / M) * nua * 4 + i * 0.5,
          w = a % 2 ? 1 : -1;
        p.push(Math.cos(t) * R * (q + w * g * 0.6), y - w * g * 0.7, Math.sin(t) * R * (q + w * g * 0.6));
        const v = m + w * g * 0.5;
        c.push(v, v, v);
      }
    for (let j = 0; j < 4; j++)
      for (let a = 0; a < M; a++) {
        const b = (a + 1) % M,
          o = j * M,
          q = o + M;
        ix.push(o + a, o + b, q + a, q + a, o + b, q + b);
      }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
    g.setIndex(ix);
    g.computeVertexNormals();
    k.them(g, { at: [0, 0.6 + i * 0.72, 0], mau: '#ffffff' });
  }
  return k.luoi('mo')!;
}

// ---------- Cỏ ----------
function buiCo(): T.BufferGeometry {
  const p: number[] = [],
    n: number[] = [],
    c: number[] = [],
    ix: number[] = [],
    r = ngau(7);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * 6.283 + r() * 0.8,
      q = 0.02 + r() * 0.045,
      x = Math.cos(a) * q,
      z = Math.sin(a) * q,
      h = 0.11 + r() * 0.1,
      w = 0.011 + r() * 0.006,
      ng = 0.05 + r() * 0.05,
      b = r() * 6.283,
      sx = Math.cos(b) * w,
      sz = Math.sin(b) * w,
      dx = Math.cos(a) * ng,
      dz = Math.sin(a) * ng,
      s = p.length / 3;
    p.push(
      x - sx,
      0,
      z - sz,
      x + sx,
      0,
      z + sz,
      x - sx * 0.7 + dx * 0.35,
      h * 0.55,
      z - sz * 0.7 + dz * 0.35,
      x + sx * 0.7 + dx * 0.35,
      h * 0.55,
      z + sz * 0.7 + dz * 0.35,
      x + dx,
      h,
      z + dz,
    );
    for (let j = 0; j < 5; j++) {
      n.push(dx * 2, 1, dz * 2);
      const k = [0.86, 0.86, 1.05, 1.05, 1.32][j];
      c.push(k, k, k * 0.92);
    }
    ix.push(s, s + 1, s + 2, s + 1, s + 3, s + 2, s + 2, s + 3, s + 4);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
  g.setIndex(ix);
  return g;
}
function coXanh(): T.Object3D[] {
  const g = buiCo(),
    mt = haiMat(layGio(new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.9 }), 0.32, 0.02)),
    r = ngau(101),
    ra: T.Object3D[] = [];
  const m = new T.Matrix4(),
    q = new T.Quaternion(),
    up = new T.Vector3(0, 1, 0);
  // chia ô để ô ngoài khung hình không phải vẽ
  const O = 7;
  for (let oz = -1; oz < 4; oz++)
    for (let ox = -2; ox < 3; ox++) {
      const x0 = ox * O,
        z0 = -7.5 + (oz + 1) * O,
        ds: [number, number][] = [];
      for (let i = 0, N = oz < 0 || oz > 2 ? 400 : 640; i < N; i++) {
        const x = x0 + r() * O,
          z = z0 + r() * O;
        if (trongNen(x, z, 0.12) || trongLuong(x, z, 0.1)) continue;
        const l = xaLoi(x, z);
        if (l < 0.62 + r() * 0.3) continue;
        if (nhieu(x * 0.5 + 3, z * 0.5) < 0.3 && r() < 0.6) continue;
        ds.push([x, z]);
      }
      const im = new T.InstancedMesh(g, mt, ds.length);
      ds.forEach(([x, z], i) => {
        q.setFromAxisAngle(up, r() * 6.3);
        const s = 0.75 + r() * 0.7;
        m.compose(new T.Vector3(x, caoDat(x, z) - 0.01, z), q, new T.Vector3(s, s * (0.8 + r() * 0.5), s));
        im.setMatrixAt(i, m);
        im.setColorAt(i, mauCo(x, z).multiplyScalar(1.02 + r() * 0.12));
      });
      im.receiveShadow = true;
      im.computeBoundingSphere();
      im.name = 'co';
      ra.push(im);
    }
  return ra;
}
function hoaDai(): T.Object3D[] {
  const ra: T.Object3D[] = [],
    r = ngau(55),
    mt = haiMat(layGio(vienMem(new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.75 }), 0.3), 0.28, 0.02));
  const loai: [string, (k: Khoi) => void, number][] = [
    [
      'cuc',
      (k) => {
        k.ong(
          [
            [0, 0, 0],
            [0.01, 0.11, 0],
            [0, 0.2, 0.01],
          ],
          0.005,
          { mau: '#6f9d58', doan: 2, seg: 3, vl: 'la' },
        );
        k.them(hoaDep(0.05, 8, '#ffffff', '#ffc94f'), { at: [0, 0.2, 0.01], xoay: [0.35, 0, 0], vl: 'la' });
        for (const a of [0, 2.4]) k.them(phien(0.08, 0.03, 0.8, 0.25, { nu: 2, nv: 2 }), { xoay: [0.6, a, 0], mau: '#7fae62', vl: 'la' });
      },
      260,
    ],
    [
      'hong',
      (k) => {
        k.ong(
          [
            [0, 0, 0],
            [0, 0.15, 0],
          ],
          0.005,
          { mau: '#6f9d58', doan: 1, seg: 3, vl: 'la' },
        );
        k.them(hoaDep(0.052, 5, '#f39bb0', '#fff0b8'), { at: [0, 0.15, 0], xoay: [0.5, 0.5, 0], vl: 'la' });
        k.them(hoaDep(0.034, 5, '#f8bcc8', '#fff0b8'), { at: [0.04, 0.1, 0.02], xoay: [0.6, 1.2, 0], vl: 'la' });
        k.them(phien(0.08, 0.035, 0.8, 0.25, { nu: 2, nv: 2 }), { xoay: [0.6, 1, 0], mau: '#7fae62', vl: 'la' });
      },
      170,
    ],
    [
      'tim',
      (k) => {
        k.ong(
          [
            [0, 0, 0],
            [0, 0.24, 0],
          ],
          0.005,
          { mau: '#6f9d58', doan: 1, seg: 3, vl: 'la' },
        );
        for (let i = 0; i < 9; i++) {
          const a = i * 2.4;
          k.cau(0.017 - i * 0.0008, {
            at: [Math.cos(a) * 0.013, 0.12 + i * 0.015, Math.sin(a) * 0.013],
            mau: tron('#a98bd8', '#d6c2f0', i / 9),
            vl: 'la',
            seg: 4,
          });
        }
        for (const a of [0, 2, 4]) k.them(phien(0.11, 0.02, 0.5, 0.25, { nu: 2, nv: 2 }), { xoay: [0.4, a, 0], mau: '#86ad7a', vl: 'la' });
      },
      130,
    ],
    [
      'vang',
      (k) => {
        k.ong(
          [
            [0, 0, 0],
            [0, 0.13, 0],
          ],
          0.005,
          { mau: '#6f9d58', doan: 1, seg: 3, vl: 'la' },
        );
        k.tien(
          [
            [0.012, 0],
            [0.032, 0.022],
            [0.034, 0.042],
            [0.027, 0.034],
            [0, 0.01],
          ],
          { at: [0, 0.125, 0], mau: '#ffd45e', vl: 'la', seg: 8 },
        );
      },
      130,
    ],
  ];
  const m = new T.Matrix4(),
    q = new T.Quaternion(),
    up = new T.Vector3(0, 1, 0);
  loai.forEach(([ten, nan, N], li) => {
    const k = new Khoi();
    nan(k);
    const im = new T.InstancedMesh(k.luoi('la')!, mt, N);
    let i = 0,
      thu = 0;
    while (i < N && thu++ < 9000) {
      const x = -12 + r() * 24,
        z = -7 + r() * 24;
      if (trongNen(x, z, 0.3) || trongLuong(x, z, 0.25)) continue;
      const l = xaLoi(x, z);
      if (l < 0.8) continue;
      if (nhieu(x * 0.45 + li * 17, z * 0.45 + li * 5) < (l < 1.6 ? 0.4 : 0.6)) continue;
      q.setFromAxisAngle(up, r() * 6.3);
      const s = 0.85 + r() * 0.6;
      m.compose(new T.Vector3(x, caoDat(x, z), z), q, new T.Vector3(s, s, s));
      im.setMatrixAt(i++, m);
    }
    im.count = i;
    im.receiveShadow = true;
    im.name = 'hoa-' + ten;
    ra.push(im);
  });
  ra.push(...mepXanh());
  return ra;
}
/** Cỏ ba lá, bụi lá thấp và sỏi mọc dọc mép lối, chân rào, viền luống: che chỗ hai mặt gặp nhau. */
function mepXanh(): T.Object3D[] {
  const r = ngau(71),
    cho: [number, number, number][] = [],
    R2 = (a: number, b: number) => a + (b - a) * r(),
    ra: T.Object3D[] = [];
  const L = loiCong.getLength();
  for (let s = 0.5; s < L * 0.8; s += 0.11) {
    if (r() < 0.35) continue;
    const p = loiCong.getPointAt(s / L),
      t = loiCong.getTangentAt(s / L),
      b = (r() < 0.5 ? -1 : 1) * R2(0.6, 0.84);
    cho.push([p.x - t.z * b, p.z + t.x * b, R2(0.7, 1.25)]);
  }
  const canh = (x0: number, z0: number, x1: number, z1: number, day: number, le: number) => {
    const n = Math.round(Math.hypot(x1 - x0, z1 - z0) * day);
    for (let i = 0; i < n; i++) {
      const q = r();
      cho.push([x0 + (x1 - x0) * q + (r() - 0.5) * le, z0 + (z1 - z0) * q + (r() - 0.5) * le, R2(0.8, 1.5)]);
    }
  };
  const { x0, x1, z0, z1 } = RAO;
  canh(x0, z0, x0, z1, 3.4, 0.3);
  canh(x1, z0, x1, z1, 3.4, 0.3);
  canh(x0, z1, CONG.x - 1, z1, 4.5, 0.3);
  canh(CONG.x + 1, z1, x1, z1, 4.5, 0.3);
  const lx = LUONG.w / 2 + 0.14,
    lz = LUONG.d / 2 + 0.14;
  canh(LUONG.x - lx, LUONG.z + lz, LUONG.x + lx, LUONG.z + lz, 4, 0.08);
  canh(LUONG.x + lx, LUONG.z - lz, LUONG.x + lx, LUONG.z + lz, 4, 0.08);
  canh(LUONG.x - lx, LUONG.z - lz, LUONG.x + lx, LUONG.z - lz, 3, 0.08);
  const k = new Khoi();
  for (let i = 0; i < 4; i++) {
    const a = i * 2.4,
      q = i ? 0.05 : 0,
      h = 0.045 + (i % 3) * 0.016;
    k.them(chumLa(0.058, 0.054), {
      at: [Math.cos(a) * q, h, Math.sin(a) * q],
      xoay: [Math.sin(a) * 0.35, a, -Math.cos(a) * 0.35],
      mau: tron('#76ad58', '#a3cf78', (i % 3) / 2),
      vl: 'la',
    });
  }
  const mt = haiMat(layGio(vienMem(new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.8 }), 0.25, '#e9f5b0'), 0.25, 0.02)),
    im = new T.InstancedMesh(k.luoi('la')!, mt, cho.length),
    m = new T.Matrix4(),
    q = new T.Quaternion(),
    up = new T.Vector3(0, 1, 0);
  cho.forEach(([x, z, s], i) => {
    q.setFromAxisAngle(up, r() * 6.3);
    m.compose(new T.Vector3(x, caoDat(x, z) - 0.012, z), q, new T.Vector3(s, s, s));
    im.setMatrixAt(i, m);
    im.setColorAt(i, new T.Color().setScalar(R2(0.86, 1.12)));
  });
  im.receiveShadow = true;
  im.name = 'mep-la';
  ra.push(im);
  const soi = new T.InstancedMesh(bong(0.03, 5, 0.3, 1, 0.62), chatLieu('vua'), 210),
    q3 = new T.Quaternion();
  for (let i = 0; i < 210; i++) {
    const p = loiCong.getPointAt(Math.min(0.98, 0.01 + r() * 0.75)),
      t = loiCong.getTangentAt(0.5),
      a = R2(-0.72, 0.72);
    void t;
    const x = p.x + a,
      z = p.z + R2(-0.2, 0.2),
      s = R2(0.45, 1.35) * (Math.abs(a) > 0.5 ? 1.2 : 0.7);
    q3.setFromAxisAngle(up, r() * 6.3);
    m.compose(new T.Vector3(x, caoDat(x, z) + 0.004, z), q3, new T.Vector3(s, s, s));
    soi.setMatrixAt(i, m);
    soi.setColorAt(i, new T.Color(tron('#d9c2a6', '#a8957f', r())));
  }
  soi.receiveShadow = true;
  soi.name = 'soi';
  ra.push(soi);
  return ra;
}
void bonHoa;
