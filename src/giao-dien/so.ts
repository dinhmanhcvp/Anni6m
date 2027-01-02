// Cuốn scrapbook: lật trang, dán ảnh, viết chữ, sticker, băng giấy, bút màu.
import { cacKhung, cacNen, cacSticker, hoaVanBang, mauBang, mauMuc, trangSan, type Manh, type PhongChu, type Trang } from '../du-lieu/so';
import { bang } from '../phong-cach';
import { hoaHiem, loaiHoa } from '../du-lieu/vuon';
import { ghep, taiHinh } from '../hinh';
import { khoAnh, type TienTrinh } from '../luu';
import { hinhHoa } from '../vuon';
import { amThanh } from '../am-thanh';
import { cacTab, h, hangMau, hinhNho, nut } from './chung';

export interface NoiSo {
  tt: () => TienTrinh;
  daDoi(): void;
  maMoi(): number;
  dong(): void;
  bao(s: string): void;
}

// ---------- Vẽ ----------
const KY: Record<string, string> = {
  tim: 'M50 88C6 58 4 34 14 22 26 8 44 14 50 30 56 14 74 8 86 22 96 34 94 58 50 88Z',
  sao: 'M50 8 61 37 92 39 68 58 76 89 50 71 24 89 32 58 8 39 39 37Z',
  no: 'M50 46C30 18 8 22 14 48 10 72 32 76 50 54 68 76 90 72 86 48 92 22 70 18 50 46ZM44 58 28 92 42 86 50 96 52 62ZM56 58 72 92 58 86 50 96 48 62Z',
  hoa: 'M50 36A15 15 0 1 1 64 44 15 15 0 1 1 62 62 15 15 0 1 1 42 66 15 15 0 1 1 34 48 15 15 0 1 1 50 36Z',
  la: 'M50 96C20 74 18 34 50 6 82 34 80 74 50 96Z',
};
const khoSticker = new Map<string, Promise<HTMLCanvasElement | null>>();
function hinhSticker(ten: string, mau?: string): Promise<HTMLCanvasElement | null> {
  const k = ten + (mau ?? '');
  let r = khoSticker.get(k);
  if (!r) {
    r = (async () => {
      if (ten.startsWith('hoa:')) return hinhHoa(ten.slice(4), mau ?? '#ffffff', 'no');
      const im = (await taiHinh(ten + '_mau')) ?? (await taiHinh(ten + '_net'));
      if (!im) return null;
      const tl = Math.min(1.4, 420 / Math.max(im.naturalWidth, im.naturalHeight));
      const c = await ghep([{ k: ten + '_mau', mau: mau ?? '#ffffff' }, { k: ten + '_net' }], [im.naturalWidth, im.naturalHeight], tl);
      return catSat(c);
    })();
    khoSticker.set(k, r);
  }
  return r;
}
/** Cắt bỏ phần trong suốt quanh hình (quần áo, phụ kiện nằm trong khung lớn). */
function catSat(c: HTMLCanvasElement): HTMLCanvasElement {
  const { width: W, height: H } = c,
    d = c.getContext('2d')!.getImageData(0, 0, W, H).data;
  let a = W,
    b = H,
    x1 = 0,
    y1 = 0;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++)
      if (d[(y * W + x) * 4 + 3] > 12) {
        if (x < a) a = x;
        if (x > x1) x1 = x;
        if (y < b) b = y;
        if (y > y1) y1 = y;
      }
  if (x1 <= a || y1 <= b) return c;
  const r = document.createElement('canvas');
  r.width = x1 - a + 1;
  r.height = y1 - b + 1;
  r.getContext('2d')!.drawImage(c, -a, -b);
  return r;
}
const banSao = (c: HTMLCanvasElement) => {
  const r = document.createElement('canvas');
  r.width = c.width;
  r.height = c.height;
  r.getContext('2d')!.drawImage(c, 0, 0);
  return r;
};
function veKy(ten: string, mau: string): SVGSVGElement {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', '0 0 100 100');
  if (ten === 'dau')
    s.innerHTML = `<g fill="none" stroke="${mau}" stroke-width="3" opacity=".75"><circle cx="50" cy="50" r="42"/><circle cx="50" cy="50" r="31"/><path d="M8 44q10-8 20 0t20 0 20 0 24 0M8 56q10-8 20 0t20 0 20 0 24 0"/></g>`;
  else
    s.innerHTML =
      `<path d="${KY[ten] ?? KY.tim}" fill="${mau}" stroke="#fffaf2" stroke-width="5" stroke-linejoin="round" paint-order="stroke"/>` +
      (ten === 'hoa'
        ? '<circle cx="50" cy="54" r="10" fill="#ebc46f"/>'
        : ten === 'la'
          ? '<path d="M50 92V24M50 66l14-12M50 66 36 54M50 48l12-10M50 48 38 38" stroke="#fffaf2" stroke-width="2.500" fill="none" opacity=".7"/>'
          : ten === 'no'
            ? '<ellipse cx="50" cy="50" rx="8" ry="9" fill="rgba(110,60,50,.22)"/>'
            : '');
  return s;
}
const duongAnh = new Map<string, string>();
async function urlAnh(ma: string): Promise<string | null> {
  const c = duongAnh.get(ma);
  if (c) return c;
  const b = await khoAnh.lay(ma);
  if (!b) return null;
  const u = URL.createObjectURL(b);
  duongAnh.set(ma, u);
  return u;
}
function veManh(m: Manh): HTMLElement {
  const e = h('div', { class: `manh m-${m.k}`, 'data-i': m.i });
  if (m.k === 'anh') {
    const o = h('div', { class: 'o-anh', style: `aspect-ratio:1/${m.tl ?? 1}` });
    if (m.anh)
      void urlAnh(m.anh).then((u) => {
        if (u) o.append(h('img', { src: u, alt: '', draggable: 'false' }));
        else o.append(h('span', {}, 'Ảnh này nằm ở máy khác'));
      });
    else o.append(h('span', { class: 'cho' }, hinhNho('tim'), 'ảnh của hai đứa'));
    e.classList.add('k-' + (m.khung ?? 'lay-lien'));
    e.append(o);
    if ((m.khung ?? 'lay-lien') === 'lay-lien') e.append(h('div', { class: 'chu-thich' }, m.chu || '\u00a0'));
    if (m.khung === 'goc') for (const g of [1, 2, 3, 4]) e.append(h('i', { class: 'goc g' + g }));
  } else if (m.k === 'chu') {
    e.classList.add('p-' + (m.phong ?? 'tay'));
    e.style.color = m.mau ?? '#5a4640';
    e.textContent = m.chu || ' ';
  } else if (m.k === 'sticker') {
    const t = m.hinh ?? 'ky:tim';
    if (t.startsWith('ky:')) e.append(veKy(t.slice(3), m.mau ?? '#cf8f86'));
    else
      void hinhSticker(t, m.mau).then((c) => {
        if (c) e.append(banSao(c));
      });
  } else {
    e.classList.add('v-' + (m.hoaVan ?? 'soc'));
    e.style.setProperty('--m', m.mau ?? '#e8b4ae');
  }
  datCho(e, m);
  return e;
}
function datCho(e: HTMLElement, m: Manh) {
  e.style.left = m.x * 100 + '%';
  e.style.top = m.y * 100 + '%';
  e.style.width = m.w * 100 + '%';
  e.style.transform = `translate(-50%,-50%) rotate(${m.goc}deg)`;
}
const NET_W = 1000,
  NET_H = 1360; // hệ toạ độ của nét bút
