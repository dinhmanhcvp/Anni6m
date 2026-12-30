// Đồ phòng ngủ và đồ nhỏ. Cùng quy ước với do.ts.
import * as T from 'three';
import { Khoi, matCong, ngau, phien, tron, type V3 } from './khoi';
import { canhLa, chauHoa, duongChi, hoaHong, hoaNho, tachTra, type Nan } from './do';
import { no } from './nha';

const GO = '#b9835a',
  GO_DAM = '#8a5a3f',
  VANG = '#e2ad55',
  KEM = '#fff6e8',
  nua = Math.PI / 2;
/** Tay nắm sứ có đế đồng. */
const nam = (k: Khoi, x: number, y: number, z: number, r = 0.016) => {
  k.tru(r * 0.7, 0.012, { at: [x, y, z], xoay: [nua, 0, 0], mau: VANG, vl: 'kim', seg: 10 });
  k.cau(r, { at: [x, y, z + 0.02], mau: KEM, vl: 'bong', seg: 12 });
};
/** Cánh tủ có khung và ô lõm. */
const canh = (k: Khoi, x: number, y: number, z: number, w: number, h: number, m: string) => {
  k.hop(w, h, 0.022, { at: [x, y, z], mau: m, vl: 'go', bo: 0.006 });
  const v = 0.05;
  for (const s of [-1, 1]) {
    k.hop(v, h - 0.02, 0.012, { at: [x + s * (w / 2 - v / 2 - 0.008), y, z + 0.014], mau: tron(m, '#fff', 0.2), vl: 'go', bo: 0.005 });
    k.hop(w - 0.02, v, 0.012, { at: [x, y + s * (h / 2 - v / 2 - 0.008), z + 0.014], mau: tron(m, '#fff', 0.2), vl: 'go', bo: 0.005 });
  }
};
const chanTien = (k: Khoi, x: number, z: number, h: number, m: string, r = 0.026) =>
  k.tien(
    [
      [0, 0],
      [r * 0.55, 0],
      [r * 0.62, h * 0.06],
      [r * 0.8, h * 0.55],
      [r * 1.15, h * 0.72],
      [r * 0.8, h * 0.78],
      [r, h * 0.88],
      [r, h],
    ],
    { at: [x, 0, z], mau: m, vl: 'go', seg: 14 },
  );

