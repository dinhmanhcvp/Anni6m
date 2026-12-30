// Khay bày đồ: chọn món theo nhóm, đổi tường, sàn, và bảng chỉnh món đang chọn.
import { mauSan, mauTuong } from '../phong-cach';
import { doDac, sanNha, tenNhom, timDo, tuongNha, type LoaiDo, type NhomDo } from '../du-lieu/do-dac';
import { ghep } from '../hinh';
import { hinhMon } from '../phong';
import { phongDang, type Mon, type TienTrinh } from '../luu';
import { amThanh } from '../am-thanh';
import { cacTab, h, hangMau, hinhNho, nut, oHinh } from './chung';

type Tab = NhomDo | 'tuong-nha' | 'san-nha';
export interface NoiKhay {
  tt: () => TienTrinh;
  them(d: LoaiDo): void;
  keo(d: LoaiDo, e: PointerEvent): void;
  nen(kieu: 'tuong' | 'san', gia: { id?: string; mau?: string }): void;
  sua(m: Mon, f: (m: Mon) => void): void;
  nhanDoi(m: Mon): void;
  cat(m: Mon): void;
  boChon(): void;
}
export class KhayDo {
  readonly goc = h('section', { class: 'khay kinh an', 'aria-label': 'Khay đồ trang trí' });
  private than = h('div', { class: 'than' });
  private tab: Tab = 'ngoi';
  constructor(private noi: NoiKhay) {
    this.goc.append(h('div', { class: 'nap' }, h('div', {}, hinhNho('cat'), 'Thả vào đây để cất')), this.than);
    this.veDanhSach();
  }
  get cao() {
    return this.goc.offsetHeight;
  }
  mo(co: boolean) {
    this.goc.classList.toggle('an', !co);
    this.goc.toggleAttribute('inert', !co);
  }
  baoKeo(tt: 'khong' | 'keo' | 'tren-khay') {
    this.goc.classList.toggle('dang-keo', tt !== 'khong');
    this.goc.classList.toggle('tren-khay', tt === 'tren-khay');
  }
  chon(m: Mon | null) {
    if (m) this.veMon(m);
    else this.veDanhSach();
  }

  private veDanhSach() {
    const day = h('div', { class: 'day' });
    const mau = h('div', {});
    const ve = () => {
      day.replaceChildren();
      mau.replaceChildren();
      day.scrollLeft = 0;
      if (this.tab === 'tuong-nha' || this.tab === 'san-nha') {
        const k = this.tab === 'tuong-nha' ? 'tuong' : 'san',
          dang = phongDang(this.noi.tt())[k];
        for (const [id, ten] of k === 'tuong' ? tuongNha : sanNha) {
          const o = oHinh(
            ten,
            ghep([{ k: `${k}_${id}_mau`, mau: dang.mau }, { k: `${k}_${id}_net` }], [256, 256], 0.8).then((c) => {
              c.className = 'day-kin';
              return c;
            }),
            { 'aria-pressed': String(dang.id === id) },
          );
          o.addEventListener('click', () => {
            this.noi.nen(k, { id });
            amThanh.phat('vai');
            day.querySelectorAll('.o').forEach((x) => x.setAttribute('aria-pressed', 'false'));
            o.setAttribute('aria-pressed', 'true');
          });
          day.append(o);
        }
        mau.append(hangMau(k === 'tuong' ? mauTuong : mauSan, dang.mau, (m) => this.noi.nen(k, { mau: m })));
        return;
      }
      for (const d of doDac.filter((x) => x.nhom === this.tab)) {
        const o = oHinh(
          d.ten,
          hinhMon(d, d.mau[0] ?? '').then((r) => thuNho(r.hinh, 148)),
        );
        this.ganKeo(o, d);
        day.append(o);
      }
    };
    this.than.replaceChildren(
      cacTab<Tab>([...(Object.entries(tenNhom) as [NhomDo, string][]), ['tuong-nha', 'Tường'], ['san-nha', 'Sàn']], this.tab, (t) => {
        this.tab = t;
        ve();
      }),
      day,
      mau,
    );
    ve();
  }
  /** Kéo lên trên thì nhấc món ra khỏi khay, vuốt ngang thì cuộn khay, chạm thì đặt giữa phòng. */
  private ganKeo(o: HTMLElement, d: LoaiDo) {
    let dau: { x: number; y: number; id: number } | null = null,
      daKeo = false;
    o.addEventListener('pointerdown', (e) => {
      dau = { x: e.clientX, y: e.clientY, id: e.pointerId };
      daKeo = false;
    });
    o.addEventListener('pointermove', (e) => {
      if (!dau || dau.id !== e.pointerId || daKeo) return;
      const dx = e.clientX - dau.x,
        dy = e.clientY - dau.y;
      if (dy < -9 && Math.abs(dy) > Math.abs(dx) * 0.8) {
        daKeo = true;
        dau = null;
        if (o.hasPointerCapture(e.pointerId)) o.releasePointerCapture(e.pointerId);
        this.noi.keo(d, e);
      }
    });
    for (const k of ['pointerup', 'pointercancel'])
      o.addEventListener(k, () => {
        dau = null;
      });
    o.addEventListener('click', () => {
      if (daKeo) {
        daKeo = false;
        return;
      }
      this.noi.them(d);
    });
    o.addEventListener('dragstart', (e) => e.preventDefault());
  }

