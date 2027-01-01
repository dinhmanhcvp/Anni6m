// Chất liệu và hoa văn. Mọi hoa văn tự vẽ bằng canvas lúc mở game nên không tốn tải.
import * as T from 'three';
import { ngau } from './khoi';

export type Vl =
  | 'mo'
  | 'go'
  | 'vai'
  | 'len'
  | 'bong'
  | 'kim'
  | 'la'
  | 'kinh'
  | 'den'
  | 'may'
  | 'vua'
  | 'san'
  | 'giay'
  | 'da'
  | 'rem'
  | `tham:${string}`
  | `giay:${string}`
  | `san:${string}`;
export const dongHo = { value: 0 }; // giây, cho gió
export const gio = { value: 1 };

function anh(
  w: number,
  h: number,
  ve: (g: CanvasRenderingContext2D, w: number, h: number) => void,
  tt: { mau?: boolean; lap?: boolean } = {},
): T.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  ve(c.getContext('2d')!, w, h);
  const t = new T.CanvasTexture(c);
  if (tt.lap !== false) t.wrapS = t.wrapT = T.RepeatWrapping;
  if (tt.mau !== false) t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
const xam = (v: number, a = 1) => `rgba(${v | 0},${v | 0},${v | 0},${a})`;
/** Vẽ một hình lặp lại qua mép để hoa văn liền nhau. */
const quaMep = (g: CanvasRenderingContext2D, w: number, h: number, x: number, y: number, r: number, f: () => void) => {
  for (const a of [-w, 0, w])
    for (const b of [-h, 0, h])
      if (x + a > -r && x + a < w + r && y + b > -r && y + b < h + r) {
        g.save();
        g.translate(x + a, y + b);
        f();
        g.restore();
      }
};

const vanGo = () =>
  anh(512, 256, (g, w, h) => {
    const r = ngau(5);
    g.fillStyle = '#efefef';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 150; i++) {
      const y = r() * h,
        d = 0.6 + r() * 2.6,
        a = 3 + r() * 5,
        f = Math.floor(1 + r() * 2),
        p = r() * 6.28;
      g.strokeStyle = xam(r() < 0.7 ? 165 + r() * 40 : 255, 0.12 + r() * 0.3);
      g.lineWidth = d;
      for (const o of [-h, 0, h]) {
        g.beginPath();
        for (let x = 0; x <= w; x += 16) g.lineTo(x, y + o + Math.sin((x / w) * 6.283 * f + p) * a);
        g.stroke();
      }
    }
    for (let i = 0; i < 3; i++)
      quaMep(g, w, h, r() * w, r() * h, 40, () => {
        for (let k = 5; k > 0; k--) {
          g.strokeStyle = xam(130, 0.26);
          g.lineWidth = 1.5;
          g.beginPath();
          g.ellipse(0, 0, k * 5, k * 2.2, 0, 0, 7);
          g.stroke();
        }
      });
  });
const vanVai = () =>
  anh(128, 128, (g, w) => {
    g.fillStyle = '#f4f4f4';
    g.fillRect(0, 0, w, w);
    for (let y = 0; y < 32; y++)
      for (let x = 0; x < 32; x++) {
        const n = (x + y) % 2;
        g.fillStyle = xam(n ? 255 : 214);
        g.fillRect(x * 4 + 0.4, y * 4 + 0.4, 3.2, 3.2);
        g.fillStyle = xam(255, 0.5);
        if (n) g.fillRect(x * 4 + 1, y * 4 + 0.8, 2, 1.2);
      }
  });
const vanLen = () =>
  anh(128, 128, (g, w) => {
    g.fillStyle = xam(178);
    g.fillRect(0, 0, w, w);
    g.lineCap = 'round';
    for (let y = -1; y < 9; y++)
      for (let x = 0; x < 8; x++) {
        const X = x * 16 + 8,
          Y = y * 16 + 8;
        for (const s of [-1, 1]) {
          g.strokeStyle = xam(222);
          g.lineWidth = 7.5;
          g.beginPath();
          g.moveTo(X + s * 5.5, Y - 6);
          g.lineTo(X + s * 1.6, Y + 7);
          g.stroke();
          g.strokeStyle = xam(255);
          g.lineWidth = 3;
          g.beginPath();
          g.moveTo(X + s * 5.2, Y - 5);
          g.lineTo(X + s * 2, Y + 5);
          g.stroke();
        }
      }
  });
