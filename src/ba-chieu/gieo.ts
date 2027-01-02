// Luống hoa trong vườn 3D: gieo, tưới, hoa lớn qua bốn chặng, dời và hái. Dùng chung dữ liệu vườn với bản 2D.
import * as T from 'three';
import type { Cay, TienTrinh } from '../luu';
import { hoaHiem, loaiHoa, PHUT_TU_LON, timHoa } from '../du-lieu/vuon';
import { canhKyNiem } from '../du-lieu/ky-niem-3d';
import { amThanh } from '../am-thanh';
import { cacTab, h, hangMau, nut } from '../giao-dien/chung';
import { hoaNho } from './do';
import { haiMat, layGio, vienMem } from './chat-lieu';
import { hinhHiem, laHiem, mauQuang, nangXuyen, tamHiem, tuSang } from './hoa-hiem';
import type { Quang } from './quang';
import { Khoi, matCong, ngau, phien, tron, type V3 } from './khoi';
import { LUONG } from './dat';

const XA = 930 / 1360,
  GAN = 1330 / 1360,
  NEN = 0.1; // khoảng y của vườn 2D
const LA = '#6f9d58',
  LA2 = '#93bd6c',
  RW = LUONG.w - 0.55,
  RD = LUONG.d - 0.6;
export const choCay = (c: Pick<Cay, 'x' | 'y'>) => ({ x: LUONG.x + (c.x - 0.5) * RW, z: LUONG.z + ((c.y - XA) / (GAN - XA) - 0.5) * RD });
const nguoc = (x: number, z: number) => ({
  x: T.MathUtils.clamp((x - LUONG.x) / RW + 0.5, 0.015, 0.985),
  y: XA + T.MathUtils.clamp((z - LUONG.z) / RD + 0.5, 0, 1) * (GAN - XA),
});
export const canhLuong = (x: number, z: number, le = 1) => Math.abs(x - LUONG.x) < LUONG.w / 2 + le && Math.abs(z - LUONG.z) < LUONG.d / 2 + le;

type Than = { goc: V3; dinh: V3; r: number };
function than(k: Khoi, t: Than, mau = LA) {
  const [a, b, c] = t.goc,
    [x, y, z] = t.dinh;
  k.ong(
    [
      [a, b, c],
      [a + (x - a) * 0.3, b + (y - b) * 0.5, c + (z - c) * 0.3],
      [x, y, z],
    ],
    (u) => t.r * (1 - 0.35 * u),
    { mau, mauTren: LA2, doan: 5, seg: 6, vl: 'la' },
  );
}
const la = (k: Khoi, dai: number, rong: number, y: number, a: number, nga: number, mau = LA, cong = 0.8) =>
  k.nhom({ at: [0, y, 0], xoay: [0, a, 0] }, () =>
    k.them(phien(dai, rong, cong, 0.3, { nu: 3, nv: 6 }), { xoay: [nga, 0, 0], mau, mauTren: tron(mau, LA2, 0.7), vl: 'la' }),
  );
