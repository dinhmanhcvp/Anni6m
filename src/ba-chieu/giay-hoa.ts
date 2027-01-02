// Giấy tờ vẽ sẵn: phong bì mở đầu, tờ thư, hộp kỷ niệm. Ảnh ở public/giay/, chữ và nút vẫn là HTML nên đổi được.
// Toạ độ trong tệp này theo tờ thiết kế 500 x 1000 (thư 462 x 1000); ảnh không tải được thì về dáng cũ vẽ bằng CSS.
import { amThanh } from '../am-thanh';
import { loi } from '../du-lieu/loi';
import { h } from '../giao-dien/chung';
import { phongBi } from '../giao-dien/tam';

type Vung = [number, number, number, number];
const GOC = './giay/',
  nho = new Map<string, Promise<HTMLImageElement>>();
const anh = (ten: string) => {
  let p = nho.get(ten);
  if (!p) {
    p = new Promise<HTMLImageElement>((xong, hong) => {
      const i = new Image();
      i.decoding = 'async';
      i.onload = () => xong(i);
      i.onerror = () => hong(new Error(ten));
      i.src = GOC + ten;
    });
    nho.set(ten, p);
    p.catch(() => nho.delete(ten));
  }
  return p;
};

// ---------- Phong bì ----------
/** Vùng vẽ của từng lớp, khung nắp xếp 5 cột, quãng thiệp trồi lên. */
const PB = {
  khung: [62, 120, 438, 570] as Vung,
  net: 1.7,
  nap: [62, 130, 438, 545] as Vung,
  cot: 5,
  so: 18,
  tui: [62, 130, 438, 545] as Vung,
  xong: [62, 120, 438, 565] as Vung,
  thiep: [62, 120, 438, 500] as Vung,
  len: 89.2,
  giayNap: 0.95,
  giayThiep: 0.95,
};
/** Tải sẵn mặt phong bì ngay từ lúc vạch đợi chạy, để vừa vào là thấy. */
export const napBi = () => anh('phong-bi.webp');
/** Chạm lần đầu: nắp mở, thiệp trồi lên. Chạm lần nữa: vào nhà. */
export function phongBiVe(vao: () => void, ten?: string): HTMLElement {
  const [x0, y0, x1, y1] = PB.khung,
    ve = h('canvas', { class: 'pb-ve', width: Math.round((x1 - x0) * PB.net), height: Math.round((y1 - y0) * PB.net) }),
    duoi = h('div', { class: 'moi' }, loi.moThu),
    tam = h('div', { class: 'tam-ve' }, ve, h('div', { class: 'pb-ten' }, 'Gửi ' + (ten || loi.nguoiNhan)), h('div', { class: 'pb-game' }, loi.tenGame)),
    el = h('button', { type: 'button', class: 'mo-dau mo-dau-ve', 'aria-label': 'Mở phong bì' }, tam, duoi);
  const nen = anh('phong-bi.webp'),
    lop = nen.then(() => Promise.all(['phong-bi-nap.webp', 'phong-bi-mo.webp', 'phong-bi-tui.webp', 'thiep.webp', 'phong-bi-xong.webp'].map(anh)));
  let buoc = 0,
    bo = false;
  // ảnh không về được: thay bằng phong bì cũ, đã chạm rồi thì mở luôn
  const veCu = () => {
    if (bo || buoc > 1) return;
    bo = true;
    const cu = phongBi(vao, ten);
    el.replaceWith(cu);
    if (buoc === 1) cu.click();
  };
  nen.then(() => {
    tam.prepend(h('img', { src: GOC + 'phong-bi.webp', alt: '', draggable: 'false' }));
    el.classList.add('co');
  }, veCu);
  lop.catch(veCu);
  const mo = ([nap, moRa, tui, thiep, het]: HTMLImageElement[]) => {
    const g = ve.getContext('2d')!,
      dat = (i: HTMLImageElement, v: Vung, dy = 0) =>
        g.drawImage(i, (v[0] - x0) * PB.net, (v[1] - y0 + dy) * PB.net, (v[2] - v[0]) * PB.net, (v[3] - v[1]) * PB.net),
      w = nap.naturalWidth / PB.cot,
      cao = nap.naturalHeight / Math.ceil(PB.so / PB.cot),
      t0 = performance.now(),
      v = PB.nap;
    const khung = () => {
      if (!el.isConnected) return;
      const s = (performance.now() - t0) / 1000,
        t = s - PB.giayNap;
      g.globalAlpha = 1;
      g.clearRect(0, 0, ve.width, ve.height);
      if (t < 0.14) {
        const i = Math.min(PB.so - 1, Math.floor((Math.max(0, s) / PB.giayNap) * PB.so));
        g.drawImage(
          nap,
          (i % PB.cot) * w,
          Math.floor(i / PB.cot) * cao,
          w,
          cao,
          (v[0] - x0) * PB.net,
          (v[1] - y0) * PB.net,
          (v[2] - v[0]) * PB.net,
          (v[3] - v[1]) * PB.net,
        );
      }
      if (t >= 0) {
        const p = Math.min(1, t / PB.giayThiep),
          e = 1 - Math.pow(1 - p, 3) * (1 - 0.35 * Math.sin(p * Math.PI));
        g.globalAlpha = Math.min(1, t / 0.14);
        dat(moRa, v);
        dat(thiep, PB.thiep, (1 - e) * PB.len);
        dat(tui, PB.tui);
        // tấm cuối có bóng lá đổ lên thiệp, hoà dần vào lúc thiệp sắp dừng
        g.globalAlpha = Math.min(1, Math.max(0, (t - PB.giayThiep + 0.25) / 0.45));
        dat(het, PB.xong);
      }
      if (t < PB.giayThiep + 0.2) requestAnimationFrame(khung);
    };
    requestAnimationFrame(khung);
    amThanh.phat('giay');
    setTimeout(() => el.classList.add('len'), (PB.giayNap + 0.45) * 1000);
    setTimeout(
      () => {
        buoc = 2;
        el.classList.add('xong');
        duoi.replaceChildren(h('span', { class: 'nut-dai chinh' }, 'Về nhà thôi'));
        el.setAttribute('aria-label', 'Vào nhà');
      },
      (PB.giayNap + PB.giayThiep) * 1000,
    );
  };
  el.addEventListener('click', () => {
    amThanh.bat();
    if (buoc === 0) {
      buoc = 1;
      el.classList.add('mo');
      // mạng chậm thì đợi thêm chút, quá 4 giây thì mở bằng dáng cũ
      const het = setTimeout(veCu, 4000);
      void lop.then(
        (a) => {
          clearTimeout(het);
          if (!bo) mo(a);
        },
        () => {},
      );
    } else if (buoc === 2) {
      buoc = 3;
      amThanh.phat('no');
      el.classList.add('tan');
      vao();
      setTimeout(() => {
        el.remove();
        // xong phần mở đầu thì nhả ảnh cho nhẹ máy
        for (const k of [...nho.keys()]) if (/^(phong-bi|thiep)/.test(k)) nho.delete(k);
        ve.width = ve.height = 0;
      }, 1000);
    }
  });
  return el;
}