const vanMay = () =>
  anh(256, 256, (g, w) => {
    g.fillStyle = xam(92);
    g.fillRect(0, 0, w, w);
    const n = 8,
      o = w / n;
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const ng = (x + y) % 2 === 0;
        g.save();
        g.translate(x * o + o / 2, y * o + o / 2);
        if (!ng) g.rotate(Math.PI / 2);
        for (const s of [-1, 0, 1]) {
          const q = g.createLinearGradient(0, s * 9 - 5, 0, s * 9 + 5);
          q.addColorStop(0, xam(170));
          q.addColorStop(0.4, xam(255));
          q.addColorStop(1, xam(140));
          g.fillStyle = q;
          g.beginPath();
          g.roundRect(-o / 2 - 1, s * 9 - 4.3, o + 2, 8.6, 4);
          g.fill();
        }
        g.restore();
      }
  });
const vanVua = () =>
  anh(256, 256, (g, w) => {
    const r = ngau(9);
    g.fillStyle = '#f3f3f3';
    g.fillRect(0, 0, w, w);
    for (let i = 0; i < 900; i++) {
      const x = r() * w,
        y = r() * w,
        R = 2 + r() * 9;
      quaMep(g, w, w, x, y, R, () => {
        g.fillStyle = xam(r() < 0.5 ? 255 : 224, 0.13);
        g.beginPath();
        g.ellipse(0, 0, R, R * 0.6, r() * 3, 0, 7);
        g.fill();
      });
    }
  });
const vanSan = () =>
  anh(1024, 1024, (g, w) => {
    const r0 = ngau(21),
      hang = 8,
      H = w / hang;
    for (let y = 0; y < hang; y++) {
      let x = -r0() * 300;
      const bat = x;
      const doan: number[] = [];
      while (x < w + bat) {
        const d = 330 + r0() * 260;
        doan.push(x);
        x += d;
      }
      if (w + bat - doan[doan.length - 1] < 170) doan.pop(); // khỏi có mẩu ván ngắn ngủn
      doan.push(w + bat);
      for (let i = 0; i < doan.length - 1; i++)
        for (const qua of i ? [0] : [0, w]) {
          // tấm nằm vắt qua mép ảnh vẽ hai lần phải y hệt nhau, khác thì lộ đường cắt giữa tấm ván
          const r = ngau(1000 + y * 40 + i);
          const a = doan[i] + qua,
            b = doan[i + 1] - doan[i],
            v = 224 + r() * 29,
            h = r();
          g.save();
          g.beginPath();
          g.rect(a, y * H, b, H);
          g.clip();
          g.fillStyle = `rgb(${v | 0},${(v - 4 - h * 10) | 0},${(v - 8 - h * 18) | 0})`;
          g.fillRect(a, y * H, b, H);
          for (let k = 0; k < 26; k++) {
            const yy = y * H + r() * H,
              p = r() * 7,
              A = 1 + r() * 5;
            g.strokeStyle = r() < 0.75 ? `rgba(120,82,58,${0.06 + r() * 0.16})` : 'rgba(255,255,255,.12)';
            g.lineWidth = 0.8 + r() * 2.4;
            g.beginPath();
            for (let xx = 0; xx <= b; xx += 20) g.lineTo(a + xx, yy + Math.sin(xx / 130 + p) * A);
            g.stroke();
          }
          if (r() < 0.4) {
            const kx = a + b * (0.2 + r() * 0.6),
              ky = y * H + H * (0.3 + r() * 0.4);
            for (let k = 4; k > 0; k--) {
              g.strokeStyle = 'rgba(110,72,50,.3)';
              g.lineWidth = 1.6;
              g.beginPath();
              g.ellipse(kx, ky, k * 5, k * 2.4, 0, 0, 7);
              g.stroke();
            }
          }
          g.restore();
          g.fillStyle = 'rgba(96,58,40,.16)';
          g.fillRect(a - 3, y * H, 6, H);
          g.fillStyle = 'rgba(96,58,40,.42)';
          g.fillRect(a - 0.9, y * H, 1.8, H);
          g.fillStyle = 'rgba(96,58,40,.3)';
          for (const q of [12, H - 12])
            for (const s of [9, b - 9]) {
              g.beginPath();
              g.arc(a + s, y * H + q, 1.7, 0, 7);
              g.fill();
            }
        }
      g.fillStyle = 'rgba(96,58,40,.15)';
      g.fillRect(0, y * H - 4, w, 8);
      g.fillStyle = 'rgba(96,58,40,.46)';
      g.fillRect(0, y * H - 1.1, w, 2.2);
      g.fillStyle = 'rgba(255,248,236,.2)';
      g.fillRect(0, y * H + 2.4, w, 2);
    }
  });
