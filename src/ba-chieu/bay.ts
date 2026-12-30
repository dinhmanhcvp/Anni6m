// Bày đồ trong nhà 3D: chạm để chọn, kéo để dời, khay đồ ở dưới, hoàn tác từng bước.
import * as T from 'three';
import type { Mon3, TienTrinh } from '../luu';
import { chat3, do3, moiPhong, theoKieu, timDo3, nhomDo3, san3, tuong3, type LoaiDo3 } from '../du-lieu/nha-3d';
import { amThanh } from '../am-thanh';
import { cacTab, h, hangMau, nut } from '../giao-dien/chung';
import { CAO, type Tuong } from './nha';
import type { DoNha } from './do-dat';

export interface NoiBay {
  tt: () => TienTrinh;
  doNha: DoNha;
  tuong: Tuong[];
  phong: () => string;
  /** Độ cao sàn và số tầng đang bày. */ san: number;
  tang: 0 | 1;
  maMoi(): number;
  daDoi(): void;
  veVo(): void;
  dong(): void;
  bao(s: string): void;
  chup(l: LoaiDo3, mau: string, kieu?: number, chat?: number): HTMLCanvasElement;
}
export class BayDo {
  chon: number | null = null;
  readonly goc: HTMLElement;
  private lichSu: string[] = [];
  private keo: { i: number; con: { i: number; x: number; z: number; y: number }[]; m0: Mon3; lech: T.Vector2; da: boolean; truoc: string } | null = null;
  private than = h('div', { class: 'khay3-than' });
  private nutLui: HTMLButtonElement;
  private tab: string = 'ngoi';
  private tabMon: 'kieu' | 'mau' | 'chat' = 'kieu';
  readonly vien = new T.BoxHelper(new T.Object3D(), '#a4594f');
  constructor(private noi: NoiBay) {
    this.nutLui = nut('lui', 'Hoàn tác', () => this.lui());
    this.nutLui.disabled = true;
    this.goc = h(
      'section',
      { class: 'khay3 bay', 'aria-label': 'Bày đồ' },
      h('header', {}, h('span', { class: 'ten-tay' }, 'Bày đồ'), this.nutLui, nut('xong', 'Xong', noi.dong, 'chinh')),
      this.than,
    );
    (this.vien.material as T.LineBasicMaterial).depthTest = false;
    this.vien.visible = false;
    this.ve();
  }
  private chup() {
    return JSON.stringify(this.noi.tt().nha3);
  }
  private nho(s: string) {
    if (s === this.chup()) return;
    this.lichSu.push(s);
    if (this.lichSu.length > 80) this.lichSu.shift();
    this.nutLui.disabled = false;
    this.noi.daDoi();
  }
  private lui() {
    const s = this.lichSu.pop();
    if (!s) return;
    this.noi.tt().nha3 = JSON.parse(s);
    this.nutLui.disabled = !this.lichSu.length;
    if (this.chon !== null && !this.noi.doNha.tim(this.chon)) this.chon = null;
    amThanh.phat('cat');
    this.xong();
  }
  private xong() {
    this.noi.doNha.capNhat();
    this.noi.veVo();
    this.noi.daDoi();
    this.veVien();
    this.ve();
  }
  private sua(f: () => void) {
    const s = this.chup();
    f();
    this.nho(s);
    this.xong();
  }
  veVien() {
    const g = this.chon === null ? null : this.noi.doNha.nhom.get(this.chon);
    this.vien.visible = !!g;
    if (g) {
      g.updateMatrixWorld(true);
      this.vien.setFromObject(g);
    }
  }
  chonMon(i: number | null) {
    if (this.chon === i) return;
    this.chon = i;
    this.veVien();
    this.ve();
  }

