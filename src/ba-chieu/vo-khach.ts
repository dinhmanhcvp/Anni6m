// Vỏ phòng kem gỗ sồi (phòng khách, phòng ngủ): ốp gỗ, hốc vòm, nan, bục, đèn hắt từ `nha/khach_vo.glb` hay `nha/ngu_vo.glb`, gắn vào đúng mảng tường để ẩn hiện cùng tường. Chỉ tải khi phòng dùng kiểu này.
import * as T from 'three';
import { napGlb } from './kho-glb';
import type { Tuong } from './nha';
import { PHONG_TAM } from '../du-lieu/nha-3d';
import type { RemCua } from './rem-cua';

const TAM = new T.Vector3();
/** Cánh cửa phòng tắm: chưa có phòng tắm thì đóng, áp ngay trước tường; có rồi thì mở vào trong. */
const CANH_TAM = PHONG_TAM
  ? new T.Matrix4().makeTranslation(-2.51, 0, -2.672).multiply(new T.Matrix4().makeRotationY(1.75)).multiply(new T.Matrix4().makeTranslation(2.51, 0, 2.672))
  : new T.Matrix4().makeTranslation(0, 0, 0.086);
type Huong = 'bac' | 'nam' | 'tay' | 'dong';
/** Một căn phòng có vỏ riêng: tệp nào, nút nào gắn vào tường nào (hay vào sàn), ô cửa sổ nào phải bít. */
export interface CauVo {
  phong: 'khach' | 'ngu';
  tep: string;
  phan: { nut: string; vao: Huong | 'san'; chon?: (v: T.Vector3) => boolean; dich?: T.Matrix4; ten?: string }[];
  bit: (l: Tuong['lo'][number]) => boolean;
  /** Quầng dưới chân món tự sáng, không tối đi theo đèn phòng: độ đậm. */ vet?: number;
}
export const CAU_KHACH: CauVo = {
  phong: 'khach',
  tep: 'nha/khach_vo',
  phan: [
    { nut: 'khach_op_go', vao: 'bac' },
    { nut: 'khach_hoc_vom', vao: 'bac' },
    { nut: 'khach_den', vao: 'bac' },
    { nut: 'khach_nan', vao: 'dong' },
    { nut: 'khach_vom_cua', vao: 'dong', chon: (v) => v.x > 0 },
    { nut: 'khach_vom_cua', vao: 'tay', chon: (v) => v.x < 0 },
    { nut: 'khach_buc', vao: 'san' },
    { nut: 'vet_sang_buc', vao: 'san' },
  ],
  bit: () => true,
};
/** Quầng dưới giường nhích lên khỏi mặt thảm và lớp bóng chân. */
const LEN_THAM = new T.Matrix4().makeTranslation(0, 0.009, 0);
export const CAU_NGU: CauVo = {
  phong: 'ngu',
  tep: 'nha/ngu_vo',
  phan: [
    { nut: 'ngu_op_go', vao: 'bac', chon: (v) => v.x < 1.4 },
    { nut: 'ngu_op_go', vao: 'dong', chon: (v) => v.x > 1.4 },
    { nut: 'ngu_den', vao: 'bac' },
    { nut: 'ngu_man_sao', vao: 'bac' },
    { nut: 'ngu_cua_tam', vao: 'bac', dich: CANH_TAM },
    { nut: 'ngu_vom_cua', vao: 'tay', chon: (v) => v.x < -3 },
    { nut: 'ngu_vom_cua', vao: 'dong', chon: (v) => v.x > 3 },
    { nut: 'ngu_vom_cua', vao: 'bac', chon: (v) => Math.abs(v.x) < 3 },
    { nut: 'vet_sang_ngu', vao: 'san', chon: (v) => v.x < 1.6, ten: 'giuong', dich: LEN_THAM },
    { nut: 'vet_sang_ngu', vao: 'san', chon: (v) => v.x > 1.6, ten: 'ban-trang-diem' },
  ],
  bit: (l) => l.x < 0 && l.y > 0.1,
  vet: 0.9,
};
export class VoKhach {
  /** Đang bật và đã dựng xong. */ bat = false;
  private phan: { cha: T.Object3D; o: T.Object3D; ten?: string }[] | null = null;
  private tam: T.Mesh | null = null;
  private dangTai = false;
  private lan = 0;
  constructor(
    private nha: { goc: T.Group; tuong: Tuong[]; tuongTren: Tuong[]; san: Record<string, T.Mesh>; cacRem: RemCua[] },
    private ham: (g: T.Object3D) => void,
    /** Báo cảnh đã đổi: bóng, lưới gần xa, va chạm. */ private doi: () => void,
    private cau = CAU_KHACH,
  ) {}
  private tuong = (h: Huong) => [...this.nha.tuong, ...this.nha.tuongTren].find((t) => t.phong === this.cau.phong && !t.trong && t.nhom.name === 'tuong-' + h)!;
  private bac = () => this.tuong('bac');
  /** Phần đi theo một món đồ (quầng sáng dưới giường): món dời chỗ thì cất. */
  hien(ten: string, co: boolean) {
    if (!this.bat) return;
    for (const { cha, o, ten: t } of this.phan!) {
      if (t !== ten || !!o.parent === co) continue;
      if (co) {
        cha.add(o);
        o.updateMatrixWorld(true);
      } else o.removeFromParent();
      this.doi();
    }
  }
  /** Gọi đều mỗi vài khung: `muon` là lựa chọn trong bản lưu. */
  cap(muon: boolean) {
    if (muon && !this.phan) {
      if (!this.dangTai && this.lan < 4) void this.nap();
      return;
    }
    if (muon !== this.bat) this.dat(muon);
    // đổi giấy tường thì miếng bít cửa sổ đổi theo
    const g = this.bac().giay;
    if (this.bat && this.tam && g && this.tam.material !== g.material) this.tam.material = g.material;
  }
  private async nap() {
    this.dangTai = true;
    this.lan++;
    try {
      const tep = await napGlb(this.cau.tep);
      tep.updateMatrixWorld(true);
      const vet = this.cau.vet ? new T.MeshBasicMaterial({ name: 'vet_sang', vertexColors: true, transparent: true, opacity: this.cau.vet, depthWrite: false }) : null,
        ra: NonNullable<VoKhach['phan']> = [],
        gan = ({ nut, vao, chon, dich, ten: maPhan }: CauVo['phan'][number]) => {
          const cha = vao === 'san' ? this.nha.san[this.cau.phong] : this.tuong(vao).nhom;
          const o = new T.Group();
          o.name = 'vo-khach';
          tep.getObjectByName(nut)?.traverse((l) => {
            if (!(l instanceof T.Mesh)) return;
            const g = chon ? catLuoi(l, chon) : l.geometry,
              m = new T.Mesh(g, l.material);
            cha.updateWorldMatrix(true, false);
            TM.copy(cha.matrixWorld).invert();
            if (dich) TM.multiply(dich);
            m.applyMatrix4(TM.multiply(l.matrixWorld));
            const ten = (l.material as T.Material).name;
            m.castShadow = /op_go|hoc_vom|cua_tam/.test(nut) && !/den_hat|sang/.test(ten);
            m.receiveShadow = !/den_hat|sang/.test(ten);
            if (/^vet_sang/.test(ten)) {
              m.renderOrder = 1;
              if (vet) m.material = vet;
              m.raycast = () => {};
            }
            o.add(m);
          });
          ra.push({ cha, o, ten: maPhan });
        };
      this.cau.phan.forEach(gan);
      for (const q of ra) this.ham(q.o);
      this.phan = ra;
    } catch {
      /* mạng rớt: giữ phòng cũ, lát nữa thử lại */
    } finally {
      this.dangTai = false;
    }
  }
  private dat(b: boolean) {
    this.bat = b;
    const w = this.bac(),
      cs = w.nhom.getObjectByName('cua-so');
    const l = w.lo.find(this.cau.bit);
    if (!this.tam && w.giay && l) {
      // miếng tường bít ô cửa sổ, cùng giấy tường
      const g = new T.PlaneGeometry(l.w + 0.1, l.h + 0.1);
      g.translate(l.x, l.y + l.h / 2, 0);
      const goc = w.giay.geometry,
        n = g.getAttribute('position').count;
      if (goc.getAttribute('color')) g.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(n * goc.getAttribute('color').itemSize).fill(1), goc.getAttribute('color').itemSize));
      if (goc.getAttribute('uv')) {
        const p = g.getAttribute('position'),
          u = g.getAttribute('uv');
        for (let i = 0; i < n; i++) u.setXY(i, p.getX(i), p.getY(i));
      }
      this.tam = new T.Mesh(g, w.giay.material);
      this.tam.position.z = 0.0035;
      this.tam.receiveShadow = true;
      this.tam.name = 'bit-cua-so';
    }
    if (cs) cs.visible = !b;
    for (const r of this.nha.cacRem) if (r.ma.startsWith(this.cau.phong + '-bac')) r.nhom.visible = !b;
    if (this.tam) b ? w.nhom.add(this.tam) : this.tam.removeFromParent();
    for (const { cha, o } of this.phan!) b ? cha.add(o) : o.removeFromParent();
    // căn nhà đứng yên nên không tự cập nhật chỗ đứng: tính cho riêng phần vừa gắn
    if (b) for (const { o } of this.phan!) o.updateMatrixWorld(true);
    if (b) this.tam?.updateMatrixWorld(true);
    this.doi();
  }
}
const TM = new T.Matrix4();
/** Giữ lại các tam giác có tâm (toạ độ cảnh) thoả điều kiện, dùng chung đỉnh. */
function catLuoi(l: T.Mesh, chon: (v: T.Vector3) => boolean) {
  const g = (l.geometry as T.BufferGeometry).clone(),
    p = g.getAttribute('position'),
    x = g.index!,
    a: number[] = [],
    v = new T.Vector3();
  for (let i = 0; i < x.count; i += 3) {
    v.set(0, 0, 0);
    for (let j = 0; j < 3; j++) v.add(TAM.fromBufferAttribute(p, x.getX(i + j)));
    if (chon(v.divideScalar(3).applyMatrix4(l.matrixWorld))) a.push(x.getX(i), x.getX(i + 1), x.getX(i + 2));
  }
  g.setIndex(a);
  return g;
}