const duongNet = (d: number[]) => {
  if (d.length < 4) return `M${d[0]} ${d[1]}l.1 0`;
  let s = `M${d[0]} ${d[1]}`;
  for (let i = 2; i < d.length - 2; i += 2) s += `Q${d[i]} ${d[i + 1]} ${(d[i] + d[i + 2]) / 2} ${(d[i + 1] + d[i + 3]) / 2}`;
  return s + `L${d[d.length - 2]} ${d[d.length - 1]}`;
};

/** Thu ảnh về cạnh dài 1600 điểm rồi cất vào kho trên máy. */
async function nhanAnh(f: File): Promise<{ ma: string; tl: number } | null> {
  const u = URL.createObjectURL(f);
  try {
    const im = await new Promise<HTMLImageElement>((x, l) => {
      const i = new Image();
      i.onload = () => x(i);
      i.onerror = l;
      i.src = u;
    });
    const k = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight)),
      c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(im.naturalWidth * k));
    c.height = Math.max(1, Math.round(im.naturalHeight * k));
    const g = c.getContext('2d')!;
    g.fillStyle = '#fff';
    g.fillRect(0, 0, c.width, c.height);
    g.drawImage(im, 0, 0, c.width, c.height);
    const b = await new Promise<Blob | null>((x) => c.toBlob(x, 'image/jpeg', 0.86));
    if (!b) return null;
    const ma = 'may:' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    await khoAnh.cat(ma, b);
    if (!(await khoAnh.lay(ma))) return null;
    return { ma, tl: c.height / c.width };
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(u);
  }
}