function cucNo(k: Khoi, R: number, m: string) {
  for (const [l, y, a, c] of [
    [R, 0, 0, 1.38],
    [R * 0.88, 0.005, 0.24, 1.2],
  ] as const)
    for (let i = 0; i < 13; i++)
      k.nhom({ at: [0, y, 0], xoay: [0, (i / 13) * 6.283 + a, 0] }, () =>
        k.them(phien(l, l * 0.34, 0.35, 0.15, { nu: 2, nv: 4, bung: 0.66 }), { xoay: [c, 0, 0], mau: tron(m, '#f3d9a8', 0.3), mauTren: m, vl: 'la' }),
      );
  k.cau(R * 0.3, { at: [0, 0.009, 0], mau: '#e0982c', mauTren: '#ffd766', co: [1, 0.55, 1], vl: 'la', seg: 10 });
}
const TAN: Record<string, (k: Khoi, m: string, no: number, r: () => number) => void> = {
  'cuc-hoa-mi'(k, m, no, r) {
    for (let i = 0; i < 9; i++) la(k, 0.16 + r() * 0.08, 0.035, 0.01, i * 2.4, 0.75 + r() * 0.3);
    const n = 7;
    for (let i = 0; i < n; i++) {
      const a = i * 2.4 + 0.3,
        q = 0.05 + 0.1 * Math.sqrt(i / n),
        H = 0.4 - (0.16 * i) / n + r() * 0.06,
        d: V3 = [Math.cos(a) * q * 1.6, H, Math.sin(a) * q * 1.6];
      than(k, { goc: [Math.cos(a) * 0.02, 0, Math.sin(a) * 0.02], dinh: d, r: 0.007 });
      if (no) k.nhom({ at: d, xoay: [Math.sin(a) * 0.45, 0, -Math.cos(a) * 0.45] }, () => cucNo(k, 0.07, m));
      else k.cau(0.022, { at: d, mau: tron(m, LA2, 0.35), vl: 'la', seg: 8, co: [1, 1.15, 1] });
    }
  },
  tulip(k, m, no, r) {
    for (let i = 0; i < 3; i++) {
      const a = i * 2.1 + 0.4,
        q = i ? 0.09 : 0.01,
        H = 0.52 - i * 0.07 + r() * 0.04,
        d: V3 = [Math.cos(a) * q * 1.4, H, Math.sin(a) * q * 1.4];
      k.nhom({ at: [Math.cos(a) * q * 0.6, 0, Math.sin(a) * q * 0.6] }, () => {
        la(k, 0.36, 0.075, 0, a, 0.28, '#7da777', 0.7);
        la(k, 0.3, 0.065, 0, a + 2.6, 0.36, '#7da777', 0.8);
      });
      than(k, { goc: [Math.cos(a) * q * 0.6, 0, Math.sin(a) * q * 0.6], dinh: d, r: 0.011 }, '#86b06c');
      k.nhom({ at: d, xoay: [Math.sin(a) * 0.16, a, -Math.cos(a) * 0.16] }, () => {
        // ba cánh ngoài ôm ba cánh trong: cánh uốn theo chiếc chén tròn nên mặt trơn, miệng hé, đầu cánh hơi nhọn
        const canh = (l: number) =>
          matCong(
            (u, v) => {
              const R =
                  (no ? 0.013 + 0.041 * Math.sin(Math.PI * (v * 0.64 + 0.06)) + 0.006 * v ** 5 : 0.007 + 0.026 * Math.sin(Math.PI * (v * 0.8 + 0.08))) *
                  (1 - l * 0.1),
                a = (u - 0.5) * 2.45 * Math.sin(Math.PI * v ** 0.7) ** 0.6;
              return [Math.sin(a) * R, v * (no ? 0.145 : 0.115) * (1 - l * 0.05), Math.cos(a) * R];
            },
            5,
            7,
            false,
            (u, v) => {
              const s = 0.86 + 0.14 * v - 0.1 * Math.abs(u - 0.5) * 2;
              return [s, s, s];
            },
          );
        for (const l of [0, 1])
          for (let j = 0; j < 3; j++)
            k.them(canh(l), {
              at: [0, -0.008, 0],
              xoay: [0, ((j + l * 0.5) / 3) * 6.283, 0],
              mau: tron(m, l ? '#fff2d8' : '#c9d8a4', l ? 0.1 : 0.3),
              mauTren: tron(m, '#fff6ec', l ? 0.22 : 0.1),
              vl: 'la',
            });
        if (no) k.cau(0.014, { at: [0, 0.04, 0], mau: '#f3d673', vl: 'la', seg: 6, co: [1, 2.6, 1] });
      });
    }
  },
  'oai-huong'(k, m, no, r) {
    for (let i = 0; i < 12; i++) la(k, 0.2 + r() * 0.1, 0.018, 0, i * 2.4, 0.45 + r() * 0.4, '#8fae8c');
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4,
        q = 0.02 + 0.1 * Math.sqrt(i / 9),
        H = 0.5 - (0.12 * i) / 9 + r() * 0.06,
        d: V3 = [Math.cos(a) * q * 1.9, H, Math.sin(a) * q * 1.9];
      than(k, { goc: [Math.cos(a) * q * 0.3, 0, Math.sin(a) * q * 0.3], dinh: d, r: 0.0055 }, '#86a77f');
      const N = no ? 15 : 7;
      for (let j = 0; j < N; j++) {
        const t = j / N,
          b = j * 2.4,
          R = 0.019 * (1 - t * 0.7) * (no ? 1 : 0.6);
        k.cau((no ? 0.0165 : 0.01) * (1 - t * 0.45), {
          at: [d[0] + Math.cos(b) * R, d[1] - 0.12 + t * 0.16, d[2] + Math.sin(b) * R],
          mau: tron(no ? m : tron(m, LA, 0.4), '#fff', 0.3 * r()),
          vl: 'la',
          seg: 5,
          co: [1, 1.35, 1],
        });
      }
    }
  },
  'huong-duong'(k, m, no) {
    const d: V3 = [0.03, 0.92, 0.04];
    than(k, { goc: [0, 0, 0], dinh: d, r: 0.02 }, '#7fa85e');
    for (let i = 0; i < 6; i++) la(k, 0.25 - i * 0.02, 0.17 - i * 0.014, 0.1 + i * 0.12, i * 2.4, 1.05, '#7aa85a', 1);
    k.nhom({ at: d, xoay: [0.95, 0.12, 0] }, () => {
      k.cau(0.075, { at: [0, -0.03, 0], co: [1, 0.45, 1], mau: '#7fa85e', vl: 'la', seg: 14 });
      if (no) {
        for (const [R, y, n, l, cc] of [
          [0.07, -0.004, 17, 0.15, 1.35],
          [0.06, 0.012, 15, 0.12, 1.12],
        ] as const)
          for (let i = 0; i < n; i++)
            k.nhom({ xoay: [0, ((i + y * 40) / n) * 6.283, 0] }, () =>
              k.them(phien(l, 0.058, 0.35, 0.3, { nu: 3, nv: 5, bung: 0.5 }), {
                at: [0, y, R],
                xoay: [cc, 0, 0],
                mau: tron(m, '#e8912c', 0.2),
                mauTren: tron(m, '#fff3bd', 0.25),
                vl: 'la',
              }),
            );
        k.cau(0.09, { at: [0, 0.006, 0], co: [1, 0.34, 1], mau: '#7b4a2c', vl: 'la', seg: 18 });
        for (let i = 0; i < 70; i++) {
          const q = 0.083 * Math.sqrt(i / 70),
            a = i * 2.4;
          k.cau(0.0072, { at: [Math.cos(a) * q, 0.03 - q * q * 1.9, Math.sin(a) * q], mau: q < 0.04 ? '#a9703a' : '#5f3821', vl: 'la', seg: 4 });
        }
      } else
        for (let i = 0; i < 11; i++)
          k.nhom({ xoay: [0, (i / 11) * 6.283, 0] }, () =>
            k.them(phien(0.09, 0.05, -0.5, 0.4, { nu: 3, nv: 4 }), {
              at: [0, 0, 0.05],
              xoay: [0.2, 0, 0],
              mau: i % 2 ? '#8db566' : tron(m, LA2, 0.4),
              vl: 'la',
            }),
          );
    });
  },
  'cam-tu-cau'(k, m, no, r) {
    for (let i = 0; i < 16; i++) la(k, 0.2 + r() * 0.07, 0.125, 0.02 + i * 0.014, i * 2.4, 0.95 - i * 0.025, i % 3 ? '#6b9c5b' : '#82b064', 0.7);
    for (let i = 0; i < 4; i++) {
      const a = i * 1.9 + 0.5,
        q = i ? 0.15 : 0,
        H = i ? 0.33 + r() * 0.06 : 0.47,
        d: V3 = [Math.cos(a) * q, H, Math.sin(a) * q];
      than(k, { goc: [0, 0, 0], dinh: d, r: 0.01 });
      const R = (i ? 0.085 : 0.1) * (no ? 1 : 0.55),
        N = no ? 34 : 12;
      k.cau(R * 0.86, { at: d, mau: tron(m, LA2, no ? 0.25 : 0.6), vl: 'la', seg: 10 });
      for (let j = 0; j < N; j++) {
        const y = 1 - ((j + 0.5) / N) * 1.75,
          s = Math.sqrt(1 - y * y),
          b = j * 2.4;
        k.nhom(
          {
            at: [d[0] + Math.cos(b) * s * R, d[1] + y * R, d[2] + Math.sin(b) * s * R],
            xoay: [Math.acos(y) * Math.sin(b), b * 1.7, -Math.acos(y) * Math.cos(b)],
          },
          () =>
            no
              ? hoaNho(k, 0.037, tron(m, j % 3 ? '#ffffff' : '#b08fd0', r() * 0.32), { n: 4, nhuy: '#fff4c9' })
              : k.cau(0.013, { mau: tron(m, LA2, 0.5), vl: 'la', seg: 5 }),
        );
      }
    }
  },
  'thuoc-duoc'(k, m, no, r) {
    for (let i = 0; i < 13; i++) la(k, 0.19 + r() * 0.05, 0.095, 0.015 + i * 0.016, i * 2.4, 0.98 - i * 0.03, i % 3 ? '#5f9457' : '#7bab62', 0.75);
    for (let i = 0; i < 5; i++) {
      const nu = i > 2 || !no,
        a = i * 2.1 + 0.5,
        q = i ? 0.1 + (i > 2 ? 0.045 : 0) : 0.012,
        H = (i ? 0.38 - (i > 2 ? 0.05 : 0) : 0.52) + r() * 0.05,
        d: V3 = [Math.cos(a) * q * 1.45, H, Math.sin(a) * q * 1.45];
      than(k, { goc: [Math.cos(a) * q * 0.2, 0, Math.sin(a) * q * 0.2], dinh: d, r: 0.0095 }, '#7aa35c');
      k.nhom({ at: d, xoay: [Math.sin(a) * (i ? 0.55 : 0.2) + 0.42, 0, -Math.cos(a) * (i ? 0.45 : 0.1)] }, () => {
        // đài hoa
        for (let j = 0; j < 5; j++)
          k.nhom({ xoay: [0, (j / 5) * 6.283, 0] }, () =>
            k.them(phien(0.038, 0.024, 0.3, 0.3, { nu: 2, nv: 3 }), {
              at: [0, -0.012, 0.006],
              xoay: [nu ? 0.35 : 1.5, 0, 0],
              mau: '#7aa35c',
              mauTren: LA2,
              vl: 'la',
            }),
          );
        if (nu) {
          k.cau(0.027, { at: [0, 0.014, 0], co: [1, 0.95, 1], mau: tron(m, LA2, 0.45), mauTren: tron(m, '#fff4e4', 0.1), vl: 'la', seg: 9 });
          for (let j = 0; j < 7; j++)
            k.nhom({ xoay: [0, (j / 7) * 6.283, 0] }, () =>
              k.them(phien(0.05, 0.03, -0.55, 0.5, { nu: 2, nv: 3, bung: 0.5 }), {
                at: [0, 0, 0.017],
                xoay: [0.22, 0, 0],
                mau: tron(m, LA2, 0.35),
                mauTren: m,
                vl: 'la',
              }),
            );
          return;
        }
        // bảy tầng cánh cuộn, ngoài nở ngang, trong khép dần
        const R = i ? 0.088 : 0.104;
        for (const [l, y, n, c, sau] of [
          [0.9, -0.004, 13, 1.78, 0.24],
          [1, 0.004, 14, 1.5, 0.3],
          [0.94, 0.012, 13, 1.25, 0.22],
          [0.82, 0.02, 12, 1.0, 0.14],
          [0.66, 0.026, 10, 0.76, 0.05],
          [0.48, 0.03, 8, 0.5, -0.03],
          [0.32, 0.033, 5, 0.24, -0.1],
        ] as const)
          for (let j = 0; j < n; j++)
            k.nhom({ at: [0, y, 0], xoay: [0, ((j + l * 3.1) / n) * 6.283, 0] }, () =>
              k.them(phien(R * l, R * (0.27 + 0.2 * l), -0.12 - (1 - l) * 0.75, 0.55, { nu: 2, nv: 5, bung: 0.64, mui: 0.55 }), {
                at: [0, 0, 0.004],
                xoay: [c, 0, 0],
                mau: tron(m, '#a3304a', 0.15 - sau * 0.3),
                mauTren: tron(m, '#fff3ea', 0.1 + sau * 0.6),
                vl: 'la',
              }),
            );
        k.cau(R * 0.13, { at: [0, 0.036, 0], mau: tron(m, '#f6c56a', 0.45), vl: 'la', seg: 7 });
      });
    }
  },
  'pang-xe'(k, m, no, r) {
    for (let i = 0; i < 13; i++) la(k, 0.11 + r() * 0.05, 0.055, 0.01, i * 2.4, 0.8 + r() * 0.3);
    for (let i = 0; i < 6; i++) {
      const a = i * 2.4 + 0.4,
        q = 0.03 + 0.11 * Math.sqrt(i / 6),
        H = 0.2 + r() * 0.06,
        d: V3 = [Math.cos(a) * q * 1.3, H, Math.sin(a) * q * 1.3];
      than(k, { goc: [Math.cos(a) * q * 0.5, 0, Math.sin(a) * q * 0.5], dinh: d, r: 0.006 });
      if (!no) {
        k.cau(0.02, { at: d, co: [1, 1.4, 1], mau: tron(m, LA2, 0.3), vl: 'la', seg: 7 });
        continue;
      }
      k.nhom({ at: d, xoay: [0, Math.PI / 2 - a, 0] }, () =>
        k.nhom({ xoay: [0.8, 0, 0] }, () => {
          const ph: [number, number, string, number][] = [
            [2.55, 0.062, tron(m, '#4b2f7d', 0.35), 0],
            [-2.55, 0.062, tron(m, '#4b2f7d', 0.35), 0.002],
            [1.25, 0.058, m, 0.004],
            [-1.25, 0.058, m, 0.006],
            [0, 0.066, tron(m, '#fff6d6', 0.35), 0.008],
          ];
          for (const [b, l, c, y] of ph)
            k.nhom({ at: [0, y, 0], xoay: [0, b, 0] }, () => {
              k.them(phien(l, l * 1.2, 0.15, 0.1, { nu: 4, nv: 4, bung: 0.62 }), {
                xoay: [1.42, 0, 0],
                mau: tron(c, '#b0486a', 0.16),
                mauTren: tron(c, '#ffffff', 0.06),
                vl: 'la',
              });
              if (Math.abs(b) < 2)
                k.them(phien(l * 0.5, l * 0.5, 0.1, 0.1, { nu: 2, nv: 3 }), { at: [0, 0.0035, 0], xoay: [1.42, 0, 0], mau: '#4c2b58', vl: 'la' });
            });
          k.cau(0.0085, { at: [0, 0.014, 0], mau: '#f7c948', vl: 'la', seg: 6 });
        }),
      );
    }
  },
};
/** Hình của một cây ở chặng 0 hạt, 1 mầm, 2 nụ, 3 nở. */
export function hinhCay(loai: string, mau: string, chang: number): T.BufferGeometry {
  if (chang > 1 && laHiem(loai)) return hinhHiem(loai, chang);
  const k = new Khoi(),
    r = ngau(loai.length * 7 + 3);
  if (chang === 0) {
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4,
        q = 0.055 * Math.sqrt(i / 9);
      k.cau(0.028 + r() * 0.012, {
        at: [Math.cos(a) * q, 0.004 + (0.055 - q) * 0.35, Math.sin(a) * q],
        co: [1, 0.7, 1],
        mau: tron('#5f3d2b', '#86583e', r()),
        vl: 'la',
        seg: 6,
      });
    }
    for (const s of [-1, 1]) k.them(phien(0.055, 0.034, 0.5, 0.4, { nu: 2, nv: 3 }), { at: [0, 0.035, 0], xoay: [s * 0.75, 0.4, 0], mau: '#a9cf74', vl: 'la' });
  } else if (chang === 1) {
    than(k, { goc: [0, 0, 0], dinh: [0.005, 0.13, 0], r: 0.008 }, '#8fbf6a');
    for (let i = 0; i < 6; i++) la(k, 0.085 + (i < 2 ? 0.03 : 0), 0.045, 0.03 + i * 0.02, i * 2.4, 1 - i * 0.1, '#8dbb63');
  } else (TAN[loai] ?? TAN['cuc-hoa-mi'])(k, mau, chang === 3 ? 1 : 0, r);
  const g = k.luoi('la')!;
  const s = chang < 2 ? 1 : (chang === 2 ? 0.82 : 1) * 1.12;
  g.scale(s, s, s);
  return g;
}