/** Giấy dán tường hoa: cành hồng nhỏ trên nền trơn. */
export const giayHoa = (nen: string, hoa: string, la: string) =>
  anh(512, 512, (g, w) => {
    g.fillStyle = nen;
    g.fillRect(0, 0, w, w);
    const r = ngau(3);
    for (let i = 0; i < 500; i++) {
      g.fillStyle = `rgba(255,255,255,${r() * 0.05})`;
      g.fillRect(r() * w, 0, 1 + r() * 2, w);
    }
    const canh = (s: number) => {
      g.scale(s, s);
      g.strokeStyle = la;
      g.lineWidth = 3;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(0, 2);
      g.quadraticCurveTo(3, 30, 0, 58);
      g.moveTo(1, 34);
      g.quadraticCurveTo(-14, 28, -20, 14);
      g.moveTo(1, 34);
      g.quadraticCurveTo(14, 28, 20, 14);
      g.stroke();
      g.fillStyle = la;
      for (const q of [-1, 1]) {
        g.beginPath();
        g.ellipse(q * 13, 48, 12, 5, q * -0.5, 0, 7);
        g.fill();
        g.beginPath();
        g.ellipse(q * 10, 36, 7, 3, q * -0.8, 0, 7);
        g.fill();
      }
      g.fillStyle = hoa;
      for (const q of [-20, 20]) {
        g.beginPath();
        g.ellipse(q, 9, 5.5, 7, 0, 0, 7);
        g.fill();
      }
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * 6.283 - 1.57;
        g.beginPath();
        g.ellipse(Math.cos(a) * 11, -8 + Math.sin(a) * 11, 10, 8.5, a, 0, 7);
        g.fill();
      }
      g.fillStyle = 'rgba(255,255,255,.4)';
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * 6.283 - 1.57;
        g.beginPath();
        g.ellipse(Math.cos(a) * 14, -9 + Math.sin(a) * 14, 4, 3, a, 0, 7);
        g.fill();
      }
      g.fillStyle = '#eab45c';
      g.beginPath();
      g.arc(0, -8, 5.5, 0, 7);
      g.fill();
    };
    // bóng hoa chìm cùng tông, rồi dây lá mảnh nối các cành, rồi cành lớn và nụ nhỏ xen giữa
    for (const [x, y, a] of [
      [256, 128, 0.3],
      [0, 128, 1.1],
      [128, 384, 0.8],
      [384, 384, 2],
    ])
      quaMep(g, w, w, x, y, 70, () => {
        g.rotate(a);
        g.fillStyle = 'rgba(255,255,255,.2)';
        for (let i = 0; i < 6; i++) {
          const q = (i / 6) * 6.283;
          g.beginPath();
          g.ellipse(Math.cos(q) * 25, Math.sin(q) * 25, 21, 15, q, 0, 7);
          g.fill();
        }
        g.fillStyle = nen;
        g.beginPath();
        g.arc(0, 0, 9, 0, 7);
        g.fill();
      });
    g.strokeStyle = la;
    g.lineWidth = 2;
    g.globalAlpha = 0.34;
    for (const x0 of [0, 256])
      for (const s of [-1, 1])
        for (const o of [-w, 0]) {
          g.beginPath();
          for (let i = 0; i <= 64; i++) {
            const y = i * 8,
              x = x0 + 128 + s * 64 * (1 - Math.cos((y / 512) * 6.283)) + o * 0;
            g.lineTo(((x % w) + w) % w > w - 4 ? w : x, y);
          }
          if (o === 0) g.stroke();
        }
    g.globalAlpha = 1;
    const nu = () => {
      g.strokeStyle = la;
      g.lineWidth = 2.2;
      g.beginPath();
      g.moveTo(0, 0);
      g.quadraticCurveTo(3, 14, 0, 26);
      g.stroke();
      g.fillStyle = la;
      for (const q of [-1, 1]) {
        g.beginPath();
        g.ellipse(q * 7, 17, 7, 3, q * -0.6, 0, 7);
        g.fill();
      }
      g.fillStyle = hoa;
      for (const q of [-1, 0, 1]) {
        g.beginPath();
        g.ellipse(q * 4.5, -4 - (q ? 0 : 2), 4.6, 7, q * 0.4, 0, 7);
        g.fill();
      }
      g.fillStyle = 'rgba(255,255,255,.35)';
      g.beginPath();
      g.ellipse(-2, -7, 1.8, 3.4, -0.2, 0, 7);
      g.fill();
    };
    for (const [x, y] of [
      [256, 236],
      [0, 236],
      [128, 492],
      [384, 492],
    ])
      quaMep(g, w, w, x, y, 40, nu);
    for (const [x, y] of [
      [128, 118],
      [384, 118],
      [0, 374],
      [256, 374],
    ])
      quaMep(g, w, w, x, y, 90, () => canh(1.18));
    g.fillStyle = la;
    for (const [x, y] of [
      [0, 110],
      [256, 110],
      [128, 366],
      [384, 366],
    ])
      quaMep(g, w, w, x, y, 20, () => {
        g.globalAlpha = 0.45;
        g.beginPath();
        g.arc(0, 0, 4, 0, 7);
        g.arc(0, 18, 2.6, 0, 7);
        g.arc(0, -18, 2.6, 0, 7);
        g.fill();
      });
  });
