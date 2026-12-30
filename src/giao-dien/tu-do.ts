// Màn thay đồ và bàn trang điểm cho nhân vật.
import { diemNhan, mauDa, mauDiem, mauMa, mauMat, mauMoi, nhomMac, trangPhuc, type MonDoMac, type NhomDoMac } from '../du-lieu/trang-phuc';
import { ghep } from '../hinh';
import { loi } from '../du-lieu/loi';
import { KHUNG, veNhanVat, type Mat, type Mieng } from '../nhan-vat';
import type { Mac, NhanVat, TienTrinh } from '../luu';
import { amThanh } from '../am-thanh';
import { cacTab, h, hangMau, nut, oHinh, thanhKeo } from './chung';

export interface NoiTu {
  tt: () => TienTrinh;
  daDoi(): void;
  dong(): void;
  bao(s: string): void;
}
// vùng cắt hình thu nhỏ cho từng nhóm, trong khung 600 x 1200
const CAT: Record<NhomDoMac, [number, number, number, number]> = {
  toc: [70, 80, 460, 560],
  vay: [110, 370, 380, 730],
  ao: [130, 366, 340, 350],
  duoi: [140, 580, 320, 510],
  khoac: [130, 366, 340, 500],
  giay: [205, 980, 190, 165],
  'phu-kien': [120, 60, 360, 270],
};
const CAT_RIENG: Record<string, [number, number, number, number]> = {
  'no-toc': [310, 90, 150, 150],
  kinh: [190, 220, 220, 116],
  'ngoc-trai': [185, 172, 80, 80],
};

/** Khung hình nhân vật vẽ lại mỗi khi đổi; chỉ giữ lần vẽ mới nhất. */
class Guong {
  readonly c = document.createElement('canvas');
  private luot = 0;
  constructor(
    private cat: [number, number, number, number],
    private tl: number,
  ) {
    this.c.width = cat[2] * tl;
    this.c.height = cat[3] * tl;
  }
  async ve(n: NhanVat, mat: Mat = 'thuong', mieng: Mieng = 'cuoi') {
    const l = ++this.luot,
      im = await veNhanVat(n, this.tl, mat, mieng, { cat: this.cat });
    if (l !== this.luot) return;
    const g = this.c.getContext('2d')!;
    g.clearRect(0, 0, this.c.width, this.c.height);
    g.drawImage(im, 0, 0);
  }
}
const hinhDoMac = (m: MonDoMac, mau: string) => {
  const t = `${m.nhom}_${m.id}`,
    cat = CAT_RIENG[m.id] ?? CAT[m.nhom];
  const lop =
    m.nhom === 'toc'
      ? [{ k: `${t}_sau_mau`, mau }, { k: `${t}_sau_net` }, { k: `${t}_truoc_mau`, mau }, { k: `${t}_truoc_net` }]
      : [{ k: `${t}_mau`, mau: mau || '#ffffff' }, { k: `${t}_net` }];
  return ghep(lop, KHUNG, 150 / Math.max(cat[2], cat[3]), { cat });
};

export function mac(n: NhanVat, m: MonDoMac, mau: string) {
  const v: Mac = { id: m.id, mau: mau || '#ffffff' };
  if (m.nhom === 'toc') n.toc = v;
  else if (m.nhom === 'phu-kien') {
    n.phuKien = n.phuKien.filter((p) => p.id !== m.id);
    n.phuKien.push(v);
  } else n[m.nhom] = v;
  // váy liền thay cho áo và quần, riêng váy yếm mặc ngoài áo được
  if (m.nhom === 'vay') {
    delete n.duoi;
    if (m.id !== 'yem') delete n.ao;
  }
  if (m.nhom === 'ao' && n.vay && n.vay.id !== 'yem') {
    delete n.vay;
    n.duoi ??= { id: 'xep-ly', mau: '#b9a08a' };
  }
  if (m.nhom === 'duoi') {
    delete n.vay;
    n.ao ??= { id: 'thun', mau: '#fff6ea' };
  }
}
const dangMac = (n: NhanVat, m: MonDoMac): Mac | undefined =>
  m.nhom === 'toc'
    ? n.toc.id === m.id
      ? n.toc
      : undefined
    : m.nhom === 'phu-kien'
      ? n.phuKien.find((p) => p.id === m.id)
      : n[m.nhom]?.id === m.id
        ? n[m.nhom]
        : undefined;