type DungCu = 'anh' | 'chu' | 'sticker' | 'bang' | 'hoa' | 'but' | 'nen';
let trangNho = 0; // mở lại đúng trang đang xem dở
/** Lần mở sổ tới sẽ mở thẳng trang này. */
export const denTrang = (i: number) => {
  trangNho = i;
};

export function moSo(noi: NoiSo): HTMLElement {
  const so = () => noi.tt().so;
  const dsTrang = () => [
    ...trangSan.map((t) => ({ id: t.id, ten: t.ten, nhan: t.nhan })),
    ...so().them.map((id, i) => ({ id, ten: `Trang ${i + 1}`, nhan: '#e6d3b8' })),
  ];
  let vt = Math.min(trangNho, dsTrang().length - 1),
    sua = false,
    dc: DungCu | null = null,
    chon: number | null = null;
  let but = { mau: mauMuc[1], day: 7, tay: false };
  const lichSu: string[] = [];
  const id = () => dsTrang()[vt].id;
  const xem = (): Trang => so().sua[id()] ?? trangSan.find((t) => t.id === id())!;
  /** Trang để sửa: lần đầu đụng vào thì chép từ trang có sẵn. */
  const lay = (): Trang => (so().sua[id()] ??= (({ nen, manh, net }) => structuredClone({ nen, manh, net }))(trangSan.find((t) => t.id === id())!));
  const chup = () => {
    lichSu.push(JSON.stringify([id(), so().sua[id()] ?? null]));
    if (lichSu.length > 60) lichSu.shift();
  };
  const xong = () => {
    noi.daDoi();
    nutLui.disabled = !lichSu.length;
  };
  const lui = () => {
    const s = lichSu.pop();
    if (!s) return;
    const [i, t] = JSON.parse(s) as [string, Trang | null];
    if (t) so().sua[i] = t;
    else delete so().sua[i];
    const j = dsTrang().findIndex((x) => x.id === i);
    if (j >= 0) vt = j;
    chon = null;
    amThanh.phat('cat');
    ve();
    veThanh();
    xong();
  };

  const to = h('div', { class: 'to' }),
    khungTo = h('div', { class: 'khung-to' }, to),
    thanh = h('div', { class: 'so-thanh' }),
    nhan = h('div', { class: 'nhan-trang' });
  const tieuDe = h('span', { class: 'ten-tay', style: 'padding-left:8px' });
  const nutLui = nut('lui', 'Hoàn tác', lui),
    nutSua = nut('son', 'Trang trí', () => doiSua(!sua), 'chinh'),
    nutDong = nut('dong', 'Đóng', noi.dong);
  const net = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  net.setAttribute('viewBox', `0 0 ${NET_W} ${NET_H}`);
  net.setAttribute('preserveAspectRatio', 'none');
  net.classList.add('lop-net');
  const veNet = (ds = xem().net) => {
    net.replaceChildren(
      ...ds.map((n) => {
        const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        p.setAttribute('d', duongNet(n.d));
        p.setAttribute('stroke', n.mau);
        p.setAttribute('stroke-width', String(n.day));
        return p;
      }),
    );
  };

  const ve = () => {
    const t = xem();
    trangNho = vt;
    to.className = 'to nen-' + t.nen + (sua ? ' dang-sua' : '');
    to.style.setProperty('--bia', so().bia);
    to.replaceChildren(...t.manh.map(veManh), net);
    veNet();
    veChon();
    tieuDe.textContent = dsTrang()[vt].ten;
    nhan.replaceChildren(
      ...dsTrang().map((x, i) => {
        const b = h('button', { type: 'button', style: `--m:${x.nhan}`, 'aria-label': x.ten, 'aria-pressed': String(i === vt) }, String(i + 1));
        b.addEventListener('click', () => sangTrang(i));
        return b;
      }),
      h('button', { type: 'button', class: 'them', 'aria-label': 'Thêm trang trắng', onclick: themTrang }, '+'),
    );
    nhan.querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  };
  const sangTrang = (i: number) => {
    if (i < 0 || i >= dsTrang().length || i === vt) return;
    const huong = i > vt ? 1 : -1;
    vt = i;
    chon = null;
    amThanh.phat('giay');
    ve();
    veThanh();
    khungTo.animate?.(
      [
        { transform: `translateX(${huong * 26}px) rotate(${huong * 0.8}deg)`, opacity: 0.1 },
        { transform: 'none', opacity: 1 },
      ],
      { duration: 380, easing: 'cubic-bezier(.3,1.1,.4,1)' },
    );
  };
  const themTrang = () => {
    if (so().them.length >= 60) {
      noi.bao('Sổ đã dày 60 trang tự thêm rồi.');
      return;
    }
    const m = 'them-' + noi.maMoi();
    so().sua[m] = { nen: 'cham', manh: [], net: [] };
    so().them.push(m);
    noi.daDoi();
    sangTrang(dsTrang().length - 1);
    doiSua(true);
  };
  const doiSua = (s: boolean) => {
    sua = s;
    dc = null;
    chon = null;
    man.classList.toggle('dang-sua', s);
    nutSua.querySelector('span')!.textContent = s ? 'Xong' : 'Trang trí';
    ve();
    veThanh();
  };

  // ---------- Chọn, kéo, xoay, phóng ----------
  const tim = (i: number | null) => (i === null ? undefined : xem().manh.find((m) => m.i === i));
  const phan = (i: number) => to.querySelector<HTMLElement>(`[data-i="${i}"]`);
  const tayNam = h('button', { type: 'button', class: 'tay-nam', 'aria-label': 'Xoay và phóng to' }, hinhNho('xoay'));
  const veChon = () => {
    to.querySelectorAll('.dang-chon').forEach((e) => e.classList.remove('dang-chon'));
    tayNam.remove();
    if (chon === null || !sua) return;
    const e = phan(chon);
    if (e) {
      e.classList.add('dang-chon');
      e.append(tayNam);
    }
  };
  const ngon = new Map<number, [number, number]>();
  let nen: { kieu: 'keo' | 'xoay' | 'chum' | 'luot' | 'net'; x: number; y: number; goc?: Manh; g0?: number; d0?: number; da: boolean; cham?: number } | null =
    null;
  let diemNet: number[] = [];
  const o = (e: PointerEvent): [number, number] => {
    const r = to.getBoundingClientRect();
    return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height];
  };
  const tiLe = () => {
    const r = to.getBoundingClientRect();
    return r.height / r.width;
  };
  to.addEventListener('pointerdown', (e) => {
    const p = o(e);
    ngon.set(e.pointerId, p);
    try {
      to.setPointerCapture(e.pointerId);
    } catch {
      /* sự kiện giả */
    }
    if (!sua) {
      nen = { kieu: 'luot', x: p[0], y: p[1], da: false };
      return;
    }
    if (dc === 'but') {
      if (ngon.size === 1) {
        nen = { kieu: 'net', x: p[0], y: p[1], da: false };
        diemNet = [Math.round(p[0] * NET_W), Math.round(p[1] * NET_H)];
        if (but.tay) xoaNet(p);
        else veNet([...xem().net, { mau: but.mau, day: but.day, d: diemNet }]);
      }
      return;
    }
    const m = tim(chon);
    if (ngon.size === 2 && m) {
      const [a, b] = [...ngon.values()];
      const t = tiLe();
      if (!nen?.da) chup();
      nen = {
        kieu: 'chum',
        x: 0,
        y: 0,
        goc: { ...m },
        g0: Math.atan2((b[1] - a[1]) * t, b[0] - a[0]),
        d0: Math.hypot(b[0] - a[0], (b[1] - a[1]) * t),
        da: true,
      };
      return;
    }
    if ((e.target as Element).closest('.tay-nam') && m) {
      const t = tiLe();
      nen = {
        kieu: 'xoay',
        x: p[0],
        y: p[1],
        goc: { ...m },
        g0: Math.atan2((p[1] - m.y) * t, p[0] - m.x),
        d0: Math.hypot(p[0] - m.x, (p[1] - m.y) * t),
        da: false,
      };
      return;
    }
    const el = (e.target as Element).closest<HTMLElement>('.manh'),
      i = el ? Number(el.dataset.i) : null;
    if (i === null) {
      chon = null;
      veChon();
      veThanh();
      nen = null;
      return;
    }
    const cu = chon;
    chon = i;
    veChon();
    if (cu !== i) {
      dc = null;
      veThanh();
    }
    nen = { kieu: 'keo', x: p[0], y: p[1], goc: { ...tim(i)! }, da: false, cham: cu === i ? 2 : 1 };
  });
  to.addEventListener('pointermove', (e) => {
    if (!ngon.has(e.pointerId) || !nen) return;
    const p = o(e);
    ngon.set(e.pointerId, p);
    if (nen.kieu === 'luot') return;
    if (nen.kieu === 'net') {
      nen.da = true;
      if (but.tay) {
        xoaNet(p);
        return;
      }
      const x = Math.round(p[0] * NET_W),
        y = Math.round(p[1] * NET_H),
        n = diemNet.length;
      if (Math.hypot(x - diemNet[n - 2], y - diemNet[n - 1]) < 5) return;
      diemNet.push(x, y);
      net.lastElementChild?.setAttribute('d', duongNet(diemNet));
      return;
    }
    if (!nen.da) {
      if (Math.hypot(p[0] - nen.x, p[1] - nen.y) < 0.012) return;
      nen.da = true;
      chup();
    }
    const m = lay().manh.find((x) => x.i === chon),
      g = nen.goc;
    if (!m || !g) return;
    const t = tiLe();
    if (nen.kieu === 'keo') {
      m.x = Math.min(1.05, Math.max(-0.05, g.x + p[0] - nen.x));
      m.y = Math.min(1.05, Math.max(-0.05, g.y + p[1] - nen.y));
    } else {
      let goc: number, d: number;
      if (nen.kieu === 'chum') {
        if (ngon.size < 2) return;
        const [a, b] = [...ngon.values()];
        goc = Math.atan2((b[1] - a[1]) * t, b[0] - a[0]);
        d = Math.hypot(b[0] - a[0], (b[1] - a[1]) * t);
      } else {
        goc = Math.atan2((p[1] - m.y) * t, p[0] - m.x);
        d = Math.hypot(p[0] - m.x, (p[1] - m.y) * t);
      }
      m.w = Math.min(1.5, Math.max(0.06, (g.w * d) / Math.max(0.01, nen.d0!)));
      let q = g.goc + ((goc - nen.g0!) * 180) / Math.PI;
      q = ((q + 540) % 360) - 180;
      m.goc = Math.abs(q) < 2.5 ? 0 : +q.toFixed(1);
    }
    const el = phan(m.i);
    if (el) datCho(el, m);
  });
  const len = (e: PointerEvent) => {
    const p = ngon.get(e.pointerId);
    if (!p) return;
    ngon.delete(e.pointerId);
    const n = nen;
    if (!n) return;
    if (n.kieu === 'luot') {
      const dx = p[0] - n.x;
      nen = null;
      if (Math.abs(dx) > 0.16) sangTrang(vt + (dx < 0 ? 1 : -1));
      return;
    }
    if (n.kieu === 'net') {
      nen = null;
      if (!but.tay) {
        chup();
        lay().net.push({ mau: but.mau, day: but.day, d: diemNet });
        xong();
      } else if (n.da) xong();
      return;
    }
    if (n.kieu === 'chum' && ngon.size === 1) {
      nen = null;
      xong();
      return;
    }
    nen = null;
    if (n.da) {
      amThanh.phat('dat');
      xong();
      return;
    }
    if (n.kieu === 'keo' && n.cham === 2) {
      const m = tim(chon);
      if (m && (m.k === 'chu' || m.k === 'anh')) vietChu(m.i);
    }
  };
  to.addEventListener('pointerup', len);
  to.addEventListener('pointercancel', len);
  let vuaTay = 0;
  const xoaNet = (p: [number, number]) => {
    const x = p[0] * NET_W,
      y = p[1] * NET_H,
      i = xem().net.findIndex((n) => {
        for (let j = 0; j < n.d.length; j += 2) if (Math.hypot(n.d[j] - x, n.d[j + 1] - y) < 26 + n.day) return true;
        return false;
      });
    if (i < 0) return;
    if (performance.now() - vuaTay > 400) chup();
    vuaTay = performance.now();
    lay().net.splice(i, 1);
    veNet();
  };

  // ---------- Thêm mảnh ----------
  const them = (m: Omit<Manh, 'i' | 'x' | 'y' | 'goc'> & Partial<Pick<Manh, 'x' | 'y' | 'goc'>>) => {
    chup();
    const v: Manh = { x: 0.5, y: 0.46, goc: +(Math.random() * 10 - 5).toFixed(1), ...m, i: noi.maMoi() };
    lay().manh.push(v);
    chon = v.i;
    dc = null;
    amThanh.phat('dat');
    ve();
    veThanh();
    xong();
    return v;
  };
  const chonFile = h('input', { type: 'file', accept: 'image/*', multiple: true, hidden: true });
  let thayCho: number | null = null;
  chonFile.addEventListener('change', async () => {
    const ds = [...(chonFile.files ?? [])].slice(0, 12);
    chonFile.value = '';
    if (!ds.length) return;
    noi.bao('Đang dán ảnh vào sổ');
    let hong = 0,
      lech = 0;
    for (const f of ds) {
      const a = await nhanAnh(f);
      if (!a) {
        hong++;
        continue;
      }
      const cu = thayCho !== null ? lay().manh.find((m) => m.i === thayCho) : undefined;
      thayCho = null;
      if (cu) {
        chup();
        cu.anh = a.ma;
        cu.tl = a.tl;
        ve();
        xong();
      } else {
        them({ k: 'anh', w: 0.52, anh: a.ma, tl: a.tl, khung: 'lay-lien', chu: '', x: 0.42 + (lech % 3) * 0.08, y: 0.38 + (lech % 4) * 0.09 });
        lech++;
      }
    }
    noi.bao(hong ? `Có ${hong} ảnh chưa đọc được. Thử ảnh JPG hoặc PNG nhé.` : 'Ảnh đã vào sổ, chỉ nằm trên máy này.');
  });
  const vietChu = (i: number) => {
    const m = tim(i);
    if (!m || (m.k === 'anh' && (m.khung ?? 'lay-lien') !== 'lay-lien')) return;
    const ta = h('textarea', { 'aria-label': 'Nội dung', maxlength: 4000, class: 'viet' });
    ta.value = /^\[.*\]$|^Chạm Trang trí/.test(m.chu ?? '') ? '' : (m.chu ?? '');
    ta.placeholder = m.k === 'anh' ? 'Chú thích dưới ảnh' : 'Viết gì đó';
    const dongLai = () => {
      tam.remove();
      const v = ta.value.trim();
      if (v === (m.chu ?? '') || (!v && /^\[/.test(m.chu ?? ''))) return;
      chup();
      const x = lay().manh.find((y) => y.i === i);
      if (!x) return;
      if (!v && x.k === 'chu') {
        lay().manh = lay().manh.filter((y) => y.i !== i);
        chon = null;
      } else x.chu = v;
      ve();
      veThanh();
      xong();
    };
    const tam = h(
      'div',
      { class: 'phu-mo tren-cung' },
      h('div', { class: 'tam' }, h('header', {}, h('h2', {}, m.k === 'anh' ? 'Chú thích' : 'Viết'), nut('xong', 'Xong', dongLai, 'chinh')), ta),
    );
    tam.addEventListener('click', (e) => {
      if (e.target === tam) dongLai();
    });
    man.append(tam);
    ta.focus();
  };

  // ---------- Thanh dụng cụ ----------
  const hang = (...c: Node[]) => h('div', { class: 'day' }, ...c);
  const oNho = (ten: string, ruot: Node, f: () => void, an = false) => {
    const b = h(
      'button',
      { type: 'button', class: 'o nho', 'aria-pressed': String(an) },
      h('span', { class: 'o-hinh' }, ruot),
      h('span', { class: 'o-ten' }, ten),
    );
    b.addEventListener('click', () => {
      amThanh.phat('cham');
      f();
    });
    return b;
  };
  const veThanh = () => {
    if (!sua) {
      thanh.replaceChildren(
        h(
          'div',
          { class: 'lat' },
          nut('truocTrang', 'Trang trước', () => sangTrang(vt - 1)),
          h('span', { class: 'so-trang' }, `${vt + 1} / ${dsTrang().length}`),
          nut('sauTrang', 'Trang sau', () => sangTrang(vt + 1)),
        ),
      );
      return;
    }
    const m = tim(chon);
    if (m && !dc) {
      const doi = (f: (x: Manh) => void, veLai = true) => {
        chup();
        const x = lay().manh.find((y) => y.i === m.i);
        if (x) f(x);
        ve();
        if (veLai) veThanh();
        xong();
      };
      const thuTu = (d: number) =>
        doi(() => {
          const a = lay().manh,
            i = a.findIndex((y) => y.i === m.i),
            [x] = a.splice(i, 1);
          a.splice(Math.max(0, Math.min(a.length, i + d)), 0, x);
        }, false);
      const rieng =
        m.k === 'anh'
          ? cacTab(cacKhung, m.khung ?? 'lay-lien', (k) =>
              doi((x) => {
                x.khung = k;
              }, false),
            )
          : m.k === 'chu'
            ? h(
                'div',
                {},
                hangMau(mauMuc, m.mau ?? mauMuc[0], (c) =>
                  doi((x) => {
                    x.mau = c;
                  }, false),
                ),
                cacTab<PhongChu>(
                  [
                    ['tay', 'Viết tay'],
                    ['chu', 'Gọn gàng'],
                    ['tieu-de', 'Có chân'],
                  ],
                  m.phong ?? 'tay',
                  (p) =>
                    doi((x) => {
                      x.phong = p;
                    }, false),
                ),
              )
            : m.k === 'bang'
              ? h(
                  'div',
                  {},
                  hangMau(mauBang, m.mau ?? '', (c) =>
                    doi((x) => {
                      x.mau = c;
                    }, false),
                  ),
                  cacTab(hoaVanBang as [string, string][], m.hoaVan ?? 'soc', (v) =>
                    doi((x) => {
                      x.hoaVan = v;
                    }, false),
                  ),
                )
              : m.hinh?.startsWith('ky:')
                ? hangMau([...mauBang, ...mauMuc], m.mau ?? '', (c) =>
                    doi((x) => {
                      x.mau = c;
                    }, false),
                  )
                : hangMau(Object.values(bang), m.mau ?? '', (c) =>
                    doi((x) => {
                      x.mau = c;
                    }, false),
                  );
      const viec = [
        nut('truoc', 'Ra trước', () => thuTu(1)),
        nut('sau', 'Ra sau', () => thuTu(-1)),
        nut('doi', 'Thêm nữa', () => {
          const { i: _i, ...r } = m;
          void _i;
          them({ ...r, x: Math.min(0.9, m.x + 0.07), y: Math.min(0.9, m.y + 0.05) });
        }),
        nut('cat', 'Bỏ', () => {
          chup();
          lay().manh = lay().manh.filter((x) => x.i !== m.i);
          chon = null;
          amThanh.phat('cat');
          ve();
          veThanh();
          xong();
        }),
      ];
      if (m.k === 'anh')
        viec.unshift(
          nut('anh', m.anh ? 'Đổi ảnh' : 'Chọn ảnh', () => {
            thayCho = m.i;
            chonFile.click();
          }),
        );
      if (m.k === 'chu' || (m.k === 'anh' && (m.khung ?? 'lay-lien') === 'lay-lien')) viec.unshift(nut('but', 'Viết', () => vietChu(m.i)));
      thanh.replaceChildren(rieng, h('div', { class: 'hang-nut', style: 'padding:0 8px' }, ...viec));
      return;
    }
    const than: Node[] = [];
    if (dc === 'sticker')
      than.push(
        hang(
          ...cacSticker.map(([t, mau]) => {
            const s = h('span', { class: 'xem-sticker' });
            if (t.startsWith('ky:')) s.append(veKy(t.slice(3), mau!));
            else
              void hinhSticker(t, mau).then((c) => {
                if (c) s.append(banSao(c));
              });
            return oNho('', s, () => them({ k: 'sticker', w: t.startsWith('ky:') ? 0.16 : 0.28, hinh: t, ...(mau ? { mau } : {}) }));
          }),
        ),
      );
    if (dc === 'hoa') {
      const no = [...hoaHiem, ...loaiHoa].filter((l) => noi.tt().vuon.some((c) => c.loai === l.id && c.chang === 3));
      than.push(
        no.length
          ? hang(
              ...no.flatMap((l) =>
                l.mau
                  .filter((_, i) => noi.tt().vuon.some((c) => c.loai === l.id && c.chang === 3 && c.mau % l.mau.length === i))
                  .map((mau) => {
                    const s = h('span', { class: 'xem-sticker' });
                    void hinhSticker('hoa:' + l.id, mau).then((c) => {
                      if (c) s.append(banSao(c));
                    });
                    return oNho(l.ten, s, () => them({ k: 'sticker', w: 0.26, hinh: 'hoa:' + l.id, mau }));
                  }),
              ),
            )
          : h('p', { class: 'loi-nhan' }, 'Hoa nở ngoài vườn sẽ ép được vào đây.'),
      );
    }
    if (dc === 'bang')
      than.push(
        hang(
          ...mauBang.flatMap((mau, i) => {
            const v = hoaVanBang[i % 4][0];
            const s = h('span', { class: `manh m-bang v-${v} mau-thu`, style: `--m:${mau}` });
            return oNho('', s, () => them({ k: 'bang', w: 0.34, mau, hoaVan: v }));
          }),
        ),
      );
    if (dc === 'nen')
      than.push(
        hang(
          ...cacNen.map(([k, ten]) =>
            oNho(
              ten,
              h('span', { class: 'to thu nen-' + k }),
              () => {
                chup();
                lay().nen = k;
                ve();
                veThanh();
                xong();
              },
              xem().nen === k,
            ),
          ),
        ),
      );
    if (dc === 'but')
      than.push(
        hangMau(mauMuc, but.tay ? '' : but.mau, (mau) => {
          but.mau = mau;
          but.tay = false;
        }),
        h(
          'div',
          { class: 'chia', style: 'padding:4px 14px 0' },
          ...(
            [
              ['Mảnh', 4],
              ['Vừa', 8],
              ['Đậm', 16],
            ] as const
          ).map(([t, d]) => {
            const b = h('button', { type: 'button', class: 'nut-dai phu' + (!but.tay && but.day === d ? ' dang' : '') }, t);
            b.addEventListener('click', () => {
              but.day = d;
              but.tay = false;
              veThanh();
            });
            return b;
          }),
          (() => {
            const b = h('button', { type: 'button', class: 'nut-dai phu' + (but.tay ? ' dang' : '') }, 'Tẩy');
            b.addEventListener('click', () => {
              but.tay = !but.tay;
              veThanh();
            });
            return b;
          })(),
        ),
      );
    const cong = (k: DungCu, hinh: string, ten: string, f?: () => void) => {
      const b = nut(
        hinh,
        ten,
        f ??
          (() => {
            dc = dc === k ? null : k;
            chon = null;
            veChon();
            veThanh();
          }),
      );
      b.setAttribute('aria-pressed', String(dc === k));
      return b;
    };
    const dau = so().sua[id()],
      laSan = trangSan.some((t) => t.id === id());
    than.push(
      h(
        'div',
        { class: 'day cong-cu' },
        cong('anh', 'anh', 'Ảnh', () => {
          thayCho = null;
          chonFile.click();
        }),
        cong('chu', 'chu', 'Chữ', () => {
          const v = them({ k: 'chu', w: 0.6, chu: '', phong: 'tay', mau: ['nhung', 'dem'].includes(xem().nen) ? '#fffaf2' : '#5a4640', goc: 0 });
          vietChu(v.i);
        }),
        cong('sticker', 'tim', 'Sticker'),
        cong('bang', 'bangGiay', 'Băng giấy'),
        cong('hoa', 'hoa', 'Hoa ép'),
        cong('but', 'but', 'Bút màu'),
        cong('nen', 'nenGiay', 'Nền'),
        ...(laSan && dau
          ? [
              nut('lui', 'Về ban đầu', () => {
                chup();
                delete so().sua[id()];
                chon = null;
                ve();
                veThanh();
                xong();
              }),
            ]
          : []),
        ...(!laSan
          ? [
              nut('cat', 'Xé trang', () => {
                const b = id();
                if (dau && (dau.manh.length || dau.net.length) && !hoiXe) {
                  hoiXe = true;
                  noi.bao('Bấm Xé trang lần nữa để bỏ hẳn trang này.');
                  setTimeout(() => {
                    hoiXe = false;
                  }, 4000);
                  return;
                }
                hoiXe = false;
                so().them = so().them.filter((x) => x !== b);
                delete so().sua[b];
                lichSu.length = 0;
                vt = Math.max(0, vt - 1);
                chon = null;
                amThanh.phat('giay');
                ve();
                veThanh();
                xong();
              }),
            ]
          : []),
      ),
    );
    thanh.replaceChildren(...than);
  };
  let hoiXe = false;

  nutLui.disabled = true;
  const man = h(
    'div',
    { class: 'man so', role: 'dialog', 'aria-label': 'Scrapbook' },
    h('header', {}, tieuDe, h('div', { class: 'cum kinh' }, nutLui, nutDong), nutSua),
    h('div', { class: 'ban' }, khungTo, nhan),
    h('div', { class: 'bang thap' }, thanh),
    chonFile,
  );
  ve();
  veThanh();
  return man;
}