export const nan2: Record<string, Nan> = {
  giuong: (k, m) => {
    const W = 1.66,
      L = 2.05,
      g = '#c48f66',
      dau = -L / 2 + 0.03; // đầu giường ở -Z
    // đầu giường vòm, song tiện, hoa chạm
    {
      const s = new T.Shape();
      s.moveTo(-W / 2, 0);
      s.lineTo(W / 2, 0);
      s.lineTo(W / 2, 0.72);
      s.bezierCurveTo(W * 0.42, 0.78, W * 0.3, 1.12, 0, 1.14);
      s.bezierCurveTo(-W * 0.3, 1.12, -W * 0.42, 0.78, -W / 2, 0.72);
      s.closePath();
      k.tam(s, 0.055, { at: [0, 0.1, dau - 0.03], mau: g, vl: 'go', vat: 0.014 });
      const p: V3[] = [];
      for (let i = 0; i <= 16; i++) {
        const x = -W / 2 + (W * i) / 16,
          t = Math.abs(x) / (W / 2);
        p.push([x, 0.1 + 0.72 + 0.43 * Math.pow(Math.cos(Math.min(1, t) * nua), 1.25), dau]);
      }
      k.ong(p, 0.034, { mau: tron(g, '#fff', 0.12), vl: 'go', doan: 40, seg: 10 });
    }
    k.hop(W - 0.22, 0.62, 0.02, { at: [0, 0.56, dau + 0.032], mau: tron(g, '#fff', 0.16), vl: 'go', bo: 0.01 });
    k.nhom({ at: [0, 1.0, dau + 0.035], xoay: [nua, 0, 0] }, () => hoaNho(k, 0.085, '#fbe3d6', { n: 6, nhuy: VANG }));
    for (const s of [-1, 1])
      canhLa(
        k,
        [
          [s * 0.09, 0.99, dau + 0.035],
          [s * 0.25, 0.97, dau + 0.04],
          [s * 0.42, 0.88, dau + 0.035],
        ],
        '#cfb48c',
        6,
        0.07,
      );
    for (const s of [-1, 1]) {
      k.tien(
        [
          [0, 0],
          [0.03, 0],
          [0.036, 0.03],
          [0.045, 0.1],
          [0.045, 0.74],
          [0.055, 0.76],
          [0.04, 0.79],
          [0.05, 0.84],
          [0.03, 0.89],
          [0, 0.9],
        ],
        { at: [(s * W) / 2, 0, dau], mau: g, vl: 'go', seg: 16 },
      );
      k.tien(
        [
          [0, 0],
          [0.03, 0],
          [0.036, 0.03],
          [0.045, 0.1],
          [0.045, 0.42],
          [0.055, 0.44],
          [0.04, 0.47],
          [0.05, 0.51],
          [0.03, 0.56],
          [0, 0.57],
        ],
        { at: [(s * W) / 2, 0, L / 2], mau: g, vl: 'go', seg: 16 },
      );
      k.hop(0.05, 0.2, L - 0.06, { at: [(s * W) / 2, 0.27, 0], mau: g, vl: 'go', bo: 0.014 });
    }
    k.hop(W, 0.3, 0.05, { at: [0, 0.3, L / 2], mau: g, vl: 'go', bo: 0.016 });
    k.hop(W - 0.06, 0.2, L - 0.1, { at: [0, 0.38, 0], mau: '#fffaf0', vl: 'vai', bo: 0.07, seg: 4 }); // nệm
    // chăn chần ô, phồng từng ô, rủ hai bên
    const A = W + 0.1,
      B = 1.5,
      z0 = -0.42,
      o = 0.19;
    const y = (x: number, z: number) => {
      const q = (v: number) => Math.pow(Math.abs(Math.cos((v * Math.PI) / o)), 0.5);
      return 0.035 * q(x) * q(z);
    };
    const chan = matCong(
      (u, v) => {
        const s = (u - 0.5) * (A + 0.56),
          z = z0 + v * B,
          ax = Math.abs(s),
          M = A / 2 - 0.06;
        let X = s,
          Y = 0.5,
          n = 1;
        if (ax > M) {
          const d = ax - M,
            r = 0.075,
            cung = r * nua;
          if (d < cung) {
            const a = d / r;
            X = Math.sign(s) * (M + Math.sin(a) * r);
            Y = 0.5 - (1 - Math.cos(a)) * r;
            n = Math.cos(a);
          } else {
            X = Math.sign(s) * (M + r + 0.012 * Math.sin(z * 9));
            Y = 0.5 - r - (d - cung);
            n = 0;
          }
        }
        const ph = y(s, z - z0) + 0.012,
          zz = v > 0.97 ? (v - 0.97) / 0.03 : 0;
        return [X + Math.sign(s) * ph * (1 - n), Y + ph * n - zz * 0.05, z];
      },
      92,
      60,
      false,
      (u, v) => {
        const s = (u - 0.5) * (A + 0.56),
          q = 0.8 + 4.6 * y(s, v * B);
        return [q, q, q];
      },
    );
    {
      const i = chan.index!;
      const a = i.array;
      for (let j = 0; j < a.length; j += 3) {
        const t = a[j + 1];
        a[j + 1] = a[j + 2];
        a[j + 2] = t;
      }
      chan.computeVertexNormals();
    }
    k.them(chan, { mau: tron(m, '#fff', 0.12), vl: 'vai' });
    for (let i = -4; i <= 4; i++)
      for (let j = 0; j < 7; j++)
        if ((i + j) % 2 === 0) hoaNho(k, 0.034, i % 2 ? '#fff6ea' : '#fbd9d2', { at: [i * o, 0.545, z0 + o * (j + 1)], nhuy: '#eebc6e' });
    {
      const s = z0 - 0.02;
      k.them(
        matCong(
          (u, v) => {
            const x = (u - 0.5) * (A + 0.5),
              M = A / 2 - 0.05,
              d = Math.max(0, Math.abs(x) - M);
            return [
              Math.sign(x) * (Math.min(Math.abs(x), M) + Math.min(0.075, d)),
              0.55 + 0.025 * Math.sin(v * Math.PI) - Math.max(0, d - 0.02) * 0.95 + 0.004 * Math.cos(x * 90) * (v < 0.1 ? 1 : 0),
              s + v * 0.3,
            ];
          },
          60,
          6,
        ),
        { mau: '#fffaf2', vl: 'rem' },
      );
      const p: V3[] = [];
      for (let i = 0; i <= 40; i++) {
        const x = (i / 40 - 0.5) * (A - 0.1);
        p.push([x, 0.555, s + 0.006 * Math.cos(i * 2)]);
      }
      k.ong(p, 0.008, { mau: '#fbd9d2', doan: 60, seg: 5 });
    }
    for (const [x, c, xo] of [
      [-0.4, '#fffaf2', 0.05],
      [0.4, '#fffaf2', -0.05],
    ] as const) {
      k.nhom({ at: [x, 0.62, dau + 0.22], xoay: [-1.0, xo, 0] }, () => {
        k.goi(0.64, 0.19, 0.42, { xoay: [nua, 0, 0], mau: c, vl: 'vai', phong: 0.55 });
        const p: V3[] = [];
        for (let i = 0; i < 40; i++) {
          const a = (i / 40) * nua * 4,
            q = (v: number) => Math.sign(v) * Math.pow(Math.abs(v), 0.45);
          p.push([q(Math.cos(a)) * 0.325, q(Math.sin(a)) * 0.215, 0.008 * Math.sin(i * 2.6)]);
        }
        p.push(p[0]);
        k.ong(p, 0.011, { mau: '#fff', vl: 'rem', dep: 0.5, doan: 90, seg: 6 });
      });
    }
    k.nhom({ at: [0, 0.68, dau + 0.4], xoay: [-0.82, 0, 0.05] }, () => {
      k.goi(0.44, 0.17, 0.36, { xoay: [nua, 0, 0], mau: m, vl: 'vai', phong: 0.65 });
      hoaHong(k, 0.05, '#fff0e6', { at: [0, 0, 0.09], xoay: [nua, 0, 0] });
      for (const s of [-1, 1]) k.them(phien(0.08, 0.045, 0.4), { at: [s * 0.045, -0.01, 0.082], xoay: [0, 0, -s * 1.8], mau: '#8fae7e', vl: 'la' });
      duongChi(
        k,
        [
          [-0.18, 0.15, 0.04],
          [0.18, 0.15, 0.04],
        ],
        '#fff6ea',
      );
      duongChi(
        k,
        [
          [-0.18, -0.15, 0.04],
          [0.18, -0.15, 0.04],
        ],
        '#fff6ea',
      );
    });
    // khăn len vắt cuối giường
    k.them(
      matCong(
        (u, v) => {
          const s = (u - 0.5) * (A + 0.4),
            M = A / 2 - 0.04,
            d = Math.max(0, Math.abs(s) - M);
          return [
            Math.sign(s) * (Math.min(Math.abs(s), M) + Math.min(0.1, d)),
            0.562 - Math.max(0, d - 0.03) + 0.006 * Math.sin(v * 9),
            0.62 + v * 0.34 + 0.02 * Math.sin(s * 3),
          ];
        },
        40,
        8,
      ),
      { mau: '#fdeedb', vl: 'len', hoaVan: 1, xoay: [0, 0, 0] },
    );
  },
  'tu-quan-ao': (k, m) => {
    const W = 1.34,
      H = 2.02,
      D = 0.56,
      S = tron(m, '#fff', 0.18);
    for (const x of [-1, 1]) for (const z of [-1, 1]) k.cau(0.05, { at: [x * 0.58, 0.045, z * 0.2], co: [1, 0.9, 1], mau: S, vl: 'go' });
    k.hop(W, 0.1, D, { at: [0, 0.13, 0], mau: m, vl: 'go', bo: 0.02 });
    k.hop(W - 0.04, H - 0.2, D - 0.04, { at: [0, H / 2 + 0.06, 0], mau: m, vl: 'go', bo: 0.02 });
    k.hop(W + 0.06, 0.06, D + 0.05, { at: [0, H - 0.02, 0.01], mau: S, vl: 'go', bo: 0.022, seg: 3 });
    {
      const s = new T.Shape();
      s.moveTo(-W / 2, 0);
      s.bezierCurveTo(-W * 0.3, 0.02, -W * 0.22, 0.2, 0, 0.21);
      s.bezierCurveTo(W * 0.22, 0.2, W * 0.3, 0.02, W / 2, 0);
      s.closePath();
      k.tam(s, 0.05, { at: [0, H, D / 2 - 0.05], mau: S, vl: 'go' });
      hoaHong(k, 0.05, '#eea9a4', { at: [0, H + 0.1, D / 2 + 0.01], xoay: [nua, 0, 0] });
      for (const t of [-1, 1]) {
        canhLa(
          k,
          [
            [t * 0.05, H + 0.09, D / 2 + 0.01],
            [t * 0.2, H + 0.07, D / 2 + 0.015],
            [t * 0.36, H + 0.03, D / 2 + 0.01],
          ],
          '#a9b98c',
          6,
          0.06,
        );
        hoaNho(k, 0.026, '#fff6ea', { at: [t * 0.16, H + 0.1, D / 2 + 0.015], xoay: [nua, 0, 0] });
      }
    }
    for (const s of [-1, 1]) {
      const x = s * 0.325,
        z = D / 2 - 0.005;
      canh(k, x, 0.39, z, 0.62, 0.3, m);
      nam(k, x, 0.39, z + 0.02);
      canh(k, x, 1.27, z, 0.62, 1.38, m); // gương vòm trên cánh
      k.nhom({ at: [x, 1.36, z + 0.016] }, () => {
        const v = new T.Shape();
        v.moveTo(-0.19, -0.46);
        v.lineTo(0.19, -0.46);
        v.lineTo(0.19, 0.28);
        v.bezierCurveTo(0.19, 0.48, -0.19, 0.48, -0.19, 0.28);
        v.closePath();
        k.tam(v, 0.008, { mau: '#cfe4e4', mauTren: '#eef8f4', vl: 'bong', vat: 0.002 });
        k.ong(
          [
            [-0.19, -0.46, 0.008],
            [-0.19, 0.26, 0.008],
            [-0.12, 0.41, 0.008],
            [0, 0.44, 0.008],
            [0.12, 0.41, 0.008],
            [0.19, 0.26, 0.008],
            [0.19, -0.46, 0.008],
          ],
          0.012,
          { mau: S, vl: 'go', doan: 40 },
        );
        k.hop(0.4, 0.024, 0.02, { at: [0, -0.46, 0.008], mau: S, vl: 'go', bo: 0.006 });
        for (const [a, b, l] of [
          [-0.08, 0.02, 0.5],
          [-0.02, -0.06, 0.36],
        ])
          k.hop(0.012, l, 0.002, { at: [a, b, 0.0095], xoay: [0, 0, -0.45], mau: '#ffffff', vl: 'bong', bo: 0.001 });
      });
      canhLa(
        k,
        [
          [x - 0.16, 0.68, z + 0.024],
          [x, 0.7, z + 0.026],
          [x + 0.16, 0.68, z + 0.024],
        ],
        '#a9b98c',
        6,
        0.05,
      );
      hoaNho(k, 0.028, '#eea9a4', { at: [x, 0.705, z + 0.03], xoay: [nua, 0, 0] });
      nam(k, s * 0.055, 1.15, z + 0.02, 0.018);
    }
    // hộp mũ và vali trên nóc
    k.nhom({ at: [-0.36, H + 0.01, -0.06] }, () => {
      k.tru(0.17, 0.17, { mau: '#f3c9c0', vl: 'vai', seg: 28 });
      k.tru(0.18, 0.05, { at: [0, 0.15, 0], mau: '#fff3e6', vl: 'vai', seg: 28 });
      no(k, [0, 0.215, 0.02], 0.07, '#d9697e', [-1.2, 0, 0]);
      k.tien(
        [
          [0.171, 0.06],
          [0.1735, 0.075],
          [0.171, 0.09],
        ],
        { mau: '#d9697e', vl: 'vai', seg: 28 },
      );
    });
    k.nhom({ at: [0.32, H + 0.01, -0.06], xoay: [0, -0.12, 0] }, () => {
      k.hop(0.5, 0.19, 0.3, { at: [0, 0.1, 0], mau: '#c08a5e', vl: 'vai', bo: 0.03 });
      for (const x of [-0.15, 0.15]) {
        k.hop(0.03, 0.195, 0.305, { at: [x, 0.1, 0], mau: '#8a5a3f', bo: 0.008 });
        k.hop(0.045, 0.03, 0.01, { at: [x, 0.11, 0.155], mau: VANG, vl: 'kim', bo: 0.004 });
      }
      k.ong(
        [
          [-0.06, 0.1, 0.15],
          [-0.05, 0.11, 0.185],
          [0.05, 0.11, 0.185],
          [0.06, 0.1, 0.15],
        ],
        0.009,
        { mau: '#8a5a3f' },
      );
    });
  },
  'ban-trang-diem': (k, m) => {
    const W = 1.08,
      H = 0.72,
      D = 0.44,
      S = tron(m, '#fff', 0.2),
      z = -0.2;
    for (const x of [-1, 1]) for (const q of [-1, 1]) k.nhom({ at: [0, 0, z] }, () => chanTien(k, x * (W / 2 - 0.05), q * (D / 2 - 0.05), H - 0.14, S));
    k.hop(W, 0.16, D, { at: [0, H - 0.1, z], mau: m, vl: 'go', bo: 0.02 });
    k.hop(W + 0.06, 0.035, D + 0.05, { at: [0, H, z], mau: S, vl: 'go', bo: 0.014 });
    for (const s of [-1, 0, 1]) {
      k.hop(0.31, 0.115, 0.016, { at: [s * 0.335, H - 0.1, z + D / 2 + 0.004], mau: S, vl: 'go', bo: 0.007 });
      nam(k, s * 0.335, H - 0.1, z + D / 2 + 0.012, 0.013);
    }
    {
      const s = new T.Shape();
      for (let i = 0; i <= 16; i++) {
        const x = -W / 2 + 0.1 + ((W - 0.2) * i) / 16;
        const y = -0.03 - 0.028 * Math.abs(Math.sin((i / 16) * Math.PI * 4));
        if (i) s.lineTo(x, y);
        else s.moveTo(x, y);
      }
      s.lineTo(W / 2 - 0.1, 0);
      s.lineTo(-W / 2 + 0.1, 0);
      s.closePath();
      k.tam(s, 0.016, { at: [0, H - 0.17, z + D / 2 - 0.02], mau: S, vl: 'go', vat: 0.003 });
    }
    // gương bầu dục có vòng hoa
    k.nhom({ at: [0, H + 0.44, z - 0.13], xoay: [-0.05, 0, 0] }, () => {
      k.them(new T.CylinderGeometry(0.3, 0.3, 0.02, 44), { xoay: [nua, 0, 0], co: [1, 1, 1.22], mau: S, vl: 'go' });
      k.them(new T.CylinderGeometry(0.262, 0.262, 0.006, 44), { at: [0, 0, 0.012], xoay: [nua, 0, 0], co: [1, 1, 1.24], mau: '#cfe4e6', vl: 'bong' });
      for (const [x, l] of [
        [-0.07, 0.34],
        [-0.02, 0.22],
      ])
        k.hop(0.014, l, 0.002, { at: [x, 0.02, 0.017], xoay: [0, 0, -0.5], mau: '#ffffff', vl: 'bong', bo: 0.001 });
      const p: V3[] = [];
      for (let i = 0; i <= 28; i++) {
        const a = (i / 28) * nua * 4;
        p.push([Math.cos(a) * 0.28, Math.sin(a) * 0.345, 0.014]);
      }
      k.ong(p, 0.016, { mau: VANG, vl: 'kim', doan: 60 });
      for (const s of [-1, 1])
        canhLa(
          k,
          [
            [s * 0.02, 0.355, 0.03],
            [s * 0.13, 0.33, 0.035],
            [s * 0.23, 0.22, 0.03],
          ],
          '#8fae7e',
          8,
          0.05,
        );
      hoaHong(k, 0.042, '#e58a8f', { at: [0, 0.36, 0.03], xoay: [nua, 0, 0] });
      for (const s of [-1, 1]) {
        hoaHong(k, 0.03, '#fbd9d2', { at: [s * 0.075, 0.35, 0.03], xoay: [nua, 0, 0] });
        hoaNho(k, 0.024, '#fff6ea', { at: [s * 0.15, 0.315, 0.035], xoay: [nua, 0, 0] });
      }
      for (const s of [-1, 1])
        k.ong(
          [
            [s * 0.33, -0.42, 0],
            [s * 0.325, -0.1, 0],
            [s * 0.29, 0.02, 0],
          ],
          0.014,
          { mau: VANG, vl: 'kim' },
        );
    });
    // đồ trang điểm
    const y = H + 0.018;
    k.nhom({ at: [-0.38, y, z + 0.05] }, () => {
      k.tru(0.1, 0.008, { mau: '#fbead2', vl: 'bong', seg: 26 });
      for (const [x, zz, h, c] of [
        [-0.045, 0.01, 0.075, '#d9697e'],
        [0, -0.04, 0.09, '#b98aa8'],
        [0.045, 0.015, 0.065, '#e58f7e'],
      ] as const) {
        k.hop(0.028, h * 0.55, 0.028, { at: [x, 0.008 + h * 0.275, zz], mau: '#4a3436', vl: 'bong', bo: 0.005 });
        k.tru(0.011, h * 0.3, { at: [x, 0.008 + h * 0.55, zz], mau: VANG, vl: 'kim', seg: 12 });
        k.tien(
          [
            [0, 0],
            [0.0095, 0],
            [0.0095, 0.014],
            [0.003, 0.025],
            [0, 0.026],
          ],
          { at: [x, 0.008 + h * 0.85, zz], mau: c, vl: 'bong', seg: 12 },
        );
      }
    });
    k.nhom({ at: [0.36, y, z - 0.04] }, () => {
      k.tien(
        [
          [0, 0],
          [0.045, 0],
          [0.055, 0.02],
          [0.052, 0.07],
          [0.022, 0.092],
          [0.02, 0.1],
          [0, 0.1],
        ],
        { mau: '#f6c9c6', vl: 'bong', seg: 20 },
      );
      k.tru(0.021, 0.02, { at: [0, 0.098, 0], mau: VANG, vl: 'kim', seg: 14 });
      k.cau(0.024, { at: [0, 0.135, 0], mau: '#fff3e6', vl: 'bong', seg: 14 });
      no(k, [0, 0.095, 0.026], 0.026, '#d9697e');
      k.tien(
        [
          [0, 0],
          [0.03, 0],
          [0.036, 0.015],
          [0.032, 0.05],
          [0.014, 0.062],
          [0, 0.062],
        ],
        { at: [0.11, 0, 0.05], mau: '#cfe0d6', vl: 'bong', seg: 18 },
      );
      k.cau(0.016, { at: [0.11, 0.076, 0.05], mau: VANG, vl: 'kim', seg: 10 });
    });
    k.nhom({ at: [0.2, y, z + 0.1], xoay: [0, 0.4, 0] }, () => {
      k.tru(0.048, 0.014, { mau: '#f2b8b0', vl: 'bong', seg: 22 });
      k.tru(0.038, 0.004, { at: [0, 0.013, 0], mau: '#f7a9a0', seg: 20 });
    });
    k.nhom({ at: [-0.16, y, z - 0.06] }, () => {
      k.tru(0.032, 0.085, { mau: '#fbe3d6', vl: 'bong', seg: 18, dinh: 0.036 });
      const r = ngau(5);
      for (let i = 0; i < 5; i++) {
        const a = i * 1.26,
          q = 0.014;
        const p: V3 = [Math.cos(a) * q * 2.4, 0.17 + r() * 0.03, Math.sin(a) * q * 2.4];
        k.ong([[Math.cos(a) * q, 0.05, Math.sin(a) * q], p], 0.0035, { mau: i % 2 ? '#c08a5e' : '#4a3436', doan: 1, seg: 5 });
        k.cau(0.011, { at: [p[0], p[1] + 0.008, p[2]], co: [1, 1.7, 1], mau: i % 2 ? '#e9a59a' : '#8a5a3f', vl: 'vai', seg: 8 });
      }
    });
    k.nhom({ at: [0.02, y, z + 0.09] }, () => {
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * nua * 4;
        k.cau(0.0065, { at: [Math.cos(a) * 0.042, 0.006, Math.sin(a) * 0.03], mau: '#fff6ea', vl: 'bong', seg: 7 });
      }
    });
    // ghế đẩu nệm tròn
    k.nhom({ at: [0.02, 0, 0.3] }, () => {
      for (let i = 0; i < 4; i++) {
        const a = i * nua + 0.78;
        k.ong(
          [
            [Math.cos(a) * 0.19, 0, Math.sin(a) * 0.19],
            [Math.cos(a) * 0.16, 0.36, Math.sin(a) * 0.16],
          ],
          (t) => 0.014 + 0.008 * t,
          { mau: S, vl: 'go', doan: 4 },
        );
      }
      k.tru(0.2, 0.04, { at: [0, 0.35, 0], mau: S, vl: 'go', seg: 28 });
      k.tien(
        [
          [0, 0.38],
          [0.2, 0.38],
          [0.215, 0.41],
          [0.2, 0.45],
          [0.12, 0.475],
          [0, 0.48],
        ],
        { mau: '#e9a9a4', vl: 'vai', seg: 30 },
      );
      k.cau(0.016, { at: [0, 0.478, 0], co: [1, 0.5, 1], mau: '#d98a86', vl: 'vai', seg: 10 });
      for (let i = 0; i < 22; i++) {
        const a = (i / 22) * nua * 4;
        k.cau(0.009, { at: [Math.cos(a) * 0.205, 0.385, Math.sin(a) * 0.205], mau: VANG, vl: 'kim', seg: 6 });
      }
    });
  },
  'tu-dau-giuong': (k, m) => {
    const S = tron(m, '#fff', 0.18);
    for (const x of [-1, 1]) for (const z of [-1, 1]) chanTien(k, x * 0.19, z * 0.15, 0.17, S, 0.024);
    k.hop(0.46, 0.34, 0.38, { at: [0, 0.34, 0], mau: m, vl: 'go', bo: 0.02 });
    k.hop(0.52, 0.03, 0.44, { at: [0, 0.525, 0], mau: S, vl: 'go', bo: 0.013 });
    for (const y of [0.265, 0.42]) {
      k.hop(0.4, 0.135, 0.016, { at: [0, y, 0.192], mau: S, vl: 'go', bo: 0.007 });
      nam(k, 0, y, 0.2, 0.014);
    }
    k.tien(
      [
        [0, 0.5405],
        [0.14, 0.5405],
        [0.14, 0.543],
        [0, 0.543],
      ],
      { mau: '#fffaf0', vl: 'vai', seg: 28 },
    );
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * nua * 4;
      k.tru(0.022, 0.003, { at: [Math.cos(a) * 0.14, 0.5402, Math.sin(a) * 0.14], mau: '#fffaf0', seg: 9, bo: 0.001 });
    }
  },
  'den-nam': (k, m) => {
    k.tien(
      [
        [0, 0],
        [0.07, 0],
        [0.076, 0.01],
        [0.066, 0.022],
        [0.036, 0.05],
        [0.03, 0.12],
        [0.034, 0.15],
        [0, 0.15],
      ],
      { mau: '#fff3e0', vl: 'bong', seg: 24 },
    );
    k.tien(
      [
        [0.032, 0.135],
        [0.118, 0.13],
        [0.126, 0.145],
        [0.12, 0.19],
        [0.085, 0.236],
        [0.035, 0.256],
        [0, 0.259],
      ],
      { mau: m, vl: 'bong', seg: 34, sang: 0.15 },
    );
    k.tien(
      [
        [0.03, 0.134],
        [0.116, 0.131],
      ],
      { mau: '#ffe9b8', vl: 'den', seg: 30 },
    );
    const r = ngau(4);
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4,
        t = 0.25 + (i % 3) * 0.24,
        R = 0.122 * Math.cos(t * 1.15),
        y = 0.158 + 0.1 * Math.sin(t * 1.2);
      k.cau(0.014 + r() * 0.006, { at: [Math.cos(a) * R, y, Math.sin(a) * R], co: [1, 0.55, 1], mau: '#fffaf0', vl: 'bong', seg: 8 });
    }
    for (const s of [-1, 1]) k.cau(0.0045, { at: [s * 0.013, 0.1, 0.0305], mau: '#6b4438', seg: 6 });
    k.ong(
      [
        [-0.007, 0.088, 0.032],
        [0, 0.084, 0.033],
        [0.007, 0.088, 0.032],
      ],
      0.0018,
      { mau: '#6b4438', seg: 4 },
    );
  },
  'gau-bong': (k, m) => {
    const B = tron(m, '#fff6ea', 0.62);
    k.cau(0.095, { at: [0, 0.1, 0], co: [1, 1.05, 0.9], mau: m, vl: 'len' });
    k.cau(0.062, { at: [0, 0.1, 0.036], co: [1, 1.1, 0.85], mau: B, vl: 'len' });
    k.cau(0.085, { at: [0, 0.245, 0.008], co: [1.08, 0.95, 0.95], mau: m, vl: 'len' });
    k.cau(0.036, { at: [0, 0.225, 0.075], co: [1.1, 0.8, 0.8], mau: B, vl: 'len' });
    k.cau(0.011, { at: [0, 0.24, 0.104], co: [1.2, 0.8, 0.7], mau: '#5a3a30', vl: 'bong', seg: 8 });
    for (const s of [-1, 1]) {
      k.cau(0.03, { at: [s * 0.064, 0.318, 0], co: [1, 1, 0.55], mau: m, vl: 'len', seg: 12 });
      k.cau(0.018, { at: [s * 0.064, 0.318, 0.011], co: [1, 1, 0.5], mau: B, vl: 'vai', seg: 10 });
      k.cau(0.0085, { at: [s * 0.032, 0.26, 0.083], mau: '#3a2620', vl: 'bong', seg: 8 });
      k.cau(0.012, { at: [s * 0.05, 0.232, 0.073], co: [1, 0.6, 0.4], mau: '#f2aba2', seg: 8 });
      k.ong(
        [
          [s * 0.075, 0.16, 0.01],
          [s * 0.12, 0.11, 0.05],
          [s * 0.11, 0.075, 0.075],
        ],
        (t) => 0.032 - 0.006 * t,
        { mau: m, vl: 'len', seg: 12 },
      );
      k.ong(
        [
          [s * 0.05, 0.045, 0.03],
          [s * 0.075, 0.04, 0.1],
          [s * 0.08, 0.045, 0.135],
        ],
        0.04,
        { mau: m, vl: 'len', seg: 12 },
      );
      k.cau(0.026, { at: [s * 0.08, 0.046, 0.172], co: [1, 1, 0.35], mau: B, vl: 'vai', seg: 10 });
    }
    no(k, [0, 0.172, 0.078], 0.048, '#d9697e');
  },
  'khay-tra': (k) => {
    k.tien(
      [
        [0, 0],
        [0.15, 0],
        [0.165, 0.008],
        [0.17, 0.022],
        [0.163, 0.022],
        [0.155, 0.01],
        [0, 0.01],
      ],
      { co: [1.1, 1, 0.8], mau: '#c08a5e', vl: 'go', seg: 36 },
    );
    for (const s of [-1, 1])
      k.ong(
        [
          [s * 0.175, 0.016, -0.035],
          [s * 0.205, 0.03, 0],
          [s * 0.175, 0.016, 0.035],
        ],
        0.006,
        { mau: VANG, vl: 'kim' },
      );
    k.nhom({ at: [-0.075, 0.01, 0.02] }, () => tachTra(k));
    k.nhom({ at: [0.07, 0.01, -0.03] }, () => {
      k.tien(
        [
          [0, 0],
          [0.036, 0],
          [0.052, 0.02],
          [0.054, 0.055],
          [0.036, 0.085],
          [0.02, 0.092],
          [0, 0.092],
        ],
        { mau: '#fffaf0', vl: 'bong', seg: 28 },
      );
      k.tien(
        [
          [0, 0],
          [0.022, 0],
          [0.018, 0.01],
          [0, 0.014],
        ],
        { at: [0, 0.091, 0], mau: '#fffaf0', vl: 'bong', seg: 20 },
      );
      k.cau(0.0075, { at: [0, 0.11, 0], mau: '#d9697e', vl: 'bong', seg: 8 });
      k.ong(
        [
          [0.05, 0.035, 0],
          [0.075, 0.045, 0],
          [0.085, 0.08, 0],
        ],
        (t) => 0.011 - 0.005 * t,
        { mau: '#fffaf0', vl: 'bong' },
      );
      k.ong(
        [
          [-0.045, 0.07, 0],
          [-0.08, 0.075, 0],
          [-0.08, 0.035, 0],
          [-0.05, 0.028, 0],
        ],
        0.0055,
        { mau: '#fffaf0', vl: 'bong' },
      );
      for (const a of [0, 1.1, -1.1])
        hoaNho(k, a ? 0.01 : 0.017, a ? '#8fae7e' : '#d9697e', { at: [Math.sin(a) * 0.054, 0.045, Math.cos(a) * 0.054], xoay: [nua, a, 0] });
      k.tien(
        [
          [0.0535, 0.062],
          [0.0545, 0.064],
          [0.052, 0.067],
        ],
        { mau: '#d9697e', vl: 'bong', seg: 28 },
      );
    });
    k.nhom({ at: [0.065, 0.01, 0.068] }, () => {
      k.tru(0.045, 0.005, { mau: '#fffaf0', vl: 'bong', seg: 22 });
      for (const [x, z, c] of [
        [-0.016, 0, '#f3b8b0'],
        [0.018, 0.008, '#cfe0b8'],
        [0.002, -0.02, '#f7dfa6'],
      ] as const)
        k.nhom({ at: [x, 0.005, z] }, () => {
          k.tien(
            [
              [0, 0],
              [0.012, 0],
              [0.0145, 0.004],
              [0.0135, 0.0075],
              [0, 0.0075],
            ],
            { mau: c, seg: 14 },
          );
          k.tru(0.0125, 0.004, { at: [0, 0.0072, 0], mau: '#fffaf0', seg: 14, bo: 0.001 });
          k.tien(
            [
              [0, 0],
              [0.0135, 0],
              [0.0145, 0.004],
              [0.01, 0.0085],
              [0, 0.0095],
            ],
            { at: [0, 0.011, 0], mau: c, seg: 14 },
          );
        });
    });
  },
  'chau-nho': (k, m) => {
    chauHoa(k, 0.055, 0.085, m, '#c8566a');
    const r = ngau(4);
    for (let i = 0; i < 12; i++) {
      const a = i * 2.4,
        q = 0.012 + i * 0.003;
      k.them(phien(0.1, 0.045, 0.7, 0.3), {
        at: [Math.cos(a) * q, 0.075, Math.sin(a) * q],
        xoay: [0.3 + i * 0.06, nua - a, 0],
        mau: tron('#8db07a', '#4d7f56', r()),
        vl: 'la',
      });
    }
  },
  'guong-tron': (k, m) => {
    k.them(new T.CylinderGeometry(0.27, 0.27, 0.02, 44), { at: [0, 0, 0.012], xoay: [nua, 0, 0], mau: m });
    k.them(new T.CylinderGeometry(0.25, 0.25, 0.006, 44), { at: [0, 0, 0.025], xoay: [nua, 0, 0], mau: '#cfe4e6', vl: 'bong' });
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * nua * 4;
      k.cau(0.024, { at: [Math.cos(a) * 0.272, Math.sin(a) * 0.272, 0.02], mau: m, vl: m === '#e2ad55' ? 'kim' : 'go', seg: 9 });
    }
    for (const [x, l] of [
      [-0.07, 0.3],
      [-0.02, 0.2],
    ])
      k.hop(0.014, l, 0.002, { at: [x, 0.02, 0.0295], xoay: [0, 0, -0.5], mau: '#ffffff', vl: 'bong', bo: 0.001 });
    no(k, [0, 0.31, 0.035], 0.08, '#e9a59a');
  },
};
void GO;
void GO_DAM;
