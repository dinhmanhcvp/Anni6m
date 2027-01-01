// Người đứng đợi ở cuối thảm trên sân khấu cưới và ở cổng vườn lúc đoạn kết: mô hình riêng, ba động tác có sẵn, chớp mắt và cười bằng ba ảnh mặt.
import * as T from 'three';
import { napHoat } from './kho-glb';
import { netVien, sacNguoi } from './sac-nguoi';

const kep = T.MathUtils.clamp,
  dan = (k: number, dt: number) => 1 - Math.exp(-k * dt);
/** Ba ảnh mặt nằm thẳng trong mã để không cái nào về trễ. */
const ANH = import.meta.glob('../anh-man/*.webp', { query: '?inline', import: 'default', eager: true }) as Record<string, string>;
type Net = 'mo' | 'nham' | 'cuoi';
const NHIN = { co: 0.42, dau: 0.5, xa: 1.15 };
const gon = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
/** Chỗ bó hoa khi ôm trước ngực, tính từ xương ngực theo hướng người đang đứng. */
const OM = { y: -0.135, z: 0.17, hoaY: -0.1, hoaZ: 0.03, co: 0.5 };
const s1 = new T.Vector3(),
  s2 = new T.Vector3(),
  q1 = new T.Quaternion(),
  q2 = new T.Quaternion(),
  q3 = new T.Quaternion();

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
  /** Hướng đứng gốc; 0 là quay ra phía +z như trên sân khấu. */
  nen = 0;
  /** Người kia đi vòng ra sau thì xoay cả người theo. */
  theo = false;
  /** Vẫy tay khi người kia tới gần hơn mức này. */
  tamVay = Infinity;
  private hoa: T.Object3D | null = null;
  private xuong = new Map<string, T.Object3D>();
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

  /** Ôm một bó hoa trước ngực; lúc vẫy thì tay phải buông ra, tay trái vẫn giữ. */
  omHoa(bo: T.Object3D) {
    this.hoa = bo;
    bo.scale.setScalar(OM.co);
    bo.rotation.set(0.32, 0, 0);
    this.goc.add(bo);
    for (const k of ['chest', 'arm_L', 'arm_R', 'forearm_L', 'forearm_R', 'hand_L', 'hand_R']) this.xuong.set(k, this.goc.getObjectByName(k)!);
  }
  /** Đặt đứng vào chỗ mới, bỏ mọi đà quay cũ. */
  dung(x: number, y: number, z: number, huong: number) {
    this.goc.position.set(x, y, z);
    this.nen = huong;
    this.huong = this.ngang = this.doc = 0;
    this.goc.rotation.y = huong;
  }
  private cho(ten: string, r: T.Vector3) {
    return this.goc.worldToLocal(this.xuong.get(ten)!.getWorldPosition(r));
  }
  /** Xoay một xương để hướng `tu` trùng hướng `toi` (tính theo người), hoà với động tác đang có theo `k`. */
  private quay(ten: string, tu: T.Vector3, toi: T.Vector3, k: number) {
    const o = this.xuong.get(ten)!;
    this.goc.getWorldQuaternion(q1).invert();
    o.parent!.getWorldQuaternion(q2).premultiply(q1).invert();
    o.getWorldQuaternion(q3).premultiply(q1);
    q3.premultiply(q1.setFromUnitVectors(tu.normalize(), toi.normalize())).premultiply(q2);
    o.quaternion.slerp(q3, k);
    o.updateWorldMatrix(false, true);
  }
  private omTay() {
    this.goc.updateWorldMatrix(true, true);
    const ng = this.cho('chest', new T.Vector3());
    ng.y += OM.y;
    ng.z += OM.z;
    for (const [c, d] of [
      ['L', 1],
      ['R', -1],
    ] as const) {
      const k = c === 'R' ? 1 - this.vay.weight : 1;
      if (k < 0.01) continue;
      const S = this.cho('arm_' + c, new T.Vector3()),
        kh = this.cho('forearm_' + c, new T.Vector3()),
        l1 = S.distanceTo(kh),
        l2 = kh.distanceTo(this.cho('hand_' + c, s1)),
        D = new T.Vector3(ng.x + d * 0.035, ng.y + d * 0.02, ng.z).sub(S),
        l = Math.min(D.length(), l1 + l2 - 0.002);
      D.normalize();
      // khuỷu hạ xuống và hơi mở ra ngoài
      const a = (l1 * l1 - l2 * l2 + l * l) / (2 * l),
        cuc = new T.Vector3(d * 0.55, -1, 0);
      cuc.addScaledVector(D, -cuc.dot(D)).normalize();
      const E = S.clone()
        .addScaledVector(D, a)
        .addScaledVector(cuc, Math.sqrt(Math.max(0, l1 * l1 - a * a)));
      this.quay('arm_' + c, s1.copy(kh).sub(S), s2.copy(E).sub(S), k);
      this.cho('forearm_' + c, kh);
      this.quay('forearm_' + c, this.cho('hand_' + c, s1).sub(kh), s2.copy(S).addScaledVector(D, l).sub(kh), k);
    }
    this.hoa!.position.set(ng.x, ng.y + OM.hoaY, ng.z + OM.hoaZ);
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
    if (!this.daVay && sang > 0.55 && xa < this.tamVay) {
      this.daVay = true;
      this.vayTay();
    }
    // tới gần thì cười, và xoay cả người về phía nhân vật chính một chút
    if (xa < 2.6) this.vui = Math.max(this.vui, 0.4);
    const huongToi = Math.atan2(dx, dz);
    if (this.theo && xa > 0.3 && xa < 7 && Math.abs(gon(huongToi - this.nen)) > 0.7) this.nen += gon(huongToi - this.nen) * dan(1.5, dt);
    const goc = gon(huongToi - this.nen),
      nguoi = Math.abs(goc) > 2.2 ? 0 : kep(goc, -1.1, 1.1) * (1 - T.MathUtils.smoothstep(xa, 1.2, 3)) * 0.4;
    this.huong += (nguoi - this.huong) * dan(2.2, dt);
    this.goc.rotation.y = this.nen + this.huong;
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
    if (this.hoa) this.omTay();
    this.vui = Math.max(0, this.vui - dt);
    this.chop -= dt;
    if (this.chop < -0.12) this.chop = 2.8 + Math.random() * 2.4;
    const a = this.anh[this.chop < 0 ? 'nham' : this.vui > 0 ? 'cuoi' : 'mo'];
    if (this.mat.map !== a) this.mat.map = a;
  }
  private ngoiYen: T.AnimationAction | null = null;
  /** Ngồi thuyền: áo trắng, quần sẫm; dáng ngồi mượn động tác của nhân vật chính vì hai bộ xương cùng tên. */
  ngoiThuyen(doan: T.AnimationClip | null) {
    this.goc.traverse((x) => {
      if (!(x instanceof T.SkinnedMesh)) return;
      const ten = (x.material as T.Material).name;
      if (ten === 'vest_vai' || ten === 'vest_bong') aoTrang(x, ten === 'vest_bong');
    });
    if (doan) {
      const d = doan.clone();
      d.tracks = d.tracks.filter((k) => this.goc.getObjectByName(k.name.split('.')[0]));
      this.ngoiYen = this.may.clipAction(d);
      this.ngoiYen.play();
      this.yen.weight = this.vay.weight = 0;
    }
  }
  /** Khung hình khi ngồi thuyền: thở, chớp mắt, thỉnh thoảng nhìn sang; `gan` 0..1 là lúc tựa vào nhau. */
  capNgoi(dt: number, gan: number, nhin = 0) {
    this.may.update(Math.min(dt, 0.1));
    this.nhinQua -= dt;
    if (this.nhinQua < -3.5) this.nhinQua = 4 + Math.random() * 5;
    const q = Math.max(nhin * 0.72, this.nhinQua < 0 ? 0.62 : gan * 0.25);
    this.ngang += (q - this.ngang) * dan(2.4, dt);
    if (this.co) nghieng(this.co, this.ngang * NHIN.co, 0);
    if (this.dau) nghieng(this.dau, this.ngang * NHIN.dau, -0.12 * gan);
    if (this.nhinQua < 0 || gan > 0.5 || nhin > 0.3) this.vui = Math.max(this.vui, 0.5);
    this.vui = Math.max(0, this.vui - dt);
    this.chop -= dt;
    if (this.chop < -0.12) this.chop = 2.8 + Math.random() * 2.4;
    const a = this.anh[this.chop < 0 ? 'nham' : this.vui > 0 ? 'cuoi' : 'mo'];
    if (this.mat.map !== a) this.mat.map = a;
  }
  private nhinQua = 5;
  huy() {
    this.may.stopAllAction();
    for (const b of this.bo) b.dispose();
  }
}
/** Đổi bộ vest thành áo thun trắng tay ngắn và quần sẫm, chỉ bằng màu ở đỉnh. */
function aoTrang(x: T.SkinnedMesh, bong: boolean) {
  const g = x.geometry as T.BufferGeometry,
    c = g.getAttribute('color'),
    xs = g.getAttribute('skinIndex'),
    tl = g.getAttribute('skinWeight'),
    ten = x.skeleton.bones.map((b) => b.name),
    m = new Float32Array(c.count * 3),
    T1 = new T.Color('#f7f5f1'),
    Q = new T.Color('#3a3f4c'),
    D = new T.Color('#f2c6ab'),
    G = new T.Color('#f3f0ea'),
    k = new T.Color();
  for (let i = 0; i < c.count; i++) {
    let tay = 0,
      chan = 0,
      ban = 0;
    for (let j = 0; j < 4; j++) {
      const w = tl.getComponent(i, j),
        n = ten[xs.getComponent(i, j)] ?? '';
      if (/forearm|hand|khuyu/.test(n)) tay += w;
      if (/leg|shin|hips|nua_hong|nua_goi/.test(n)) chan += w;
      if (/foot|toe/.test(n)) ban += w;
    }
    k.copy(ban > 0.4 ? G : chan > 0.22 ? Q : tay > 0.45 ? D : T1);
    if (bong && ban < 0.4 && chan <= 0.22) k.copy(T1);
    k.toArray(m, i * 3);
  }
  g.setAttribute('color', new T.BufferAttribute(m, 3));
}
/** Quay thêm một xương sau khi động tác đã đặt. Động tác đứng yên thì máy không đặt lại xương, nên phải gỡ phần quay của khung trước ra kẻo cộng dồn. */
export function nghieng(x: T.Object3D, y: number, z: number, n = 0) {
  const k = x.userData as { truocQ?: T.Quaternion; sauQ?: T.Quaternion };
  if (k.sauQ && x.quaternion.equals(k.sauQ)) x.quaternion.copy(k.truocQ!);
  (k.truocQ ??= new T.Quaternion()).copy(x.quaternion);
  x.rotation.x += n;
  x.rotation.y += y;
  x.rotation.z += z;
  (k.sauQ ??= new T.Quaternion()).copy(x.quaternion);
}