// ---------- Tờ thư ----------
/** Ba mảnh: đầu cao 440, thân lặp mỗi khúc 120, chân cao 560 (theo bề rộng 462). */
const THU = { rong: 462, dau: 440, than: 120, chan: 560, tren: 222, duoi: 372 };
export const napThu = () => Promise.all(['thu-dau.webp', 'thu-than.webp', 'thu-chan.webp'].map(anh));
/** Đổi lá thư sang tờ giấy vẽ sẵn khi ảnh đã về; thư dài bao nhiêu thì nối thêm bấy nhiêu khúc thân. */
export function veThu(el: HTMLElement): HTMLElement {
  const to = el.querySelector<HTMLElement>('.giay-thu')!;
  void napThu().then(
    () => {
      el.classList.add('ve');
      const xep = () => {
        const u = Math.min(480, el.clientWidth || 390) / THU.rong;
        // khúc thân cao tròn điểm ảnh thì chỗ nối không lộ vạch
        const than = Math.round(THU.than * u);
        el.style.setProperty('--u', u + 'px');
        el.style.setProperty('--than', than + 'px');
        to.style.height = 'auto';
        let cao = 0;
        for (const p of to.querySelectorAll('p')) cao += p.offsetHeight + (parseFloat(getComputedStyle(p).marginBottom) || 0);
        const n = Math.max(0, Math.ceil((cao + (THU.tren + THU.duoi - THU.dau - THU.chan) * u) / than));
        to.style.height = (THU.dau + THU.chan) * u + n * than + 'px';
      };
      xep();
      void document.fonts?.ready.then(xep);
      if (typeof ResizeObserver !== 'undefined') new ResizeObserver(xep).observe(el);
    },
    () => {},
  );
  return el;
}

// ---------- Hộp kỷ niệm ----------
/** Sáu ô vòm trong ảnh, trái sang phải, trên xuống dưới. */
const O: Vung[] = [
  [83.3, 186.8, 244.6, 379.3],
  [255.4, 186.8, 416.5, 379.3],
  [83.5, 394.1, 244.6, 586],
  [255.4, 394.1, 416.3, 586],
  [83.7, 600.7, 244.6, 792],
  [255.4, 600.7, 416, 792],
];
export const napHop = () => Promise.all(['hop.webp', 'hop-qua.webp'].map(anh));
/** Hộp gỗ sồi sáu ô: món đã gặp nằm sẵn trong ảnh, món đang chờ và chưa tới được hộp quà che lên. */
export function veHop(el: HTMLElement): HTMLElement {
  el.classList.add('hop-ve');
  el.classList.remove('tam');
  el.querySelectorAll<HTMLElement>('.o-kn').forEach((b, i) => {
    const [x0, y0, x1, y1] = O[i];
    b.style.cssText = `--x:${x0 - 250};--y:${y0 - 500};--r:${x1 - x0};--c:${y1 - y0};--i:${i % 3};--j:${Math.floor(i / 3) + (b.classList.contains('cho') ? 2 : 0)}`;
  });
  napHop().then(
    () => el.classList.add('co'),
    () => {
      el.classList.remove('hop-ve');
      el.classList.add('tam');
    },
  );
  return el;
}
