// Khung tranh trong nhà: bốn mẫu tranh nặn sẵn hoặc một tấm ảnh lấy từ máy.
// Ảnh chỉ nằm trong kho ảnh trên máy (cùng kho với scrapbook), cạnh dài nhất 512 điểm; bản lưu chỉ giữ mã ảnh.
import * as T from 'three';
import { khoAnh, type Mon3 } from '../luu';
import { h, hinhNho } from '../giao-dien/chung';
import { amThanh } from '../am-thanh';
import { KHUNG_TRONG } from './do';

const CANH = 512;
/** Chỗ đặt ảnh theo từng dáng khung: rộng, cao, lệch, bầu dục. */
const O_ANH: { w: number; h: number; x: number; y: number; z: number; bau?: 1 }[] = [
  { w: 0.35, h: 0.49, x: 0, y: 0, z: 0.0445 },
  { w: 0.462, h: 0.582, x: 0, y: 0, z: 0.0225, bau: 1 },
  { w: 0.19, h: 0.27, x: -0.17, y: 0.06, z: 0.0325 },
  { w: 0.64, h: 0.86, x: 0, y: 0.47, z: 0.031 },
];
const khoTam = new Map<string, T.CanvasTexture>(),
  dangLay = new Set<string>(),
  thieu = new Set<string>();
/** Chủ cảnh gắn vào để đưa ảnh lên máy vẽ rải ra, tránh khựng. */
export const khiCoAnh: { rai: (o: T.Object3D) => void; dung: () => void } = { rai: () => {}, dung: () => {} };

/** Mở nhà từ file sao lưu có thể mang ảnh còn thiếu về, nên thử đọc lại. */
export const quenThieu = () => thieu.clear();

async function veLen(b: Blob): Promise<HTMLCanvasElement> {
  const u = URL.createObjectURL(b);
  try {
    const im = await new Promise<HTMLImageElement>((x, l) => {
        const i = new Image();
        i.onload = () => x(i);
        i.onerror = l;
        i.src = u;
      }),
      k = Math.min(1, CANH / Math.max(im.naturalWidth, im.naturalHeight)),
      c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(im.naturalWidth * k));
    c.height = Math.max(1, Math.round(im.naturalHeight * k));
    const g = c.getContext('2d')!;
    g.fillStyle = '#fff';
    g.fillRect(0, 0, c.width, c.height);
    g.imageSmoothingQuality = 'high';
    g.drawImage(im, 0, 0, c.width, c.height);
    return c;
  } finally {
    URL.revokeObjectURL(u);
  }
}
const datTam = (ma: string, c: HTMLCanvasElement) => {
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  khoTam.set(ma, t);
  return t;
};
/** Thu ảnh về 512 điểm rồi cất vào kho trên máy. Không cất được thì trả null. */
export async function nhanAnhKhung(f: Blob): Promise<string | null> {
  try {
    const c = await veLen(f),
      b = await new Promise<Blob | null>((x) => c.toBlob(x, 'image/jpeg', 0.85));
    if (!b) return null;
    const ma = 'may:' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    await khoAnh.cat(ma, b);
    if (!(await khoAnh.lay(ma))) return null;
    datTam(ma, c);
    return ma;
  } catch {
    return null;
  }
}
/** Khung đang lồng ảnh có trong máy này. */
export const coAnh = (m: Mon3) => m.id === 'khung-anh' && !!m.anh && !thieu.has(m.anh);
/** Số truyền cho hàm nặn khung: để trống chờ ảnh, mẫu đã chọn, hoặc theo số thứ tự món như trước nay. */
export const hatKhung = (m: Mon3) => (m.id !== 'khung-anh' ? m.i : coAnh(m) ? KHUNG_TRONG : m.tranh !== undefined ? -1 - m.tranh : m.i);
/** Dán ảnh vào khung vừa dựng. Ảnh chưa đọc xong thì dán sau, không có trong máy thì trả về tranh nặn. */
export function danAnh(g: T.Group, m: Mon3) {
  if (!coAnh(m)) return;
  const ma = m.anh!,
    t = khoTam.get(ma);
  if (!t) {
    if (dangLay.has(ma)) return;
    dangLay.add(ma);
    void khoAnh
      .lay(ma)
      .then(async (b) => {
        if (b) datTam(ma, await veLen(b));
        else thieu.add(ma);
      })
      .catch(() => thieu.add(ma))
      .then(() => {
        dangLay.delete(ma);
        khiCoAnh.dung();
      });
    return;
  }
  const o = O_ANH[m.kieu ?? 0] ?? O_ANH[0],
    im = t.image as HTMLCanvasElement,
    ta = im.width / im.height;
  let w = o.w,
    c = o.h;
  // ảnh ngang trong khung đứng: chừa viền giấy trên dưới thay vì cắt mất hai bên
  if (!o.bau && ta > w / c) c = w / Math.min(ta, 1.05);
  const hinh = o.bau ? new T.CircleGeometry(0.5, 48).scale(w, c, 1) : new T.PlaneGeometry(w, c),
    uv = hinh.getAttribute('uv'),
    r = w / c,
    sx = ta > r ? r / ta : 1,
    sy = ta > r ? 1 : ta / r;
  // cắt vừa khung, giữ phần trên nhiều hơn vì mặt người thường ở đó
  for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.5 + (uv.getX(i) - 0.5) * sx, 0.5 + (uv.getY(i) - 0.5) * sy + (1 - sy) * 0.18);
  const v = new T.Mesh(hinh, new T.MeshStandardMaterial({ map: t, roughness: 0.7 }));
  v.position.set(o.x, o.y, o.z);
  v.receiveShadow = true;
  v.name = 'anh-long';
  g.add(v);
  khiCoAnh.rai(v);
}
/** Khoá dựng lại món khi đổi tranh hoặc khi ảnh vừa đọc xong. */
export const khoaKhung = (m: Mon3) => (m.id !== 'khung-anh' ? '' : `|${m.tranh ?? ''}|${m.anh ?? ''}${m.anh ? (thieu.has(m.anh) ? 'x' : khoTam.has(m.anh) ? 'o' : '') : ''}`);

