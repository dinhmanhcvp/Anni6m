// Hạt lấp lánh, giọt nước, trái tim, cánh hoa bay
export type KieuHat = 'sao' | 'tim' | 'nuoc' | 'canh' | 'bui' | 'not';
interface Hat {
  k: KieuHat;
  x: number;
  y: number;
  vx: number;
  vy: number;
  tuoi: number;
  song: number;
  co: number;
  mau: string;
  xoay: number;
}
export class DamHat {
  private ds: Hat[] = [];
  get so() {
    return this.ds.length;
  }
  them(k: KieuHat, x: number, y: number, n = 1, mau = '#fff') {
    for (let i = 0; i < n && this.ds.length < 160; i++) {
      const r = Math.random,
        g = r() * 6.283;
      const h: Hat = { k, x, y, vx: 0, vy: 0, tuoi: 0, song: 1, co: 1, mau, xoay: g };
      if (k === 'sao') {
        const v = 40 + r() * 130;
        h.vx = Math.cos(g) * v;
        h.vy = Math.sin(g) * v - 40;
        h.song = 0.8 + r() * 0.7;
        h.co = 5 + r() * 7;
      }
      if (k === 'tim') {
        h.x += (r() - 0.5) * 90;
        h.vx = (r() - 0.5) * 40;
        h.vy = -70 - r() * 50;
        h.song = 1.5 + r() * 0.6;
        h.co = 12 + r() * 9;
      }
      if (k === 'nuoc') {
        h.x += (r() - 0.5) * 56;
        h.vx = -30 - r() * 20;
        h.vy = 160 + r() * 90;
        h.song = 0.55;
        h.co = 4 + r() * 3;
      }
      if (k === 'canh') {
        h.vx = -26 - r() * 34;
        h.vy = 34 + r() * 26;
        h.song = 11;
        h.co = 8 + r() * 6;
      }
      if (k === 'bui') {
        h.vx = (r() - 0.5) * 10;
        h.vy = -5 - r() * 9;
        h.song = 7;
        h.co = 1.6 + r() * 2.2;
      }
      if (k === 'not') {
        h.vx = 14 + r() * 26;
        h.vy = -52 - r() * 26;
        h.song = 2.4;
        h.co = 17 + r() * 6;
      }
      this.ds.push(h);
    }
  }
  ve(g: CanvasRenderingContext2D, dt: number) {
    this.ds = this.ds.filter((h) => (h.tuoi += dt) < h.song);
    for (const h of this.ds) {
      const p = h.tuoi / h.song;
      h.x += h.vx * dt;
      h.y += h.vy * dt;
      if (h.k === 'sao') {
        h.vx *= 1 - 2 * dt;
        h.vy += 60 * dt;
      }
      if (h.k === 'canh') {
        h.x += Math.sin(h.tuoi * 1.7 + h.xoay) * 30 * dt;
        h.xoay += dt * 0.8;
      }
      if (h.k === 'tim' || h.k === 'not') h.x += Math.sin(h.tuoi * 3 + h.xoay) * 18 * dt;
      g.save();
      g.globalAlpha = Math.min(1, p * 7) * Math.min(1, (1 - p) * 2.4) * (h.k === 'bui' ? 0.5 : 0.92);
      g.translate(h.x, h.y);
      g.fillStyle = h.mau;
      g.beginPath();
      if (h.k === 'sao') {
        const s = h.co * (1 - p * 0.5);
        g.rotate(h.xoay);
        g.moveTo(0, -s);
        g.quadraticCurveTo(0, 0, s, 0);
        g.quadraticCurveTo(0, 0, 0, s);
        g.quadraticCurveTo(0, 0, -s, 0);
        g.quadraticCurveTo(0, 0, 0, -s);
        g.fill();
      } else if (h.k === 'tim') {
        const s = h.co;
        g.moveTo(0, s * 0.9);
        g.bezierCurveTo(-s * 1.5, -s * 0.1, -s * 0.8, -s * 1.1, 0, -s * 0.4);
        g.bezierCurveTo(s * 0.8, -s * 1.1, s * 1.5, -s * 0.1, 0, s * 0.9);
        g.fill();
      } else if (h.k === 'nuoc') {
        g.ellipse(0, 0, h.co * 0.6, h.co * 1.3, 0.2, 0, 6.283);
        g.fill();
      } else if (h.k === 'canh') {
        g.rotate(h.xoay);
        g.ellipse(0, 0, h.co, h.co * (0.35 + 0.25 * Math.abs(Math.sin(h.tuoi * 2 + h.xoay))), 0, 0, 6.283);
        g.fill();
      } else if (h.k === 'bui') {
        g.arc(0, 0, h.co, 0, 6.283);
        g.fill();
      } else {
        const s = h.co;
        g.ellipse(-s * 0.22, s * 0.4, s * 0.26, s * 0.2, -0.3, 0, 6.283);
        g.fill();
        g.fillRect(-s * 0.02, -s * 0.6, s * 0.1, s);
        g.fillRect(-s * 0.02, -s * 0.6, s * 0.42, s * 0.13);
      }
      g.restore();
    }
  }
}