export function moTuDo(noi: NoiTu): HTMLElement {
  const guong = new Guong([60, 58, 480, 1096], 1.35);
  const n = () => noi.tt().nhanVat;
  let cuoi = 0;
  const veLai = () => void guong.ve(n(), 'thuong');
  const doi = (vui = true) => {
    noi.daDoi();
    veLai();
    ds();
    if (vui) {
      clearTimeout(cuoi);
      void guong.ve(n(), 'cuoi-hip');
      cuoi = window.setTimeout(() => {
        cuoi = 0;
        veLai();
      }, 900);
    }
  };

  let tab: NhomDoMac | 'da' | 'bo' = 'vay';
  let chon = null as MonDoMac | null;
  const day = h('div', { class: 'day' }),
    choMau = h('div', { class: 'cho-mau' });
  const ds = () => {
    const cuon = day.scrollLeft;
    day.replaceChildren();
    choMau.replaceChildren();
    if (tab === 'da') {
      choMau.append(
        hangMau(mauDa, n().da, (m) => {
          n().da = m;
          doi(false);
        }),
      );
      day.append(h('p', { style: 'margin:6px 0;color:var(--muc-nhat)' }, `Chọn tông da cho ${loi.nhanVat}.`));
      return;
    }
    if (tab === 'bo') {
      noi.tt().boDo.forEach((b, i) => {
        const o = oHinh(
          b ? `Bộ ${i + 1}` : 'Chạm để lưu',
          b ? veNhanVat(b, 0.17, 'thuong', 'cuoi', { cat: [60, 58, 480, 1096] }) : Promise.resolve(document.createElement('canvas')),
        );
        o.addEventListener('click', () => {
          const t = noi.tt();
          if (b) {
            const { ma, mat, moi, diem, da } = t.nhanVat;
            t.nhanVat = { ...structuredClone(b), ma, mat, moi, diem, da };
            amThanh.phat('vai');
            doi();
          } else {
            t.boDo[i] = structuredClone(t.nhanVat);
            amThanh.phat('no');
            noi.daDoi();
            ds();
          }
        });
        day.append(o);
      });
      choMau.append(
        h(
          'div',
          { class: 'chia', style: 'padding:0 14px' },
          noi.tt().boDo.some(Boolean)
            ? h(
                'button',
                {
                  type: 'button',
                  class: 'nut-dai phu',
                  onclick: () => {
                    const t = noi.tt(),
                      i = t.boDo.findIndex((b) => !b),
                      k = i < 0 ? 3 : i;
                    if (i < 0) t.boDo.shift();
                    t.boDo[k] = structuredClone(t.nhanVat);
                    amThanh.phat('no');
                    noi.daDoi();
                    ds();
                  },
                },
                'Lưu bộ đang mặc',
              )
            : h('p', { style: 'margin:10px 0 0;color:var(--muc-nhat);font-size:14px' }, 'Giữ lại tối đa 4 bộ bạn thích nhất.'),
        ),
      );
      return;
    }
    const nhom = trangPhuc.filter((m) => m.nhom === tab);
    chon = nhom.find((m) => m === chon && dangMac(n(), m)) ?? nhom.find((m) => dangMac(n(), m)) ?? null;
    for (const m of nhom) {
      const v = dangMac(n(), m);
      const o = oHinh(m.ten, hinhDoMac(m, v?.mau ?? m.mau[0] ?? ''), { 'aria-pressed': String(!!v) });
      o.addEventListener('click', () => {
        const c = n();
        if (v && m.nhom !== 'toc') {
          // chạm lần nữa để cởi
          if (m.nhom === 'phu-kien') c.phuKien = c.phuKien.filter((p) => p.id !== m.id);
          else delete c[m.nhom as 'vay'];
        } else mac(c, m, m.mau[0] ?? '');
        chon = m;
        amThanh.phat('vai');
        doi();
      });
      day.append(o);
    }
    day.scrollLeft = cuon;
    const v = chon && dangMac(n(), chon);
    if (chon && v && chon.mau.length)
      choMau.append(
        hangMau(chon.mau, v.mau, (mau) => {
          v.mau = mau;
          noi.daDoi();
          veLai();
        }),
      );
  };
  const ngauNhien = () => {
    const c = n(),
      r = <T>(a: T[]) => a[Math.floor(Math.random() * a.length)],
      l = (k: NhomDoMac) => r(trangPhuc.filter((m) => m.nhom === k));
    delete c.vay;
    delete c.ao;
    delete c.duoi;
    delete c.khoac;
    c.phuKien = [];
    if (Math.random() < 0.5) {
      const v = l('vay');
      mac(c, v, r(v.mau));
      if (v.id === 'yem') {
        const a = l('ao');
        mac(c, a, a.mau[0]);
      }
    } else {
      const a = l('ao'),
        d = l('duoi');
      mac(c, d, r(d.mau));
      mac(c, a, r(a.mau));
    }
    if (Math.random() < 0.35 && (c.vay as Mac | undefined)?.id !== 'ao-dai') {
      const k = l('khoac');
      mac(c, k, r(k.mau));
    }
    const g = l('giay');
    mac(c, g, r(g.mau));
    if (Math.random() < 0.6) {
      const p = l('phu-kien');
      mac(c, p, r(p.mau.length ? p.mau : ['#ffffff']));
    }
    chon = null;
    amThanh.phat('vai');
    doi();
  };
  veLai();
  const man = h(
    'div',
    { class: 'man', role: 'dialog', 'aria-label': `Tủ đồ của ${loi.nhanVat}` },
    h('header', {}, h('span', { class: 'ten-tay', style: 'padding-left:8px' }, `Tủ đồ của ${loi.nhanVat}`), nut('xong', 'Xong', noi.dong, 'chinh')),
    h('div', { class: 'guong' }, guong.c, h('div', { class: 'cum-nut' }, nut('xao', 'Bất ngờ', ngauNhien, 'kinh'))),
    h(
      'div',
      { class: 'bang' },
      cacTab([...nhomMac, ['bo', 'Bộ đã lưu']] as const, tab, (t) => {
        tab = t;
        chon = null;
        day.scrollLeft = 0;
        ds();
      }),
      day,
      choMau,
    ),
  );
  ds();
  return man;
}

