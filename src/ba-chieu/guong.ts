// Thay đồ và trang điểm ngay trên nhân vật 3D: tấm khay ở dưới, nhân vật đứng phía trên, rê để xoay.
import { boDo3, boTrangDiem, mauDa3, mauToc3, nhom3, type MonMac3 } from '../du-lieu/tu-do-3d';
import { kinCo } from './trang-suc';
import { mauMa, mauMat, mauMoi } from '../du-lieu/trang-phuc';
import type { Mac, NguoiMac, TienTrinh } from '../luu';
import { amThanh } from '../am-thanh';
import { cacTab, h, hangMau, nut, thanhKeo } from '../giao-dien/chung';

export interface NoiGuong {
  tt: () => TienTrinh;
  daDoi(): void;
  dong(): void;
  bao(s: string): void;
  soi(k: 'than' | 'mat' | 'toc' | 'chan' | 'co'): void;
  mac(cuoi?: boolean): void;
  veMat(): void;
  chup(m: MonMac3, mau: string): HTMLCanvasElement;
  /** Nạp sẵn đồ pha lê hoặc bộ trang điểm; null là đã có. */ cho(k: string): Promise<unknown> | null;
  chupBo(k: string): HTMLCanvasElement;
  bayBo(): void;
}
const khung = (ten: string, noi: NoiGuong, than: HTMLElement) =>
  h(
    'section',
    { class: 'khay3', role: 'dialog', 'aria-label': ten },
    h('header', {}, h('span', { class: 'ten-tay' }, ten), nut('xong', 'Xong', noi.dong, 'chinh')),
    than,
  );

export function moTuDo3(noi: NoiGuong): HTMLElement {
  const n = () => noi.tt().mac3;
  let tab: (typeof nhom3)[number][0] = 'vay';
  const day = h('div', { class: 'day' }),
    choMau = h('div', { class: 'cho-mau' });
  const dang = (m: MonMac3): Mac | undefined =>
    m.nhom === 'phu-kien' ? n().phuKien.find((p) => p.id === m.id) : [n().vay, n().khoac, n().toc, n().giay].find((x) => x?.id === m.id);
  const mauCua = (m: MonMac3) => (m.nhom === 'toc' ? mauToc3 : m.mau);
  const doi = (cuoi = true) => {
    noi.daDoi();
    noi.mac(cuoi);
    ve();
  };
  const ve = () => {
    const cuon = day.scrollLeft;
    day.replaceChildren();
    choMau.replaceChildren();
    if (tab === 'da') {
      choMau.append(
        hangMau(mauDa3, n().da, (c) => {
          n().da = c;
          doi(false);
        }),
      );
      return;
    }
    if (tab === 'bo') {
      noi.tt().boDo3.forEach((b, i) => {
        const o = h('button', { type: 'button', class: 'o' }, h('span', { class: 'o-hinh' }), h('span', { class: 'o-ten' }, b ? `Bộ ${i + 1}` : 'Chạm để lưu'));
        if (b) {
          const m = boDo3.find((x) => x.id === b.vay.id);
          if (m) o.firstElementChild!.append(noi.chup(m, b.vay.mau));
        }
        o.addEventListener('click', () => {
          if (b) {
            noi.tt().mac3 = structuredClone(b);
            amThanh.phat('vai');
            doi();
          } else {
            noi.tt().boDo3[i] = structuredClone(n());
            amThanh.phat('no');
            noi.daDoi();
            noi.bao(`Đã cất bộ ${i + 1}. Chạm vào để mặc lại.`);
            ve();
          }
        });
        day.append(o);
        if (b) {
          const x = nut('cat', `Bỏ bộ ${i + 1}`, () => {
            noi.tt().boDo3[i] = null;
            noi.daDoi();
            ve();
          });
          day.append(x);
        }
      });
      return;
    }
    for (const m of boDo3.filter((b) => (tab === 'trang-suc' ? b.sang : b.nhom === tab && !b.sang))) {
      const d = dang(m),
        mau = d?.mau ?? mauCua(m)[0] ?? '#ffffff',
        o = h('button', { type: 'button', class: 'o', 'aria-pressed': String(!!d) }, h('span', { class: 'o-hinh' }), h('span', { class: 'o-ten' }, m.ten)),
        hinh = o.firstElementChild!,
        doi2 = m.luoi.length ? null : noi.cho('pl:' + mau);
      if (doi2) void doi2.then(() => hinh.replaceChildren(noi.chup(m, mau))).catch(() => {});
      else hinh.append(noi.chup(m, mau));
      o.addEventListener('click', () => {
        amThanh.phat('vai');
        const v = { id: m.id, mau: mauCua(m)[0] ?? '#ffffff' },
          x: NguoiMac = n();
        if (m.nhom === 'phu-kien')
          x.phuKien = d ? x.phuKien.filter((p) => p.id !== m.id) : [...x.phuKien.filter((p) => !m.cho || boDo3.find((b) => b.id === p.id)?.cho !== m.cho), v];
        else if (m.nhom === 'khoac') {
          if (d) delete x.khoac;
          else {
            x.khoac = v;
            if (x.vay.id === 'ao-dai') x.vay = { id: 'vay-trang', mau: '#ffffff' };
          }
        } else {
          if (d) return;
          x[m.nhom] = v;
          if (m.id === 'ao-dai') delete x.khoac;
        }
        doi();
        if (m.sang && !d) {
          noi.soi(m.cho === 'tay' || m.cho === 'nhan' ? 'than' : m.cho === 'cai' ? 'toc' : 'co');
          if (m.id === 'pl-co' && kinCo(x)) noi.bao('Áo này cổ kín nên vòng cổ tạm cất, mặc áo hở cổ hoặc váy cưới là thấy');
        }
      });
      day.append(o);
      if (d && mauCua(m).length)
        choMau.replaceChildren(
          hangMau(mauCua(m), d.mau, (c) => {
            const e = dang(m);
            if (e) {
              e.mau = c;
              if (!m.luoi.length && noi.cho('pl:' + c)) void noi.cho('pl:' + c)!.then(() => doi(false));
              else doi(false);
            }
          }),
        );
    }
    day.scrollLeft = cuon;
  };
  ve();
  noi.soi('than');
  return khung(
    'Tủ đồ',
    noi,
    h(
      'div',
      { class: 'khay3-than' },
      cacTab(nhom3, tab, (t) => {
        tab = t;
        day.scrollLeft = 0;
        noi.soi(t === 'trang-suc' ? 'co' : t === 'toc' ? 'toc' : t === 'giay' ? 'chan' : t === 'da' || t === 'phu-kien' ? 'toc' : 'than');
        ve();
      }),
      choMau,
      day,
    ),
  );
}