/** Thảm tròn dệt hoa, vẽ một lần cho cả tấm. */
export const veTham = (chinh: string) =>
  anh(
    1024,
    1024,
    (g, w) => {
      const c = w / 2,
        R = c - 6;
      const dia = (r: number, m: string) => {
        g.fillStyle = m;
        g.beginPath();
        g.arc(c, c, r, 0, 7);
        g.fill();
      };
      const vong = (r: number, m: string, d: number, gach?: number[]) => {
        g.strokeStyle = m;
        g.lineWidth = d;
        g.setLineDash(gach ?? []);
        g.beginPath();
        g.arc(c, c, r, 0, 7);
        g.stroke();
        g.setLineDash([]);
      };
      g.fillStyle = chinh;
      g.fillRect(0, 0, w, w);
      dia(R, chinh);
      vong(R - 16, '#fbeedd', 7, [3, 15]);
      dia(R - 38, '#fbeedd');
      vong(R - 50, chinh, 5);
      vong(R - 178, '#7fa9ad', 5);
      vong(R - 194, '#d9a45c', 4, [16, 12]);
      const hoa = (x: number, y: number, r: number, m: string, a0 = 0) => {
        for (let i = 0; i < 5; i++) {
          const a = a0 + (i / 5) * 6.283;
          g.fillStyle = m;
          g.beginPath();
          g.ellipse(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.55, r * 0.45, a, 0, 7);
          g.fill();
        }
        g.fillStyle = '#eec069';
        g.beginPath();
        g.arc(x, y, r * 0.3, 0, 7);
        g.fill();
      };
      const la = (x: number, y: number, a: number, l: number, m = '#7d9c74') => {
        g.fillStyle = m;
        g.beginPath();
        g.ellipse(x + Math.cos(a) * l * 0.5, y + Math.sin(a) * l * 0.5, l * 0.5, l * 0.2, a, 0, 7);
        g.fill();
      };
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * 6.283,
          r = R - 112 + (i % 2 ? 12 : -12),
          x = c + Math.cos(a) * r,
          y = c + Math.sin(a) * r;
        la(x, y, a + 1.1, 46);
        la(x, y, a - 1.9, 46, '#93b088');
        hoa(x, y, 25, i % 2 ? chinh : '#e8a091', a);
        const b = a + 0.175;
        la(c + Math.cos(b) * (R - 112), c + Math.sin(b) * (R - 112), b + 1.57 + (i % 2 ? 0.6 : -0.6), 30);
      }
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * 6.283;
        g.save();
        g.translate(c, c);
        g.rotate(a);
        g.fillStyle = i % 2 ? '#eab98a' : chinh;
        g.globalAlpha = 0.92;
        g.beginPath();
        g.moveTo(0, 0);
        g.bezierCurveTo(60, -52, 160, -40, i % 2 ? 180 : 236, 0);
        g.bezierCurveTo(160, 40, 60, 52, 0, 0);
        g.fill();
        g.strokeStyle = '#fbeedd';
        g.lineWidth = 4;
        g.beginPath();
        g.moveTo(44, 0);
        g.lineTo(i % 2 ? 140 : 196, 0);
        g.stroke();
        g.restore();
      }
      hoa(c, c, 54, '#fbeedd');
      g.globalAlpha = 1;
      const r = ngau(4);
      for (let q = 4; q < R; q += 7) {
        g.strokeStyle = r() < 0.5 ? 'rgba(90,50,40,.09)' : 'rgba(255,255,255,.12)';
        g.lineWidth = 2.4;
        g.beginPath();
        g.arc(c, c, q, 0, 7);
        g.stroke();
      }
    },
    { lap: false },
  );

