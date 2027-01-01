import { amThanh } from '../am-thanh';

type Con = Node | string | null | false | undefined;
type Tt = Record<string, unknown>;
/** Tạo phần tử HTML gọn: h('button', { class: 'nut', onclick }, 'Chữ') */
export function h<K extends keyof HTMLElementTagNameMap>(the: K, tt: Tt = {}, ...con: Con[]): HTMLElementTagNameMap[K] {
  const e = document.createElement(the);
  for (const [k, v] of Object.entries(tt)) {
    if (v === undefined || v === false || v === null) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v as EventListener);
    else if (k === 'style') e.style.cssText = String(v);
    else e.setAttribute(k, v === true ? '' : String(v));
  }
  for (const c of con) if (c) e.append(c);
  return e;
}
const net: Record<string, string> = {
  sofa: 'M5 11V8a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v3M3 13a2 2 0 0 1 4 0v2h10v-2a2 2 0 0 1 4 0v5H3zM6 18v2M18 18v2',
  thuyen: 'M3 14h18l-3 5H6zM12 14V4l6 7h-6M5 22c1.500-1 3-1 4.500 0s3 1 4.500 0 3-1 4.500 0',
  ao: 'M9 4 4 7l2 4 2-1v10h8V10l2 1 2-4-5-3c-.6 1.6-1.6 2.4-3 2.4S9.600 5.600 9 4z',
  son: 'M9 21h6v-8H9zM10 13V6l4-2.500V13M9 17h6',
  hoa: 'M12 13a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM12 8c-2-5 2-5 0 0M14.300 9.500c4-3.500 5.200.5 0 0M13.500 12.500c4.200 3.200 0 4.500 0 0M10.500 12.500c-4.200 3.200 0 4.500 0 0M9.700 9.500c-4-3.500-5.200.5 0 0M12 13v8M12 19c2-3 4-3 5-3',
  nha: 'M4 11.500 12 5l8 6.500M6 10v9h12v-9M10 19v-5h4v5',
  cai: 'M4 7h9M17 7h3M15 5v4M4 12h3M11 12h9M9 10v4M4 17h7M15 17h5M13 15v4',
  ngay: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600 7 7M17 17l1.400 1.400M18.400 5.600 17 7M7 17l-1.400 1.400',
  chieu: 'M7 15a5 5 0 0 1 10 0M3 15h18M6 19h12M12 5v2M5 9l1.400 1M19 9l-1.400 1',
  dem: 'M19 14.500A7.500 7.500 0 0 1 9.500 5 7.500 7.500 0 1 0 19 14.500zM17 5v3M15.500 6.500h3',
  mua: 'M7 14a3.500 3.500 0 0 1 .3-7A5 5 0 0 1 17 8.500a2.800 2.800 0 0 1 0 5.500M9 16l-1 3M13 16l-1 3M17 16l-1 3',
  that: 'M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 8v4l3 2',
  lui: 'M9 7 5 11l4 4M5 11h9a5 5 0 0 1 0 10h-2',
  lat: 'M12 4v16M9 8 4 16h5zM15 8l5 8h-5z',
  them: 'M12 6v12M6 12h12',
  bot: 'M6 12h12',
  truoc: 'M8 8h11v11H8zM5 15V5h10',
  sau: 'M5 5h11v11H5zM19 9v10H9',
  doi: 'M8 8h11v11H8zM5 15V5h10M13.500 11v5M11 13.500h5',
  cat: 'M4 8h16v4H4zM6 12v7h12v-7M10 15h4M12 3v3',
  xong: 'M5 12.500 10 17l9-10',
  dong: 'M7 7l10 10M17 7 7 17',
  xao: 'M4 8h3c4 0 6 8 10 8h3M4 16h3c1.500 0 2.700-1.200 3.800-2.700M20 8h-3c-1.500 0-2.700 1-3.700 2.500M18 6l2 2-2 2M18 14l2 2-2 2',
  tim: 'M12 19C5 14.500 4 11 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 2-1 5.500-8 10z',
  gio: 'M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7a2 2 0 1 1-2 2',
  rem: 'M3.500 4.500h17M5 4.500c0 6-.5 9-1 15h4.500c.500-5 1.500-9 1.500-15M19 4.500c0 6 .5 9 1 15h-4.500c-.500-5-1.500-9-1.500-15',
  gieo: 'M12 20v-8M12 14c-5 0-6-3-6-6 4 0 6 2 6 6zM12 12c0-4 2-6 6-6 0 4-2 6-6 6zM6 20h12',
  tuoi: 'M7 10h8v9H7zM15 12l5-4M18.500 6.500l3 2.500M8 10c0-5 6-5 6 0M7 12c-4-1-4 5 0 4',
  doiCho:
    'M12 4v16M4 12h16M12 4 9.500 6.500M12 4l2.500 2.500M12 20l-2.500-2.500M12 20l2.500-2.500M4 12l2.500-2.500M4 12l2.500 2.500M20 12l-2.500-2.500M20 12l-2.500 2.500',
  dao: 'M8 5.500c2 0 2.500 3 2 5s-3.500 2-4 0 0-5 2-5zM6.500 14h3c0 3-3 3-3 0zM16 9.500c2 0 2.500 3 2 5s-3.500 2-4 0 0-5 2-5zM14.500 18h3c0 3-3 3-3 0z',
  so: 'M6 4h11a2 2 0 0 1 2 2v14H8a2 2 0 0 1-2-2zM6 18a2 2 0 0 1 2-2h11M12.500 7.500c-1-1.500-3-.5-2.200 1l2.200 2 2.200-2c.8-1.500-1.200-2.500-2.200-1z',
  xoay: 'M18 8a7 7 0 1 0 1 6M19 4v4h-4',
  anh: 'M4 6h16v13H4zM4 16l5-5 4 4 2-2 5 5M15.500 10.500h.1',
  chu: 'M5 19 10.500 5h1L17 19M7 14h8M19 19v-6',
  but: 'M5 19l1-4L16 5l3 3L9 18zM14 7l3 3',
  bangGiay: 'M3 10l17-4 1 6-17 4zM8 9l1 6M13 7.800l1 6',
  nenGiay: 'M5 5h14v14H5zM5 10h14M5 15h14M10 5v14M15 5v14',
  truocTrang: 'M14 6l-6 6 6 6',
  sauTrang: 'M10 6l6 6-6 6',
  xoa: 'M6 14 13 6l6 5-7 8H8zM10 9.500l6 5M5 20h14',
};
export function hinhNho(ten: keyof typeof net | string): SVGSVGElement {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', '0 0 24 24');
  s.setAttribute('aria-hidden', 'true');
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  p.setAttribute('d', net[ten] ?? '');
  s.append(p);
  return s;
}
export const nut = (hinh: string, ten: string, onclick: () => void, lop = '') =>
  h(
    'button',
    {
      class: 'nut ' + lop,
      type: 'button',
      onclick: () => {
        amThanh.phat('cham');
        onclick();
      },
    },
    hinhNho(hinh),
    h('span', {}, ten),
  );

