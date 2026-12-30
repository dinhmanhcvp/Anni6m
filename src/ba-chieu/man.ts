// Người đứng đợi ở cuối thảm trên sân khấu cưới: mô hình riêng, ba động tác có sẵn, chớp mắt và cười bằng ba ảnh mặt.
import * as T from 'three';
import { napHoat } from './kho-glb';
import { netVien, sacNguoi } from './sac-nguoi';

const kep = T.MathUtils.clamp,
  dan = (k: number, dt: number) => 1 - Math.exp(-k * dt);
/** Ba ảnh mặt nằm thẳng trong mã để không cái nào về trễ. */
const ANH = import.meta.glob('../anh-man/*.webp', { query: '?inline', import: 'default', eager: true }) as Record<string, string>;
type Net = 'mo' | 'nham' | 'cuoi';
const NHIN = { co: 0.42, dau: 0.5, xa: 1.15 };

export class NguoiDoi {
  readonly goc = new T.Group();
  private may!: T.AnimationMixer;
  private yen!: T.AnimationAction;
  private vay!: T.AnimationAction;
  private dau: T.Object3D | null = null;
  private co: T.Object3D | null = null;
  private mat!: T.MeshStandardMaterial;
  private anh!: Record<Net, T.Texture>;
  private vl = new Map<T.MeshStandardMaterial, T.Color>();
  private bo: { dispose(): void }[] = [];
  private chop = 2;
  private vui = 0;
  private conVay = 0;
  private daVay = false;
  private ngang = 0;
  private doc = 0;
  private huong = 0;
  private constructor() {}

  static async mo(): Promise<NguoiDoi> {
    const o = new NguoiDoi();
    const [tep, ...anh] = await Promise.all([
      napHoat('nhan-vat-2'),
      ...(['mo', 'nham', 'cuoi'] as const).map(async (k) => {
        const i = new Image();
        await new Promise<void>((x, r) => {
          i.onload = () => x();
          i.onerror = () => r(new Error('mat ' + k));
          i.src = ANH[`../anh-man/mat_man_${k}.webp`];
        });
        const t = new T.Texture(i);
        t.needsUpdate = true;
        t.flipY = false;
        t.colorSpace = T.SRGBColorSpace;
        t.anisotropy = 4;
        return t;
      }),
    ]);
    o.anh = { mo: anh[0], nham: anh[1], cuoi: anh[2] };
    o.bo.push(...anh);
    const g = tep.scene,
      ds: T.SkinnedMesh[] = [];
    g.traverse((x) => {
      if (x.name === 'head') o.dau = x;
      if (x.name === 'neck') o.co = x;
      if (x instanceof T.SkinnedMesh) ds.push(x);
    });
    for (const x of ds) {
      const m = x.material as T.MeshStandardMaterial;
      x.castShadow = true;
      x.frustumCulled = false;
      x.receiveShadow = !/^(mat_man|da_man)$/.test(m.name);
      o.bo.push(x.geometry);
      if (o.vl.has(m)) continue;
      if (m.name === 'mat_man') {
        m.map?.dispose();
        m.map = o.anh.mo;
        o.mat = m;
        sacNguoi(m, 'mat');
      } else sacNguoi(m, m.name === 'da_man' ? 'da' : m.name === 'toc_man' ? 'toc' : 'vai');
      o.vl.set(m, m.color.clone());
      o.bo.push(m);
    }
    for (const x of ds) {
      const n = (x.material as T.Material).name;
      if (n === 'mat_man') o.bo.push(netVien(x, '#a4624a', 0.0016, 0.045).material as T.Material);
    }
    g.scale.setScalar(1.05);
    o.goc.add(g);
    o.may = new T.AnimationMixer(g);
    const dt = (ten: string) => o.may.clipAction(tep.animations.find((a) => a.name === ten)!);
    o.yen = dt('dung_yen');
    o.vay = dt('vay_tay');
    o.yen.play();
    o.vay.play();
    o.vay.weight = 0;
    o.may.update(0.4);
    return o;
  }

  vayTay(giay = 3.1) {
    this.conVay = giay;
    this.vay.time = 0;
    this.cuoi(giay + 1.2);
  }
  cuoi(giay = 3) {
    this.vui = Math.max(this.vui, giay);
  }

  /** `nang`: chỗ nhân vật chính, `sang`: sân khấu đã sáng tới đâu (0..1). */
  cap(dt: number, nang: T.Vector3, sang: number) {
    const dx = nang.x - this.goc.position.x,
      dz = nang.z - this.goc.position.z,
      xa = Math.hypot(dx, dz);
    // còn đứng trong bóng tối thì chỉ thấy dáng
    const toi = T.MathUtils.lerp(0.3, 1, Math.max(T.MathUtils.smoothstep(sang, 0.05, 0.7), 1 - T.MathUtils.smoothstep(xa, 1.5, 3.4)));
    for (const [m, c] of this.vl) m.color.copy(c).multiplyScalar(toi);
    if (!this.daVay && sang > 0.55) {
      this.daVay = true;
      this.vayTay();
    }
    // tới gần thì cười, và xoay cả người về phía nhân vật chính một chút
    if (xa < 2.6) this.vui = Math.max(this.vui, 0.4);
    const goc = Math.atan2(dx, dz),
      nguoi = Math.abs(goc) > 2.2 ? 0 : kep(goc, -1.1, 1.1) * (1 - T.MathUtils.smoothstep(xa, 1.2, 3)) * 0.4;
    this.huong += (nguoi - this.huong) * dan(2.2, dt);
    this.goc.rotation.y = this.huong;
    this.conVay = Math.max(0, this.conVay - dt);
    const w = this.vay.weight + ((this.conVay > 0.35 ? 1 : 0) - this.vay.weight) * dan(6, dt);
    this.vay.weight = w;
    this.yen.weight = 1 - w;
    this.may.update(Math.min(dt, 0.1));
    // đầu và cổ chia nhau quay theo
    const lech = goc - this.huong,
      q = Math.abs(lech) > 2 ? 0 : kep(lech, -NHIN.xa, NHIN.xa);
    this.ngang += (q - this.ngang) * dan(3.4, dt);
    this.doc += ((xa < 1.8 ? 0.1 : 0) - this.doc) * dan(3, dt);
    if (this.co) this.co.rotation.y += this.ngang * NHIN.co;
    if (this.dau) {
      this.dau.rotation.y += this.ngang * NHIN.dau;
      this.dau.rotation.x += this.doc;
    }
    this.vui = Math.max(0, this.vui - dt);
    this.chop -= dt;
    if (this.chop < -0.12) this.chop = 2.8 + Math.random() * 2.4;
    const a = this.anh[this.chop < 0 ? 'nham' : this.vui > 0 ? 'cuoi' : 'mo'];
    if (this.mat.map !== a) this.mat.map = a;
  }
  huy() {
    this.may.stopAllAction();
    for (const b of this.bo) b.dispose();
  }
}