/** Các kiểu giấy dán tường khác, cùng cỡ với giấy hoa. */
const veGiay = (kieu: string): T.CanvasTexture => {
  if (kieu === 'hoa-xanh') return giayHoa('#dfe9e4', '#8fb0cf', '#8fae92');
  if (kieu === 'hoa-hong') return giayHoa('#f7cfae', '#ea9a92', '#93ab7d');
  if (kieu === 'kem')
    return anh(128, 128, (g, w) => {
      g.fillStyle = '#fbf1e2';
      g.fillRect(0, 0, w, w);
      const r = ngau(21);
      for (let i = 0; i < 260; i++) {
        g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.1)' : 'rgba(214,178,140,.06)';
        g.fillRect(r() * w, r() * w, 1 + r() * 3, 1 + r() * 2);
      }
    });
  if (kieu === 'cuoi')
    return anh(512, 512, (g, w) => {
      g.fillStyle = '#f0bcb0';
      g.fillRect(0, 0, w, w);
      const r = ngau(8);
      for (let i = 0; i < 420; i++) {
        g.fillStyle = `rgba(255,255,255,${r() * 0.05})`;
        g.fillRect(r() * w, 0, 1 + r() * 2, w);
      }
      for (let i = 0; i < 4; i++) {
        g.fillStyle = 'rgba(255,240,230,.16)';
        g.fillRect(i * 128, 0, 64, w);
        g.fillStyle = 'rgba(255,248,240,.4)';
        g.fillRect(i * 128 + 1, 0, 1.6, w);
        g.fillRect(i * 128 + 62, 0, 1.6, w);
      }
      for (let y = 0; y < 4; y++)
        for (let x = 0; x < 4; x++)
          quaMep(g, w, w, x * 128 + 32, y * 128 + (x % 2) * 64 + 20, 30, () => {
            g.strokeStyle = 'rgba(255,246,238,.62)';
            g.fillStyle = 'rgba(255,246,238,.5)';
            g.lineWidth = 2;
            for (let k = 0; k < 5; k++) {
              const a = (k / 5) * 6.283 - 1.57;
              g.beginPath();
              g.ellipse(Math.cos(a) * 7, Math.sin(a) * 7, 6, 4.6, a, 0, 7);
              g.fill();
            }
            g.beginPath();
            g.moveTo(0, 12);
            g.quadraticCurveTo(5, 24, 0, 34);
            g.stroke();
            for (const s of [-1, 1]) {
              g.beginPath();
              g.ellipse(s * 6, 23, 6, 2.6, s * -0.6, 0, 7);
              g.fill();
            }
          });
    });
  return anh(512, 512, (g, w) => {
    const r = ngau(12);
    g.fillStyle = kieu === 'soc' ? '#fbe6da' : kieu === 'la' ? '#eef0dd' : '#f8dfd8';
    g.fillRect(0, 0, w, w);
    for (let i = 0; i < 400; i++) {
      g.fillStyle = `rgba(255,255,255,${r() * 0.06})`;
      g.fillRect(r() * w, 0, 1 + r() * 2, w);
    }
    if (kieu === 'soc')
      for (let i = 0; i < 4; i++) {
        const x = i * 128;
        g.fillStyle = '#f3cfc4';
        g.fillRect(x, 0, 58, w);
        g.fillStyle = 'rgba(255,250,240,.8)';
        g.fillRect(x + 4, 0, 3, w);
        g.fillRect(x + 51, 0, 3, w);
        for (let y = 0; y < 4; y++) {
          const Y = y * 128 + (i % 2) * 64 + 32;
          g.fillStyle = '#d98b86';
          for (let k = 0; k < 5; k++) {
            const a = k * 1.2566;
            g.beginPath();
            g.ellipse(x + 93 + Math.cos(a) * 6, Y + Math.sin(a) * 6, 5.5, 4.5, a, 0, 7);
            g.fill();
          }
          g.fillStyle = '#eebc6e';
          g.beginPath();
          g.arc(x + 93, Y, 3.4, 0, 7);
          g.fill();
          g.fillStyle = '#93ab7d';
          for (const q of [-1, 1]) {
            g.beginPath();
            g.ellipse(x + 93 + q * 9, Y + 15, 8, 3.4, q * -0.6, 0, 7);
            g.fill();
          }
        }
      }
    else if (kieu === 'la')
      for (const [x, y] of [
        [128, 128],
        [384, 128],
        [0, 384],
        [256, 384],
        [512, 384],
      ]) {
        g.save();
        g.translate(x, y);
        g.strokeStyle = '#8fa977';
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(0, 80);
        g.quadraticCurveTo(12, 0, 0, -80);
        g.stroke();
        for (let i = 0; i < 7; i++)
          for (const q of [-1, 1]) {
            g.fillStyle = i % 2 ? '#a9c08e' : '#8fae7e';
            g.beginPath();
            g.ellipse(q * 21 + 4, 62 - i * 21, 19, 8, q * -0.55, 0, 7);
            g.fill();
          }
        g.fillStyle = '#e9a39b';
        for (const [a, b] of [
          [-26, -84],
          [24, -66],
        ]) {
          g.beginPath();
          g.arc(a, b, 6, 0, 7);
          g.fill();
        }
        g.restore();
      }
    else
      for (let y = 0; y < 8; y++)
        for (let x = 0; x < 8; x++) {
          g.fillStyle = (x + y) % 3 ? '#fffaf0' : '#e59c96';
          g.beginPath();
          g.arc(x * 64 + (y % 2 ? 48 : 16), y * 64 + 32, 9, 0, 7);
          g.fill();
        }
  });
};
let vanSon: T.Texture | null = null,
  vanVoi: T.Texture | null = null;
