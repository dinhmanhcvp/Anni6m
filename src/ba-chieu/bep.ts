// Cầu thang, gian bếp có bàn ăn ở tầng dưới, lan can lối xuống và ban công ở tầng trên. Đồ cố định, không dời được.
import * as T from 'three';
import { THANG } from '../du-lieu/nha-3d';
import type { Vat } from './do-dat';
import { hoaHong, hoaNho } from './do';
import { Khoi, matCong, ngau, tron, type V3 } from './khoi';
import { bonHoa } from './nha';

const nua = Math.PI / 2,
  KEM = '#fffaf0',
  VANG = '#e2ad55',
  GO = '#c79468',
  XANH = '#a9c4b6';
/** Con tiện lan can. */
const conTien = (k: Khoi, x: number, y: number, z: number, h: number) =>
  k.tien(
    [
      [0, 0],
      [0.022, 0],
      [0.022, 0.05],
      [0.012, 0.08],
      [0.022, h * 0.3],
      [0.026, h * 0.42],
      [0.012, h * 0.62],
      [0.012, h * 0.8],
      [0.022, h * 0.9],
      [0.022, h],
      [0, h],
    ],
    { at: [x, y, z], mau: KEM, seg: 10 },
  );
const tru = (k: Khoi, x: number, y: number, z: number, h: number) => {
  k.hop(0.09, h, 0.09, { at: [x, y + h / 2, z], mau: KEM, bo: 0.014 });
  k.hop(0.12, 0.03, 0.12, { at: [x, y + h, z], mau: GO, vl: 'go', bo: 0.01 });
  k.cau(0.045, { at: [x, y + h + 0.05, z], mau: GO, vl: 'go', seg: 14 });
};