export function hangMau(ds: readonly string[], dangChon: string | number, chon: (mau: string, i: number) => void): HTMLElement {
  const r = h('div', { class: 'hang-mau', role: 'group', 'aria-label': 'Chọn màu' });
  ds.forEach((m, i) => {
    const b = h('button', {
      type: 'button',
      class: 'mau',
      style: `--m:${m}`,
      'aria-label': `Màu ${i + 1}`,
      'aria-pressed': String(dangChon === i || dangChon === m),
    });
    b.addEventListener('click', () => {
      r.querySelectorAll('.mau').forEach((x) => x.setAttribute('aria-pressed', 'false'));
      b.setAttribute('aria-pressed', 'true');
      amThanh.phat('cham');
      chon(m, i);
    });
    r.append(b);
  });
  return r;
}
export function cacTab<T extends string>(ds: readonly (readonly [T, string])[], dang: T, chon: (t: T) => void): HTMLElement {
  const r = h('div', { class: 'tab', role: 'tablist' });
  for (const [k, ten] of ds) {
    const b = h('button', { type: 'button', role: 'tab', 'aria-selected': String(k === dang) }, ten);
    b.addEventListener('click', () => {
      r.querySelectorAll('button').forEach((x) => x.setAttribute('aria-selected', 'false'));
      b.setAttribute('aria-selected', 'true');
      b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
      amThanh.phat('cham');
      chon(k);
    });
    r.append(b);
  }
  return r;
}
export function thanhKeo(ten: string, gia: number, doi: (v: number) => void, xong?: () => void): HTMLElement {
  const i = h('input', { type: 'range', min: 0, max: 100, value: Math.round(gia * 100), 'aria-label': ten });
  const ve = () => i.style.setProperty('--p', i.value + '%');
  i.addEventListener('input', () => {
    ve();
    doi(Number(i.value) / 100);
  });
  if (xong) i.addEventListener('change', xong);
  ve();
  return h('label', { class: 'thanh' }, h('span', {}, ten), i);
}
/** Ô chọn có hình vẽ (canvas nạp sau). */
export function oHinh(ten: string, ve: Promise<HTMLCanvasElement>, tt: Tt = {}): HTMLButtonElement {
  const khung = h('span', { class: 'o-hinh' });
  void ve.then((c) => {
    khung.append(c);
  });
  return h('button', { type: 'button', class: 'o', ...tt }, khung, h('span', { class: 'o-ten' }, ten));
}
