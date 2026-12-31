// Bày đồ trong nhà 3D: chạm để chọn, kéo để dời, khay đồ ở dưới, hoàn tác từng bước.
import * as T from 'three';
import type { Mon3, TienTrinh } from '../luu';
import { chat3, moiPhong, nha3MacDinh, phongTai, theoKieu, timDo3, type LoaiDo3 } from '../du-lieu/nha-3d';
import {
  apBo,
  boPhoi,
  coGoi,
  dangChon,
  datChon,
  goiMau,
  GOI_NHIEU,
  monCua,
  nhomDoNho,
  nhomNoiThat,
  phanNgoai,
  phanPhong,
  phongTT,
  theCua,
  type BoPhoi,
  type Khe,
  type LuaChon,
  type Nhin,
  type Phan,
} from '../du-lieu/trang-tri';
import { amThanh } from '../am-thanh';
import { cacTab, h, hangMau, nut } from '../giao-dien/chung';
import { CAO, type Tuong } from './nha';
import { coKhach, napKhach, type DoNha } from './do-dat';
import { BO_KEM, boKem, dayOpDoc } from '../du-lieu/bo-bep-tam-kem';
import { dayOpNgu } from '../du-lieu/bo-ngu-kem';
import { apKhachKem, BUC_CAO, caoBucKhach, dangKhachKem, datVoKhach, dayOpKhach, doiDoCat, laKem, layCat } from '../du-lieu/bo-khach-kem';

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
  /** Quay máy về nhìn thẳng mặt tiền. */ quayTruoc?(): void;
  /** Đứng ngoài sân: chỉ có thẻ mặt ngoài và vườn. */ ngoai?: boolean;
  /** Mã các rèm của một phòng. */ remCua?(phong: string): string[];
  chamRem?(tia: T.Ray): number;
  /** Chạm ngoài sân trúng phần nào. */ chamNgoai?(tia: T.Raycaster): string | null;
  /** Các ô chọn kiểu nhà. */ kieuNha?(xong: () => void): HTMLElement[];
  /** Nhà đang dùng có đổi được phần này không. */ coPhan?(id: string): boolean;
  dangTai?(tep: string): boolean;
  /** Món ở phòng khác đổi theo bộ phối thì dựng lại dần, mỗi lượt một món. */ doiNot?(): void;
}
type The = 'phong' | 'noi-that' | 'do-nho' | 'ngoai' | 'bo';
const tenThe: [The, string][] = [
  ['phong', 'Phòng'],
  ['noi-that', 'Nội thất'],
  ['do-nho', 'Đồ nhỏ'],
  ['ngoai', 'Mặt ngoài'],
  ['bo', 'Bộ phối'],
];
/** Máy quay nhìn vào đâu: góc ngẩng, xa gần, độ cao và độ lùi của điểm nhìn. */
const NHIN: Record<Nhin, [number, number, number, number]> = {
  mon: [0.92, 1.14, 0, 1.5],
  tuong: [0.4, 0.98, -0.35, 0.4],
  san: [1.08, 1.12, 0, 1.5],
  tran: [0.3, 1, 0.35, 0.3],
  nha: [0.2, 1.95, -1.1, 0],
  'san-vuon': [0.5, 1.1, -0.4, 1],
};
export class BayDo {
  /** Phần nhà đang chỉnh, để máy quay nhìn vào đó. */ nhin: Nhin = 'mon';
  private the: The;
  private phan: Record<The, string> = { phong: 'tuong', 'noi-that': 'co', 'do-nho': 'co', ngoai: 'tuong-ngoai', bo: 'phong' };
  private cuon = new Map<string, number>();
  private ten = h('span', { class: 'ten-tay' }, 'Bày đồ');
  chon: number | null = null;
  readonly goc: HTMLElement;
  private lichSu: string[] = [];
  private keo: { i: number; con: { i: number; x: number; z: number; y: number }[]; m0: Mon3; lech: T.Vector2; da: boolean; truoc: string } | null = null;
  private than = h('div', { class: 'khay3-than' });
  private nutLui: HTMLButtonElement;
  private tabMon: 'kieu' | 'mau' | 'chat' | 'goi' = 'kieu';
  readonly vien = new T.BoxHelper(new T.Object3D(), '#a4594f');
  /** Bộ phòng khách kem đang chờ tệp hình về. */ private choKhach = false;
  constructor(private noi: NoiBay) {
    this.the = noi.ngoai ? 'ngoai' : 'phong';
    if (noi.ngoai) this.phan.ngoai = 'kieu-nha';
    this.nutLui = nut('lui', 'Hoàn tác', () => this.lui());
    this.nutLui.disabled = true;
    this.goc = h(
      'section',
      { class: 'khay3 bay', 'aria-label': 'Bày đồ' },
      h('header', {}, this.ten, this.nutLui, nut('xong', 'Xong', noi.dong, 'chinh')),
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
    this.noi.doNha.capNhat(this.noi.phong());
    this.noi.doiNot?.();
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
  get ngoai() {
    return !!this.noi.ngoai;
  }
  /** Đang ở trong nhà mà mở thẻ Mặt ngoài: cảnh chuyển ra sân cho thấy. */
  get ngoNgoai() {
    return !this.noi.ngoai && this.the === 'ngoai';
  }
  /** Góc máy quay cho phần đang chỉnh. */
  gocNhin() {
    return NHIN[this.nhin];
  }
  chonMon(i: number | null) {
    if (this.chon === i) return;
    this.chon = i;
    const m = i === null ? null : this.noi.doNha.tim(i);
    if (m) {
      this.the = theCua(m.id);
      this.nhin = 'mon';
    }
    this.veVien();
    this.ve();
  }

  private trongPhong(m: Mon3, l: LoaiDo3) {
    if (l.khoa) return;
    const p = moiPhong.find((q) => q.id === this.noi.phong()) ?? moiPhong[0],
      c = Math.abs(Math.cos(m.a)),
      s = Math.abs(Math.sin(m.a)),
      w = ((l.w * c + l.d * s) / 2) * m.co,
      d = ((l.w * s + l.d * c) / 2) * m.co;
    const le = l.be === 'tham' ? -0.1 : 0.01;
    m.x = T.MathUtils.clamp(m.x, p.x0 + Math.min(w, 2) + le, p.x1 - Math.min(w, 2) - le);
    const day = l.be !== 'tham' && this.noi.tang ? dayOpNgu(this.noi.tt().nha3, m.x, p.z0) : 0;
    // tủ bếp kem chạy dọc tường tây
    if (p.id === 'bep' && l.be !== 'tham' && laKem(this.noi.tt().nha3, 'bep')) m.x = Math.max(m.x, -7.3 + w);
    // phòng hoa: tủ hốc tường bắc
    const hocHoa = p.id === 'hoa' && l.be === 'san' && m.x > 4.45 + w && laKem(this.noi.tt().nha3, 'hoa') ? 0.6 : 0;
    // phòng thay đồ: tủ áo dài sát tường đông
    if (p.id === 'thay' && l.be === 'san' && laKem(this.noi.tt().nha3, 'thay')) m.x = Math.min(m.x, 7.72 - w);
    // giường hốc, tháp kệ của góc đọc nằm dọc tường tây
    if (p.id === 'doc' && l.be === 'san' && m.z > -0.83 - d && laKem(this.noi.tt().nha3, 'doc')) m.x = Math.max(m.x, -6.58 + w);
    m.z = T.MathUtils.clamp(m.z, p.z0 + day + hocHoa + Math.min(d, 2) + le, p.z1 - Math.min(d, 2) - le);
  }
  /** Gốc của món treo cách mặt tường bao xa: phòng khách kem có lớp ốp gỗ dày thêm. */
  private cachTuong(l: LoaiDo3, x: number, z: number, y: number) {
    if (this.noi.tang) return (l.cach ?? 0.01) + dayOpNgu(this.noi.tt().nha3, x, z) + dayOpDoc(this.noi.tt().nha3, x, z);
    return l.cach ?? 0.01 + dayOpKhach(this.noi.tt().nha3, x, z, y, this.noi.tang);
  }
  /** Mặt sàn dưới một món: trên bục phòng khách thì cao hơn. */
  private matSan(m: Mon3) {
    return this.noi.phong() === 'khach' ? caoBucKhach(this.noi.tt().nha3, m.x, m.z, m.tang) : 0;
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
          y = l.yTreo === 0 ? 0 : T.MathUtils.clamp(v.y - this.noi.san - (l.cao ?? 0) / 2, 0.5, CAO - (l.cao ? l.cao + 0.12 : 0.28)),
          o = this.cachTuong(l, doc === 'x' ? q : c.x, doc === 'x' ? c.z : q, y);
        r = doc === 'x' ? { x: q, y, z: c.z + n.z * o, a: n.z > 0 ? 0 : Math.PI } : { x: c.x + n.x * o, y, z: q, a: n.x > 0 ? Math.PI / 2 : -Math.PI / 2 };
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
    if (l.be === 'tran') return tia.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), -this.noi.san - l.yTreo! + 1), v) ? { x: v.x, y: l.yTreo!, z: v.z } : null;
    return tia.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), -this.noi.san), v) ? { x: v.x, y: 0, z: v.z } : null;
  }
  xuong(tia: T.Raycaster): boolean {
    if (this.the === 'ngoai') return false;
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
          if (q.i === i || (q.tang ?? 0) !== this.noi.tang || q.y < m.y + 0.05 || this.noi.doNha.loai(q)?.be !== 'nho') return false;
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
                q.y > m.y + 0.05 &&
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
    if (!p || l.khoa) return;
    if (!k.da) {
      k.da = true;
      amThanh.phat('nhac-len');
    }
    const y0 = m.y,
      cung = p.y === y0 || (p.y === 0 && (l.be !== 'nho' || y0 <= BUC_CAO));
    m.x = p.x + (cung ? k.lech.x : 0);
    m.z = p.z + (cung ? k.lech.y : 0);
    m.y = p.y;
    if (p.a !== undefined) m.a = p.a;
    if (l.be !== 'tuong') {
      this.trongPhong(m, l);
      if (!p.y) m.y = this.matSan(m);
    }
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
  /** Chạm vào chỗ không có món nào: tường, ốp, sàn, rèm, khung cửa thì mở đúng thẻ của phần đó. */
  cham(tia: T.Raycaster) {
    const ra = this.the === 'ngoai',
      p = ra ? (this.noi.chamNgoai?.(tia) ?? null) : this.phanTai(tia.ray);
    if (!p) return this.chonMon(null);
    if (ra && this.noi.coPhan && !this.noi.coPhan(p)) return;
    amThanh.phat('cham');
    this.moPhan(ra ? 'ngoai' : 'phong', p);
  }
  private phanTai(tia: T.Ray): string | null {
    const ph = this.noi.phong(),
      o = moiPhong.find((q) => q.id === ph),
      v = new T.Vector3();
    let r: string | null = null,
      gan = 1e9;
    const xet = (d: number, p: string) => {
      if (d >= 0 && d < gan) {
        gan = d;
        r = p;
      }
    };
    if (o && tia.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), -this.noi.san), v) && v.x > o.x0 && v.x < o.x1 && v.z > o.z0 && v.z < o.z1) xet(v.distanceTo(tia.origin), 'san');
    for (const t of this.noi.tuong) {
      if (t.phong !== ph || !t.nhom.visible) continue;
      const c = t.nhom.position,
        n = new T.Vector3(-t.ra[0], 0, -t.ra[2]);
      if (tia.direction.dot(n) > -0.02 || !tia.intersectPlane(new T.Plane().setFromNormalAndCoplanarPoint(n, c), v)) continue;
      const u = (v.x - c.x) * n.z - (v.z - c.z) * n.x,
        y = v.y - c.y;
      if (Math.abs(u) > t.nua || y < 0 || y > CAO) continue;
      const trongLo = (le: number) => t.lo.some((l) => Math.abs(u - l.x) < l.w / 2 + le && y > l.y - (l.y > 0.1 ? le : 0) && y < l.y + l.h + le);
      if (trongLo(-0.03)) continue;
      xet(v.distanceTo(tia.origin), trongLo(0.12) || y > CAO - 0.14 ? 'khung' : y < 0.82 ? 'op' : 'tuong');
    }
    const d = this.noi.chamRem?.(tia) ?? -1;
    if (d >= 0) xet(d - 0.2, 'rem');
    return r;
  }
  moPhan(the: The, phan: string) {
    this.the = the;
    this.phan[the] = phan;
    this.chon = null;
    this.veVien();
    this.nhin = (the === 'phong' ? phanPhong : the === 'ngoai' ? phanNgoai : []).find((p) => p.id === phan)?.nhin ?? (the === 'ngoai' ? 'nha' : 'mon');
    this.ve();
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
        m.y = l.id === 'day-den' ? 2.45 : (l.yTreo ?? 1.65);
        const X = t.nhom.position.x + u * Math.cos(m.a),
          Z = t.nhom.position.z - u * Math.sin(m.a),
          o = this.cachTuong(l, X, Z, m.y);
        m.x = X - t.ra[0] * o;
        m.z = Z - t.ra[2] * o;
      } else if (l.be === 'tran') Object.assign(m, { y: l.yTreo, z: cz });
      else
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
      if (l.be !== 'tuong') {
        this.trongPhong(m, l);
        m.y = this.matSan(m);
      }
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
      if (moi.be === 'tuong') m.y = Math.max(0, m.y + (moi.yTreo ?? 1.65) - (cu.yTreo ?? 1.65));
      this.trongPhong(m, moi);
    });
  }
  /** Đồ nhỏ đang nằm trên một món. */
  private doTren(m: Mon3, l: LoaiDo3) {
    if (!l.mat) return [];
    return this.noi.tt().nha3.mon.filter((q) => {
      if (q.i === m.i || (q.tang ?? 0) !== this.noi.tang || q.y < m.y + 0.05 || this.noi.doNha.loai(q)?.be !== 'nho') return false;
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
      co: ['kieu' | 'mau' | 'chat' | 'goi', string][] = [];
    if (goc.kieu) co.push(['kieu', 'Kiểu']);
    if (l.mau.length) co.push(['mau', 'Màu']);
    if (l.chat) co.push(['chat', 'Chất liệu']);
    if (coGoi(m.id)) co.push(['goi', 'Gối']);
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
    else if (t === 'goi')
      than = h(
        'div',
        { class: 'tt-goi' },
        h(
          'div',
          { class: 'tt-so', role: 'group', 'aria-label': 'Số gối thêm' },
          ...Array.from({ length: GOI_NHIEU + 1 }, (_, i) =>
            h(
              'button',
              {
                type: 'button',
                'aria-pressed': String((m.goi ?? 0) === i),
                onclick: () => {
                  amThanh.phat('vai');
                  this.sua(() => {
                    if (i) m.goi = i;
                    else delete m.goi;
                  });
                },
              },
              i ? `Thêm ${i}` : 'Không thêm',
            ),
          ),
        ),
        hangMau(goiMau, m.mauGoi ?? goiMau[0], (c) =>
          this.sua(() => {
            m.mauGoi = c;
            m.goi ??= 1;
          }),
        ),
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
    this.ten.textContent = m && l ? l.ten : this.noi.ngoai ? 'Mặt ngoài, vườn' : 'Bày đồ';
    this.goc.classList.toggle('co-mon', !!(m && l));
    if (m && l) {
      const N = Math.PI / 4;
      this.than.replaceChildren(
        this.chinh(m, l),
        h(
          'div',
          { class: 'hang-nut' },
          nut('truocTrang', 'Bỏ chọn', () => this.chonMon(null)),
          ...(l.be === 'tuong' || l.khoa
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
          ...(l.khoa
            ? []
            : [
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
              ]),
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
    const [chip, than] = this.veThe();
    this.than.replaceChildren(
      ...(this.noi.ngoai
        ? []
        : [
            cacTab(tenThe, this.the, (t) => {
              if (t === 'ngoai') this.noi.quayTruoc?.();
              if (t === 'ngoai') return this.moPhan(t, this.phan.ngoai);
              this.the = t;
              this.nhin = 'mon';
              this.ve();
            }),
          ]),
      chip,
      than,
    );
    for (const e of this.than.querySelectorAll<HTMLElement>('.tab, .tt-hang')) {
      const k = e.classList.contains('tab') ? (e.classList.contains('tt-phan') ? 'p' + this.the : 't') : 'h' + this.the + this.phan[this.the];
      e.scrollLeft = this.cuon.get(k) ?? 0;
      e.addEventListener('scroll', () => this.cuon.set(k, e.scrollLeft), { passive: true });
    }
  }
  private chip(ds: [string, string][], chon: (id: string) => void) {
    const r = cacTab(ds, this.phan[this.the], chon);
    r.classList.add('tt-phan');
    return r;
  }
  private trongPhongNay = (m: Mon3) => (phongTai(m.x, m.z, m.tang)?.id ?? (m.tang ? 'ngu' : 'khach')) === this.noi.phong() && (m.tang ?? 0) === this.noi.tang;
  /** Hàng chip và hàng ô chọn của thẻ đang mở. */
  private veThe(): [HTMLElement, HTMLElement] {
    const n = this.noi.tt().nha3,
      t = this.the;
    if (t === 'phong' || t === 'ngoai') {
      const noi = t === 'phong' ? this.noi.phong() : 'ngoai',
        ds = (t === 'phong' ? phanPhong.filter((p) => p.id !== 'rem' || this.noi.remCua?.(noi).length) : phanNgoai).filter((p) => (p.id !== 'khach-vo' || boKem(noi)) && (!this.noi.coPhan || this.noi.coPhan(p.id))),
        co: [string, string][] = ds.map((p) => [p.id, p.ten]);
      if (t === 'ngoai' && this.noi.kieuNha) co.unshift(['kieu-nha', 'Kiểu nhà']);
      if (!co.some(([k]) => k === this.phan[t])) this.phan[t] = co[0]?.[0] ?? '';
      const p = ds.find((q) => q.id === this.phan[t]);
      return [
        this.chip(co, (k) => this.moPhan(t, k)),
        p
          ? this.hangKhe(p, noi)
          : h('div', { class: 'tt-hang' }, h('div', { class: 'tt-nhom' }, h('span', { class: 'tt-nhan' }, 'Cả căn nhà'), h('div', { class: 'tt-o' }, ...(this.noi.kieuNha?.(() => this.ve()) ?? [])))),
      ];
    }
    if (t === 'bo') {
      const ca = this.phan.bo === 'nha',
        dich = ca ? phongTT.map((p) => p.id) : [this.noi.phong()];
      return [
        this.chip(
          [
            ['phong', 'Phòng này'],
            ['nha', 'Cả nhà'],
          ],
          (k) => {
            this.phan.bo = k;
            this.ve();
          },
        ),
        h(
          'div',
          { class: 'tt-hang' },
          h(
            'div',
            { class: 'tt-nhom' },
            h('span', { class: 'tt-nhan' }, 'Chọn một bộ rồi chỉnh thêm từng phần'),
            h(
              'div',
              { class: 'tt-o' },
              ...this.boKhach(ca),
              ...boPhoi.map((b) => {
                const dang = dich.every((p) => Object.entries(b.khe).every(([k, v]) => dangChon(n, p, k) === v));
                return this.oBo(b.ten, b.dai, dang, () => this.sua(() => dich.forEach((p) => apBo(n, p, b, this.monO(p)))));
              }),
              this.oBo('Như ban đầu', ['#f7cfae', '#fbeeda', '#d99e6c', '#fff8ec'], dich.every((p) => !n.trang?.[p]) && dich.every((p) => this.voGoc(p)), () =>
                this.sua(() => {
                  const g = nha3MacDinh().vo;
                  for (const { phong: p } of BO_KEM) if (dich.includes(p)) datVoKhach(n, 'goc', p);
                  for (const p of dich) {
                    if (g[p]) n.vo[p] = { ...g[p] };
                    if (n.trang) delete n.trang[p];
                  }
                  if (n.trang && !Object.keys(n.trang).length) delete n.trang;
                }),
              ),
            ),
          ),
        ),
      ];
    }
    const nhom = t === 'noi-that' ? nhomNoiThat : nhomDoNho,
      sofa = n.mon.filter((q) => coGoi(q.id) && this.trongPhongNay(q)),
      ds: [string, string][] = [['co', 'Đang có'], ...nhom.map((g): [string, string] => [g.id, g.ten])];
    if (t === 'do-nho' && sofa.length) ds.splice(1, 0, ['goi', 'Gối tựa']);
    const chip = this.chip(ds, (k) => {
      if (k === 'goi') {
        this.tabMon = 'goi';
        this.chonMon(sofa[0].i);
        return;
      }
      this.phan[t] = k;
      this.ve();
    });
    const o = h('div', { class: 'tt-o' }),
      g = nhom.find((q) => q.id === this.phan[t]);
    if (g)
      o.append(
        ...monCua(g).map((d) =>
          this.oMon(
            d.ten,
            () => this.noi.chup(d, d.mau[0] ?? '#ffffff'),
            () => this.them(d, d.mau[0] ?? '#ffffff'),
            d.kieu ? `${d.kieu.length + 1} kiểu` : '',
          ),
        ),
      );
    else
      o.append(
        ...n.mon
          .filter((q) => this.trongPhongNay(q) && this.noi.doNha.loai(q) && theCua(q.id) === t)
          .map((q) => {
            const k = this.noi.doNha.loai(q)!;
            return this.oMon(
              k.ten,
              () => this.noi.chup(k, q.mau, q.kieu ?? 0, q.chat ?? 0),
              () => {
                amThanh.phat('cham');
                this.chonMon(q.i);
              },
            );
          }),
      );
    if (!o.childElementCount) o.append(h('p', { class: 'loi-nho' }, 'Phòng này chưa có món nào ở thẻ này.'));
    return [chip, h('div', { class: 'tt-hang' }, h('div', { class: 'tt-nhom' }, h('span', { class: 'tt-nhan' }, g ? 'Chạm để thêm vào phòng' : 'Chạm một món để đổi kiểu, màu, chất liệu'), o))];
  }
  /** Phòng nào cũng có bộ kem gỗ sồi bày cả đồ, và ô đổi về căn phòng đã cất; ở Cả nhà thì một chạm bày cả bảy phòng. */
  private boKhach(ca: boolean): HTMLElement[] {
    const n = this.noi.tt().nha3,
      b = boKem(this.noi.phong()),
      ds = ca ? BO_KEM : b ? [b] : [],
      mon = ds.flatMap((q) => q.mon);
    if (!ds.length || (this.noi.coPhan && !this.noi.coPhan('khach-vo'))) return [];
    const o = this.oBo(ca ? 'Cả nhà kem gỗ sồi' : ds[0].ten, ds[0].dai, ds.every((q) => dangKhachKem(n, q)), () => {
        if (this.choKhach) return;
        const lam = () =>
          this.sua(() => {
            const v = this.noi.tt().nha3,
              chua = ds.filter((q) => !dangKhachKem(v, q));
            for (const q of chua.length ? chua : ds) apKhachKem(v, this.noi.maMoi, q);
          });
        if (coKhach(...mon)) return lam();
        // chờ tệp về rồi mới dọn phòng, để không có lúc nào phòng trống trơn
        this.choKhach = true;
        o.classList.add('cho');
        napKhach(...mon).then(
          () => {
            this.choKhach = false;
            if (this.goc.isConnected) lam();
          },
          () => {
            this.choKhach = false;
            o.classList.remove('cho');
            this.noi.bao('Chưa tải được bộ này, mình thử lại sau nhé');
          },
        );
      });
    return [o, ...(!ca && b && layCat(n, b.phong) ? [this.oBo('Phòng đã cất', ['#f7cfae', '#d99e6c', '#d98a86', '#8fb2a4'], false, () => this.sua(() => doiDoCat(this.noi.tt().nha3, b.phong)))] : [])];
  }
  private voGoc(p: string) {
    const a = nha3MacDinh().vo[p],
      b = this.noi.tt().nha3.vo[p];
    return !a || (a.tuong === b?.tuong && a.san === b?.san);
  }
  private monO(p: string) {
    return this.noi.tt().nha3.mon.filter((m) => (phongTai(m.x, m.z, m.tang)?.id ?? (m.tang ? 'ngu' : 'khach')) === p);
  }
  private oMon(ten: string, hinh: () => HTMLCanvasElement, f: () => void, goc = '') {
    const o = h('button', { type: 'button', class: 'o' }, h('span', { class: 'o-hinh' }), h('span', { class: 'o-ten' }, ten), ...(goc ? [h('span', { class: 'so-kieu' }, goc)] : []));
    requestAnimationFrame(() => o.firstElementChild!.append(hinh()));
    o.addEventListener('click', f);
    return o;
  }
  private oBo(ten: string, dai: BoPhoi['dai'], dang: boolean, f: () => void) {
    const o = h(
      'button',
      { type: 'button', class: 'o tt-bo', 'aria-pressed': String(dang) },
      h('span', { class: 'o-hinh' }, ...dai.map((m) => h('i', { style: `background:${m}` }))),
      h('span', { class: 'o-ten' }, ten),
    );
    o.addEventListener('click', () => {
      amThanh.phat('no');
      f();
    });
    return o;
  }
  /** Các khe của một phần xếp thành từng cụm trong một hàng cuộn ngang. */
  private hangKhe(p: Phan, noi: string) {
    const n = this.noi.tt().nha3,
      // tường gạch của phòng tắm kem chỉ đổi màu, không dán giấy
      co = p.khe.filter((k) => !(k.id === 'tuong' && noi === 'tam' && laKem(n, 'tam'))).filter((k) => !k.khi || k.khi.la.includes(dangChon(n, noi, k.khi.khe)));
    return h('div', { class: 'tt-hang' }, ...co.map((k) => h('div', { class: 'tt-nhom' }, h('span', { class: 'tt-nhan' }, k.ten, this.tenDang(k, noi)), k.loai === 'mau' ? this.oMauKhe(k, noi) : this.oKhe(k, noi))));
  }
  private dang(k: Khe, noi: string) {
    if (k.id !== 'rem-dong') return dangChon(this.noi.tt().nha3, noi, k.id);
    const r = this.noi.remCua?.(noi) ?? [],
      kh = this.noi.tt().nha3.rem ?? [];
    return r.length && r.every((m) => kh.includes(m)) ? 'khep' : 'ven';
  }
  private tenDang(k: Khe, noi: string) {
    const c = k.loai === 'mau' ? k.chon.find((q) => q.id === this.dang(k, noi)) : null;
    return c ? h('b', {}, c.ten) : null;
  }
  private dat(k: Khe, noi: string, c: LuaChon) {
    if (this.dang(k, noi) === c.id) return;
    amThanh.phat(k.id === 'rem-dong' ? 'keo-rem' : 'vai');
    this.sua(() => {
      const n = this.noi.tt().nha3;
      if (k.id === 'rem-dong') {
        const r = this.noi.remCua?.(noi) ?? [],
          ds = (n.rem ?? []).filter((m) => !r.includes(m));
        if (c.id === 'khep') ds.push(...r);
        if (ds.length) n.rem = ds;
        else delete n.rem;
      } else if (k.id === 'vo') datVoKhach(n, c.id, noi);
      else datChon(n, noi, k.id, c.id);
    });
  }
  private oKhe(k: Khe, noi: string) {
    const d = this.dang(k, noi);
    return h(
      'div',
      { class: 'tt-o', role: 'group', 'aria-label': k.ten },
      ...k.chon.map((c) => {
        const o = h(
          'button',
          { type: 'button', class: 'o' + (c.glb && this.noi.dangTai?.(c.glb) ? ' cho' : ''), 'aria-pressed': String(d === c.id) },
          h('span', { class: `o-hinh vo-${c.id}`, style: c.nen ? `background:${c.nen}` : c.mau ? `background:radial-gradient(circle at 50% 45%,#fffaf0 0 8%,${c.mau} 38%,#f8ecdd 72%)` : undefined }),
          h('span', { class: 'o-ten' }, c.ten),
        );
        o.addEventListener('click', () => this.dat(k, noi, c));
        return o;
      }),
    );
  }
  private oMauKhe(k: Khe, noi: string) {
    const d = this.dang(k, noi);
    return h(
      'div',
      { class: 'tt-mau', role: 'group', 'aria-label': k.ten },
      ...k.chon.map((c) => {
        const b = h('button', { type: 'button', class: 'mau' + (c.nen ? ' tron' : ''), style: `--m:${c.nen ?? c.mau}`, 'aria-label': c.ten, 'aria-pressed': String(d === c.id) });
        b.addEventListener('click', () => this.dat(k, noi, c));
        return b;
      }),
    );
  }
}
