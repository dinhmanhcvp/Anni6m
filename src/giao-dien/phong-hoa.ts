// Phòng hoa: mọi bó hoa đã tặng đứng trên kệ, chạm vào một bó để đọc lời nhắn.
import { cacBo, type BoHoa } from '../du-lieu/phong-hoa';
import { duongHinh } from '../hinh';
import { amThanh } from '../am-thanh';
import { h, hinhNho, nut } from './chung';

const anhBo = (hinh: string) => {
  const u = duongHinh('bo-hoa_' + hinh);
  return h('span', { class: 'bo-hinh' }, u ? h('img', { src: u, alt: '', draggable: 'false' }) : null);
};

export function moPhongHoa(noi: { dong(): void; moSo(): void }): HTMLElement {
  const phu = h('div', {});
  const the = (b: BoHoa) => {
    const dong = () => phu.replaceChildren();
    const n = h(
      'div',
      { class: 'phu-mo giua' },
      h(
        'div',
        { class: 'the bo', role: 'dialog', 'aria-label': b.ten },
        h('div', { class: 'the-bo-hinh' }, anhBo(b.hinh), ...Array.from({ length: 7 }, (_, i) => h('i', { class: 'canh', style: `--i:${i}` }))),
        h('div', { class: 'ten-tay' }, b.ten),
        b.ngay ? h('div', { class: 'ngay' }, b.ngay) : null,
        h('div', { class: 'loi' }, b.loi),
        h(
          'div',
          { class: 'chia' },
          h(
            'button',
            {
              type: 'button',
              class: 'nut-dai phu',
              onclick: () => {
                amThanh.phat('giay');
                noi.moSo();
              },
            },
            'Mở scrapbook',
          ),
          h(
            'button',
            {
              type: 'button',
              class: 'nut-dai chinh',
              onclick: () => {
                amThanh.phat('cham');
                dong();
              },
            },
            'Đặt lại kệ',
          ),
        ),
      ),
    );
    n.addEventListener('click', (e) => {
      if (e.target === n) dong();
    });
    amThanh.phat('no');
    phu.replaceChildren(n);
  };
  const ke: HTMLElement[] = [];
  for (let i = 0; i < cacBo.length; i += 3) {
    ke.push(
      h(
        'div',
        { class: 'ke', style: `--k:${i / 3}` },
        ...cacBo.slice(i, i + 3).map((b) => {
          const o = h(
            'button',
            { type: 'button', class: 'bo-o' + (b.giua ? ' giua' : ''), 'aria-label': b.ten },
            anhBo(b.hinh),
            h('span', { class: 'bien' }, b.ngay ?? ''),
          );
          o.addEventListener('click', () => the(b));
          return o;
        }),
      ),
    );
  }
  return h(
    'div',
    { class: 'man phong-hoa', role: 'dialog', 'aria-label': 'Phòng hoa' },
    h('header', {}, h('span', { class: 'ten-tay', style: 'padding-left:8px' }, 'Phòng hoa'), nut('nha', 'Vào nhà', noi.dong, 'chinh')),
    h(
      'div',
      { class: 'tuong-hoa' },
      h('div', { class: 'vom' }),
      ...ke,
      h('div', { class: 'ban-cho' }, anhBo('lo-trong'), h('span', { class: 'the-cho' }, 'dành cho bó tiếp theo'), hinhNho('tim')),
    ),
    phu,
  );
}