/** Vữa vôi: mây loang rất nhạt, vệt bay quét chéo. Vẽ trắng xám để tô được mọi màu. */
const veVoi = () =>
  anh(512, 512, (g, w) => {
    const r = ngau(31);
    g.fillStyle = '#efece8';
    g.fillRect(0, 0, w, w);
    for (let i = 0; i < 90; i++) {
      const R = 34 + r() * 84,
        s = r() < 0.55;
      quaMep(g, w, w, r() * w, r() * w, R, () => {
        g.rotate(r() * 3);
        g.scale(1, 0.55 + r() * 0.4);
        const q = g.createRadialGradient(0, 0, 0, 0, 0, R);
        q.addColorStop(0, s ? 'rgba(255,255,255,.2)' : 'rgba(196,184,170,.17)');
        q.addColorStop(1, s ? 'rgba(255,255,255,0)' : 'rgba(196,184,170,0)');
        g.fillStyle = q;
        g.fillRect(-R, -R, R * 2, R * 2);
      });
    }
    g.lineCap = 'round';
    for (let i = 0; i < 150; i++) {
      const L = 22 + r() * 60,
        a = -0.6 + (r() - 0.5) * 1.1 + (r() < 0.3 ? 1.5 : 0),
        d = 5 + r() * 12;
      quaMep(g, w, w, r() * w, r() * w, L, () => {
        g.rotate(a);
        g.strokeStyle = r() < 0.6 ? 'rgba(255,255,255,.09)' : 'rgba(170,156,140,.03)';
        g.lineWidth = d;
        g.beginPath();
        g.moveTo(-L / 2, 0);
        g.quadraticCurveTo(0, 6, L / 2, 0);
        g.stroke();
      });
    }
  });
/** Sàn sồi xếp xương cá: lưới 8 × 8 ô, mỗi thanh dài bốn ô; xoay 45 độ lúc dán. */
const veXuongCa = () =>
  anh(1024, 1024, (g, w) => {
    const r = ngau(17),
      o = w / 8;
    const thanh = (x: number, y: number, ngang: boolean, mau: string, van: number[]) => {
      g.save();
      g.translate(x, y);
      if (!ngang) {
        g.rotate(Math.PI / 2);
        g.translate(0, -o);
      }
      g.beginPath();
      g.rect(0, 0, o * 4, o);
      g.clip();
      g.fillStyle = mau;
      g.fillRect(0, 0, o * 4, o);
      for (let i = 0; i < van.length; i += 3) {
        g.strokeStyle = van[i + 2] > 0.72 ? 'rgba(255,246,228,.22)' : `rgba(136,92,56,${0.07 + van[i + 2] * 0.15})`;
        g.lineWidth = 0.9 + van[i + 1] * 2.2;
        g.beginPath();
        for (let q = 0; q <= o * 4; q += 24) g.lineTo(q, van[i] * o + Math.sin(q / 120 + van[i + 1] * 7) * 5);
        g.stroke();
      }
      g.strokeStyle = 'rgba(104,66,40,.36)';
      g.lineWidth = 3.2;
      g.strokeRect(0, 0, o * 4, o);
      g.restore();
    };
    for (let j = 0; j < 8; j++)
      for (let i = 0; i < 8; i++) {
        const d = (((i - j) % 8) + 8) % 8,
          ngang = d === 0;
        if (d !== 0 && d !== 7) continue;
        const v = r(),
          mau = `rgb(${(222 + v * 20) | 0},${(188 + v * 20) | 0},${(143 + v * 22) | 0})`,
          van = Array.from({ length: 42 }, () => r());
        for (const qx of [0, -w]) for (const qy of [0, -w]) thanh(i * o + qx, j * o + qy, ngang, mau, van);
      }
  });