  private veMon(m: Mon) {
    const d = timDo.get(m.id);
    if (!d) return;
    const sua = (f: (m: Mon) => void) => this.noi.sua(m, f);
    this.than.replaceChildren(
      h(
        'div',
        { class: 'mon-chon' },
        h(
          'header',
          {},
          h('span', { class: 'ten-tay' }, d.ten),
          nut('dong', 'Bỏ chọn', () => this.noi.boChon()),
        ),
        d.mau.length
          ? hangMau(d.mau, m.mau % d.mau.length, (_c, i) => {
              amThanh.phat('vai');
              sua((x) => {
                x.mau = i;
              });
            })
          : h('p', { style: 'margin:8px 0;color:var(--muc-nhat);font-size:14px' }, 'Món này giữ nguyên màu gỗ.'),
        h(
          'div',
          { class: 'hang-nut' },
          nut('lat', 'Lật', () =>
            sua((x) => {
              if (x.lat) delete x.lat;
              else x.lat = 1;
            }),
          ),
          nut('bot', 'Nhỏ', () =>
            sua((x) => {
              x.co = Math.max(0.7, +(x.co - 0.1).toFixed(2));
            }),
          ),
          nut('them', 'To', () =>
            sua((x) => {
              x.co = Math.min(1.4, +(x.co + 0.1).toFixed(2));
            }),
          ),
          nut('truoc', 'Ra trước', () =>
            sua((x) => {
              x.lop = Math.min(99, x.lop + 1);
            }),
          ),
          nut('sau', 'Ra sau', () =>
            sua((x) => {
              x.lop = Math.max(-99, x.lop - 1);
            }),
          ),
          nut('doi', 'Thêm nữa', () => this.noi.nhanDoi(m)),
          nut('cat', 'Cất', () => this.noi.cat(m)),
        ),
      ),
    );
  }
}
/** Bản nhỏ của một hình cho ô chọn, cắt sát phần có nét. */
export function thuNho(c: HTMLCanvasElement, toiDa: number): HTMLCanvasElement {
  const k = Math.min(1, toiDa / Math.max(c.width, c.height)),
    r = document.createElement('canvas');
  r.width = Math.max(1, Math.round(c.width * k));
  r.height = Math.max(1, Math.round(c.height * k));
  r.getContext('2d')!.drawImage(c, 0, 0, r.width, r.height);
  return r;
}