export function dungThang(k: Khoi, y0: number, y1: number) {
  const n = THANG.bac,
    L = THANG.x0 - THANG.x1,
    H = y1 - y0,
    b = L / n,
    h = H / n,
    zc = (THANG.z0 + THANG.z1) / 2,
    W = THANG.z1 - THANG.z0;
  for (let i = 0; i < n; i++) {
    const x = THANG.x0 - (i + 0.5) * b,
      y = y0 + (i + 1) * h;
    k.hop(b + 0.04, 0.04, W + 0.02, { at: [x + 0.02, y - 0.02, zc + 0.01], mau: tron(GO, '#a9714c', ((i * 5) % 4) / 9), vl: 'go', bo: 0.012 });
    k.hop(0.025, h - 0.03, W, { at: [x + b / 2 - 0.012, y - h / 2 - 0.015, zc], mau: KEM, bo: 0.004 });
    k.hop(b, y - y0 - 0.04, 0.03, { at: [x, y0 + (y - y0 - 0.04) / 2, THANG.z1 - 0.02], mau: '#fbeedd', bo: 0.003 });
    k.hop(b - 0.05, 0.012, 0.5, { at: [x + 0.02, y + 0.002, zc], mau: '#e39b96', vl: 'len', bo: 0.003 });
    conTien(k, x, y, THANG.z1 - 0.02, 0.62);
  }
  tru(k, THANG.x0 + 0.02, y0, THANG.z1 - 0.02, 0.98);
  k.ong(
    [
      [THANG.x0 + 0.02, y0 + 0.86, THANG.z1 - 0.02],
      [THANG.x1 + b * 0.5, y1 + 0.64, THANG.z1 - 0.02],
    ],
    0.032,
    { mau: GO, vl: 'go', seg: 10, doan: 2 },
  );
  // tủ nhỏ cửa vòm dưới gầm thang, ô phào và giỏ mây
  k.nhom({ at: [-6.45, y0, THANG.z1] }, () => {
    const d = (w: number, h: number) => {
      const q = new T.Shape();
      q.moveTo(-w, 0);
      q.lineTo(w, 0);
      q.lineTo(w, h - w);
      q.absarc(0, h - w, w, 0, Math.PI, false);
      q.closePath();
      return q;
    };
    k.tam(d(0.4, 1.42), 0.03, { at: [0, 0.02, -0.004], mau: KEM, vat: 0.008 });
    k.tam(d(0.34, 1.33), 0.03, { at: [0, 0.04, 0.012], mau: '#f3c6bc', vl: 'go', vat: 0.008 });
    k.tam(d(0.25, 1.14), 0.014, { at: [0, 0.12, 0.04], mau: '#f9ded6', vl: 'go', vat: 0.005 });
    hoaNho(k, 0.07, '#fffaf0', { at: [0, 0.82, 0.06], xoay: [nua, 0, 0], nhuy: VANG });
    k.cau(0.022, { at: [0.27, 0.7, 0.06], mau: VANG, vl: 'kim', seg: 12 });
  });
  k.nhom({ at: [-5.45, y0, THANG.z1] }, () => {
    for (const [x, w, h] of [
      [0, 0.42, 0.92],
      [0.52, 0.36, 0.5],
    ] as const) {
      for (const s of [-1, 1]) {
        k.hop(0.022, h, 0.02, { at: [x + (s * w) / 2, 0.1 + h / 2, 0.01], mau: KEM, bo: 0.007 });
        k.hop(w, 0.022, 0.02, { at: [x, 0.1 + h / 2 + (s * h) / 2, 0.01], mau: KEM, bo: 0.007 });
      }
    }
  });
  for (const f of [0.28, 0.55, 0.82]) {
    const x = THANG.x0 - L * f,
      y = y0 + H * f + 1.15;
    k.hop(0.34, 0.42, 0.025, { at: [x, y, THANG.z0 + 0.025], mau: VANG, vl: 'kim', bo: 0.01 });
    k.hop(0.28, 0.36, 0.028, { at: [x, y, THANG.z0 + 0.027], mau: '#fff6ea', bo: 0.003 });
    hoaHong(k, 0.05, f > 0.5 ? '#f3c0b4' : '#e58f95', { at: [x, y + 0.02, THANG.z0 + 0.045], xoay: [nua, 0, 0] });
  }
}
/** Lan can quanh lỗ thang ở tầng trên. */
export function lanCanThang(k: Khoi, y: number) {
  const z = THANG.z1 + 0.04,
    n = 16;
  for (let i = 0; i <= n; i++) {
    const x = THANG.x1 + 0.1 + (i * (THANG.x0 - THANG.x1 - 0.1)) / n;
    if (i % 8 === 0) tru(k, x, y, z, 0.88);
    else conTien(k, x, y, z, 0.74);
  }
  k.ong(
    [
      [THANG.x1 + 0.1, y + 0.77, z],
      [THANG.x0, y + 0.77, z],
    ],
    0.03,
    { mau: GO, vl: 'go', seg: 10, doan: 1 },
  );
  for (let i = 1; i < 5; i++) conTien(k, THANG.x0 + 0.02, y, z - i * 0.2, 0.74);
  k.ong(
    [
      [THANG.x0 + 0.02, y + 0.77, z],
      [THANG.x0 + 0.02, y + 0.77, THANG.z0 + 0.05],
    ],
    0.03,
    { mau: GO, vl: 'go', seg: 10, doan: 1 },
  );
}
/** Ban công trên hiên: sàn gỗ, lan can con tiện, bồn hoa và đèn lồng nhỏ. */
export function dungBanCong(k: Khoi, y: number, x0: number, x1: number, z0: number, z1: number) {
  const W = x1 - x0 + 0.28,
    D = z1 - z0 + 0.3,
    cz = (z0 + z1) / 2 + 0.02;
  k.hop(W, 0.1, D, { at: [(x0 + x1) / 2, y - 0.055, cz], mau: KEM, bo: 0.02 });
  for (let i = 0; i < 7; i++)
    k.hop(W - 0.1, 0.016, D / 7 - 0.012, {
      at: [(x0 + x1) / 2, y + 0.002, z0 - 0.1 + ((i + 0.5) * D) / 7],
      mau: tron(GO, '#b9835a', ((i * 3) % 4) / 5),
      vl: 'go',
      bo: 0.004,
    });
  const zr = z1 + 0.12,
    xs = [x0 - 0.08, x1 + 0.08];
  const doan = (a: V3, b: V3) => {
    const L = Math.hypot(b[0] - a[0], b[2] - a[2]),
      n = Math.round(L / 0.135);
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        x = a[0] + (b[0] - a[0]) * t,
        z = a[2] + (b[2] - a[2]) * t;
      if (i === 0 || i === n) tru(k, x, y, z, 0.8);
      else conTien(k, x, y, z, 0.68);
    }
    k.ong(
      [
        [a[0], y + 0.7, a[2]],
        [b[0], y + 0.7, b[2]],
      ],
      0.03,
      { mau: KEM, seg: 10, doan: 1 },
    );
  };
  doan([xs[0], 0, zr], [xs[1], 0, zr]);
  for (const x of xs) doan([x, 0, z0], [x, 0, zr]);
  for (const s of [-1, 1]) k.nhom({ at: [s * 1.18, y + 0.62, zr + 0.13] }, () => bonHoa(k, 1.5, 21 + s));
  for (const s of [-1, 1])
    k.nhom({ at: [s * (x1 + 0.02), y - 0.3, z0 - 0.02], xoay: [0, 0, 0] }, () =>
      k.ong(
        [
          [0, -0.35, 0],
          [0, -0.08, 0.1],
          [0, 0.2, 0.55],
        ],
        0.03,
        { mau: KEM, seg: 8 },
      ),
    );
}