/** Sàn đá mềm màu kem, viên to so le, mạch mảnh. */
const veDa = () =>
  anh(1024, 1024, (g, w) => {
    const r = ngau(23),
      o = w / 2;
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < 2; i++) {
        const v = r(),
          x0 = i * o + (j ? o / 2 : 0);
        for (const q of [0, -w]) {
          g.fillStyle = `rgb(${(236 + v * 9) | 0},${(227 + v * 9) | 0},${(212 + v * 11) | 0})`;
          g.fillRect(x0 + q, j * o, o, o);
        }
      }
    for (let i = 0; i < 130; i++) {
      const R = 26 + r() * 100,
        s = r();
      quaMep(g, w, w, r() * w, r() * w, R, () => {
        g.rotate(r() * 3);
        g.scale(1, 0.4 + r() * 0.5);
        const q = g.createRadialGradient(0, 0, 0, 0, 0, R),
          c = s < 0.5 ? '255,252,244' : s < 0.8 ? '214,196,172' : '226,204,190';
        q.addColorStop(0, `rgba(${c},.2)`);
        q.addColorStop(1, `rgba(${c},0)`);
        g.fillStyle = q;
        g.fillRect(-R, -R, R * 2, R * 2);
      });
    }
    for (let i = 0; i < 420; i++) {
      g.fillStyle = r() < 0.5 ? 'rgba(176,152,124,.2)' : 'rgba(255,255,255,.3)';
      g.beginPath();
      g.arc(r() * w, r() * w, 0.8 + r() * 1.8, 0, 7);
      g.fill();
    }
    const mach = (x: number, y: number, a: number, b: number) => {
      g.fillStyle = 'rgba(150,124,98,.14)';
      g.fillRect(x - (a > b ? 0 : 4), y - (a > b ? 4 : 0), a > b ? a : 10, a > b ? 10 : b);
      g.fillStyle = 'rgba(158,132,106,.5)';
      g.fillRect(x, y, a > b ? a : 3, a > b ? 3 : b);
    };
    for (let j = 0; j < 2; j++) {
      mach(0, j * o, w, 3);
      for (let i = 0; i < 2; i++) mach((i * o + (j ? o / 2 : 0)) % w, j * o, 3, o);
    }
  });
