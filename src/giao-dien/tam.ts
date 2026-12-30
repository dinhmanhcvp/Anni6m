// Phong bì mở đầu, thẻ kỷ niệm, cài đặt.
import { loi } from '../du-lieu/loi';
import { docFile, docMa, taoFile, taoMa, type TienTrinh } from '../luu';
import { tenBuoi } from '../phong-cach';
import { amThanh } from '../am-thanh';
import { h, hinhNho, nut, thanhKeo } from './chung';

export function phongBi(vao: () => void, ten?: string): HTMLElement {
  const tim = hinhNho('tim');
  const bi = h(
    'div',
    { class: 'phong-bi' },
    h('i', { class: 'lung' }),
    h('i', { class: 'thu' }, loi.tenGame),
    h('i', { class: 'than-bi' }),
    h('i', { class: 'nap-bi' }),
    h('i', { class: 'dau' }, tim),
    h('i', { class: 'ten' }, 'Gửi ' + (ten || loi.nguoiNhan)),
  );
  const duoi = h('div', { class: 'moi' }, loi.moThu);
  let buoc = 0;
  const nen = h('button', { type: 'button', class: 'mo-dau', 'aria-label': 'Mở phong bì' }, bi, duoi);
  nen.addEventListener('click', () => {
    amThanh.bat();
    if (buoc === 0) {
      buoc = 1;
      bi.classList.add('mo');
      setTimeout(() => amThanh.phat('giay'), 60);
      setTimeout(() => {
        buoc = 2;
        duoi.replaceChildren(h('span', { class: 'nut-dai chinh', style: 'font:700 16px var(--chu);padding:12px 30px' }, 'Về nhà thôi'));
        nen.setAttribute('aria-label', 'Vào nhà');
      }, 1300);
    } else if (buoc === 2) {
      buoc = 3;
      amThanh.phat('no');
      nen.classList.add('tan');
      vao();
      setTimeout(() => nen.remove(), 1000);
    }
  });
  return nen;
}
export function moTam(noiDung: HTMLElement, giua: boolean, dong: () => void): HTMLElement {
  const n = h('div', { class: 'phu-mo' + (giua ? ' giua' : '') }, noiDung);
  n.addEventListener('click', (e) => {
    if (e.target === n) dong();
  });
  return n;
}
export function theKyNiem(k: { tieuDe: string; loi: string }, dong: () => void): HTMLElement {
  return h(
    'div',
    { class: 'the', role: 'dialog', 'aria-label': k.tieuDe },
    h('div', { class: 'anh' }, hinhNho('tim'), 'Ảnh của hai đứa'),
    h('div', { class: 'ten-tay' }, k.tieuDe),
    h('div', { class: 'loi' }, k.loi),
    h(
      'button',
      {
        type: 'button',
        class: 'nut-dai phu',
        onclick: () => {
          amThanh.phat('giay');
          dong();
        },
      },
      'Cất vào sổ',
    ),
  );
}

