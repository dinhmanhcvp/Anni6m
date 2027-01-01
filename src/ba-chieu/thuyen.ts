// Các món của góc sông núi: thuyền nan, bến đá, cầu vòm, nón lá, sen, hoa đăng, đình thủy tạ.
import * as T from 'three';
import { Khoi, matCong, ngau, type V3 } from './khoi';
import { mau3, pha } from './song-nuoc';

const PI = Math.PI;
const XANH = '#2f6b52',
  XANH2 = '#4b8a6c',
  TRE = ['#d9bd8a', '#cda973', '#e3cb9c', '#c39a66', '#d4b27c'];
/** Nửa bề ngang thuyền ở q (-1 đuôi, 1 mũi): thân dài, hai đầu thu lại nhưng vẫn phẳng. */
const be = (q: number) => 0.56 * (1 - 0.62 * Math.abs(q) ** 3.2);
const day = (q: number) => 0.0 + 0.24 * Math.abs(q) ** 2.8;
const mep = (q: number) => 0.36 + 0.13 * Math.abs(q) ** 2.4;
export const THUYEN = { dai: 2.25, ghe: 0.27 };
/** Thuyền nan: mạn xanh lá, sàn tre chẻ, mũi lát tre trong khung xanh, cờ đỏ nhỏ. Mũi quay về +z. */
export function thuyenNan(k: Khoi, tt: { co?: boolean; ghe?: string; phao?: boolean; hat?: number; nhe?: boolean } = {}) {
  const gon = !!tt.nhe,
    L = THUYEN.dai,
    r = ngau(tt.hat ?? 1),
    mat = (kk: number, dy: number) => (u: number, v: number): V3 => {
      const q = v * 2 - 1,
        t = u * 2 - 1,
        w = be(q) * kk,
        y0 = day(q) + dy,
        h = mep(q);
      return [-w * Math.sign(t) * Math.abs(t) ** 0.62, y0 + (h - y0) * Math.abs(t) ** 3.4, q * L];
    },
    X = mau3(XANH),
    X2 = mau3('#245443'),
    V = mau3('#7fae93');
  // vỏ ngoài, sơn hơi bạc ở mép; lòng trong sẫm hơn
  k.them(
    matCong(mat(1, 0), gon ? 10 : 16, gon ? 12 : 30, false, (u) => {
      const t = Math.abs(u * 2 - 1);
      return t > 0.93 ? V : pha(X2, X, t);
    }),
    {},
  );
  k.them(matCong((u, v) => mat(0.94, 0.03)(1 - u, v), gon ? 8 : 14, gon ? 12 : 28, false, (u) => pha(mau3('#6d5a3e'), mau3(XANH2), Math.abs(u * 2 - 1) ** 2)), {});
  for (const s of [-1, 1])
    k.ong(
      Array.from({ length: 13 }, (_, i): V3 => {
        const q = (i / 12) * 2 - 1;
        return [s * be(q) * 0.985, mep(q) + 0.008, q * L];
      }),
      0.022,
      { mau: XANH2, seg: gon ? 4 : 6, doan: gon ? 10 : 24 },
    );
  for (const s of [-1, 1]) k.hop(be(s) * 2, 0.05, 0.05, { mau: XANH2, at: [0, mep(1) + 0.005, s * L], bo: 0.012, seg: 1 });
  // ván chắn hai đầu
  for (const s of [-1, 1])
    k.them(
      matCong(
        (u, v) => {
          const t = (u * 2 - 1) * s,
            a = mat(1, 0)((t + 1) / 2, s > 0 ? 1 : 0);
          return [a[0], v > 0.5 ? mep(1) + 0.01 : a[1], s * L];
        },
        12,
        1,
        false,
        () => X,
      ),
    );
  // sàn tre chẻ trong lòng thuyền
  for (let i = 0; i < 17; i++) {
    const q = -0.66 + i * 0.083;
    if (q > 0.62) break;
    k.hop(be(q) * 1.3, 0.018, 0.165, { mau: TRE[Math.floor(r() * 5)], at: [0, day(q) + 0.085 + r() * 0.006, q * L], bo: gon ? 0 : 0.007, seg: 1 });
  }
  // mũi và đuôi lát tre, nẹp khung xanh
  for (const s of [-1, 1]) {
    for (let i = 0; i < 9; i++) {
      const q = 0.655 + i * 0.039;
      if (gon) {
        k.hop(be(q) * 1.88, 0.03, 0.078, { mau: TRE[Math.floor(r() * 5)], at: [0, mep(q) - 0.008, s * q * L], bo: 0, seg: 1 });
        continue;
      }
      k.ong(
        [-1, -0.35, 0.3, 1].map((t): V3 => [t * be(q) * 0.94, mep(q) - 0.012 + (r() - 0.5) * 0.006, s * q * L]),
        0.041,
        { mau: TRE[Math.floor(r() * 5)], seg: 7, doan: 3, dep: 0.42, toi: 0 },
      );
    }
    for (const q of [0.635, 0.82, 0.995]) k.hop(be(q) * 1.95, 0.03, 0.035, { mau: XANH2, at: [0, mep(q) + 0.012, s * q * L], bo: 0.008, seg: 1 });
    for (const x of [-0.5, 0.5])
      k.nhom({ at: [x * be(0.83) * 1.1, mep(0.83) + 0.014, s * 0.82 * L] }, () => k.hop(0.03, 0.022, 0.36 * L, { mau: XANH2, bo: 0.006, seg: 1, xoay: [-s * 0.05, 0, 0] }));
  }
  // ba tấm ghế ngang
  for (const q of [-0.42, 0.0, 0.42]) {
    k.hop(be(q) * 1.74, 0.032, 0.27, { mau: '#b98552', at: [0, THUYEN.ghe - 0.016, q * L], bo: 0.01 });
    if (tt.ghe) k.goi(be(q) * 1.5, 0.05, 0.24, { mau: tt.ghe, at: [0, THUYEN.ghe + 0.02, q * L] });
  }
  if (tt.phao) k.them(new T.TorusGeometry(0.17, 0.052, 6, 16), { mau: '#f0703a', at: [0, mep(0.85) + 0.05, -0.83 * L], xoay: [PI / 2, 0, 0] });
  // xích neo ở mũi
  if (tt.co) for (let i = 0; i < 9; i++) k.them(new T.TorusGeometry(0.02, 0.006, 4, 8), { mau: '#8a5a3e', at: [0.06 + 0.02 * Math.sin(i), mep(0.9) + 0.03, (0.7 + i * 0.016) * L], xoay: [PI / 2, i % 2 ? 1.2 : 0.2, 0] });
}
/** Mái chèo vàng: cán tròn, lá dẹt. Gốc ở tay cầm, chạy về -y. */
export function maiCheo(k: Khoi, dai = 1.35) {
  k.ong(
    [
      [0, 0.16, 0],
      [0, -dai * 0.5, 0],
      [0, -dai * 0.78, 0],
    ],
    0.016,
    { mau: '#e9b54a', seg: 7, doan: 4 },
  );
  k.hop(0.15, 0.4, 0.03, { mau: '#f2c65c', at: [0, -dai * 0.9, 0], bo: 0.014 });
  k.cau(0.024, { mau: '#c98f35', at: [0, 0.17, 0], seg: 8 });
}
export function nonLa(k: Khoi, at: V3, co = 1, xoay: V3 = [0, 0, 0]) {
  k.nhom({ at, xoay, co }, () => {
    k.them(
      matCong(
        (u, v) => [Math.sin(u * 2 * PI) * 0.235 * v, 0.17 * (1 - v ** 1.06), Math.cos(u * 2 * PI) * 0.235 * v],
        18,
        7,
        true,
        (_, v) => pha(mau3('#f5e6bd'), mau3('#dcc084'), (Math.sin(v * 40) + 1) * 0.28 + 0.2 * v),
      ),
    );
    k.them(new T.TorusGeometry(0.235, 0.005, 3, 18), { mau: '#c9a566', xoay: [PI / 2, 0, 0] });
  });
}
/** Cầu đá ba nhịp bắc ngang sông, lan can trụ tròn. Dài theo trục x. */
export function cauDa(k: Khoi, W: number) {
  const DA = '#cfc6b6',
    DA2 = '#b9b0a0',
    cong = (x: number) => 2.75 - 1.35 * (Math.abs(x) / W) ** 2,
    h = new T.Shape(),
    N = 28;
  h.moveTo(-W, -0.8);
  for (let i = 0; i <= N; i++) {
    const x = -W + (2 * W * i) / N;
    h.lineTo(x, cong(x) + 0.28);
  }
  h.lineTo(W, -0.8);
  for (const [c, r, y] of [
    [W * 0.62, W * 0.17, 0.0],
    [0, 2.15, -0.1],
    [-W * 0.62, W * 0.17, 0.0],
  ]) {
    h.lineTo(c + r, -0.8);
    for (let i = 0; i <= 14; i++) {
      const a = (i / 14) * PI;
      h.lineTo(c + r * Math.cos(a), y + (c ? 1.05 : 2.35) * Math.sin(a) ** 0.85);
    }
    h.lineTo(c - r, -0.8);
  }
  k.tam(h, 2.0, { mau: DA2, mauTren: DA, at: [0, 0, -1], vat: 0.05, cong: 1, toi: 0.35 });
  // vành đá quanh nhịp giữa
  for (const s of [-1, 1])
    for (let i = 0; i < 13; i++) {
      const a = ((i + 0.5) / 13) * PI;
      k.hop(0.5, 0.3, 0.12, { mau: i % 2 ? '#d8d0c1' : '#c5bcab', at: [2.28 * Math.cos(a), -0.1 + 2.48 * Math.sin(a) ** 0.85, s * 1.03], xoay: [0, 0, a + PI / 2], bo: 0.04, seg: 1 });
    }
  for (const s of [-1, 1]) {
    const n = Math.round(W * 1.5);
    for (let i = 0; i <= n; i++) {
      const x = -W + (2 * W * i) / n;
      k.hop(0.15, 0.62, 0.15, { mau: DA, at: [x, cong(x) + 0.55, s * 0.92], bo: 0 });
      k.cau(0.1, { mau: '#ddd5c6', at: [x, cong(x) + 0.93, s * 0.92], seg: 6 });
    }
    for (const y of [0.48, 0.76])
      k.ong(
        Array.from({ length: 11 }, (_, i): V3 => {
          const x = -W + (2 * W * i) / 10;
          return [x, cong(x) + y, s * 0.92];
        }),
        0.045,
        { mau: '#d3cabb', seg: 5, doan: 20 },
      );
  }
}
/** Bông sen: bốn lớp cánh cong, `mo` 0..1 là độ nở. */
export function bongSen(m0: string, m1: string, mo: number): T.BufferGeometry {
  const P: number[] = [],
    N: number[] = [],
    C: number[] = [],
    I: number[] = [],
    a0 = mau3(m0),
    a1 = mau3(m1),
    v = new T.Vector3();
  (
    [
      [5, 0.8, 0.12],
      [7, 0.96, 0.45],
      [8, 1, 0.82],
      [7, 0.9, 1.16],
    ] as number[][]
  ).forEach(([n, l, ng], li) => {
    for (let i = 0; i < n; i++) {
      const a = (i * 2 * PI) / n + li * 0.4,
        ca = Math.cos(a),
        sa = Math.sin(a),
        o = P.length / 3;
      let y = 0,
        z = 0;
      for (let s = 0; s < 4; s++) {
        const S = s / 3,
          ph = ng * mo + 0.35 - 0.85 * S,
          w = 0.28 * Math.sin(Math.min(1, S * 0.92 + 0.08) * PI) ** 0.75;
        for (let t = -1; t <= 1; t++) {
          const px = t * w,
            py = y + 0.12 * t * t * w,
            pz = z - 0.35 * w * t * t;
          P.push(px * ca + pz * sa, py, -px * sa + pz * ca);
          v.set(t * 0.3, Math.sin(ph), -Math.cos(ph)).normalize();
          N.push(v.x * ca + v.z * sa, Math.abs(v.y) * 0.6 + 0.5, -v.x * sa + v.z * ca);
          C.push(...pha(a0, a1, S ** 1.5));
        }
        y += (Math.cos(ph) * l) / 3;
        z += (Math.sin(ph) * l) / 3;
      }
      for (let s = 0; s < 3; s++) for (let t = 0; t < 2; t++) I.push(o + s * 3 + t, o + s * 3 + t + 1, o + s * 3 + t + 3, o + s * 3 + t + 3, o + s * 3 + t + 1, o + s * 3 + t + 4);
    }
  });
  // nhuỵ vàng
  const o = P.length / 3;
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4;
    P.push(Math.sin(a) * 0.13, 0.26, Math.cos(a) * 0.13);
    N.push(0, 1, 0);
    C.push(...mau3('#f3cf62'));
  }
  P.push(0, 0.3, 0);
  N.push(0, 1, 0);
  C.push(...mau3('#e6b23e'));
  for (let i = 0; i < 8; i++) I.push(o + i, o + ((i + 1) % 8), o + 8);
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(C, 3));
  g.setIndex(I);
  return g;
}
export const laSen = (s: number) =>
  matCong(
    (u, v) => {
      const a = 0.12 + u * (2 * PI - 0.24),
        r = v * (1 + 0.05 * Math.sin(a * 7 + s));
      return [Math.sin(a) * r, 0.02 + 0.1 * v * v + 0.06 * v ** 3 * Math.sin(a * 5 + s), Math.cos(a) * r];
    },
    15,
    2,
    false,
    (u, v) => pha(mau3('#5f9a52'), mau3('#9cc77a'), v * 0.75 + (Math.abs(Math.sin((0.12 + u * (2 * PI - 0.24)) * 6)) < 0.25 ? 0.3 : 0)),
  );