  private trongPhong(m: Mon3, l: LoaiDo3) {
    const p = moiPhong.find((q) => q.id === this.noi.phong()) ?? moiPhong[0],
      c = Math.abs(Math.cos(m.a)),
      s = Math.abs(Math.sin(m.a)),
      w = ((l.w * c + l.d * s) / 2) * m.co,
      d = ((l.w * s + l.d * c) / 2) * m.co;
    const le = l.be === 'tham' ? -0.1 : 0.01;
    m.x = T.MathUtils.clamp(m.x, p.x0 + Math.min(w, 2) + le, p.x1 - Math.min(w, 2) - le);
    m.z = T.MathUtils.clamp(m.z, p.z0 + Math.min(d, 2) + le, p.z1 - Math.min(d, 2) - le);
  }
  /** Điểm dưới ngón tay cho món đang kéo: trên mặt bàn, sàn hoặc tường. */
  private cho(tia: T.Ray, m: Mon3, l: LoaiDo3): { x: number; y: number; z: number; a?: number } | null {
    const v = new T.Vector3();
    if (l.be === 'tuong') {
      let r: ReturnType<BayDo['cho']> = null,
        gan = 1e9;
      for (const t of this.noi.tuong) {
        if (t.phong !== this.noi.phong() || !t.nhom.visible) continue;
        const n = new T.Vector3(-t.ra[0], 0, -t.ra[2]),
          c = t.nhom.position;
        if (tia.direction.dot(n) > -0.05) continue;
        const p = new T.Plane().setFromNormalAndCoplanarPoint(n, new T.Vector3(c.x, 0, c.z));
        if (!tia.intersectPlane(p, v)) continue;
        const d = v.distanceTo(tia.origin),
          ph = moiPhong.find((q) => q.id === t.phong)!,
          L = (Math.abs(n.x) > 0.5 ? ph.z1 - ph.z0 : ph.x1 - ph.x0) / 2 - l.w / 2,
          doc = Math.abs(n.x) > 0.5 ? 'z' : 'x',
          k = v[doc] - c[doc];
        if (Math.abs(k) > L + 0.5 || d > gan) continue;
        gan = d;
        const q = c[doc] + T.MathUtils.clamp(k, -L, L),
          y = T.MathUtils.clamp(v.y - this.noi.san, 0.5, CAO - 0.28);
        r =
          doc === 'x' ? { x: q, y, z: c.z + n.z * 0.01, a: n.z > 0 ? 0 : Math.PI } : { x: c.x + n.x * 0.01, y, z: q, a: n.x > 0 ? Math.PI / 2 : -Math.PI / 2 };
      }
      return r;
    }
    if (l.be === 'nho')
      for (const b of [...this.noi.tt().nha3.mon]
        .filter((q) => q.i !== m.i && (q.tang ?? 0) === this.noi.tang && this.noi.doNha.loai(q)?.mat)
        .sort((p, q) => this.noi.doNha.loai(q)!.mat!.y - this.noi.doNha.loai(p)!.mat!.y)) {
        const k = this.noi.doNha.loai(b)!,
          y = b.y + k.mat!.y * b.co;
        if (!tia.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), -this.noi.san - y), v)) continue;
        const dx = v.x - b.x,
          dz = v.z - b.z,
          c = Math.cos(b.a),
          s = Math.sin(b.a),
          lx = dx * c - dz * s,
          lz = dx * s + dz * c;
        if (Math.abs(lx) < (k.mat!.w / 2) * b.co && Math.abs(lz) < (k.mat!.d / 2) * b.co) return { x: v.x, y, z: v.z };
      }
    return tia.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), -this.noi.san), v) ? { x: v.x, y: 0, z: v.z } : null;
  }
  xuong(tia: T.Raycaster): boolean {
    const c = tia.intersectObjects(
      [...this.noi.doNha.nhom.values()].filter((g) => g.visible && g.userData.phong === this.noi.phong()),
      true,
    );
    let g: T.Object3D | null =
      (
        c.find((q) => {
          let o: T.Object3D | null = q.object;
          while (o && o.userData.i === undefined) o = o.parent;
          const l = o && this.noi.doNha.loai(this.noi.doNha.tim(o.userData.i)!);
          return l && l.be !== 'tham';
        }) ?? c[0]
      )?.object ?? null;
    while (g && g.userData.i === undefined) g = g.parent;
    if (!g) return false;
    const i = g.userData.i as number,
      m = this.noi.doNha.tim(i)!;
    this.chonMon(i);
    const l = this.noi.doNha.loai(m)!,
      p = this.cho(tia.ray, m, l);
    const con = l.mat
      ? this.noi.tt().nha3.mon.filter((q) => {
          if (q.i === i || (q.tang ?? 0) !== this.noi.tang || q.y < 0.05 || this.noi.doNha.loai(q)?.be !== 'nho') return false;
          const dx = q.x - m.x,
            dz = q.z - m.z,
            cc = Math.cos(m.a),
            s = Math.sin(m.a);
          return Math.abs(dx * cc - dz * s) < (l.w / 2) * m.co && Math.abs(dx * s + dz * cc) < (l.d / 2) * m.co;
        })
      : l.id === 'ghe-may-trung' || l.id === 'giuong'
        ? this.noi
            .tt()
            .nha3.mon.filter(
              (q) =>
                q.i !== i &&
                (q.tang ?? 0) === this.noi.tang &&
                q.y > 0.05 &&
                this.noi.doNha.loai(q)?.be === 'nho' &&
                Math.hypot(q.x - m.x, q.z - m.z) < l.w / 2,
            )
        : [];
    this.keo = {
      i,
      m0: { ...m },
      con: con.map((q) => ({ i: q.i, x: q.x - m.x, z: q.z - m.z, y: q.y - m.y })),
      lech: new T.Vector2(p && l.be !== 'tuong' ? m.x - p.x : 0, p && l.be !== 'tuong' ? m.z - p.z : 0),
      da: false,
      truoc: this.chup(),
    };
    return true;
  }
  re(tia: T.Raycaster) {
    const k = this.keo;
    if (!k) return;
    const m = this.noi.doNha.tim(k.i)!,
      l = this.noi.doNha.loai(m)!,
      p = this.cho(tia.ray, m, l);
    if (!p) return;
    if (!k.da) {
      k.da = true;
      amThanh.phat('nhac-len');
    }
    const y0 = m.y;
    m.x = p.x + (p.y === y0 ? k.lech.x : 0);
    m.z = p.z + (p.y === y0 ? k.lech.y : 0);
    m.y = p.y;
    if (p.a !== undefined) m.a = p.a;
    if (l.be !== 'tuong') this.trongPhong(m, l);
    this.noi.doNha.xep(m);
    for (const c of k.con) {
      const q = this.noi.doNha.tim(c.i)!;
      q.x = m.x + c.x;
      q.z = m.z + c.z;
      q.y = m.y + c.y;
      this.noi.doNha.xep(q);
    }
    this.veVien();
  }
  len() {
    const k = this.keo;
    this.keo = null;
    if (!k?.da) return;
    amThanh.phat('dat');
    this.nho(k.truoc);
    this.noi.doNha.capNhat();
    this.veVien();
  }
  dangKeo() {
    return !!this.keo;
  }

  private them(l: LoaiDo3, mau: string, kieu = 0, chat = 0) {
    this.sua(() => {
      const p = moiPhong.find((q) => q.id === this.noi.phong()) ?? moiPhong[0],
        cx = (p.x0 + p.x1) / 2,
        cz = (p.z0 + p.z1) / 2,
        m: Mon3 = {
          i: this.noi.maMoi(),
          id: l.id,
          x: cx,
          y: 0,
          z: cz + 0.5,
          a: 0,
          mau,
          co: 1,
          ...(kieu ? { kieu } : {}),
          ...(chat ? { chat } : {}),
          ...(this.noi.tang ? { tang: 1 as const } : {}),
        };
      if (l.be === 'tuong') {
        const [t, u] = this.choTuong(p.id, l);
        m.a = Math.atan2(-t.ra[0], -t.ra[2]);
        m.x = t.nhom.position.x - t.ra[0] * 0.01 + u * Math.cos(m.a);
        m.z = t.nhom.position.z - t.ra[2] * 0.01 - u * Math.sin(m.a);
        m.y = l.id === 'day-den' ? 2.45 : 1.65;
      } else
        for (let k = 0; k < 40; k++) {
          const a = k * 2.4,
            r = 0.16 * Math.sqrt(k) * 1.6,
            x = cx + Math.cos(a) * r,
            z = cz + 0.4 + Math.sin(a) * r;
          if (
            l.be === 'tham' ||
            !(this.noi.tang ? this.noi.doNha.vatTren : this.noi.doNha.vat).some(
              (v) => Math.hypot(v.x - x, v.z - z) < (v.r ?? Math.max(v.w, v.d) / 2) + Math.min(l.w, l.d) / 2,
            )
          ) {
            m.x = x;
            m.z = z;
            break;
          }
        }
      if (l.be !== 'tuong') this.trongPhong(m, l);
      this.noi.tt().nha3.mon.push(m);
      this.chon = m.i;
      amThanh.phat('dat');
    });
  }

  /** Khoảng tường trống cho một món treo: tránh cửa, rèm và các món đã treo. Hết chỗ thì về giữa tường như cũ. */
  private choTuong(phong: string, l: LoaiDo3): [Tuong, number] {
    const ds = this.noi.tuong.filter((q) => q.phong === phong).sort((a, b) => Number(b.nhom.visible) - Number(a.nhom.visible) || a.ra[2] - b.ra[2]),
      treo = this.noi.tt().nha3.mon.filter((q) => (q.tang ?? 0) === this.noi.tang && this.noi.doNha.loai(q)?.be === 'tuong');
    for (const t of ds) {
      const c = t.nhom.position,
        a = Math.atan2(-t.ra[0], -t.ra[2]),
        ban = t.lo.map((o) => [o.x, o.w / 2 + 0.22]);
      if (l.id !== 'day-den')
        for (const q of treo) {
          const dx = q.x - c.x,
            dz = q.z - c.z;
          if (q.id !== 'day-den' && Math.abs(dx * t.ra[0] + dz * t.ra[2]) < 0.2) ban.push([dx * Math.cos(a) - dz * Math.sin(a), (this.noi.doNha.loai(q)!.w * q.co) / 2 + 0.08]);
        }
      else ban.length = 0;
      for (let k = 0; k < 60; k++) {
        const u = (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.12;
        if (Math.abs(u) + l.w / 2 < t.nua - 0.1 && ban.every(([x, r]) => Math.abs(u - x) > r + l.w / 2)) return [t, u];
      }
    }
    return [ds[0], 0];
  }

  /** Đổi dáng: giữ chỗ, hướng, màu gần nhất; đồ đang đặt bên trên theo mặt bàn mới. */
  private doiKieu(m: Mon3, k: number) {
    const cu = this.noi.doNha.loai(m)!,
      goc = timDo3.get(m.id)!,
      moi = theoKieu(goc, k);
    this.sua(() => {
      const tren = this.doTren(m, cu),
        y0 = (cu.mat?.y ?? 0) * m.co,
        y1 = (moi.mat?.y ?? 0) * m.co;
      if (k) m.kieu = k;
      else delete m.kieu;
      if (moi.chat !== cu.chat) delete m.chat;
      if (moi.mau.length && !moi.mau.includes(m.mau)) {
        const i = cu.mau.indexOf(m.mau),
          a = new T.Color(m.mau),
          xa = (c: string) => {
            const b = new T.Color(c);
            return (a.r - b.r) ** 2 + (a.g - b.g) ** 2 + (a.b - b.b) ** 2;
          };
        m.mau = i === 0 ? moi.mau[0] : [...moi.mau].sort((p, q) => xa(p) - xa(q))[0];
      }
      if (cu.mat && moi.mat) for (const q of tren) q.y += y1 - y0;
      this.trongPhong(m, moi);
    });
  }
  /** Đồ nhỏ đang nằm trên một món. */
  private doTren(m: Mon3, l: LoaiDo3) {
    if (!l.mat) return [];
    return this.noi.tt().nha3.mon.filter((q) => {
      if (q.i === m.i || (q.tang ?? 0) !== this.noi.tang || q.y < 0.05 || this.noi.doNha.loai(q)?.be !== 'nho') return false;
      const dx = q.x - m.x,
        dz = q.z - m.z,
        c = Math.cos(m.a),
        s = Math.sin(m.a);
      return Math.abs(dx * c - dz * s) < (l.w / 2) * m.co && Math.abs(dx * s + dz * c) < (l.d / 2) * m.co;
    });
  }
  /** Ba thẻ của món đang chọn: Kiểu, Màu, Chất liệu; chỉ hiện thẻ món đó có. */
  private chinh(m: Mon3, l: LoaiDo3): HTMLElement {
    const goc = timDo3.get(m.id)!,
      co: ['kieu' | 'mau' | 'chat', string][] = [];
    if (goc.kieu) co.push(['kieu', 'Kiểu']);
    if (l.mau.length) co.push(['mau', 'Màu']);
    if (l.chat) co.push(['chat', 'Chất liệu']);
    if (!co.length) return h('span', {});
    const t = co.some((c) => c[0] === this.tabMon) ? this.tabMon : co[0][0];
    let than: HTMLElement;
    const o = (ten: string, dang: boolean, hinh: () => HTMLCanvasElement, f: () => void) => {
      const e = h('button', { type: 'button', class: 'o', 'aria-pressed': String(dang) }, h('span', { class: 'o-hinh' }), h('span', { class: 'o-ten' }, ten));
      requestAnimationFrame(() => e.firstElementChild!.append(hinh()));
      e.addEventListener('click', () => {
        if (!dang) {
          amThanh.phat('vai');
          f();
        }
      });
      return e;
    };
    if (t === 'kieu')
      than = h(
        'div',
        { class: 'day' },
        ...[goc.tenKieu ?? goc.ten, ...goc.kieu!.map((k) => k.ten)].map((ten, i) => {
          const q = theoKieu(goc, i),
            dang = (m.kieu ?? 0) === i,
            mau = dang ? m.mau : (q.mau[0] ?? '#ffffff');
          return o(
            ten,
            dang,
            () => this.noi.chup(q, mau, i, dang ? m.chat : 0),
            () => this.doiKieu(m, i),
          );
        }),
      );
    else if (t === 'mau')
      than = hangMau(l.mau, m.mau, (c) =>
        this.sua(() => {
          m.mau = c;
        }),
      );
    else
      than = h(
        'div',
        { class: 'day' },
        ...chat3[l.chat!].map((ten, i) =>
          o(
            ten,
            (m.chat ?? 0) === i,
            () => this.noi.chup(l, m.mau, m.kieu, i),
            () =>
              this.sua(() => {
                if (i) m.chat = i;
                else delete m.chat;
              }),
          ),
        ),
      );
    return h(
      'div',
      { class: 'chinh-mon' },
      co.length > 1
        ? cacTab(co, t, (k) => {
            this.tabMon = k;
            this.ve();
          })
        : h('span', {}),
      than,
    );
  }

  ve() {
    const m = this.chon === null ? null : this.noi.doNha.tim(this.chon),
      l = m && this.noi.doNha.loai(m);
    if (m && l) {
      const N = Math.PI / 4;
      this.than.replaceChildren(
        h('div', { class: 'khay3-ten' }, l.ten, h('button', { type: 'button', class: 'nut-dai phu', onclick: () => this.chonMon(null) }, 'Bỏ chọn')),
        this.chinh(m, l),
        h(
          'div',
          { class: 'hang-nut' },
          ...(l.be === 'tuong'
            ? []
            : [
                nut('xoay', 'Xoay', () =>
                  this.sua(() => {
                    m.a = ((m.a + N + Math.PI) % (Math.PI * 2)) - Math.PI;
                    if (Math.abs(m.a) < 0.01) m.a = 0;
                    this.trongPhong(m, l);
                  }),
                ),
              ]),
          nut('bot', 'Nhỏ', () =>
            this.sua(() => {
              m.co = Math.max(0.6, +(m.co - 0.1).toFixed(2));
            }),
          ),
          nut('them', 'To', () =>
            this.sua(() => {
              m.co = Math.min(1.5, +(m.co + 0.1).toFixed(2));
            }),
          ),
          nut('doi', 'Thêm nữa', () => this.them(l, m.mau, m.kieu, m.chat)),
          nut('cat', 'Cất', () => {
            amThanh.phat('cat');
            this.sua(() => {
              const n = this.noi.tt().nha3;
              n.mon = n.mon.filter((q) => q.i !== m.i);
              this.chon = null;
            });
          }),
        ),
      );
      return;
    }
    const day = h('div', { class: 'day' });
    const vo = (this.noi.tt().nha3.vo[this.noi.phong()] ??= { tuong: 'la', san: 'go' });
    if (this.tab === 'tuong-nha' || this.tab === 'san-nha') {
      const k = this.tab === 'tuong-nha' ? 'tuong' : 'san';
      day.append(
        ...(k === 'tuong' ? tuong3 : san3).map(([id, ten]) => {
          const o = h(
            'button',
            { type: 'button', class: 'o', 'aria-pressed': String(vo?.[k] === id) },
            h('span', { class: `o-hinh vo-${id}` }),
            h('span', { class: 'o-ten' }, ten),
          );
          o.addEventListener('click', () => {
            amThanh.phat('vai');
            this.sua(() => {
              this.noi.tt().nha3.vo[this.noi.phong()][k] = id;
            });
          });
          return o;
        }),
      );
    } else
      day.append(
        ...do3
          .filter((d) => d.nhom === this.tab)
          .map((d) => {
            const o = h(
              'button',
              { type: 'button', class: 'o' },
              h('span', { class: 'o-hinh' }),
              h('span', { class: 'o-ten' }, d.ten),
              ...(d.kieu ? [h('span', { class: 'so-kieu' }, `${d.kieu.length + 1} kiểu`)] : []),
            );
            requestAnimationFrame(() => o.firstElementChild!.append(this.noi.chup(d, d.mau[0] ?? '#ffffff')));
            o.addEventListener('click', () => this.them(d, d.mau[0] ?? '#ffffff'));
            return o;
          }),
      );
    this.than.replaceChildren(
      cacTab([...nhomDo3, ['tuong-nha', 'Tường'], ['san-nha', 'Sàn']] as [string, string][], this.tab, (t) => {
        this.tab = t;
        this.ve();
      }),
      day,
    );
  }
}