/** Bếp kem gỗ sồi: dãy tủ chữ L; bàn ăn là món dời được nên tự tính. */
const VAT_BEP_KEM: typeof VAT_BEP = [
  [-7.62, 0.1, 0.64, 3.4],
  [-6.6, 1.48, 1.44, 0.66],
];
const VAT_BEP: [number, number, number, number, number?][] = [
  [-7.63, 0.1, 0.62, 2.6],
  [-4.86, 0.52, 0, 0, 0.5],
  [-7.55, 1.52, 0.6, 0.4],
];
export const vatBep = (kem: boolean): Vat[] => (kem ? VAT_BEP_KEM : VAT_BEP).map(([x, z, w, d, r]) => ({ x, z, w, d, a: 0, ...(r ? { r } : {}) }));
/** Bếp: dãy tủ sát tường tây có bồn rửa, bếp nấu, kệ treo; tủ lạnh cổ; bàn ăn tròn ba đôn; đèn thả. */
export function dungBep(k: Khoi, y: number) {
  const X = -7.94;
  const canh = (z: number, w: number, m: string) => {
    k.hop(0.024, 0.56, w - 0.02, { at: [X + 0.6, 0.44, z], mau: m, vl: 'go', bo: 0.008 });
    k.hop(0.014, 0.42, w - 0.14, { at: [X + 0.614, 0.44, z], mau: tron(m, '#fff', 0.22), vl: 'go', bo: 0.006 });
    k.cau(0.018, { at: [X + 0.635, 0.58, z + w * 0.32], mau: VANG, vl: 'kim', seg: 10 });
  };
  k.nhom({ at: [0, y, 0] }, () => {
    k.hop(0.56, 0.1, 2.56, { at: [X + 0.29, 0.06, 0.1], mau: '#e7d5c0', bo: 0.01 });
    k.hop(0.58, 0.7, 2.6, { at: [X + 0.29, 0.47, 0.1], mau: XANH, vl: 'go', bo: 0.012 });
    for (const z of [-0.86, -0.36, 0.62, 1.1]) canh(z, 0.48, XANH);
    k.hop(0.02, 0.64, 0.54, { at: [X + 0.59, 0.46, 0.13], mau: '#fff6ea', vl: 'bong', bo: 0.02 });
    k.hop(0.012, 0.3, 0.4, { at: [X + 0.604, 0.42, 0.13], mau: '#6b5148', vl: 'bong', bo: 0.02 });
    k.ong(
      [
        [X + 0.63, 0.66, -0.08],
        [X + 0.63, 0.66, 0.34],
      ],
      0.012,
      { mau: VANG, vl: 'kim', seg: 8, doan: 1 },
    );
    for (let i = 0; i < 4; i++) k.tru(0.018, 0.02, { at: [X + 0.605, 0.735, -0.05 + i * 0.12], xoay: [0, 0, -nua], mau: VANG, vl: 'kim', seg: 12 });
    k.hop(0.66, 0.045, 2.66, { at: [X + 0.32, 0.845, 0.1], mau: '#fff3e2', vl: 'bong', bo: 0.016 });
    k.hop(0.03, 0.5, 2.6, { at: [X + 0.018, 1.12, 0.1], mau: '#fdf3e6', bo: 0.004 });
    const r = ngau(31);
    for (let i = 0; i < 18; i++)
      for (let j = 0; j < 3; j++)
        k.hop(0.012, 0.15, 0.135, {
          at: [X + 0.036, 0.95 + j * 0.16, -1.13 + i * 0.145],
          mau: tron('#fffaf2', (i + j) % 5 ? '#f7e6da' : '#e9a9a4', 0.4 + r() * 0.3),
          vl: 'bong',
          bo: 0.006,
        });
    // bếp nấu, ấm, nồi
    for (const [x, z] of [
      [0.2, 0.02],
      [0.2, 0.26],
      [0.44, 0.02],
      [0.44, 0.26],
    ] as const)
      k.tien(
        [
          [0.05, 0],
          [0.07, 0.004],
          [0.07, 0.012],
          [0.05, 0.014],
        ],
        { at: [X + x, 0.868, z], mau: '#5a4640', vl: 'bong', seg: 18 },
      );
    k.tien(
      [
        [0, 0],
        [0.085, 0],
        [0.1, 0.03],
        [0.1, 0.1],
        [0.092, 0.13],
        [0.05, 0.145],
        [0, 0.148],
      ],
      { at: [X + 0.42, 0.884, 0.02], mau: '#e58f86', vl: 'bong', seg: 24 },
    );
    k.cau(0.016, { at: [X + 0.42, 1.045, 0.02], mau: VANG, vl: 'kim' });
    k.ong(
      [
        [X + 0.42, 1.02, -0.07],
        [X + 0.42, 1.12, -0.03],
        [X + 0.42, 1.12, 0.07],
        [X + 0.42, 1.02, 0.11],
      ],
      0.008,
      { mau: '#7a4f3a', vl: 'go', seg: 6 },
    );
    k.ong(
      [
        [X + 0.5, 0.95, 0.02],
        [X + 0.56, 0.99, 0.02],
        [X + 0.575, 1.03, 0.02],
      ],
      (t) => 0.016 - 0.006 * t,
      { mau: '#e58f86', vl: 'bong', seg: 8 },
    );
    k.tien(
      [
        [0, 0],
        [0.1, 0],
        [0.11, 0.02],
        [0.11, 0.11],
        [0.12, 0.115],
        [0.12, 0.125],
        [0.02, 0.15],
        [0, 0.15],
      ],
      { at: [X + 0.2, 0.884, 0.26], mau: '#fff0dc', vl: 'bong', seg: 24 },
    );
    k.cau(0.016, { at: [X + 0.2, 1.045, 0.26], mau: VANG, vl: 'kim' });
    // bồn rửa, vòi đồng
    k.hop(0.42, 0.02, 0.56, { at: [X + 0.34, 0.87, -0.62], mau: '#fffaf4', vl: 'bong', bo: 0.009 });
    k.hop(0.32, 0.012, 0.44, { at: [X + 0.34, 0.879, -0.62], mau: '#dcd2c8', vl: 'bong', bo: 0.005 });
    k.ong(
      [
        [X + 0.1, 0.86, -0.62],
        [X + 0.1, 1.12, -0.62],
        [X + 0.18, 1.19, -0.62],
        [X + 0.27, 1.13, -0.62],
        [X + 0.28, 1.06, -0.62],
      ],
      0.013,
      { mau: VANG, vl: 'kim', seg: 8 },
    );
    // thớt, bánh, lọ, bình hoa
    k.hop(0.24, 0.02, 0.34, { at: [X + 0.36, 0.88, 0.74], mau: '#c99a6b', vl: 'go', bo: 0.01 });
    k.tien(
      [
        [0, 0],
        [0.07, 0],
        [0.085, 0.03],
        [0.07, 0.07],
        [0.03, 0.09],
        [0, 0.092],
      ],
      { at: [X + 0.36, 0.89, 0.74], mau: '#e0a463', seg: 18, co: [1, 1, 1.5] },
    );
    for (const [z, m, h] of [
      [1.0, '#e9b9b3', 0.15],
      [1.12, '#f0cd92', 0.12],
      [1.23, '#a9bfd3', 0.14],
    ] as const) {
      k.tru(0.045, h, { at: [X + 0.14, 0.868, z], mau: m, vl: 'bong', seg: 18 });
      k.tru(0.034, 0.03, { at: [X + 0.14, 0.868 + h, z], mau: GO, vl: 'go', seg: 14 });
    }
    // kệ treo có chén đĩa
    for (const yy of [1.56, 1.92]) {
      k.hop(0.24, 0.03, 1.5, { at: [X + 0.13, yy, 0.1], mau: GO, vl: 'go', bo: 0.01 });
      for (const s of [-0.62, 0.82])
        k.ong(
          [
            [X + 0.01, yy - 0.14, s],
            [X + 0.05, yy - 0.04, s],
            [X + 0.22, yy - 0.02, s],
          ],
          0.009,
          { mau: VANG, vl: 'kim', seg: 6 },
        );
    }
    for (let i = 0; i < 6; i++) {
      const z = -0.5 + i * 0.24,
        m = ['#fff3e4', '#e9b9b3', '#a9c3b4', '#fff3e4', '#a9bfd3', '#f0cd92'][i];
      if (i % 2)
        k.tien(
          [
            [0.07, 0],
            [0.09, 0.012],
            [0.092, 0.016],
            [0, 0.01],
          ],
          { at: [X + 0.06, 1.665, z], xoay: [0, 0, -1.36], mau: m, vl: 'bong', seg: 24 },
        );
      else {
        k.tien(
          [
            [0, 0],
            [0.026, 0],
            [0.034, 0.012],
            [0.044, 0.07],
            [0.04, 0.07],
            [0.03, 0.015],
            [0, 0.012],
          ],
          { at: [X + 0.13, 1.575, z], mau: m, vl: 'bong', seg: 18 },
        );
        k.ong(
          [
            [X + 0.13, 1.625, z + 0.042],
            [X + 0.13, 1.625, z + 0.068],
            [X + 0.13, 1.595, z + 0.05],
          ],
          0.005,
          { mau: m, vl: 'bong', seg: 6 },
        );
      }
    }
    for (let i = 0; i < 4; i++) {
      const z = -0.45 + i * 0.34;
      k.tru(0.05, 0.13 + (i % 2) * 0.04, { at: [X + 0.13, 1.935, z], mau: ['#f6d9cf', '#cfe0d4', '#f8e6bd', '#d5dfec'][i], vl: 'bong', seg: 18 });
      k.tru(0.04, 0.025, { at: [X + 0.13, 2.065 + (i % 2) * 0.04, z], mau: GO, vl: 'go', seg: 14 });
    }
    k.nhom({ at: [X + 0.13, 1.94, 0.92] }, () => {
      k.tien(
        [
          [0, 0],
          [0.05, 0],
          [0.065, 0.06],
          [0.04, 0.1],
          [0.048, 0.12],
        ],
        { mau: '#e58f86', vl: 'bong', seg: 18 },
      );
      for (let i = 0; i < 7; i++) {
        const a = i * 2.4;
        hoaNho(k, 0.034, i % 2 ? '#fff6ea' : '#f3c0b4', { at: [Math.cos(a) * 0.045, 0.16 + (i % 3) * 0.03, Math.sin(a) * 0.05], xoay: [0.5, a, 0] });
      }
    });
    // tủ lạnh dáng cổ
    k.nhom({ at: [X + 0.34, 0, 1.52], xoay: [0, nua, 0] }, () => {
      k.hop(0.4, 1.42, 0.58, { at: [0, 0.78, 0], mau: '#f0b9b0', vl: 'bong', bo: 0.09, seg: 4 });
      for (const s of [-1, 1]) k.tru(0.02, 0.08, { at: [s * 0.14, 0, 0.2], mau: VANG, vl: 'kim' });
      k.hop(0.41, 0.012, 0.02, { at: [0, 1.06, 0.285], mau: '#d9958c', bo: 0.003 });
      k.hop(0.03, 0.22, 0.04, { at: [-0.14, 1.22, 0.31], mau: VANG, vl: 'kim', bo: 0.012 });
      k.hop(0.03, 0.3, 0.04, { at: [-0.14, 0.82, 0.31], mau: VANG, vl: 'kim', bo: 0.012 });
      hoaNho(k, 0.03, '#fff6ea', { at: [0.08, 1.28, 0.295], xoay: [nua, 0, 0] });
      k.hop(0.1, 0.12, 0.004, { at: [0.08, 0.9, 0.294], mau: '#fffaf0', bo: 0.001 });
    });
    // bàn ăn tròn khăn ren, ba đôn, bữa sáng
    k.nhom({ at: [-4.86, 0, 0.52] }, () => {
      k.tien(
        [
          [0, 0],
          [0.2, 0],
          [0.21, 0.02],
          [0.08, 0.06],
          [0.05, 0.12],
          [0.045, 0.5],
          [0.08, 0.62],
          [0.1, 0.66],
          [0, 0.66],
        ],
        { mau: KEM, vl: 'go', seg: 24 },
      );
      k.tru(0.48, 0.035, { at: [0, 0.66, 0], mau: GO, vl: 'go', seg: 44, bo: 0.012 });
      k.them(
        matCong(
          (u, v) => {
            const a = u * nua * 4,
              d = v * 0.62,
              rr = d < 0.47 ? d : 0.47 + Math.min(0.035, d - 0.47),
              yy = d < 0.47 ? 0.7 : 0.7 - (d - 0.47) * 1.05;
            const g = 1 + (d > 0.47 ? (0.035 * Math.sin(a * 12) * (d - 0.47)) / 0.15 : 0);
            return [Math.cos(a) * rr * g, yy, -Math.sin(a) * rr * g];
          },
          96,
          14,
          true,
        ),
        { mau: '#fff6ea', vl: 'rem' },
      );
      k.tien(
        [
          [0, 0],
          [0.05, 0],
          [0.07, 0.05],
          [0.045, 0.1],
          [0.055, 0.13],
        ],
        { at: [0, 0.705, 0], mau: '#8fb0c4', vl: 'bong', seg: 20 },
      );
      for (let i = 0; i < 9; i++) {
        const a = i * 2.4,
          q = 0.02 + i * 0.007;
        hoaHong(k, 0.034, i % 3 ? '#f3bdb2' : '#fff0e6', { at: [Math.cos(a) * q, 0.86 + (i % 3) * 0.025, Math.sin(a) * q], xoay: [0.35, a, 0] });
      }
      for (const [a, m] of [
        [0.5, '#e9b9b3'],
        [2.6, '#a9c3b4'],
        [4.7, '#f0cd92'],
      ] as const) {
        const c = Math.cos(a),
          s = Math.sin(a);
        k.tien(
          [
            [0, 0],
            [0.07, 0],
            [0.1, 0.012],
            [0.102, 0.016],
            [0.07, 0.006],
            [0, 0.005],
          ],
          { at: [c * 0.3, 0.706, s * 0.3], mau: '#fffaf4', vl: 'bong', seg: 26 },
        );
        k.tien(
          [
            [0, 0],
            [0.024, 0],
            [0.04, 0.05],
            [0.036, 0.05],
            [0.02, 0.008],
            [0, 0.008],
          ],
          { at: [c * 0.3, 0.712, s * 0.3], mau: m, vl: 'bong', seg: 18 },
        );
        k.nhom({ at: [c * 0.8, 0, s * 0.8] }, () => {
          for (let j = 0; j < 4; j++) {
            const b = j * nua + 0.6;
            k.ong(
              [
                [Math.cos(b) * 0.13, 0.4, Math.sin(b) * 0.13],
                [Math.cos(b) * 0.17, 0, Math.sin(b) * 0.17],
              ],
              0.014,
              { mau: GO, vl: 'go', seg: 8, doan: 1 },
            );
          }
          k.tru(0.18, 0.03, { at: [0, 0.39, 0], mau: GO, vl: 'go', seg: 28 });
          k.goi(0.36, 0.09, 0.36, { at: [0, 0.455, 0], mau: m, vl: 'vai', phong: 0.5, bo: 2.2 });
        });
      }
    });
    // đèn thả trên bàn
    k.ong(
      [
        [-4.86, 2.7, 0.52],
        [-4.86, 2.16, 0.52],
      ],
      0.006,
      { mau: VANG, vl: 'kim', doan: 1, seg: 6 },
    );
    k.tien(
      [
        [0.2, 0],
        [0.19, 0.03],
        [0.12, 0.12],
        [0.045, 0.17],
        [0.02, 0.2],
        [0, 0.2],
      ],
      { at: [-4.86, 1.98, 0.52], mau: '#f3c0b4', mauTren: '#fbe0d4', vl: 'rem', seg: 30 },
    );
    k.cau(0.05, { at: [-4.86, 1.99, 0.52], mau: '#ffe3a6', vl: 'den', seg: 12 });
  });
}