export function moKhungTranh(noi: { mon: Mon3; hinh: (tranh: number) => HTMLCanvasElement; doi: () => void; bao: (s: string) => void; dong: () => void }): HTMLElement {
  const m = noi.mon,
    // khung bo lớn chỉ có một tranh vẽ sẵn, lồng ảnh thì phủ lên
    ten = m.kieu === 3 ? ['Tranh vòm'] : ['Hoa hồng', 'Oải hương', 'Nhà trên đồi', 'Bình tulip'],
    hang = h('div', { class: 'hang-tranh' }),
    file = h('input', { type: 'file', accept: 'image/*', hidden: true }),
    dang = () => (coAnh(m) ? -1 : (m.kieu === 3 ? 0 : (m.tranh ?? (m.kieu ? -2 : m.i % 4))));
  let ban = false;
  const o = (chon: boolean, t: string, hinh: Node, f: () => void) => {
    const e = h('button', { type: 'button', class: 'o', 'aria-pressed': String(chon) }, h('span', { class: 'o-hinh' }, hinh), h('span', { class: 'o-ten' }, t));
    e.addEventListener('click', f);
    return e;
  };
  const ve = () => {
    const d = dang();
    let anh: Node = hinhNho('anh');
    if (d === -1 && khoTam.has(m.anh!)) {
      const s = khoTam.get(m.anh!)!.image as HTMLCanvasElement,
        c = document.createElement('canvas'),
        n = Math.min(s.width, s.height);
      c.width = c.height = 176;
      c.getContext('2d')!.drawImage(s, (s.width - n) / 2, (s.height - n) * 0.3, n, n, 0, 0, 176, 176);
      c.className = 'day-kin';
      anh = c;
    }
    hang.replaceChildren(
      o(d === -1, d === -1 ? 'Đổi ảnh khác' : 'Ảnh trong máy', anh, () => {
        amThanh.phat('cham');
        if (!ban) file.click();
      }),
      ...ten.map((t, i) =>
        o(d === i, t, noi.hinh(i), () => {
          amThanh.phat('giay');
          delete m.anh;
          m.tranh = i;
          noi.doi();
          ve();
        }),
      ),
    );
  };
  file.addEventListener('change', async () => {
    const f = file.files?.[0];
    file.value = '';
    if (!f) return;
    ban = true;
    noi.bao('Đang lồng ảnh vào khung');
    const ma = await nhanAnhKhung(f);
    ban = false;
    if (!ma) {
      noi.bao('Ảnh này chưa lồng được. Có thể máy đã hết chỗ, bạn xoá bớt vài thứ trong máy rồi thử lại nhé.');
      return;
    }
    m.anh = ma;
    delete m.tranh;
    amThanh.phat('giay');
    noi.doi();
    ve();
    noi.bao('Ảnh đã nằm trong khung');
  });
  ve();
  return h(
    'div',
    { class: 'tam tam-tranh', role: 'dialog', 'aria-label': 'Đổi tranh' },
    h(
      'header',
      {},
      h('h2', {}, 'Đổi tranh'),
      h(
        'button',
        {
          type: 'button',
          class: 'nut',
          'aria-label': 'Đóng',
          onclick: () => {
            amThanh.phat('cham');
            noi.dong();
          },
        },
        hinhNho('dong'),
      ),
    ),
    hang,
    file,
    h('p', {}, m.anh && thieu.has(m.anh) ? 'Ảnh lồng trong khung này nằm ở máy khác, chọn lại là có ngay.' : 'Ảnh chỉ nằm trong máy này. Muốn mang sang máy khác thì dùng file sao lưu trong Cài đặt.'),
  );
}