/** Đình thủy tạ nhỏ: bệ đá, cột son, hai tầng mái cong, lồng đèn. Trả về chỗ các lồng đèn. */
export function dinhNuoc(k: Khoi): V3[] {
  const DA = '#dccfba',
    SON = '#b9574a',
    GO = '#7e4a34';
  k.hop(5.2, 0.9, 5.2, { mau: DA, at: [0, 0.05, 0], bo: 0.05 });
  k.hop(4.6, 0.22, 4.6, { mau: '#e6dac7', at: [0, 0.61, 0], bo: 0.04 });
  for (let i = 0; i < 4; i++) k.hop(1.5, 0.14, 0.34, { mau: DA, at: [0, 0.56 - 0.16 * i, 2.45 + 0.26 * i], bo: 0.02, seg: 1 });
  for (const x of [-1.6, -0.55, 0.55, 1.6]) for (const z of [-1.6, 1.6]) k.tru(0.1, 2.2, { mau: SON, at: [x, 0.72, z], seg: 12 });
  for (const z of [-0.55, 0.55]) for (const x of [-1.6, 1.6]) k.tru(0.1, 2.2, { mau: SON, at: [x, 0.72, z], seg: 12 });
  for (const s of [-1, 1]) {
    k.hop(0.06, 0.06, 3.2, { mau: GO, at: [s * 1.6, 1.2, 0], bo: 0.01, seg: 1 });
    k.hop(1.05, 0.06, 0.06, { mau: GO, at: [s * 1.08, 1.2, 1.6], bo: 0.01, seg: 1 });
  }
  k.hop(3.2, 0.06, 0.06, { mau: GO, at: [0, 1.2, -1.6], bo: 0.01, seg: 1 });
  const mai = (y: number, w0: number, w1: number, h: number) => {
    const d = (a: number, t: number): V3 => {
      const sq = 1 / Math.max(Math.abs(Math.sin(a)), Math.abs(Math.cos(a))),
        goc = Math.abs(Math.sin(2 * a)) ** 6,
        w = w0 + (w1 - w0) * t;
      return [Math.sin(a) * sq * w, y + h * (1 - t) ** 1.55 + 0.34 * goc * t ** 4 * h, Math.cos(a) * sq * w];
    };
    k.them(
      matCong(
        (u, v) => d(u * 2 * PI, v),
        64,
        10,
        true,
        (u) => pha(mau3('#a9634b'), mau3('#c47d60'), 0.5 + 0.5 * Math.sin(u * 2 * PI * 44)),
      ),
    );
    k.ong(
      Array.from({ length: 49 }, (_, i): V3 => {
        const p = d((i / 48) * 2 * PI, 1);
        return [p[0], p[1] - 0.05, p[2]];
      }),
      0.055,
      { mau: GO, seg: 5, doan: 64 },
    );
    for (const q of [1, 3, 5, 7])
      k.ong(
        Array.from({ length: 8 }, (_, i): V3 => {
          const p = d((q * PI) / 4, i / 7);
          return [p[0], p[1] + 0.05 + (i === 7 ? 0.16 : 0), p[2]];
        }),
        0.06,
        { mau: '#e2b663', seg: 6, doan: 14 },
      );
  };
  mai(2.85, 0.95, 2.65, 1.05);
  k.hop(1.8, 0.62, 1.8, { mau: GO, at: [0, 4.05, 0], bo: 0.02, seg: 1 });
  mai(4.25, 0.1, 1.62, 1.25);
  k.tien(
    [
      [0.12, 5.45],
      [0.07, 5.51],
      [0.14, 5.63],
      [0.05, 5.77],
      [0.09, 5.87],
      [0.02, 5.97],
    ],
    { mau: '#e2b663', seg: 12 },
  );
  return [
    [-2.2, 2.45, 2.2],
    [2.2, 2.45, 2.2],
    [-0.8, 2.45, 2.0],
    [0.8, 2.45, 2.0],
  ];
}
/** Cò trắng. `bay`: dang cánh, chân duỗi sau; không thì đứng co cổ trên bờ. */
export function coTrang(bay: boolean): T.BufferGeometry {
  const k = new Khoi(),
    TR = '#fbfaf5',
    VA = '#e9b23c',
    DE = '#4a453f';
  if (bay) {
    k.cau(0.1, { mau: TR, co: [0.75, 0.7, 2.1], seg: 10 });
    k.ong([[0, 0.02, 0.16], [0, 0.07, 0.25], [0, 0.03, 0.3], [0, 0.06, 0.36]], (t) => 0.032 - 0.012 * t, { mau: TR, seg: 6, doan: 8 });
    k.ong([[0, 0.06, 0.36], [0, 0.05, 0.5]], (t) => 0.018 - 0.015 * t, { mau: VA, seg: 5, doan: 3 });
    for (const s of [-1, 1]) {
      k.ong([[s * 0.02, -0.02, -0.16], [s * 0.025, 0, -0.5]], 0.008, { mau: DE, seg: 4, doan: 2 });
      k.them(
        matCong(
          (u, v) => [s * (0.05 + 0.62 * u), 0.03 + 0.05 * Math.sin(u * PI), 0.13 * (1 - u * 0.35) - (0.3 - 0.13 * u ** 2) * v + 0.06 * Math.sin(u * PI) - 0.07 * u * u],
          7,
          2,
          false,
          (u, v) => pha(mau3(TR), mau3('#d5dbd8'), v * 0.5 + u * 0.3),
        ),
      );
    }
  } else {
    k.cau(0.1, { mau: TR, at: [0, 0.42, 0], co: [0.8, 0.95, 1.7], xoay: [-0.5, 0, 0], seg: 10 });
    k.ong([[0, 0.48, 0.1], [0, 0.62, 0.17], [0, 0.7, 0.1], [0, 0.82, 0.13]], (t) => 0.036 - 0.014 * t, { mau: TR, seg: 6, doan: 10 });
    k.ong([[0, 0.82, 0.13], [0, 0.8, 0.27]], (t) => 0.02 - 0.016 * t, { mau: VA, seg: 5, doan: 3 });
    for (const s of [-1, 1]) k.ong([[s * 0.03, 0.36, 0], [s * 0.035, 0.18, -0.02], [s * 0.03, 0, 0.01]], 0.009, { mau: DE, seg: 4, doan: 4 });
  }
  return k.luoi('mo')!;
}
