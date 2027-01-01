// Vỏ phòng kem gỗ sồi (phòng khách, phòng ngủ, bếp, phòng tắm): ốp gỗ, hốc vòm, nan, bục, tủ bếp, đèn hắt từ các tệp `nha/*_vo.glb`, gắn vào đúng mảng tường để ẩn hiện cùng tường. Chỉ tải khi phòng dùng kiểu này.
import * as T from 'three';
import { napGlb } from './kho-glb';
import type { Tuong } from './nha';
import type { RemCua } from './rem-cua';
import { trungMau } from './anh-am';

const TAM = new T.Vector3();
/** Cánh cửa phòng tắm mở sẵn vào trong. */
const CANH_TAM = new T.Matrix4().makeTranslation(-2.51, 0, -2.672).multiply(new T.Matrix4().makeRotationY(1.75)).multiply(new T.Matrix4().makeTranslation(2.51, 0, 2.672));
type Huong = 'bac' | 'nam' | 'tay' | 'dong';
type Vao = Huong | 'san' | 'bep' | 'thang';
/** Một căn phòng có vỏ riêng: tệp nào, nút nào gắn vào tường nào (hay vào sàn), ô cửa sổ nào phải bít. */
export interface CauVo {
  phong: string;
  tep: string;
  phan: { nut: string; vao: Vao; chon?: (v: T.Vector3) => boolean; dich?: T.Matrix4; ten?: string }[];
  bit: (l: Tuong['lo'][number]) => boolean;
  /** Tường có ô cửa sổ phải bít, mặc định tường bắc. */ tuongBit?: Huong;
  /** Vỏ mới thay hẳn phần cũ: ẩn mọi thứ đang có trong bốn tường và sàn (phòng tắm), hay trong bếp và cầu thang. */ thay?: Vao[];
  /** Màu nhân vào chất liệu của vỏ, theo tên. */ mau?: Record<string, string>;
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
/** Phần tủ, kệ, gạch sát tường tây: ẩn cùng tường khi máy quay ở phía đó, không thì tủ cao che hết bếp. */
const TAY_BEP = (v: T.Vector3) => v.x < -7.3 && v.z > -1.62;
export const CAU_BEP: CauVo = {
  phong: 'bep',
  tep: 'nha/bep_vo',
  phan: [
    { nut: 'bep_cau_thang', vao: 'thang' },
    { nut: 'bep_lan_can', vao: 'thang', ten: 'lan-can' },
    { nut: 'bep_den', vao: 'thang', chon: (v) => !TAY_BEP(v) },
    { nut: 'bep_den', vao: 'tay', chon: TAY_BEP },
    { nut: 'bep_tu_duoi', vao: 'bep' },
    { nut: 'bep_mat_da', vao: 'bep' },
    { nut: 'bep_do_nho', vao: 'bep', chon: (v) => v.y < 1.6 || !TAY_BEP(v) },
    { nut: 'bep_do_nho', vao: 'tay', chon: (v) => v.y >= 1.6 && TAY_BEP(v) },
    { nut: 'bep_op_gach', vao: 'tay' },
    { nut: 'bep_tu_tren', vao: 'tay' },
    { nut: 'bep_ke_mo', vao: 'tay' },
    { nut: 'bep_tu_cao', vao: 'tay' },
    { nut: 'bep_vom_cua', vao: 'dong' },
    { nut: 'vet_sang_bep', vao: 'san' },
  ],
  bit: () => true,
  tuongBit: 'tay',
  thay: ['bep', 'thang'],
  vet: 0.8,
};
export const CAU_TAM: CauVo = {
  phong: 'tam',
  tep: 'nha/tam_vo',
  phan: [
    { nut: 'tam_tuong_bac', vao: 'bac' },
    { nut: 'tam_man_go', vao: 'bac' },
    { nut: 'tam_den', vao: 'bac', chon: (v) => v.x < 0.4 },
    { nut: 'tam_den', vao: 'dong', chon: (v) => v.x >= 0.4 },
    { nut: 'tam_tuong_dong', vao: 'dong' },
    { nut: 'tam_goc_sen', vao: 'dong' },
    { nut: 'tam_tuong_tay', vao: 'tay' },
    { nut: 'tam_tuong_nam', vao: 'nam' },
    { nut: 'tam_san', vao: 'san' },
    { nut: 'vet_sang_tam', vao: 'san', chon: (v) => v.y < 3.5, ten: 'tu-rua' },
    { nut: 'vet_sang_tam', vao: 'tay', chon: (v) => v.y >= 3.5, ten: 'guong-tron' },
  ],
  bit: () => false,
  thay: ['bac', 'nam', 'tay', 'dong', 'san'],
  mau: { tuong_kem_mau_nuong: '#f3e9da', san_da_mau_nuong: '#f0e4d1' },
  vet: 0.8,
};
/** Góc đọc: ô kính tường tây giữ nguyên, chỉ thay nẹp, bậu và rèm cuốn. */
const TAY_DOC = (v: T.Vector3) => v.x < -5.74;
export const CAU_DOC: CauVo = {
  phong: 'doc',
  tep: 'nha/doc_vo',
  phan: [
    { nut: 'doc_op_go', vao: 'tay', chon: TAY_DOC },
    { nut: 'doc_op_go', vao: 'dong', chon: (v) => !TAY_DOC(v) },
    { nut: 'doc_ke_o_sang', vao: 'tay' },
    { nut: 'doc_ke_tay', vao: 'tay' },
    { nut: 'doc_den', vao: 'tay', chon: (v) => v.y > 3.5 },
    { nut: 'doc_den', vao: 'san', chon: (v) => v.y <= 3.5 },
    { nut: 'doc_vom_cua', vao: 'dong' },
    { nut: 'doc_giuong_hoc', vao: 'san' },
    { nut: 'doc_lan_can', vao: 'san', ten: 'lan-can' },
    { nut: 'vet_sang_doc', vao: 'san', chon: TAY_DOC },
    { nut: 'vet_sang_doc', vao: 'san', chon: (v) => !TAY_DOC(v), ten: 'ban-so' },
  ],
  bit: () => false,
  tuongBit: 'tay',
  vet: 0.8,
};
/** Quầng dưới bệ cây ở góc tây bắc phòng hoa. */
const BE_HOA = (v: T.Vector3) => v.x < 4.7 && v.z < -0.8;
/** Phòng thay đồ: tủ áo dài sát tường đông, tủ hốc vòm bên cửa. Bục, vòng đèn, gương ở `phong-thay-do.ts`. */
export const CAU_THAY: CauVo = {
  phong: 'thay',
  tep: 'nha/thay_vo',
  phan: [
    { nut: 'thay_op_go', vao: 'bac' },
    { nut: 'thay_tu_ao', vao: 'dong' },
    { nut: 'thay_quan_ao', vao: 'dong' },
    { nut: 'thay_tu_kinh', vao: 'dong' },
    { nut: 'thay_den', vao: 'dong', chon: (v) => v.x > 6 },
    { nut: 'thay_den', vao: 'tay', chon: (v) => v.x <= 6 },
    { nut: 'thay_tu_hoc_vom', vao: 'tay' },
    { nut: 'thay_vom_cua', vao: 'tay' },
    { nut: 'vet_sang_thay', vao: 'san', chon: (v) => v.x > 6.5 },
    { nut: 'vet_sang_thay', vao: 'san', chon: (v) => v.x < 5 && v.z > 0 },
    { nut: 'vet_sang_thay', vao: 'san', chon: (v) => v.x < 5 && v.z <= 0, ten: 'ban-trang-diem' },
  ],
  bit: () => false,
  vet: 0.8,
};
/** Phòng hoa: vách hốc vòm và kệ treo; các bó hoa đứng vào hốc ở `phong-bo-hoa.ts`. */
export const CAU_HOA: CauVo = {
  phong: 'hoa',
  tep: 'nha/hoa_vo',
  phan: [
    { nut: 'hoa_vach_hoc', vao: 'bac' },
    { nut: 'hoa_nan_goc', vao: 'bac' },
    { nut: 'hoa_den', vao: 'bac', chon: (v) => v.z < -2 },
    { nut: 'the_trang', vao: 'bac', chon: (v) => v.z < -2.05 },
    { nut: 'hoa_nan_dong', vao: 'dong' },
    { nut: 'hoa_ke_treo', vao: 'dong' },
    { nut: 'hoa_hop_tron', vao: 'dong' },
    { nut: 'hoa_den', vao: 'dong', chon: (v) => v.z >= -2 },
    { nut: 'the_trang', vao: 'dong', chon: (v) => v.z >= -2.05 && v.x >= 7 },
    { nut: 'the_trang', vao: 'san', chon: (v) => v.z >= -2.05 && v.x < 7 },
    { nut: 'hoa_vom_cua', vao: 'tay' },
    { nut: 'vet_sang_hoa', vao: 'san', chon: (v) => !BE_HOA(v) },
    { nut: 'vet_sang_hoa', vao: 'san', chon: BE_HOA, ten: 'cay-la' },
  ],
  bit: (l) => l.y > 0.1,
  tuongBit: 'dong',
  vet: 0.6,
};
export class VoKhach {
  /** Đang bật và đã dựng xong. */ bat = false;
  private phan: { cha: T.Object3D; o: T.Object3D; ten?: string }[] | null = null;
  private tam: T.Mesh | null = null;
  /** Phần cũ đang ẩn vì vỏ mới thay chỗ. */ private an: { o: T.Object3D; mat: number }[] = [];
  private dangTai = false;
  /** Mỗi lúc chỉ dựng một phòng. */ private static ban = false;
  private static ds: VoKhach[] = [];
  /** Phòng đang đứng: được dựng trước, rồi mới tới các phòng khác theo thứ tự tạo ra. */ static dangO = '';
  private static keTiep() {
    const c = VoKhach.ds.filter((v) => v.muon && !v.phan && v.lan < 4);
    return c.find((v) => v.cau.phong === VoKhach.dangO) ?? c[0];
  }
  private muon = false;
  private lan = 0;
  constructor(
    private nha: { goc: T.Group; tuong: Tuong[]; tuongTren: Tuong[]; san: Record<string, T.Mesh>; cacRem: RemCua[]; bep: T.Group; thang: T.Group },
    private ham: (g: T.Object3D) => void,
    /** Báo cảnh đã đổi: bóng, lưới gần xa, va chạm. */ private doi: () => void,
    private cau = CAU_KHACH,
    /** Chia việc dựng ra nhiều khung, để lúc mới vào không khựng. */ private viec: <R>(f: () => R) => Promise<R> = async (f) => f(),
  ) {
    VoKhach.ds.push(this);
  }
  private tuong = (h: Huong) => {
    const ds = [...this.nha.tuong, ...this.nha.tuongTren].filter((t) => t.phong === this.cau.phong && t.nhom.name === 'tuong-' + h);
    return ds.find((t) => !t.trong) ?? ds[0];
  };
  private bac = () => this.tuong(this.cau.tuongBit ?? 'bac');
  private cha = (v: Vao): T.Object3D => (v === 'san' ? this.nha.san[this.cau.phong] : v === 'bep' ? this.nha.bep : v === 'thang' ? this.nha.thang : this.tuong(v).nhom);
  /** Đổi màu các chất liệu tô được của vỏ phòng (tường gạch, sàn đá của phòng tắm). */
  nhuom(mau: Record<string, string>) {
    if (!this.bat) return;
    for (const { o } of this.phan!)
      o.traverse((l) => {
        const m = l instanceof T.Mesh && (l.material as T.MeshStandardMaterial),
          c = m && mau[m.name];
        if (m && c && m.userData.mauDang !== c) {
          m.color.set(c);
          m.userData.mauDang = c;
        }
      });
  }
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
    this.muon = muon;
    if (muon && !this.phan) {
      if (!this.dangTai && !VoKhach.ban && VoKhach.keTiep() === this) void this.nap();
      return;
    }
    if (muon !== this.bat) this.dat(muon);
    // đổi giấy tường thì miếng bít cửa sổ đổi theo
    const g = this.bac().giay;
    if (this.bat && this.tam && g && this.tam.material !== g.material) this.tam.material = g.material;
    // phần cũ được dựng thêm về sau (đổi kiểu ốp, đèn hắt trần) cũng phải ẩn theo
    if (this.bat && this.cau.thay) this.anCu();
  }
  private async nap() {
    this.dangTai = VoKhach.ban = true;
    this.lan++;
    try {
      const tep = await napGlb(this.cau.tep);
      // phòng kế tiếp tải sẵn tệp trong lúc dựng phòng này
      const sau = VoKhach.ds.find((v) => v !== this && v.muon && !v.phan && v.lan < 4);
      if (sau) void napGlb(sau.cau.tep).catch(() => {});
      tep.updateMatrixWorld(true);
      tep.traverse((l) => {
        if (!(l instanceof T.Mesh)) return;
        const m = l.material as T.MeshStandardMaterial,
          c = this.cau.mau?.[m.name];
        if (c) m.color.set(c);
        if (this.cau.phong === 'tam' && /^tuong_kem_mau/.test(m.name) && !m.userData.trung) trungMau(m);
      });
      const vet = this.cau.vet ? new T.MeshBasicMaterial({ name: 'vet_sang', vertexColors: true, transparent: true, opacity: this.cau.vet, depthWrite: false }) : null,
        ra: NonNullable<VoKhach['phan']> = [],
        gan = ({ nut, vao, chon, dich, ten: maPhan }: CauVo['phan'][number]) => {
          const cha = this.cha(vao);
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
            m.castShadow = /op_go|hoc_vom|cua_tam|cau_thang|tu_duoi|tu_cao|tu_tren|tuong_|goc_sen|giuong_hoc|tu_ao|tu_hoc|vach_hoc|ke_treo|ke_o_sang|lan_can/.test(nut) && !/den_hat|sang/.test(ten);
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
      for (const q of this.cau.phan) await this.viec(() => gan(q));
      for (const q of ra) this.ham(q.o);
      this.phan = ra;
    } catch {
      /* mạng rớt: giữ phòng cũ, lát nữa thử lại */
    } finally {
      VoKhach.ban = false;
      this.dangTai = false;
    }
  }
  /** Ẩn phần cũ của những chỗ vỏ mới thay hẳn. Mặt sàn là cha của phần mới nên chỉ tắt lớp vẽ, không ẩn cả cây. */
  private anCu() {
    let co = false;
    for (const v of this.cau.thay!) {
      const c = this.cha(v);
      if (v === 'san') {
        if (c.layers.mask) {
          this.an.push({ o: c, mat: c.layers.mask });
          c.layers.mask = 0;
          co = true;
        }
        continue;
      }
      for (const o of c.children)
        if (o.visible && o.name !== 'vo-khach' && o.name !== 'bit-cua-so') {
          o.visible = false;
          this.an.push({ o, mat: -1 });
          co = true;
        }
    }
    if (co && this.bat) this.doi();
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
    const kc = w.nhom.getObjectByName('khung-cua-tam');
    if (kc) kc.visible = !b;
    if (this.cau.thay) {
      if (b) this.anCu();
      else {
        for (const { o, mat } of this.an) mat < 0 ? (o.visible = true) : (o.layers.mask = mat);
        this.an = [];
      }
    }
    for (const r of this.nha.cacRem) if (r.ma.startsWith(this.cau.phong + '-' + (this.cau.tuongBit ?? 'bac'))) r.nhom.visible = !b;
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