const kho = new Map<Vl, T.Material>();
/** Viền sáng mềm quanh khối, cho cảm giác nhung và nắng hắt. */
export function vienMem(m: T.Material, luc: number, mau = '#ffe9d6') {
  const c = new T.Color(mau).multiplyScalar(luc),
    cu = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => {
    cu.call(m, s, r);
    s.uniforms.uVien = { value: c };
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uVien;')
      .replace(
        '#include <opaque_fragment>',
        'outgoingLight += uVien * diffuseColor.rgb * pow(1. - clamp(dot(normalize(vViewPosition), normal), 0., 1.), 2.6);\n#include <opaque_fragment>',
      );
  };
  m.customProgramCacheKey = () => 'vien' + luc;
  return m;
}
/** Lay theo gió: đỉnh càng cao càng đưa. */
export function layGio(m: T.Material, luc = 0.06, goc = 0) {
  const cu = m.onBeforeCompile,
    ck = m.customProgramCacheKey?.() ?? '';
  m.onBeforeCompile = (s, r) => {
    cu.call(m, s, r);
    s.uniforms.uGio = dongHo;
    s.uniforms.uLucGio = gio;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uGio; uniform float uLucGio;').replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
#ifdef USE_INSTANCING
 vec3 gocG = instanceMatrix[3].xyz;
#else
 vec3 gocG = vec3(position.x, 0., position.z) * .3;
#endif
 float caoG = max(0., position.y - ${goc.toFixed(3)});
 float songG = sin(uGio * 1.5 + gocG.x * .55 + gocG.z * .38) + .5 * sin(uGio * 3.1 + gocG.x * 1.7 + gocG.z * 1.1 + position.x * 2.);
 transformed.x += songG * caoG * ${luc.toFixed(3)} * uLucGio; transformed.z += songG * caoG * ${(luc * 0.5).toFixed(3)} * uLucGio;`,
    );
  };
  m.customProgramCacheKey = () => ck + 'gio' + luc + goc;
  return m;
}

/** Hai mặt lá cùng nhận sáng như nhau, cho cỏ không bị mặt tối. */
export function haiMat(m: T.Material) {
  const cu = m.onBeforeCompile,
    ck = m.customProgramCacheKey?.() ?? '';
  m.onBeforeCompile = (s, r) => {
    cu.call(m, s, r);
    s.fragmentShader = s.fragmentShader.replace(
      '#include <normal_fragment_begin>',
      '#include <normal_fragment_begin>\n normal = normalize(vNormal); nonPerturbedNormal = normal;',
    );
  };
  m.customProgramCacheKey = () => ck + 'hai';
  return m;
}

export function chatLieu(vl: Vl): T.Material {
  let m = kho.get(vl);
  if (m) return m;
  const S = (p: T.MeshStandardMaterialParameters) => new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, ...p });
  const lap = (t: T.Texture, x: number, y = x) => {
    t.repeat.set(x, y);
    return t;
  };
  if (vl.startsWith('giay:son') || vl.startsWith('giay:voi')) {
    // sơn trơn, vữa vôi: chung một vân, mỗi màu một chất
    m = S({ map: vl[5] === 's' ? (vanSon ??= lap(vanVua(), 0.9)) : (vanVoi ??= lap(veVoi(), 0.42)), color: vl.slice(8) || '#f6ead8', roughness: 0.95 });
    kho.set(vl, m);
    return m;
  }
  if (vl === 'san:xuong-ca' || vl === 'san:da') {
    const t = vl === 'san:da' ? lap(veDa(), 1 / 1.3) : lap(veXuongCa(), 1 / 0.76);
    if (vl !== 'san:da') t.rotation = Math.PI / 4;
    m = S({ map: t, bumpMap: t, bumpScale: vl === 'san:da' ? 0.5 : 0.8, roughness: vl === 'san:da' ? 0.6 : 0.52 });
    kho.set(vl, m);
    return m;
  }
  if (vl.startsWith('giay:')) {
    const t = lap(veGiay(vl.slice(5)), 1.25);
    m = S({ map: t, roughness: 0.95 });
    kho.set(vl, m);
    return m;
  }
  if (vl.startsWith('tham:')) {
    m = S({ map: veTham(vl.slice(5)), roughness: 1 });
    kho.set(vl, m);
    return m;
  }
  if (vl.startsWith('san:')) {
    m = (chatLieu('san') as T.MeshStandardMaterial).clone();
    (m as T.MeshStandardMaterial).color.set(vl === 'san:go-sang' ? '#efc9a0' : vl === 'san:go-dam' ? '#a8714e' : '#d99e6c');
    kho.set(vl, m);
    return m;
  }
  switch (vl) {
    case 'go': {
      const t = lap(vanGo(), 1.1, 2.6);
      m = S({ map: t, bumpMap: t, bumpScale: 0.6, roughness: 0.62 });
      break;
    }
    case 'vai': {
      const t = lap(vanVai(), 7);
      m = vienMem(S({ map: t, bumpMap: t, bumpScale: 1, roughness: 0.95 }), 0.42);
      break;
    }
    case 'len': {
      const t = lap(vanLen(), 5);
      m = vienMem(S({ map: t, bumpMap: t, bumpScale: 3, roughness: 1 }), 0.4);
      break;
    }
    case 'may': {
      const t = lap(vanMay(), 2.4);
      m = S({ map: t, bumpMap: t, bumpScale: 4, roughness: 0.7, side: T.DoubleSide });
      break;
    }
    case 'vua': {
      const t = lap(vanVua(), 0.7);
      m = S({ map: t, bumpMap: t, bumpScale: 0.7, roughness: 0.95 });
      break;
    }
    case 'san': {
      const t = lap(vanSan(), 1 / 2.2);
      m = S({ map: t, bumpMap: t, bumpScale: 0.9, roughness: 0.5 });
      break;
    }
    case 'giay':
      m = S({ map: lap(giayHoa('#f7cfae', '#ea9a92', '#93ab7d'), 1.25), roughness: 0.95 });
      break;
    case 'bong':
      m = S({ roughness: 0.22 });
      break;
    case 'kim':
      m = S({ roughness: 0.3, metalness: 0.75 });
      break;
    case 'da':
      m = vienMem(S({ roughness: 0.62 }), 0.35, '#ffb8a0');
      break;
    case 'la':
      m = vienMem(S({ side: T.DoubleSide, roughness: 0.6 }), 0.3, '#e9f5b0');
      break;
    case 'rem':
      m = vienMem(S({ side: T.DoubleSide, roughness: 0.95 }), 0.35, '#fff0dc');
      break;
    case 'kinh':
      m = S({ transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0, depthWrite: false, side: T.DoubleSide, forceSinglePass: true });
      break;
    case 'den':
      m = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
      break;
    default:
      m = vienMem(S({}), 0.16);
  }
  kho.set(vl, m);
  return m;
}

const khoNhuom = new Map<string, T.Material>();
/** Cùng chất liệu nhưng nhân thêm một màu; dùng lại cách tô của chất gốc nên không phải dịch shader mới. */
export function nhuomChat(vl: Vl, mau: string): T.Material {
  const k = vl + mau;
  let m = khoNhuom.get(k);
  if (!m) {
    const g = chatLieu(vl) as T.MeshStandardMaterial;
    m = g.clone();
    m.onBeforeCompile = g.onBeforeCompile;
    m.customProgramCacheKey = g.customProgramCacheKey;
    (m as T.MeshStandardMaterial).color.set(mau);
    khoNhuom.set(k, m);
  }
  return m;
}