export interface NoiCai {
  tt: () => TienTrinh;
  daDoi(): void;
  doiBuoi(b: TienTrinh['cai']['buoi']): void;
  thay(t: TienTrinh): void;
  lamLai(): void;
  dong(): void;
  bao(s: string): void;
  hienSo?: { dang(): boolean; doi(co: boolean): void };
}
export function caiDat(noi: NoiCai): HTMLElement {
  const c = noi.tt().cai;
  const nam = h('div', { class: 'nam', role: 'group', 'aria-label': 'Trời trong game' });
  const veNam = () =>
    nam.replaceChildren(
      ...(['that', 'ngay', 'chieu', 'dem', 'mua'] as const).map((b) => {
        const x = nut(b, b === 'that' ? 'Giờ thật' : tenBuoi[b], () => {
          noi.doiBuoi(b);
          veNam();
        });
        x.setAttribute('aria-pressed', String(noi.tt().cai.buoi === b));
        return x;
      }),
    );
  veNam();
  const oMa = h('textarea', { readonly: true, 'aria-label': 'Mã lưu nhà', spellcheck: 'false' });
  oMa.value = taoMa(noi.tt());
  const chep = h('button', { type: 'button', class: 'nut-dai chinh' }, 'Chép mã');
  chep.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(oMa.value);
    } catch {
      oMa.focus();
      oMa.select();
      document.execCommand('copy');
    }
    noi.bao('Đã chép mã. Dán vào ghi chú để giữ nhé.');
  });
  const tai = h('button', { type: 'button', class: 'nut-dai phu' }, 'Tải file sao lưu');
  tai.addEventListener('click', async () => {
    const a = h('a', { href: URL.createObjectURL(await taoFile(noi.tt())), download: `nha-minh-${new Date().toISOString().slice(0, 10)}.json` });
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  });
  const oDan = h('textarea', { placeholder: 'Dán mã vào đây', 'aria-label': 'Dán mã lưu nhà', spellcheck: 'false' });
  const file = h('input', { type: 'file', accept: '.json,.txt,application/json,text/plain', hidden: true });
  file.addEventListener('change', async () => {
    const f = file.files?.[0];
    file.value = '';
    if (!f) return;
    const t = await docFile(await f.text());
    if (t) {
      oDan.value = taoMa(t);
      noi.bao('Đã đọc file, bấm Mở nhà từ mã để vào.');
    } else noi.bao('File này không phải bản sao lưu của game.');
  });
  const chac = (b: HTMLButtonElement, hoi: string, lam: () => void) => {
    let san = false;
    const goc = b.textContent!;
    b.addEventListener('click', () => {
      if (san) {
        lam();
        return;
      }
      san = true;
      b.textContent = hoi;
      setTimeout(() => {
        san = false;
        b.textContent = goc;
      }, 4000);
    });
    return b;
  };
  const mo = h('button', { type: 'button', class: 'nut-dai chinh' }, 'Mở nhà từ mã');
  let doiChac = false;
  mo.addEventListener('click', () => {
    const t = docMa(oDan.value);
    if (!t) {
      noi.bao('Mã này chưa đúng hoặc bị thiếu. Chép lại trọn mã giúp mình nhé.');
      return;
    }
    if (!doiChac) {
      doiChac = true;
      mo.textContent = 'Thay căn nhà hiện tại?';
      setTimeout(() => {
        doiChac = false;
        mo.textContent = 'Mở nhà từ mã';
      }, 4000);
      return;
    }
    noi.thay(t);
  });
  const lai = chac(h('button', { type: 'button', class: 'nut-dai phu' }, 'Làm lại từ đầu'), 'Xoá hết và làm lại?', noi.lamLai);
  const so = noi.hienSo,
    chuSo = () => (so?.dang() ? 'Tắt số đo khung hình' : 'Hiện số đo khung hình'),
    oSo = h('button', { type: 'button', class: 'nut-dai phu' }, chuSo());
  oSo.addEventListener('click', () => {
    so?.doi(!so.dang());
    oSo.textContent = chuSo();
  });
  return h(
    'div',
    { class: 'tam', role: 'dialog', 'aria-label': 'Cài đặt' },
    h('header', {}, h('h2', {}, 'Cài đặt'), nut('dong', 'Đóng', noi.dong)),
    h('section', {}, h('h3', {}, 'Trời trong game'), nam),
    h(
      'section',
      {},
      h('h3', {}, 'Âm thanh'),
      thanhKeo(
        'Nhạc nền',
        c.nhac,
        (v) => {
          noi.tt().cai.nhac = v;
          amThanh.muc(v, noi.tt().cai.tieng);
        },
        () => noi.daDoi(),
      ),
      thanhKeo(
        'Tiếng động',
        c.tieng,
        (v) => {
          noi.tt().cai.tieng = v;
          amThanh.muc(noi.tt().cai.nhac, v);
        },
        () => {
          amThanh.phat('nhac-len');
          noi.daDoi();
        },
      ),
    ),
    h(
      'section',
      {},
      h('h3', {}, 'Lưu nhà'),
      h(
        'p',
        {},
        'Game tự lưu trên máy này sau mỗi thao tác. Muốn mang nhà sang máy khác hoặc giữ một bản dự phòng thì chép mã dưới đây. Ảnh bạn tự thêm vào sổ chỉ có trong file sao lưu.',
      ),
      oMa,
      h('div', { class: 'chia' }, chep, tai),
    ),
    h(
      'section',
      {},
      h('h3', {}, 'Mở nhà đã lưu'),
      oDan,
      file,
      h('div', { class: 'chia' }, h('button', { type: 'button', class: 'nut-dai phu', onclick: () => file.click() }, 'Chọn file'), mo),
    ),
    h('section', {}, h('h3', {}, 'Giữ nhà cho chắc'), h('p', {}, 'Thêm trang này ra màn hình chính rồi mở từ đó, máy sẽ ít khi tự xoá dữ liệu hơn.'), lai),
    so ? h('section', {}, h('h3', {}, 'Khi thấy game bị giật'), h('p', {}, 'Bật số đo, đi lại một lúc rồi chụp màn hình.'), oSo) : '',
  );
}
