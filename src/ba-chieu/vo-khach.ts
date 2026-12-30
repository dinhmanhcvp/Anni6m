// Vỏ phòng khách kem gỗ sồi: ốp gỗ, hốc vòm, nan, bục, đèn hắt từ `nha/khach_vo.glb`, gắn vào đúng mảng tường để ẩn hiện cùng tường. Chỉ tải khi phòng dùng kiểu này.
import * as T from 'three';
import { napGlb } from './kho-glb';
import type { Tuong } from './nha';
import type { RemCua } from './rem-cua';

const TAM = new T.Vector3();
export class VoKhach {
  /** Đang bật và đã dựng xong. */ bat = false;
  private phan: { cha: T.Object3D; o: T.Object3D }[] | null = null;
  private tam: T.Mesh | null = null;
  private dangTai = false;
  private lan = 0;
  constructor(
    private nha: { goc: T.Group; tuong: Tuong[]; san: Record<string, T.Mesh>; cacRem: RemCua[] },
    private ham: (g: T.Object3D) => void,
    /** Báo cảnh đã đổi: bóng, lưới gần xa, va chạm. */ private doi: () => void,
  ) {}
  private bac = () => this.nha.tuong.find((t) => t.phong === 'khach' && t.nhom.name === 'tuong-bac')!;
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
      const tep = await napGlb('nha/khach_vo');
      tep.updateMatrixWorld(true);
      const t = (ten: string) => this.nha.tuong.find((q) => q.phong === 'khach' && q.nhom.name === 'tuong-' + ten)!.nhom,
        ra: { cha: T.Object3D; o: T.Object3D }[] = [],
        gan = (nut: string, cha: T.Object3D, chon?: (v: T.Vector3) => boolean) => {
          const o = new T.Group();
          o.name = 'vo-khach';
          tep.getObjectByName(nut)?.traverse((l) => {
            if (!(l instanceof T.Mesh)) return;
            const g = chon ? catLuoi(l, chon) : l.geometry,
              m = new T.Mesh(g, l.material);
            cha.updateWorldMatrix(true, false);
            m.applyMatrix4(TM.copy(cha.matrixWorld).invert().multiply(l.matrixWorld));
            const ten = (l.material as T.Material).name;
            m.castShadow = /op_go|hoc_vom/.test(nut) && !/den_hat|sang/.test(ten);
            m.receiveShadow = !/den_hat|sang/.test(ten);
            if (/^vet_sang/.test(ten)) {
              m.renderOrder = 1;
              m.raycast = () => {};
            }
            o.add(m);
          });
          ra.push({ cha, o });
        };
      gan('khach_op_go', t('bac'));
      gan('khach_hoc_vom', t('bac'));
      gan('khach_den', t('bac'));
      gan('khach_nan', t('dong'));
      gan('khach_vom_cua', t('dong'), (v) => v.x > 0);
      gan('khach_vom_cua', t('tay'), (v) => v.x < 0);
      gan('khach_buc', this.nha.san.khach);
      gan('vet_sang_buc', this.nha.san.khach);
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
    if (!this.tam && w.giay) {
      // miếng tường bít ô cửa sổ, cùng giấy tường
      const l = w.lo[0],
        g = new T.PlaneGeometry(l.w + 0.1, l.h + 0.1);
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
    for (const r of this.nha.cacRem) if (r.ma.startsWith('khach-bac')) r.nhom.visible = !b;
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