export function moTrangDiem3(noi: NoiGuong): HTMLElement {
  const n = () => noi.tt().mac3;
  let tab: 'bo' | 'mat' | 'ma' | 'moi' = 'bo';
  const cho = h('div', { class: 'khay3-mat' });
  let hen = 0;
  const doi = () => {
    cancelAnimationFrame(hen);
    hen = requestAnimationFrame(() => noi.veMat());
  };
  const ve = () => {
    if (tab === 'bo') {
      const day = h('div', { class: 'day bo-td' });
      for (const b of boTrangDiem) {
        const o = h(
            'button',
            { type: 'button', class: 'o', 'aria-pressed': String((n().boTD ?? '') === b.k) },
            h('span', { class: 'o-hinh' }),
            h('span', { class: 'o-ten' }, b.ten),
          ),
          hinh = o.firstElementChild!;
        if (b.k) {
          const q = noi.cho('td:' + b.k);
          if (q) void q.then(() => hinh.append(noi.chupBo(b.k))).catch(() => {});
          else hinh.append(noi.chupBo(b.k));
        } else hinh.append(h('i', { class: 'khong' }));
        o.addEventListener('click', () => {
          const x = n();
          if (b.k) x.boTD = b.k;
          else delete x.boTD;
          x.moi = { ...b.moi };
          x.ma = { ...b.ma };
          x.mat = { ...b.mat };
          amThanh.phat('no');
          doi();
          noi.daDoi();
          noi.bayBo();
          ve();
        });
        day.append(o);
      }
      cho.replaceChildren(
        day,
        h('p', { class: 'loi-nho' }, 'Chọn một bộ để đánh theo màu của bộ, rồi chỉnh thêm ở ba thẻ bên cạnh. Bộ đang dùng được bày trên bàn.'),
      );
      return;
    }
    const k = tab,
      v = n()[k],
      bo = boTrangDiem.filter((b) => b.k).map((b) => b[k].mau),
      bang = [...(k === 'mat' ? ['#db7480', ...mauMat] : k === 'ma' ? mauMa : ['#cf3f4b', ...mauMoi]), ...bo];
    cho.replaceChildren(
      hangMau([...new Set(bang.map((c) => c.toLowerCase()))], v.mau, (c) => {
        v.mau = c;
        if (v.dam < 0.15) {
          v.dam = k === 'moi' ? 0.8 : 0.5;
          ve();
        }
        doi();
        noi.daDoi();
      }),
      thanhKeo(
        'Độ đậm',
        v.dam,
        (x) => {
          v.dam = x;
          doi();
        },
        noi.daDoi,
      ),
    );
  };
  ve();
  noi.soi('mat');
  return khung(
    'Bàn trang điểm',
    noi,
    h(
      'div',
      { class: 'khay3-than' },
      cacTab<'bo' | 'mat' | 'ma' | 'moi'>(
        [
          ['bo', 'Bộ trang điểm'],
          ['mat', 'Phấn mắt'],
          ['ma', 'Má hồng'],
          ['moi', 'Son môi'],
        ],
        tab,
        (t) => {
          tab = t;
          ve();
        },
      ),
      cho,
    ),
  );
}