/** Cỡ và chỗ cắt cuống của từng loại hoa khi cắm vào lọ: [cỡ, độ sâu trong lọ]. */
const CAT: Record<string, [number, number]> = {
  'cuc-hoa-mi': [0.62, 0.07],
  tulip: [0.56, 0.06],
  'oai-huong': [0.6, 0.06],
  'huong-duong': [0.44, 0.0],
  'cam-tu-cau': [0.6, 0.06],
  'pang-xe': [0.95, 0.05],
  'thuoc-duoc': [0.56, 0.06],
  'sao-dem': [0.56, 0.06],
  'trang-non': [0.6, 0.06],
  'den-long': [0.56, 0.06],
  'tim-ru': [0.56, 0.08],
  'lan-buom': [0.56, 0.06],
  'sen-pha-le': [0.62, 0.06],
};
const khoCat = new Map<string, T.BufferGeometry>();
/** Nhành hoa đã hái: khóm hoa đang nở, bỏ lá sát gốc cho vừa miệng lọ. */
export function hoaCat(loai: string, mau: string): T.BufferGeometry {
  const kh = loai + mau;
  let g = khoCat.get(kh);
  if (g) return g;
  const [co, sau] = CAT[loai] ?? [0.6, 0.1],
    s = hinhCay(loai, mau, 3).toNonIndexed(),
    p = s.getAttribute('position'),
    giu: number[] = [],
    mieng = 0.205;
  g = new T.BufferGeometry();
  for (let i = 0; i < p.count; i += 3) {
    let y = 1e9,
      r = 0;
    for (let j = 0; j < 3; j++) {
      y = Math.min(y, p.getY(i + j) * co + sau);
      r = Math.max(r, Math.hypot(p.getX(i + j), p.getZ(i + j)) * co);
    }
    if (y > mieng + 0.012 || r < (laHiem(loai) ? 0.07 : 0.032)) giu.push(i, i + 1, i + 2);
  }
  for (const ten of ['position', 'normal', 'color'] as const) {
    const a = s.getAttribute(ten),
      m = new Float32Array(giu.length * 3);
    giu.forEach((q, i) => {
      m[i * 3] = a.getX(q);
      m[i * 3 + 1] = a.getY(q);
      m[i * 3 + 2] = a.getZ(q);
    });
    if (ten === 'position')
      for (let i = 0; i < m.length; i += 3) {
        const y = m[i + 1] * co + sau,
          t = T.MathUtils.smoothstep(y, 0.18, 0.3),
          q = co * (0.4 + 0.6 * t);
        m[i] *= q;
        m[i + 1] = y;
        m[i + 2] *= q;
      }
    g.setAttribute(ten, new T.BufferAttribute(m, 3));
  }
  const sang = s.getAttribute('aSang');
  if (sang)
    g.setAttribute(
      'aSang',
      new T.BufferAttribute(
        Float32Array.from(giu, (q) => sang.getX(q)),
        1,
      ),
    );
  khoCat.set(kh, g);
  return g;
}

