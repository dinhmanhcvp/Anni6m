// Biển chỉ lối ra bến thuyền ở ven đường ngoài cổng vườn: cột gỗ, tấm biển mũi tên, nón lá treo, mái chèo vàng dựng bên, khóm lau trong chậu.
import * as T from 'three';
import { Khoi, matCong, ngau, type V3 } from './khoi';
import { chatLieu } from './chat-lieu';

export const BIEN_BEN = { x: -0.3, z: 16.7, a: Math.PI + 0.42 };
const mau = (h: string): V3 => {
  const c = new T.Color(h);
  return [c.r, c.g, c.b];
};
function matBien(): T.Texture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 160;
  const t = new T.CanvasTexture(c);
  const ve = () => {
    const g = c.getContext('2d')!;
    g.fillStyle = '#e9cf9f';
    g.fillRect(0, 0, 512, 160);
    const r = ngau(8);
    for (let i = 0; i < 46; i++) {
      g.strokeStyle = `rgba(150,105,60,${0.06 + r() * 0.12})`;
      g.lineWidth = 1 + r() * 2;
      const y = r() * 160;
      g.beginPath();
      g.moveTo(0, y);
      g.bezierCurveTo(170, y + (r() - 0.5) * 12, 340, y + (r() - 0.5) * 12, 512, y + (r() - 0.5) * 8);
      g.stroke();
    }
    g.fillStyle = '#4b6b52';
    g.font = '500 70px Mali, "Quicksand", cursive';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('Bến thuyền', 262, 74);
    // gợn sóng nhỏ dưới chữ
    g.strokeStyle = '#6f9a86';
    g.lineWidth = 5;
    g.lineCap = 'round';
    g.beginPath();
    for (let x = 120; x <= 404; x += 4) {
      const y = 126 + Math.sin((x - 120) / 15) * 5;
      if (x === 120) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.stroke();
    t.needsUpdate = true;
  };
  ve();
  // chữ viết tay về sau thì vẽ lại
  void document.fonts?.load?.('500 70px Mali', 'Bến thuyền').then(ve);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
export function dungBienBen(cao: number): T.Group {
  const k = new Khoi(),
    GO = '#a9794f',
    GO2 = '#c4935f';
  k.tru(0.055, 1.5, { mau: GO, at: [0, 0, 0], seg: 10, dinh: 0.045 });
  k.cau(0.062, { mau: GO2, at: [0, 1.52, 0], seg: 10 });
  for (let i = 0; i < 4; i++) k.them(new T.TorusGeometry(0.058, 0.011, 6, 16), { mau: '#d9bf8d', at: [0, 0.98 + i * 0.022, 0], xoay: [Math.PI / 2, 0, 0] });
  // tấm biển mũi tên
  const h = new T.Shape();
  h.moveTo(-0.44, -0.125);
  h.lineTo(0.34, -0.125);
  h.lineTo(0.5, 0);
  h.lineTo(0.34, 0.125);
  h.lineTo(-0.44, 0.125);
  h.lineTo(-0.38, 0);
  k.tam(h, 0.045, { mau: GO2, at: [0.04, 1.26, 0.035], vat: 0.01 });
  // nón lá treo bằng quai lụa
  k.nhom({ at: [-0.05, 0.84, 0.07], xoay: [1.28, 0, 0.12] }, () => {
    k.them(
      matCong(
        (u, v) => [-Math.sin(u * 6.28318) * 0.2 * v, 0.14 * (1 - v ** 1.06), Math.cos(u * 6.28318) * 0.2 * v],
        22,
        8,
        true,
        (_, v) => {
          const a = mau('#f6e8c2'),
            b = mau('#d9bb80'),
            t = (Math.sin(v * 38) + 1) * 0.25 + 0.15 * v;
          return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
        },
      ),
    );
    k.them(new T.TorusGeometry(0.2, 0.005, 4, 22), { mau: '#c9a566', xoay: [Math.PI / 2, 0, 0] });
  });
  k.ong([[-0.02, 1.0, 0.05], [-0.16, 0.86, 0.1], [-0.12, 0.66, 0.08]], 0.007, { mau: '#f0a3ae', seg: 5, doan: 8 });
  // mái chèo dựng nghiêng vào cột
  k.nhom({ at: [0.36, 0.01, 0.1], xoay: [-0.06, 0, 0.3] }, () => {
    k.hop(0.15, 0.36, 0.034, { mau: '#f2c65c', at: [0, 0.2, 0], bo: 0.016 });
    k.ong([[0, 0.36, 0], [0, 1.05, 0]], 0.016, { mau: '#e9b54a', seg: 7, doan: 3 });
    k.cau(0.026, { mau: '#c98f35', at: [0, 1.06, 0], seg: 8 });
  });
  // chậu gốm trồng lau và vài viên sỏi
  k.nhom({ at: [-0.36, 0, 0.02] }, () => {
    k.tien([[0, 0], [0.11, 0], [0.15, 0.1], [0.16, 0.2], [0.17, 0.22], [0.14, 0.22], [0.12, 0.17], [0, 0.17]], { mau: '#7fa39a', seg: 18 });
    const r = ngau(4);
    for (let i = 0; i < 15; i++) {
      const a = r() * 6.28,
        n = 0.08 + r() * 0.22,
        q = 0.35 + r() * 0.4,
        bong = i > 11;
      k.ong([[Math.cos(a) * 0.05, 0.16, Math.sin(a) * 0.05], [Math.cos(a) * n * 0.45, 0.16 + q * 0.65, Math.sin(a) * n * 0.45], [Math.cos(a) * n, 0.16 + q, Math.sin(a) * n]], (t) => 0.009 * (1 - 0.85 * t), { mau: bong ? '#d7c489' : '#86a95a', mauTren: bong ? '#efe2bd' : '#b3cc7c', seg: 4, doan: 5 });
      if (bong) k.cau(0.03, { mau: '#f1e6c8', at: [Math.cos(a) * n, 0.19 + q, Math.sin(a) * n], co: [0.7, 2.6, 0.7], seg: 7 });
    }
  });
  const r2 = ngau(6);
  for (let i = 0; i < 9; i++) {
    const a = r2() * 6.28,
      d = 0.12 + r2() * 0.32;
    k.cau(0.035 + r2() * 0.035, { mau: ['#d8d0c2', '#c6bdae', '#e5dece'][i % 3], at: [Math.cos(a) * d, 0.012, Math.sin(a) * d * 0.7], co: [1.2, 0.6, 1], seg: 8 });
  }
  const g = new T.Group(),
    m = new T.Mesh(k.luoi('mo')!, chatLieu('mo'));
  m.castShadow = m.receiveShadow = true;
  const t = matBien(),
    b = new T.Mesh(new T.PlaneGeometry(0.7, 0.218), new T.MeshStandardMaterial({ map: t, roughness: 0.85 }));
  b.position.set(0.0, 1.26, 0.083);
  b.receiveShadow = true;
  g.add(m, b);
  g.position.set(BIEN_BEN.x, cao, BIEN_BEN.z);
  g.rotation.y = BIEN_BEN.a;
  g.name = 'bien-ben';
  return g;
}