type Co = 'ma' | 'mat' | 'moi' | 'diem';
const VUNG: Record<Exclude<Co, 'diem'>, { d: [number, number][]; r: number }> = {
  ma: {
    d: [
      [243, 314],
      [357, 314],
    ],
    r: 52,
  },
  mat: {
    d: [
      [254, 260],
      [346, 260],
    ],
    r: 48,
  },
  moi: { d: [[300, 336]], r: 44 },
};
const KIEU: [string, Pick<NhanVat, 'ma' | 'mat' | 'moi' | 'diem'>][] = [
  ['Trong veo', { ma: { mau: '#f4a59b', dam: 0.5 }, mat: { mau: '#d9a28f', dam: 0 }, moi: { mau: '#e89a86', dam: 0.5 }, diem: { id: '', mau: '#f7b7c0' } }],
  ['Đào chín', { ma: { mau: '#f7b59a', dam: 1 }, mat: { mau: '#e6b36a', dam: 0.4 }, moi: { mau: '#e89a86', dam: 1 }, diem: { id: '', mau: '#f7b7c0' } }],
  ['Hoàng hôn', { ma: { mau: '#d98a78', dam: 0.8 }, mat: { mau: '#c98b86', dam: 0.75 }, moi: { mau: '#b8514f', dam: 0.9 }, diem: { id: '', mau: '#f7b7c0' } }],
  [
    'Cô tiên vườn',
    { ma: { mau: '#f3a9bd', dam: 0.9 }, mat: { mau: '#c3a0c9', dam: 0.7 }, moi: { mau: '#e58fa0', dam: 0.9 }, diem: { id: 'hoa-nho', mau: '#fff3d6' } },
  ],
];
export function moTrangDiem(noi: NoiTu): HTMLElement {
  const cat: [number, number, number, number] = [118, 96, 364, 350],
    tl = 2.2;
  const guong = new Guong(cat, tl),
    n = () => noi.tt().nhanVat;
  let co: Co | 'kieu' = 'ma',
    henVe = 0;
  const matNao = (): Mat => (co === 'mat' && dangTo ? 'nham' : 'thuong');
  let dangTo = false;
  const veLai = () => {
    if (!henVe)
      henVe = requestAnimationFrame(() => {
        henVe = 0;
        void guong.ve(n(), matNao());
      });
  };
  const o1 = h('div', { class: 'cho-mau' }),
    o2 = h('div', { style: 'min-height:100px;display:grid;align-content:center;gap:4px' });
  const bangCo = () => {
    o1.replaceChildren();
    o2.replaceChildren();
    if (co === 'kieu') {
      o1.append(h('p', { style: 'margin:10px 16px 0;color:var(--muc-nhat);font-size:14px' }, 'Chọn một kiểu có sẵn rồi chỉnh thêm nếu thích.'));
      o2.append(
        h(
          'div',
          { class: 'day' },
          ...KIEU.map(([ten, k]) => {
            const m = { ...structuredClone(n()), ...k };
            const o = oHinh(ten, veNhanVat(m, 0.42, 'thuong', 'cuoi', { cat: [150, 110, 300, 290] }));
            o.addEventListener('click', () => {
              Object.assign(n(), structuredClone(k));
              amThanh.phat('no');
              noi.daDoi();
              veLai();
            });
            return o;
          }),
        ),
      );
      return;
    }
    if (co === 'diem') {
      const d = n().diem;
      o1.append(
        hangMau(mauDiem, d.mau, (m) => {
          n().diem.mau = m;
          noi.daDoi();
          veLai();
        }),
      );
      o2.append(
        h(
          'div',
          { class: 'chia', style: 'padding:0 14px' },
          ...diemNhan.map(([id, ten]) => {
            const b = h(
              'button',
              { type: 'button', class: 'nut-dai phu', style: 'padding:10px 8px' + (d.id === id ? ';background:var(--hong-nhat);color:var(--hong-dam)' : '') },
              ten,
            );
            b.addEventListener('click', () => {
              n().diem.id = id;
              amThanh.phat('nhac-len');
              noi.daDoi();
              veLai();
              bangCo();
            });
            return b;
          }),
        ),
      );
      return;
    }
    const k = co,
      m = n()[k];
    o1.append(
      hangMau(k === 'ma' ? mauMa : k === 'mat' ? mauMat : mauMoi, m.mau, (mau) => {
        const x = n()[k];
        x.mau = mau;
        x.dam = Math.max(x.dam, 0.65);
        noi.daDoi();
        veLai();
        bangCo();
      }),
    );
    o2.append(
      thanhKeo(
        'Đậm nhạt',
        m.dam,
        (v) => {
          n()[k].dam = v;
          veLai();
        },
        () => noi.daDoi(),
      ),
      h(
        'p',
        { style: 'margin:0 16px;color:var(--muc-nhat);font-size:14px' },
        k === 'ma' ? 'Xoa ngón tay trên má để tán phấn.' : k === 'mat' ? 'Quét ngón tay trên mí mắt.' : 'Vuốt ngang môi để tô son.',
      ),
    );
  };
  // tô bằng ngón tay: di trong vùng thì màu đậm dần, không bao giờ lem ra ngoài
  let tay: number | null = null,
    truoc: [number, number] | null = null,
    doi = false,
    diTay = 0;
  const diem = (e: PointerEvent): [number, number] => {
    const r = guong.c.getBoundingClientRect(),
      k = Math.min(r.width / cat[2], r.height / cat[3]);
    return [cat[0] + (e.clientX - r.left - (r.width - cat[2] * k) / 2) / k, cat[1] + (e.clientY - r.top - (r.height - cat[3] * k)) / k];
  };
  guong.c.addEventListener('pointerdown', (e) => {
    tay = e.pointerId;
    truoc = diem(e);
    try {
      guong.c.setPointerCapture(e.pointerId);
    } catch {
      /* sự kiện giả */
    }
  });
  guong.c.addEventListener('pointermove', (e) => {
    if (tay !== e.pointerId || !truoc || co === 'diem' || co === 'kieu') return;
    const p = diem(e),
      v = VUNG[co];
    if (!v.d.some(([x, y]) => Math.hypot(p[0] - x, p[1] - y) < v.r)) {
      truoc = p;
      return;
    }
    const d = Math.hypot(p[0] - truoc[0], p[1] - truoc[1]);
    truoc = p;
    const m = n()[co];
    dangTo = true;
    doi = true;
    m.dam = Math.min(1, m.dam + d * 0.0035);
    if ((diTay += d) > 50) {
      diTay = 0;
      amThanh.phat('vai');
    }
    veLai();
  });
  const len = () => {
    tay = null;
    if (doi) {
      doi = false;
      dangTo = false;
      noi.daDoi();
      veLai();
      bangCo();
    }
  };
  guong.c.addEventListener('pointerup', len);
  guong.c.addEventListener('pointercancel', len);
  const tayTrang = () => {
    const c = n();
    c.ma.dam = c.mat.dam = c.moi.dam = 0;
    c.diem.id = '';
    amThanh.phat('vai');
    noi.daDoi();
    veLai();
    bangCo();
  };
  veLai();
  bangCo();
  return h(
    'div',
    { class: 'man', role: 'dialog', 'aria-label': 'Bàn trang điểm' },
    h('header', {}, h('span', { class: 'ten-tay', style: 'padding-left:8px' }, 'Bàn trang điểm'), nut('xong', 'Xong', noi.dong, 'chinh')),
    h('div', { class: 'guong mat' }, guong.c, h('div', { class: 'cum-nut' }, nut('xoa', 'Tẩy trang', tayTrang, 'kinh'))),
    h(
      'div',
      { class: 'bang' },
      cacTab<Co | 'kieu'>(
        [
          ['ma', 'Má hồng'],
          ['mat', 'Phấn mắt'],
          ['moi', 'Môi'],
          ['diem', 'Điểm nhấn'],
          ['kieu', 'Kiểu có sẵn'],
        ],
        'ma',
        (t) => {
          co = t;
          bangCo();
        },
      ),
      o1,
      o2,
    ),
  );
}