export type CongCu = 'gieo' | 'tuoi' | 'doi' | 'hai';
export interface NoiVuon3 {
  tt: () => TienTrinh;
  mua: () => boolean;
  maMoi(): number;
  daDoi(): void;
  bao(s: string): void;
}
export class LuongHoa {
  readonly nhom = new T.Group();
  private luoi = new Map<string, T.InstancedMesh>();
  private kho = new Map<string, T.BufferGeometry>();
  private moc = new Map<number, number>();
  private dong = 1;
  private hen = 0;
  private vl = nangXuyen(
    haiMat(layGio(vienMem(new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.75 }), 0.3), 0.16, NEN)),
  ) as unknown as T.Material;
  private vlHiem = tuSang(
    haiMat(layGio(vienMem(new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.5 }), 0.3), 0.16, NEN)),
  ) as unknown as T.Material;
  /** Quầng sáng của hoa hiếm đang nở, xếp lại mỗi khi luống đổi. */ private dsQuang: Quang[] = [];
  private giot: T.InstancedMesh;
  private g: { x: number; y: number; z: number; v: number; vx: number; vz: number; s: number; sao: boolean }[] = [];
  private m4 = new T.Matrix4();
  private q = new T.Quaternion();
  private up = new T.Vector3(0, 1, 0);
  constructor(private noi: NoiVuon3) {
    this.giot = new T.InstancedMesh(new T.IcosahedronGeometry(0.011, 1), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.85 }), 220);
    this.giot.count = 0;
    this.giot.frustumCulled = false;
    this.nhom.add(this.giot);
    this.nhom.name = 'luong-hoa';
  }
  hinh(loai: string, mau: string, chang: number) {
    const k = `${loai}${mau}${chang}`;
    let g = this.kho.get(k);
    if (!g) this.kho.set(k, (g = hinhCay(loai, mau, chang)));
    return g;
  }
  get vatLieu() {
    return this.vl;
  }
  thuc(ms = 1) {
    this.dong = Math.max(this.dong, ms);
  }
  nay(i: number) {
    this.moc.set(i, performance.now());
    this.dong = 1;
  }
  private ban(c: Cay, sao: boolean) {
    const p = choCay(c),
      H = sao ? 0.5 : 0.75;
    for (let i = 0; i < (sao ? 16 : 22); i++)
      this.g.push({
        x: p.x + (Math.random() - 0.5) * 0.22,
        y: NEN + H + Math.random() * 0.25,
        z: p.z + (Math.random() - 0.5) * 0.22,
        v: sao ? 1 + Math.random() * 0.8 : -0.4 - Math.random() * 0.6,
        vx: (Math.random() - 0.5) * (sao ? 0.9 : 0.12),
        vz: (Math.random() - 0.5) * (sao ? 0.9 : 0.12),
        s: sao ? 1.1 : 0.75,
        sao,
      });
    if (this.g.length > 220) this.g.splice(0, this.g.length - 220);
  }
  lon(c: Cay) {
    c.luc = Date.now();
    this.ban(c, false);
    if (c.chang < 3) {
      c.chang++;
      this.nay(c.i);
      if (c.chang === 3) {
        this.ban(c, true);
        amThanh.phat('no');
      }
    }
  }
  private tuLon() {
    const nay = Date.now(),
      chang = (PHUT_TU_LON * 60000) / (this.noi.mua() ? 3 : 1);
    let doi = false;
    for (const c of this.noi.tt().vuon)
      while (c.chang < 3 && nay - c.luc > chang) {
        c.chang++;
        c.luc += chang;
        doi = true;
        this.nay(c.i);
      }
    if (doi) this.noi.daDoi();
  }
  private taoLuoi(k: string, n: number, bong: boolean) {
    const [loai, mau, ch] = k.split('|'),
      hiem = laHiem(loai),
      l = new T.InstancedMesh(this.hinh(loai, mau, +ch), +ch > 1 && hiem ? this.vlHiem : this.vl, hiem ? n : Math.min(400, n + 12));
    l.castShadow = bong;
    l.receiveShadow = true;
    l.frustumCulled = false;
    this.luoi.set(k, l);
    this.nhom.add(l);
    return l;
  }
  /** Dựng trước nụ và bông của một loài hoa hiếm vừa được tặng hạt, để lúc hoa lớn lên trong vườn không khựng. */
  sanHiem(thu: number) {
    const l = hoaHiem[thu];
    for (const ch of [2, 3]) {
      const k = `${l.id}|${l.mau[0]}|${ch}`;
      if (this.luoi.has(k)) continue;
      const m = this.taoLuoi(k, 1, true);
      m.count = 0;
      m.visible = false;
    }
  }
  /** Gọi mỗi khung hình: tự lớn, nhún khi vừa đổi, giọt nước. */
  cap(dt: number, bong: boolean) {
    const nay = performance.now();
    if (nay > this.hen) {
      this.hen = nay + 4000;
      this.tuLon();
    }
    if (this.dong > 0) {
      this.dong -= dt;
      const dem = new Map<string, number>(),
        v = this.noi.tt().vuon;
      const can = new Map<string, number>();
      for (const c of v) {
        const k = this.khoa(c);
        can.set(k, (can.get(k) ?? 0) + 1);
      }
      for (const [k, n] of can) {
        let l = this.luoi.get(k);
        if (!l || l.instanceMatrix.count < n) {
          if (l) {
            this.nhom.remove(l);
            l.dispose();
          }
          l = this.taoLuoi(k, n, bong);
        }
      }
      this.dsQuang = [];
      for (const c of v) {
        const k = this.khoa(c),
          l = this.luoi.get(k)!,
          i = dem.get(k) ?? 0;
        dem.set(k, i + 1);
        const p = choCay(c),
          t = (nay - (this.moc.get(c.i) ?? -1e9)) / 750,
          s = t < 1 ? 1 - Math.pow(1 - t, 3) * Math.cos(t * 9) : 1,
          r = ngau(c.i + 5);
        this.q.setFromAxisAngle(this.up, c.loai === 'huong-duong' || laHiem(c.loai) ? (r() - 0.5) * 0.9 : r() * 6.283);
        const S = 0.9 + r() * 0.22;
        l.setMatrixAt(i, this.m4.compose(new T.Vector3(p.x, NEN, p.z), this.q, new T.Vector3(S * (2 - s) ** 0.5, S * Math.max(0.05, s), S * (2 - s) ** 0.5)));
        if (c.chang === 3 && laHiem(c.loai))
          for (const q of tamHiem(c.loai)) {
            const e = new T.Vector3(...q).applyMatrix4(this.m4);
            this.dsQuang.push({ x: e.x, y: e.y, z: e.z, r: 0.27, mau: mauQuang.get(c.loai)!, k: Math.min(0.5, 1.3 / tamHiem(c.loai).length) });
          }
      }
      for (const [k, l] of this.luoi) {
        l.count = dem.get(k) ?? 0;
        l.visible = l.count > 0;
        l.instanceMatrix.needsUpdate = true;
      }
    }
    if (this.g.length || this.giot.count) {
      const e = new T.Vector3(),
        one = new T.Vector3(),
        mau = new T.Color();
      this.g = this.g.filter((p) => {
        p.v -= dt * (p.sao ? 2.4 : 5.5);
        p.x += p.vx * dt;
        p.z += p.vz * dt;
        p.y += p.v * dt;
        return p.y > NEN;
      });
      this.g.forEach((p, i) => {
        this.giot.setMatrixAt(i, this.m4.compose(e.set(p.x, p.y, p.z), this.q.identity(), one.set(p.s, p.sao ? p.s : p.s * 1.7, p.s)));
        this.giot.setColorAt(i, mau.set(p.sao ? '#ffe08a' : '#a9dcf5'));
      });
      this.giot.count = this.g.length;
      this.giot.instanceMatrix.needsUpdate = true;
      if (this.giot.instanceColor) this.giot.instanceColor.needsUpdate = true;
    }
  }
  quang() {
    return this.dsQuang;
  }
  private khoa(c: Cay) {
    const l = timHoa.get(c.loai) ?? loaiHoa[0];
    return `${l.id}|${l.mau[c.mau % l.mau.length]}|${c.chang}`;
  }
}

