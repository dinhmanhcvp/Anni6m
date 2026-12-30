// Nạp hình và ghép lớp. Hình đổi màu được gồm hai lớp: <tên>_mau (xám, được nhân màu) và <tên>_net (giữ nguyên).
import danhSach from 'virtual:hinh';

const kho = new Map<string, Promise<HTMLImageElement | null>>();
export const coHinh = (k: string) => k in danhSach;
/** Đường dẫn để đặt thẳng vào thẻ img. */
export const duongHinh = (k: string) => (coHinh(k) ? import.meta.env.BASE_URL + danhSach[k] : null);
export const laHinhTam = (k: string) => danhSach[k]?.endsWith('.svg') ?? false;

export function taiHinh(k: string): Promise<HTMLImageElement | null> {
  let h = kho.get(k);
  if (!h) {
    h = new Promise((xong) => {
      if (!coHinh(k)) return xong(null);
      const im = new Image();
      im.crossOrigin = 'anonymous'; // máy chủ có thể chuyển ảnh sang tên miền khác; không xin phép thì không đọc lại được khung vẽ
      im.onload = () => xong(im);
      im.onerror = () => {
        console.warn('Không nạp được hình', k);
        kho.delete(k);
        xong(null);
      };
      im.src = import.meta.env.BASE_URL + danhSach[k];
    });
    kho.set(k, h);
  }
  return h;
}

export function giayVe(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return [c, c.getContext('2d')!];
}

export interface Lop {
  k: string;
  mau?: string;
  dam?: number;
  trongVung?: string;
}
export interface CachGhep {
  cat?: [number, number, number, number];
  bong?: number;
  mem?: boolean;
}

/** Ghép nhiều lớp thành một hình. khung: cỡ gốc; tl: số điểm ảnh cho mỗi đơn vị; bong: chừa lề và đổ bóng mềm. */
export async function ghep(lops: Lop[], khung: [number, number], tl: number, cach: CachGhep = {}): Promise<HTMLCanvasElement> {
  const [cx, cy, cw, ch] = cach.cat ?? [0, 0, ...khung];
  const W = cw * tl,
    H = ch * tl;
  const hinh = await Promise.all(lops.map((l) => taiHinh(l.k)));
  const [c, g] = giayVe(W, H);
  const [t, q] = giayVe(W, H);
  const dat = (ctx: CanvasRenderingContext2D, im: HTMLImageElement) => ctx.drawImage(im, -cx * tl, -cy * tl, khung[0] * tl, khung[1] * tl);
  lops.forEach((l, i) => {
    const im = hinh[i];
    if (!im || l.dam === 0) return;
    g.globalAlpha = l.dam ?? 1;
    if (!l.mau) {
      dat(g, im);
      return;
    }
    q.globalCompositeOperation = 'source-over';
    q.clearRect(0, 0, t.width, t.height);
    dat(q, im);
    q.globalCompositeOperation = 'multiply';
    q.fillStyle = l.mau;
    q.fillRect(0, 0, t.width, t.height);
    q.globalCompositeOperation = 'destination-in';
    dat(q, im);
    g.drawImage(t, 0, 0);
  });
  g.globalAlpha = 1;
  if (cach.mem) {
    // khối sáng tối rất nhẹ để hình phẳng trông mềm hơn
    g.globalCompositeOperation = 'source-atop';
    const s = g.createLinearGradient(0, 0, W * 0.5, H);
    s.addColorStop(0, 'rgba(255,250,240,.26)');
    s.addColorStop(0.45, 'rgba(255,250,240,0)');
    s.addColorStop(1, 'rgba(110,60,50,.13)');
    g.fillStyle = s;
    g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'source-over';
  }
  if (!cach.bong) return c;
  const le = cach.bong * tl;
  const [b, r] = giayVe(W + le * 2, H + le * 2);
  r.shadowColor = 'rgba(105,65,45,.3)';
  r.shadowBlur = le * 0.75;
  r.shadowOffsetX = le * 0.22;
  r.shadowOffsetY = le * 0.4;
  r.drawImage(c, le, le);
  return b;
}