/** Màn chăm vườn, cùng kiểu với màn bày đồ. */
export class ChamVuon {
  readonly goc: HTMLElement;
  readonly vien = new T.Group();
  readonly khu: V3 = [LUONG.x, NEN, LUONG.z + 0.3];
  private dung: CongCu = 'gieo';
  private loai = loaiHoa[0].id;
  private mau = 0;
  private than = h('div', { class: 'khay3-than' });
  private nutLui: HTMLButtonElement;
  private lichSu: string[] = [];
  private tay: { truoc: string; cay: Cay | null; cuoi: T.Vector3 | null; doi: boolean; daTuoi: Set<number> } | null = null;
  private v = new T.Vector3();
  private san = new T.Plane(new T.Vector3(0, 1, 0), -NEN);
  private vong = new T.Mesh(
    new T.RingGeometry(0.13, 0.16, 40),
    new T.MeshBasicMaterial({ color: '#fff6de', transparent: true, opacity: 0.9, side: T.DoubleSide, depthWrite: false }),
  );
  constructor(
    private noi: NoiVuon3 & {
      luong: LuongHoa;
      dong(): void;
      tuoi(x: number, z: number): void;
      /** Vừa gieo hay vừa hái một khóm: để diễn túi hạt, kéo. */ lam?(viec: 'gieo' | 'hai', c: Cay, mau: string, cao: number): void;
      chup(khoa: string, dung: () => T.Object3D): HTMLCanvasElement;
    },
  ) {
    this.vong.rotation.x = -Math.PI / 2;
    this.vong.visible = false;
    this.vien.add(this.vong);
    this.nutLui = nut('lui', 'Hoàn tác', () => this.lui());
    this.nutLui.disabled = true;
    this.goc = h(
      'section',
      { class: 'khay3 vuon3', 'aria-label': 'Chăm vườn' },
      h('header', {}, h('span', { class: 'ten-tay' }, 'Vườn hoa'), this.nutLui, nut('xong', 'Xong', noi.dong, 'chinh')),
      this.than,
    );
    this.ve();
  }
  private anh() {
    const t = this.noi.tt();
    return JSON.stringify([t.vuon, t.gio]);
  }
  private nho(s: string) {
    if (s === this.anh()) return;
    this.lichSu.push(s);
    if (this.lichSu.length > 60) this.lichSu.shift();
    this.nutLui.disabled = false;
    this.noi.daDoi();
  }
  private lui() {
    const s = this.lichSu.pop();
    if (!s) return;
    [this.noi.tt().vuon, this.noi.tt().gio] = JSON.parse(s);
    this.nutLui.disabled = !this.lichSu.length;
    this.noi.luong.thuc();
    this.noi.daDoi();
    amThanh.phat('cat');
    this.ve();
  }
  private diem(tia: T.Raycaster) {
    return tia.ray.intersectPlane(this.san, this.v);
  }
  private gan(tia: T.Raycaster, r = 0.2): Cay | null {
    let t: Cay | null = null,
      g = r * r;
    const a = new T.Vector3(),
      b = new T.Vector3();
    for (const c of this.noi.tt().vuon) {
      const p = choCay(c),
        H = [0.08, 0.18, 0.4, 0.48][c.chang] * (c.loai === 'huong-duong' && c.chang > 1 ? 2 : 1);
      a.set(p.x, NEN, p.z);
      b.set(p.x, NEN + H, p.z);
      const d = tia.ray.distanceSqToSegment(a, b);
      if (d < g) {
        g = d;
        t = c;
      }
    }
    return t;
  }
  private coRoi(loai: string) {
    return this.noi.tt().vuon.some((c) => c.loai === loai);
  }
  /** Hạt hiếm đã được tặng, theo các kỷ niệm đã mở. */
  private hatHiem() {
    return hoaHiem.filter((_, i) => this.noi.tt().kyNiem.includes(100 + i));
  }
  private gieo(p: T.Vector3): boolean {
    if (laHiem(this.loai) && this.coRoi(this.loai)) {
      this.noi.bao(`Khóm ${timHoa.get(this.loai)!.ten} đang ở trong luống rồi. Muốn đổi chỗ thì dùng Dời nhé`);
      return false;
    }
    const v = this.noi.tt().vuon,
      o = nguoc(p.x, p.z),
      q = choCay(o),
      cach = 0.2 * (timHoa.get(this.loai)?.co ?? 1);
    if (
      v.length >= 400 ||
      v.some((c) => {
        const e = choCay(c);
        return Math.hypot(e.x - q.x, e.z - q.z) < cach;
      })
    )
      return false;
    const i = this.noi.maMoi();
    v.push({ i, loai: this.loai, mau: this.mau, ...o, chang: 0, luc: Date.now() });
    this.noi.luong.nay(i);
    amThanh.phat('gieo');
    this.noi.lam?.('gieo', v[v.length - 1], timHoa.get(this.loai)?.mau[this.mau] ?? '#ffffff', 0);
    return true;
  }
  private tuoi(tia: T.Raycaster) {
    const c = this.gan(tia, 0.3),
      t = this.tay!;
    if (!c || t.daTuoi.has(c.i)) return;
    t.daTuoi.add(c.i);
    const p = choCay(c);
    this.noi.tuoi(p.x, p.z);
    this.noi.luong.lon(c);
    amThanh.phat('nuoc');
    t.doi = true;
  }
  xuong(tia: T.Raycaster): boolean {
    const p = this.diem(tia);
    if (!p || !canhLuong(p.x, p.z, 0.35)) return false;
    const cay = this.dung === 'doi' || this.dung === 'hai' ? this.gan(tia, 0.26) : null;
    if ((this.dung === 'doi' || this.dung === 'hai') && !cay) return false;
    this.tay = { truoc: this.anh(), cay, cuoi: null, doi: false, daTuoi: new Set() };
    if (this.dung === 'gieo') {
      this.tay.cuoi = p.clone();
      this.tay.doi = this.gieo(p);
    }
    if (this.dung === 'tuoi') this.tuoi(tia);
    if (this.dung === 'hai' && cay) {
      this.noi.tt().vuon = this.noi.tt().vuon.filter((c) => c !== cay);
      this.noi.luong.thuc();
      this.tay.doi = true;
      if (cay.chang < 3) amThanh.phat('cat');
      if (cay.chang === 3) {
        const l = timHoa.get(cay.loai);
        this.noi.lam?.('hai', cay, l?.mau[cay.mau % l.mau.length] ?? '#ffffff', cay.loai === 'huong-duong' ? 0.95 : 0.46);
        const g = this.noi.tt().gio;
        if (g.length >= 24) g.shift();
        g.push({ loai: cay.loai, mau: cay.mau });
        if (!this.daNhac) {
          this.daNhac = true;
          this.noi.bao('Hoa vào giỏ rồi. Tới lọ hoa trong nhà để cắm nhé');
        }
      }
    }
    if (this.dung === 'doi' && cay) {
      const q = choCay(cay);
      this.vong.position.set(q.x, NEN + 0.02, q.z);
      this.vong.visible = true;
      amThanh.phat('nhac-len');
    }
    return true;
  }
  re(tia: T.Raycaster) {
    const t = this.tay,
      p = this.diem(tia);
    if (!t || !p) return;
    if (this.dung === 'gieo' && t.cuoi && Math.hypot(p.x - t.cuoi.x, p.z - t.cuoi.z) > 0.27 * (timHoa.get(this.loai)?.co ?? 1) && canhLuong(p.x, p.z, 0.1)) {
      t.doi = this.gieo(p) || t.doi;
      t.cuoi.copy(p);
    }
    if (this.dung === 'tuoi') this.tuoi(tia);
    if (this.dung === 'doi' && t.cay) {
      Object.assign(t.cay, nguoc(p.x, p.z));
      const q = choCay(t.cay);
      this.vong.position.set(q.x, NEN + 0.02, q.z);
      t.doi = true;
      this.noi.luong.thuc(0.1);
    }
  }
  len() {
    const t = this.tay;
    this.tay = null;
    this.vong.visible = false;
    if (!t?.doi) return;
    if (this.dung === 'doi') {
      amThanh.phat('dat');
      if (t.cay) this.noi.luong.nay(t.cay.i);
    }
    this.nho(t.truoc);
    this.dem();
  }
  dangKeo() {
    return !!this.tay;
  }
  chonMon(_: number | null) {
    /* không có món được chọn */
  }
  private daNhac = false;
  private so = h('span', { class: 'dem-hoa' });
  private dem() {
    const v = this.noi.tt().vuon,
      cho = this.hatHiem().filter((l) => !this.coRoi(l.id)).length;
    this.so.textContent =
      (v.length
        ? `${v.filter((c) => c.chang === 3).length} trên ${v.length} khóm đã nở${this.noi.tt().gio.length ? `, ${this.noi.tt().gio.length} trong giỏ` : ''}`
        : 'Luống còn trống, gieo khóm đầu tiên nhé') + (cho ? `. Còn ${cho} hạt hiếm chờ gieo` : '');
  }
  private ve() {
    const cuon = this.than.querySelector('.day')?.scrollLeft ?? 0;
    const l = timHoa.get(this.loai)!;
    let duoi: HTMLElement[];
    if (this.dung === 'gieo') {
      const day = h('div', { class: 'day' });
      for (const f of [...this.hatHiem(), ...loaiHoa]) {
        const mau = f.id === this.loai ? f.mau[this.mau] : f.mau[0],
          o = h(
            'button',
            { type: 'button', class: laHiem(f.id) ? 'o hiem' : 'o', 'aria-pressed': String(f.id === this.loai) },
            h(
              'span',
              { class: 'o-hinh' },
              this.noi.chup(
                'hoa:' + f.id + mau,
                () => new T.Mesh(this.noi.luong.hinh(f.id, mau, 3), new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.75 })),
              ),
            ),
            h('span', { class: 'o-ten' }, f.ten),
          );
        o.addEventListener('click', () => {
          if (this.loai !== f.id) {
            this.loai = f.id;
            this.mau = 0;
          }
          this.ve();
        });
        day.append(o);
      }
      duoi = [
        laHiem(l.id)
          ? h(
              'p',
              { class: 'loi-vuon hat-hiem' },
              `Hạt tặng từ kỷ niệm ${canhKyNiem[hoaHiem.indexOf(l)].ten.toLowerCase()}. Chỉ có một khóm, đêm xuống hoa tự sáng.`,
            )
          : hangMau(l.mau, l.mau[this.mau], (c) => {
              this.mau = Math.max(0, l.mau.indexOf(c));
              this.ve();
            }),
        day,
      ];
    } else {
      const chu = {
        tuoi: 'Rê ngón qua các khóm để tưới. Mỗi lần tưới, hoa lớn thêm một chút.',
        doi: 'Giữ một khóm rồi kéo sang chỗ khác.',
        hai: 'Chạm khóm đã nở để hái, mang vào nhà cắm lọ. Khóm chưa nở thì nhổ đi. Lỡ tay thì bấm Hoàn tác.',
      }[this.dung];
      duoi = [h('p', { class: 'loi-vuon' }, chu)];
      if (this.dung === 'tuoi')
        duoi.push(
          h(
            'div',
            { class: 'hang-nut' },
            h(
              'button',
              {
                type: 'button',
                class: 'nut-dai',
                onclick: () => {
                  const v = this.noi.tt().vuon.filter((c) => c.chang < 3);
                  if (!v.length) {
                    this.noi.bao('Cả luống nở hết rồi');
                    return;
                  }
                  const s = this.anh();
                  v.forEach((c, i) =>
                    setTimeout(() => {
                      if (this.noi.tt().vuon.includes(c)) this.noi.luong.lon(c);
                    }, i * 60),
                  );
                  amThanh.phat('nuoc');
                  this.noi.tuoi(LUONG.x, LUONG.z);
                  setTimeout(
                    () => {
                      this.nho(s);
                      this.dem();
                    },
                    v.length * 60 + 30,
                  );
                },
              },
              'Tưới cả luống',
            ),
          ),
        );
    }
    this.dem();
    this.than.replaceChildren(
      cacTab<CongCu>(
        [
          ['gieo', 'Gieo'],
          ['tuoi', 'Tưới'],
          ['doi', 'Dời'],
          ['hai', 'Hái'],
        ],
        this.dung,
        (t) => {
          this.dung = t;
          this.ve();
        },
      ),
      ...duoi,
      this.so,
    );
    // chọn một loài ở cuối hàng thì hàng hạt giống đứng yên, không nhảy về đầu
    const day = this.than.querySelector('.day');
    if (day) day.scrollLeft = cuon;
  }
}
