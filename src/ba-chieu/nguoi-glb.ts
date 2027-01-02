// Nhân vật từ file mô hình (public/mo-hinh/nhan-vat.glb): động tác có sẵn, thay váy áo, tóc, giày, trang điểm vẽ lên ảnh mặt.
import * as T from 'three';
import { LOP_BONG, LOP_GUONG, chungXuong, itTinh } from './nhe';
import { taiGlb } from './kho-glb';
import { khoaDinh } from './khoi';
import { luiSuon, cheNach, luiVai, neKhan, nanNep } from './khan-voan';
import type { NguoiMac } from '../luu';
import { keoToi, minPhapTuyen, netVien, sacNguoi } from './sac-nguoi';
import { ChuyenDong, type NhipDi } from './chuyen-dong';
import { phanCuoi } from './phan-cuoi';
import { TrangSuc } from './trang-suc';
import { boDo3, type MonMac3, tepMac } from '../du-lieu/tu-do-3d';

const kep = T.MathUtils.clamp;
export type NetMat = 'mo' | 'nham' | 'cuoi';
const LOP = ['ma', 'phan_mat', 'mui', 'mat_mo', 'mat_nham', 'mat_cuoi', 'may', 'mieng_ha', 'mieng_cuoi', 'son'] as const;
/** Các lớp mặt nằm thẳng trong mã: không tải riêng, nên không lớp nào về trễ, bị chặn hay bị coi là ảnh của trang khác. */
const TEP = import.meta.glob('../anh-mat/*.webp', { query: '?inline', import: 'default', eager: true }) as Record<string, string>;
const napAnh = (k: string) =>
  new Promise<HTMLImageElement | null>((x) => {
    const u = TEP[`../anh-mat/${k}.webp`];
    if (!u) return x(null);
    const i = new Image();
    i.onload = () => x(i);
    i.onerror = () => x(null);
    i.src = u;
  });
const giay = (n: number) => {
  const c = document.createElement('canvas');
  c.width = c.height = n;
  return c;
};
const NEN_DA = '#ffe6db';
/** Vật liệu nào có nét viền, màu nét, độ dày. */
const VIEN: [RegExp, string, number][] = [
  [/^(da|mat_mat)$/, '#b0674f', 0.0017],
  [/hoa_nhi$/, '#8a3a4a', 0.002],
  [/_no$/, '#74263a', 0.0018],
  [/^trang$/, '#b58a78', 0.0014],
  [/giay_bup_be_mui/, '#431522', 0.0018],
];

const NO_TRANG = new T.Color('#fff6ee');
/** Đổi sắc phần vải có màu, giữ nguyên hoa văn trắng và độ sáng tối. */
function doiSac(goc: CanvasImageSource & { width: number; height: number }, dich: string, nguon: string): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = goc.width;
  c.height = goc.height;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  g.drawImage(goc, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height),
    a = d.data,
    q = new T.Color(),
    h = { h: 0, s: 0, l: 0 },
    t = { h: 0, s: 0, l: 0 },
    n = { h: 0, s: 0, l: 0 };
  new T.Color(dich).getHSL(t, T.SRGBColorSpace);
  new T.Color(nguon).getHSL(n, T.SRGBColorSpace);
  for (let i = 0; i < a.length; i += 4) {
    q.setRGB(a[i] / 255, a[i + 1] / 255, a[i + 2] / 255, T.SRGBColorSpace).getHSL(h, T.SRGBColorSpace);
    const k = kep((h.s * (1 - Math.abs(h.l * 2 - 1)) - 0.1) * 6, 0, 1);
    let dh = Math.abs(h.h - n.h);
    dh = Math.min(dh, 1 - dh);
    if (!k || dh > 0.13) continue;
    const l = kep(h.l + (t.l - n.l) * k, 0, 1);
    q.setHSL(t.h, kep(h.s * (t.s / Math.max(0.05, n.s)), 0, 1), l, T.SRGBColorSpace);
    const [r, gg, b] = [0, 0, 0];
    void r;
    void gg;
    void b;
    const m = q.getHex(T.SRGBColorSpace);
    a[i] += ((m >> 16) - a[i]) * k;
    a[i + 1] += (((m >> 8) & 255) - a[i + 1]) * k;
    a[i + 2] += ((m & 255) - a[i + 2]) * k;
  }
  g.putImageData(d, 0, 0);
  return c;
}

/** Mảnh nào bị lật mặt vào trong (thể tích âm) thì lật lại. */
function latDung(g: T.BufferGeometry) {
  const p = g.getAttribute('position'),
    n = g.getAttribute('normal'),
    ix = g.index;
  if (!ix || !n || g.userData.dung) return;
  g.userData.dung = true;
  const cha = new Int32Array(p.count),
    gop = new Map<number, number>();
  const goc = (i: number): number => {
    while (cha[i] !== i) i = cha[i] = cha[cha[i]];
    return i;
  };
  for (let i = 0; i < p.count; i++) {
    const k = khoaDinh(p, i),
      c = gop.get(k);
    if (c === undefined) gop.set(k, i);
    cha[i] = c ?? i;
  }
  for (let i = 0; i < ix.count; i += 3) {
    const a = goc(ix.getX(i)),
      b = goc(ix.getX(i + 1)),
      c = goc(ix.getX(i + 2));
    cha[b] = a;
    cha[goc(c)] = a;
  }
  const v = new Map<number, number>(),
    t = new Map<number, [number, number, number, number]>();
  for (let i = 0; i < p.count; i++) {
    const r = goc(i),
      q = t.get(r) ?? [0, 0, 0, 0];
    q[0] += p.getX(i);
    q[1] += p.getY(i);
    q[2] += p.getZ(i);
    q[3]++;
    t.set(r, q);
  }
  const A = new T.Vector3(),
    B = new T.Vector3(),
    C = new T.Vector3();
  for (let i = 0; i < ix.count; i += 3) {
    const r = goc(ix.getX(i)),
      q = t.get(r)!,
      m = _v.set(q[0] / q[3], q[1] / q[3], q[2] / q[3]);
    A.fromBufferAttribute(p, ix.getX(i)).sub(m);
    B.fromBufferAttribute(p, ix.getX(i + 1)).sub(m);
    C.fromBufferAttribute(p, ix.getX(i + 2)).sub(m);
    v.set(r, (v.get(r) ?? 0) + A.dot(B.cross(C)));
  }
  let doi = false;
  for (let i = 0; i < ix.count; i += 3)
    if (v.get(goc(ix.getX(i)))! < 0) {
      const b = ix.getX(i + 1);
      ix.setX(i + 1, ix.getX(i + 2));
      ix.setX(i + 2, b);
      doi = true;
    }
  if (!doi) return;
  for (let i = 0; i < p.count; i++) if (v.get(goc(i))! < 0) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i));
  ix.needsUpdate = n.needsUpdate = true;
}

/** Thu da quanh nách và bắp tay trên vào trong tay áo, giơ tay không lòi da qua vải. */
function thuNach(x: T.SkinnedMesh, vai: T.Vector3[]) {
  const g = x.geometry,
    p = g.getAttribute('position'),
    n = g.getAttribute('normal'),
    v = new T.Vector3(),
    m = new T.Vector3(),
    nm = new T.Matrix3().getNormalMatrix(x.matrixWorld),
    nghich = x.matrixWorld.clone().invert();
  if (!n) return;
  // giữ dáng vai gốc cho các bộ hở vai (`hoVai`)
  const du = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) v.fromBufferAttribute(p, i).toArray(du, i * 3);
  g.userData.vaiDu = new T.BufferAttribute(du, 3);
  for (let i = 0; i < p.count; i++) {
    x.getVertexPosition(i, v);
    v.applyMatrix4(x.matrixWorld);
    for (const q of vai) {
      const d = v.distanceTo(q);
      if (d > 0.1 || Math.abs(v.x) < Math.abs(q.x) * 0.55 || v.y > q.y + 0.012) continue;
      m.fromBufferAttribute(n, i).applyMatrix3(nm).normalize();
      const k = 0.017 * T.MathUtils.smoothstep(0.1 - d, 0, 0.045),
        a = new T.Vector3().fromBufferAttribute(p, i).applyMatrix4(x.matrixWorld).addScaledVector(m, -k).applyMatrix4(nghich);
      p.setXYZ(i, a.x, a.y, a.z);
      break;
    }
  }
  p.needsUpdate = true;
  g.userData.vaiThu = p;
}

/** Voan: nhìn thẳng thì trong, nhìn nghiêng thì đục và sáng dần, nên khăn hiện rõ dáng mà không phủ xám lên tóc. */
function vaiVoan(m: T.MeshStandardMaterial) {
  m.depthWrite = false;
  m.emissive.set('#fffaf6');
  m.emissiveIntensity = 0.78;
  const cu = m.onBeforeCompile,
    ck = m.customProgramCacheKey?.() ?? '';
  m.onBeforeCompile = (s, r) => {
    cu.call(m, s, r);
    s.fragmentShader = s.fragmentShader.replace(
      '#include <opaque_fragment>',
      'float ngV = 1. - abs(dot(normalize(vViewPosition), normal)); diffuseColor.a *= mix(.5, 2.4, ngV * ngV); diffuseColor.a = clamp(diffuseColor.a * 1.25, .4, .95);\n#include <opaque_fragment>',
    );
  };
  m.customProgramCacheKey = () => ck + 'voan';
}

export class NguoiMoi {
  readonly goc = new T.Group();
  luoi = new Map<string, T.Object3D>();
  private xuong = new Map<string, T.Object3D>();
  private lop: Partial<Record<(typeof LOP)[number], HTMLImageElement | null>> = {};
  private mat!: Record<NetMat, T.CanvasTexture>;
  private vatMat!: T.MeshStandardMaterial;
  private chop = 2;
  private daiChop = 0.12;
  private vui = 0;
  /** Mọi chuyển động của thân, chân, tóc, váy. */ dong!: ChuyenDong;
  private anhGoc = new Map<T.Material, T.Texture | null>();
  private mauGoc = new Map<T.Material, T.Color>();
  private anhMau = new Map<string, T.Texture>();
  /** Độ cao hông khi ngồi, để đặt đúng lên mặt ghế. */
  get hong() {
    return this.dong.hong;
  }
  private vien: T.Mesh[] = [];
  private toc: T.Mesh[] = [];
  /** Máy yếu: bỏ nét viền và bóng đổ của tóc, hình vẫn nét. */
  nhe(b = true) {
    this.dong.nhe = b;
    for (const x of this.vien) x.visible = !b;
    for (const x of this.toc) x.castShadow = !b;
  }

  private matGhe = [new T.Plane(new T.Vector3(0, 1, 0), 1e4), new T.Plane(new T.Vector3(0, 0, 1), 1e4)];
  /** Mặt ghế đang ngồi: độ cao, chỗ hông, hướng ngồi, khoảng từ hông ra mép ghế. Không ngồi thì gọi với null. */
  ghe(g: { x: number; y: number; z: number; a: number; mep: number } | null) {
    const [p, q] = this.matGhe;
    if (!g) {
      p.constant = q.constant = 1e4;
      return;
    }
    const s = Math.sin(g.a),
      c = Math.cos(g.a);
    p.constant = -g.y;
    q.normal.set(s, 0, c);
    q.constant = -(s * g.x + c * g.z + g.mep);
  }

  /** Trang sức hoa pha lê, gắn vào xương. */
  suc!: TrangSuc;

  static async nap(n: NguoiMac): Promise<NguoiMoi> {
    // bộ đang mặc nằm ở tệp khác thì tải cùng lúc, khỏi đợi hai lượt
    const can: string[] = [];
    for (const i of [n.vay.id, n.khoac?.id, n.toc.id, ...n.phuKien.map((p) => p.id)]) {
      const t = tepMac(i);
      if (t && !can.includes(t)) can.push(t);
    }
    if (n.vay.id === 'vay-cuoi') can.push('vay-cuoi');
    const sanTep = can.map((t) => [t, taiGlb(t)] as const);
    for (const [, p] of sanTep) p.catch(() => {});
    const [g, ...anh] = await Promise.all([taiGlb('nhan-vat'), ...LOP.map(napAnh)]);
    const o = new NguoiMoi();
    for (const [t, p] of sanTep) o.sanTep.set(t, p);
    LOP.forEach((k, i) => {
      o.lop[k] = anh[i];
    });
    o.goc.add(g.scene);
    g.scene.updateMatrixWorld(true);
    o.soan(g.scene);
    g.scene.updateMatrixWorld(true);
    {
      const than = o.luoi.get('than');
      o.goc.updateMatrixWorld(true);
      than?.traverse((x) => {
        if (x instanceof T.SkinnedMesh)
          thuNach(
            x,
            ['L', 'R'].map((q) => o.xuong.get('arm_' + q)!.getWorldPosition(new T.Vector3())),
          );
      });
    }
    {
      const g0 = o.goc.matrixWorld.clone().invert(),
        nghi = new Map<string, T.Matrix4>();
      for (const k of ['chest', 'head', 'forearm_L', 'hand_L']) {
        const b = o.xuong.get(k);
        if (b) nghi.set(k, g0.clone().multiply(b.matrixWorld).invert());
      }
      {
        /* thân ở dáng gốc, chỉ để dò mặt vai */ let t: T.Mesh | null = null;
        const gs: T.BufferGeometry[] = [];
        o.luoi.get('than')?.traverse((x) => {
          if (!(x instanceof T.SkinnedMesh) || gs.length) return;
          const p = x.geometry.getAttribute('position'),
            r = new Float32Array(p.count * 3),
            v = new T.Vector3();
          for (let i = 0; i < p.count; i++) {
            x.getVertexPosition(i, v).applyMatrix4(x.matrixWorld).applyMatrix4(g0);
            v.toArray(r, i * 3);
          }
          const g2 = new T.BufferGeometry();
          g2.setAttribute('position', new T.BufferAttribute(r, 3));
          g2.setIndex(x.geometry.index);
          gs.push(g2);
          t = new T.Mesh(g2, new T.MeshBasicMaterial({ side: T.DoubleSide }));
        });
        o.suc = new TrangSuc(o.xuong, nghi, o.luoi.get('dau'), t);
      }
    }
    o.dong = new ChuyenDong(o.goc, g.scene, g.animations);
    const t = () => {
      const x = new T.CanvasTexture(giay(1024));
      x.colorSpace = T.SRGBColorSpace;
      x.flipY = false;
      x.anisotropy = 8;
      return x;
    };
    o.mat = { mo: t(), nham: t(), cuoi: t() };
    o.vatMat.map = o.mat.mo;
    o.vatMat.needsUpdate = true;
    o.nac = n;
    for (const t of can) await o.themTep(t);
    o.thay(n);
    chungXuong(o.goc);
    return o;
  }

  private nac!: NguoiMac;
  private tepDa = new Map<string, Promise<boolean>>();
  private sanTep = new Map<string, ReturnType<typeof taiGlb>>();
  /** Cách làm từng mẩu khi may thêm quần áo; lúc đang chơi thì đổi thành việc nền để rải ra nhiều khung. */
  lam: <R>(f: () => R) => Promise<R> = async (f) => f();
  private soiVat = new Set<T.Material>();
  /** Nạp thêm một tệp quần áo và may vào xương đang có. Gọi nhiều lần vẫn chỉ tải một lần. */
  themTep(ten: string): Promise<boolean> {
    let p = this.tepDa.get(ten);
    if (p) return p;
    p = (async () => {
      try {
        const d = await (this.sanTep.get(ten) ?? taiGlb(ten)),
          cha = this.luoi.get('than')!.parent!,
          ds: T.SkinnedMesh[] = [];
        d.scene.traverse((o) => {
          if (o instanceof T.SkinnedMesh) ds.push(o);
        });
        const nhom = new Set<T.Object3D>(
            ds.map((m) => (m.parent && m.parent.type === 'Group' && m.parent.name && m.parent !== d.scene && m.parent.name !== 'xuong' ? m.parent : m)),
          ),
          tam = new T.Group();
        tam.name = 'them_' + ten;
        // vị trí nghỉ của từng lưới, để trưng quần áo trên giá mà không cần xương
        d.scene.updateMatrixWorld(true);
        for (const m of ds) m.userData.tinh = m.skeleton.bones[0].matrixWorld.clone().multiply(m.skeleton.boneInverses[0]).multiply(m.bindMatrix);
        for (const m of ds)
          m.bind(
            new T.Skeleton(
              m.skeleton.bones.map((b) => this.xuong.get(b.name) as T.Bone),
              m.skeleton.boneInverses,
            ),
            m.bindMatrix,
          );
        for (const n of nhom) {
          n.visible = false;
          tam.add(n);
        }
        // soạn từng món một; tên lưới giữ riêng, đủ cả tệp rồi mới cho dùng
        const ten2 = new Map<string, T.Object3D>();
        for (const n of [...tam.children])
          await this.lam(() => {
            const cu = this.luoi,
              mot = new T.Group();
            mot.name = tam.name;
            mot.add(n);
            this.luoi = ten2;
            try {
              this.soan(mot);
            } finally {
              this.luoi = cu;
            }
            ten2.set(n.name, n);
          });
        await this.lam(() => {
          for (const [k, x] of ten2) this.luoi.set(k, x);
          for (const n of nhom) cha.add(n);
          this.thay(this.nac, false);
        });
        await this.lam(() => chungXuong(this.goc));
        return true;
      } catch (e) {
        this.sanTep.delete(ten);
        console.warn('Không nạp được', ten, e);
        this.tepDa.delete(ten);
        return false;
      }
    })();
    this.tepDa.set(ten, p);
    return p;
  }
  /** Sửa vật liệu, pháp tuyến, nét viền và ghi tên lưới cho một nhóm vừa nạp. */
  private soan(g: T.Object3D) {
    const o = this,
      soi = this.soiVat;
    g.traverse((x) => {
      if ((x as T.Bone).isBone) {
        o.xuong.set(x.name, x);
      }
      if (x instanceof T.Mesh) {
        x.castShadow = true;
        x.layers.enable(LOP_BONG);
        x.layers.enable(LOP_GUONG);
        x.receiveShadow = true;
        x.frustumCulled = false;
        const m = x.material as T.MeshStandardMaterial;
        if (m.side !== T.DoubleSide) latDung(x.geometry);
        if (!soi.has(m)) {
          soi.add(m);
          o.anhGoc.set(m, m.map);
          o.mauGoc.set(m, m.color.clone());
          if (m.map) m.map.anisotropy = 4;
          if (m.name === 'mat_mat') sacNguoi(m, 'mat');
          else if (m.name === 'da') sacNguoi(m, 'da');
          else if (m.name === 'toc') sacNguoi(m, 'toc');
          else if (!/^(vang|bac|da_hong)$/.test(m.name)) sacNguoi(m, 'vai');
          if (m.name === 'khan_voan') vaiVoan(m);
          if (/^(len_vien|den_vien2)$/.test(m.name)) nanNep(x.geometry);
          if (/^khoac_/.test(x.name || x.parent?.name || '') || /^khoac_/.test(x.parent?.name ?? '')) if (m.name !== 'ren_den') keoToi(m);
          // ren mỏng: vẽ một lượt hai mặt, khỏi phải tính lại cách tô hai lần mỗi khung
          if (m.name === 'ren') m.forceSinglePass = true;
        }
        if (m.name === 'mat_mat') o.vatMat = m;
        if (m.name === 'da' || m.name === 'mat_mat') x.receiveShadow = false;
      }
    });
    {
      const d = o.xuong.get('head')!.getWorldPosition(new T.Vector3());
      d.y += 0.13;
      g.traverse((x) => {
        if (!(x instanceof T.SkinnedMesh)) return;
        const t = (x.material as T.Material).name;
        if (t === 'da' || /^(vai|ren_lot|ao_)/.test(t)) minPhapTuyen(x);
        else if (t === 'toc') minPhapTuyen(x, d, 0.15);
      });
    }
    {
      const ds: T.Mesh[] = [];
      g.traverse((x) => {
        if (x instanceof T.Mesh) ds.push(x);
      });
      for (const x of ds) {
        const t = (x.material as T.Material).name,
          v = VIEN.find((q) => q[0].test(t));
        if (v) o.vien.push(netVien(x, v[1], v[2], t === 'mat_mat' ? 0.045 : 0.014));
        if (t === 'toc') o.toc.push(x);
      }
    }
    if (g.children[0]?.name === 'xuong') itTinh(g.children[0]);
    for (const x of g.children[0]?.name === 'xuong' ? g.children[0].children : g.children) if (!(x as T.Bone).isBone) o.luoi.set(x.name, x);
    g.traverse((x) => {
      if (x instanceof T.SkinnedMesh || (x.type === 'Group' && x !== g)) {
        if (
          x.name &&
          !o.luoi.has(x.name) &&
          x.parent?.name !== x.name &&
          boDo3.some((b) => b.luoi.includes(x.name) || b.luoi.includes(x.name.replace(/__tay$/, '')))
        )
          o.luoi.set(x.name, x);
      }
    });
    // vải chìm vào mặt ghế khi ngồi: chỉ cắt phần vừa thấp hơn mặt ghế vừa nằm sau mép ghế
    g.traverse((x) => {
      let k: T.Object3D | null = x;
      while (k && !o.luoi.has(k.name)) k = k.parent;
      if (x instanceof T.Mesh && k && /^(vay_|ao_|dam_|cuoi_chan)/.test(k.name)) {
        const m = x.material as T.Material;
        m.clippingPlanes = o.matGhe;
        m.clipIntersection = true;
      }
    });
  }

  /** Lý do mặt vẽ không được, để hiện một dòng trên trang. Rỗng là ổn. */
  loiMat = '';
  /** Đọc lại ảnh vừa vẽ: phải có con ngươi sẫm và môi đỏ. Không có thì dùng ảnh mặt vẽ sẵn trong tệp mô hình. */
  private soatMat() {
    const thieu = LOP.filter((k) => !this.lop[k]);
    let loi = thieu.length ? 'thiếu ' + thieu.join(', ') : '';
    try {
      const g = (this.mat.mo.image as HTMLCanvasElement).getContext('2d')!,
        sam = (x: number, y: number, d: (r: number, g: number, b: number) => boolean) => {
          const a = g.getImageData(x, y, 60, 60).data;
          for (let i = 0; i < a.length; i += 4) if (d(a[i], a[i + 1], a[i + 2])) return true;
          return false;
        };
      if (!sam(342, 482, (r) => r < 90)) loi ||= 'không có mắt';
    } catch (e) {
      loi = 'không đọc được ảnh: ' + (e as Error).name;
    }
    this.loiMat = loi;
    const san = this.anhGoc.get(this.vatMat) ?? null;
    if (loi && san && (thieu.includes('mat_mo') || !thieu.length)) {
      san.colorSpace = T.SRGBColorSpace;
      this.mat = { mo: san as T.CanvasTexture, nham: san as T.CanvasTexture, cuoi: san as T.CanvasTexture };
      this.matSan = true;
      this.vatMat.map = san;
    }
  }
  private matSan = false;
  anhMat() {
    return [...new Set([this.mat.mo, this.mat.nham, this.mat.cuoi])];
  }
  khungMat() {
    return this.mat.mo.image as HTMLCanvasElement;
  }

  veMat(n: NguoiMac) {
    if (this.matSan) return;
    const nhuom = (k: 'phan_mat' | 'son' | 'ma', mau: string) => {
      const c = giay(1024),
        g = c.getContext('2d')!,
        i = this.lop[k];
      if (!i) return c;
      g.drawImage(i, 0, 0, 1024, 1024);
      g.globalCompositeOperation = 'source-in';
      g.fillStyle = mau;
      g.fillRect(0, 0, 1024, 1024);
      return c;
    };
    const son = nhuom('son', n.moi.mau),
      phan = nhuom('phan_mat', n.mat.mau),
      ma = n.ma.mau ? nhuom('ma', n.ma.mau) : null;
    for (const k of ['mo', 'nham', 'cuoi'] as const) {
      const g = (this.mat[k].image as HTMLCanvasElement).getContext('2d')!,
        ve = (i: CanvasImageSource | null | undefined, a = 1) => {
          if (!i || a <= 0) return;
          g.globalAlpha = Math.min(1, a);
          g.drawImage(i, 0, 0, 1024, 1024);
          g.globalAlpha = 1;
        };
      g.globalAlpha = 1;
      g.fillStyle = NEN_DA;
      g.fillRect(0, 0, 1024, 1024);
      ve(ma ?? this.lop.ma, n.ma.dam);
      ve(phan, n.mat.dam);
      ve(this.lop.mui);
      ve(this.lop[('mat_' + k) as 'mat_mo']);
      ve(this.lop.may);
      ve(this.lop[k === 'cuoi' ? 'mieng_ha' : 'mieng_cuoi']);
      if (k !== 'cuoi') ve(son, n.moi.dam);
      this.mat[k].needsUpdate = true;
    }
    this.soatMat();
  }
  /** Mặc theo tủ đồ. */
  thay(n: NguoiMac, mat = true) {
    this.nac = n;
    // bộ vừa chọn nằm ở tệp chưa nạp (mở nhà từ mã, bộ đã lưu): gọi nạp, xong thì themTep tự mặc lại
    if (n.vay.id === 'vay-cuoi' && !this.luoi.has('cuoi_than_ren')) void this.themTep('vay-cuoi');
    const du = (i?: string) => !!boDo3.find((b) => b.id === i)?.luoi.every((l) => this.luoi.has(l));
    for (const i of [n.vay.id, n.khoac?.id, n.toc.id, ...n.phuKien.map((p) => p.id)]) if (tepMac(i) && !du(i)) void this.themTep(tepMac(i));
    // tóc chưa về kịp, hay khăn voan đội trên đỉnh đầu vướng đuôi tóc buộc: dùng tóc dài, giữ màu
    if (!du(n.toc.id) || (n.vay.id === 'vay-cuoi' && n.cuoi?.khan && n.toc.id === 'toc-buoc-cao')) n = { ...n, toc: { ...n.toc, id: 'toc-dai' } };
    // hai kiểu buộc và tết có nơ riêng: chọn Nơ trắng thì nơ ấy đổi sang trắng, không đeo thêm chiếc nơ sau gáy
    const noTrang = tepMac(n.toc.id) === 'toc-them' && n.phuKien.some((p) => p.id === 'no-toc');
    if (noTrang) n = { ...n, phuKien: n.phuKien.filter((p) => p.id !== 'no-toc') };
    this.luoi.get(n.toc.id.replace(/-/g, '_'))?.traverse((o) => {
      const m = o instanceof T.Mesh ? (o.material as T.MeshStandardMaterial) : null;
      if (m?.name === 'no_toc_hong') m.color.copy(noTrang ? NO_TRANG : this.mauGoc.get(m)!);
    });
    const cuoi = n.vay.id === 'vay-cuoi' && n.cuoi && this.luoi.has(n.cuoi.than) ? n.cuoi : null;
    if (cuoi)
      n = {
        ...n,
        khoac: undefined,
        giay: n.giay.id === 'giay-bup-be' ? { id: 'giay-bup-be', mau: '#f6ece2' } : n.giay,
        phuKien: n.phuKien.filter((p) => !cuoi.khan || !/^(kep-hoa|no-toc)$/.test(p.id)),
      };
    else if (!boDo3.find((b) => b.id === n.vay.id)?.luoi.every((l) => this.luoi.has(l))) n = { ...n, vay: { id: 'vay-hoa-nhi', mau: '#d8606c' } };
    if (mat) this.veMat(n);
    const hien = new Set(['than', 'dau', 'mi_mo']);
    const ds: [MonMac3, string][] = [];
    const lay = (id: string | undefined, mau: string | undefined) => {
      const m = boDo3.find((b) => b.id === id);
      if (m) {
        ds.push([m, mau ?? m.mau[0] ?? '']);
        for (const l of m.luoi) {
          hien.add(l);
          if (!n.khoac) hien.add(l + '__tay');
        }
      }
    };
    if (this.dong) {
      this.dong.taDai = n.vay.id === 'ao-dai';
      this.dong.duoiNgua = n.toc.id === 'toc-buoc-cao';
    }
    if (!cuoi) lay(n.vay.id, n.vay.mau);
    if (n.khoac) lay(n.khoac.id, n.khoac.mau);
    lay(n.toc.id, n.toc.mau);
    lay(n.giay.id, n.giay.mau);
    for (const p of n.phuKien) lay(p.id, p.mau);
    if (cuoi) for (const l of phanCuoi(cuoi)) hien.add(l);
    this.giauDui(cuoi?.chan === 'cuoi_chan_suong');
    this.giauTay(n.khoac && !cuoi ? (boDo3.find((b) => b.id === n.vay.id)?.luoi ?? []) : [], n.khoac?.id === 'khoac-voan');
    this.toCuoi(n.cuoi?.mau ?? '#ffffff');
    this.luoi.forEach((o, k) => {
      o.visible = hien.has(k);
    });
    const khan = cuoi?.khan ? this.luoi.get(cuoi.khan) : undefined,
      cap = khan ? cuoi!.khan + n.toc.id : '';
    if (khan && cap !== this.khanDang) neKhan(khan, n.toc.id === 'toc-tet' ? this.luoi.get('toc_tet') : undefined, this.xuong.get('head')!);
    if (khan) this.khanDang = cap;
    const kin = !n.khoac && !cuoi?.tay ? ['vay_nhung', 'cuoi_than_v'].find((k) => hien.has(k)) : undefined;
    const ho = !n.khoac && !hien.has('cuoi_tay_ren') && [...hien].some((k) => this.coDaVai(k));
    this.kieuVai(kin ? 'kin' : ho ? 'du' : 'thu');
    // phần da may liền với váy cũng lùi theo, mỗi lưới một lần
    const vai = ['L', 'R'].map((q) => this.xuong.get('arm_' + q)!.getWorldPosition(new T.Vector3()));
    if (kin || ho)
      for (const k of hien)
        if (this.coDaVai(k))
          this.luoi.get(k)?.traverse((o) => {
            if (!(o instanceof T.SkinnedMesh) || (o.material as T.Material).name !== 'da' || o.geometry.userData.lui) return;
            o.geometry.userData.lui = true;
            const a = luiSuon(o, o.geometry.getAttribute('position') as T.BufferAttribute, vai);
            o.geometry.setAttribute('position', kin === k ? luiVai(o, a, vai) : a);
          });
    this.cheDa(ho || kin ? [...hien].filter((k) => this.coDaVai(k)) : []);
    this.suc.thay(n);
    this.doiMi();
    this.vatMat.color.set(n.da).multiply(new T.Color(1, 1, 1));
    const daM = n.da;
    this.goc.traverse((o) => {
      if (o instanceof T.Mesh && (o.material as T.Material).name === 'da') {
        const q = o.material as T.MeshStandardMaterial;
        q.color.set(daM);
        q.emissive.set('#d9805f');
        q.emissiveIntensity = 0.03;
      }
    });
    this.vatMat.emissive.set('#d9805f');
    this.vatMat.emissiveIntensity = 0.03;
    for (const [m, mau] of ds)
      for (const l of m.luoi)
        for (const ten of [l, l + '__tay'])
          this.luoi.get(ten)?.traverse((o) => {
            if (!(o instanceof T.Mesh)) return;
            const v = o.material as T.MeshStandardMaterial,
              cach = m.doi?.find((d) => d.vat === v.name);
            if (!cach) return;
            if (cach.kieu === 'nhan')
              v.color
                .copy(this.mauGoc.get(v)!)
                .multiply(new T.Color(mau))
                .multiplyScalar(v.name === 'vai_ao_dai' ? 0.86 : 1); /* lụa trắng khỏi cháy sáng */
            else if (cach.kieu === 'thay') v.color.set(mau).multiplyScalar(cach.sang ?? 1);
            else {
              const g = this.anhGoc.get(v);
              if (!g) return;
              const k = v.name + mau;
              let a = this.anhMau.get(k);
              if (!a) {
                if (mau === m.mau[0]) a = g;
                else {
                  a = g.clone();
                  a.image = doiSac(g.image as HTMLCanvasElement, mau, m.mau[0]);
                  a.needsUpdate = true;
                }
                this.anhMau.set(k, a);
              }
              v.map = a;
            }
          });
  }
  /** 'thu': da nách lùi vào trong tay áo. 'du': váy hai dây, quây tự mang phần da vai, cánh tay giữ dáng gốc mới liền với vai. 'kin': áo sát nách phủ kín vai, chỉ lùi đỉnh vai. */
  private kieuVai(kieu: 'thu' | 'du' | 'kin') {
    const vai = ['L', 'R'].map((q) => this.xuong.get('arm_' + q)!.getWorldPosition(new T.Vector3()));
    this.luoi.get('than')?.traverse((o) => {
      if (!(o instanceof T.SkinnedMesh)) return;
      const k = o.geometry.userData as { vaiDu?: T.BufferAttribute; vaiThu?: T.BufferAttribute; vaiKin?: T.BufferAttribute; vaiHo?: T.BufferAttribute };
      if (!k.vaiDu || !k.vaiThu) return;
      o.geometry.setAttribute(
        'position',
        kieu === 'thu' ? k.vaiThu : kieu === 'du' ? (k.vaiHo ??= luiSuon(o, k.vaiDu, vai)) : (k.vaiKin ??= luiVai(o, luiSuon(o, k.vaiDu, vai), vai)),
      );
    });
  }
  private kheDa = new Map<string, T.BufferAttribute[]>();
  /** Bỏ phần da nằm sâu dưới mép vải của các bộ hở vai (`cheNach`), mỗi bộ tính một lần. */
  private cheDa(bo: string[]) {
    const da: T.SkinnedMesh[] = [];
    this.luoi.get('than')?.traverse((o) => {
      if (o instanceof T.SkinnedMesh && (o.material as T.Material).name === 'da') da.push(o);
    });
    const k = bo.join();
    let c = this.kheDa.get(k);
    if (!c && k) {
      const vai: T.SkinnedMesh[] = [];
      // thân váy thôi, bỏ dây, viền và lớp lót
      for (const t of bo)
        this.luoi.get(t)?.traverse((o) => {
          if (o instanceof T.SkinnedMesh && o.geometry.index && !/^(da|)$|satin|vien|lot/.test((o.material as T.Material).name)) vai.push(o);
        });
      c = da.map((d) => cheNach(d, vai, /vay_nhung|cuoi_than_v/.test(k) ? -0.03 : 0.06));
      this.kheDa.set(k, c);
    }
    da.forEach((d, i) => {
      if (c) d.geometry.setAttribute('anDa', c[i]);
      else d.geometry.deleteAttribute('anDa');
    });
  }
  private daVai = new Map<string, boolean>();
  private coDaVai(k: string) {
    let c = this.daVai.get(k);
    if (c === undefined) {
      c = false;
      // bộ có tay phồng, tay dài thì vẫn thu, không thì giơ tay là da lòi qua vải
      if (/^(vay_|dam_|ao_|cuoi_than)/.test(k) && !/^(vay_den_beo|vay_trang_phong|ao_be_vai)$/.test(k))
        this.luoi.get(k)?.traverse((o) => (c ||= o instanceof T.Mesh && (o.material as T.Material).name === 'da'));
      this.daVai.set(k, c);
    }
    return c;
  }
  private khanDang = '';
  private dangGon: string[] = [];
  /** Mặc áo khoác: bỏ tay áo của bộ bên trong, không thì tay phồng, bèo tay đâm xuyên áo khoác. Bộ có lưới `__tay` riêng thì đã ẩn sẵn. */
  private giauTay(ds: string[], mong = false) {
    ds = ds.filter((l) => !this.luoi.has(l + '__tay'));
    for (const [l, gon] of [...this.dangGon.map((l) => [l, false] as const), ...ds.map((l) => [l, true] as const)])
      this.luoi.get(l)?.traverse((o) => {
        if (!(o instanceof T.SkinnedMesh) || (o.material as T.Material).name === 'da' || !o.geometry.index) return;
        const g = o.geometry,
          kho = g.userData as { du?: T.BufferAttribute; gon?: T.BufferAttribute; gonMong?: T.BufferAttribute },
          cho = mong ? 'gonMong' : 'gon';
        if (!kho.du || !kho[cho]) {
          const w = g.getAttribute('skinWeight'),
            j = g.getAttribute('skinIndex'),
            // bèo ở vai trần may theo cả xương vai, nên hai bộ này bỏ thêm phần vai
            tran = /^ao_(be_vai|ren_trang)$/.test(l),
            vl = (o.material as T.Material).name,
            khop = !tran
              ? /^(arm|nua_vai|nua_khuyu|forearm|hand)_/
              : vl === 'ren'
                ? /^(chest|spine|(vai|arm|nua_vai|nua_khuyu|forearm|hand)_)/
                : /^(den_satin|kem_vien)$/.test(vl)
                  ? /^(chest|(vai|arm|nua_vai|nua_khuyu|forearm|hand)_)/
                  : /^(vai|arm|nua_vai|nua_khuyu|forearm|hand)_/,
            tay = new Set(o.skeleton.bones.map((b, i) => (khop.test(b.name) ? i : -1))),
            la = (v: number) => {
              let t = 0;
              for (let k = 0; k < 4; k++) if (tay.has(j.getComponent(v, k))) t += w.getComponent(v, k);
              // áo voan nhìn xuyên được nên chỉ bỏ phần bèo, giữ kín thân áo bên trong
              return t > (!tran ? 0.4 : !mong || /^(den_satin|kem_vien|ren)$/.test(vl) ? 0.25 : 0.75);
            },
            x = (kho.du ?? g.index)!,
            ra: number[] = [];
          for (let i = 0; i < x.count; i += 3) {
            const a = x.getX(i),
              b = x.getX(i + 1),
              c = x.getX(i + 2);
            if (!(la(a) || la(b) || la(c))) ra.push(a, b, c);
          }
          kho.du = x;
          kho[cho] = new T.Uint16BufferAttribute(ra, 1);
        }
        g.setIndex(gon ? kho[cho]! : kho.du);
      });
    this.dangGon = ds;
  }
  private ixDu: T.BufferAttribute | null = null;
  private ixGon: T.BufferAttribute | null = null;
  /** Váy suông ôm sát: bỏ phần đùi và gối của thân để bước đi không lòi da qua vải; cẳng chân và bàn chân giữ nguyên. */
  private giauDui(giau: boolean) {
    this.luoi.get('than')?.traverse((o) => {
      if (!(o instanceof T.SkinnedMesh) || (o.material as T.Material).name !== 'da') return;
      const g = o.geometry;
      if (!this.ixGon) {
        this.ixDu = g.index;
        const w = g.getAttribute('skinWeight'),
          j = g.getAttribute('skinIndex'),
          dui = new Set(o.skeleton.bones.map((b, i) => (/^(leg|nua_goi|nua_hong)_/.test(b.name) ? i : -1))),
          la = (v: number) => {
            let t = 0;
            for (let k = 0; k < 4; k++) if (dui.has(j.getComponent(v, k))) t += w.getComponent(v, k);
            return t > 0.45;
          },
          ra: number[] = [];
        const x = g.index!;
        for (let i = 0; i < x.count; i += 3) {
          const a = x.getX(i),
            b = x.getX(i + 1),
            c = x.getX(i + 2);
          if (!(la(a) || la(b) || la(c))) ra.push(a, b, c);
        }
        this.ixGon = new T.Uint16BufferAttribute(ra, 1);
      }
      g.setIndex(giau ? this.ixGon : this.ixDu);
    });
  }
  /** Nhuộm nhẹ vải váy cưới; váy trên giá và trên người dùng chung vật liệu. */
  private toCuoi(mau: string) {
    this.luoi.forEach((o, k) => {
      if (!/^(cuoi_|khan_gia)/.test(k)) return;
      o.traverse((x) => {
        if (!(x instanceof T.Mesh)) return;
        const m = x.material as T.MeshStandardMaterial,
          g = this.mauGoc.get(m);
        if (g && m.name !== 'da' && !/vang|gia_vai/.test(m.name)) m.color.copy(g).multiply(new T.Color(mau));
      });
    });
  }
  /** Chân váy suông bó gối: chỉ đi, không chạy. */
  get diNhe() {
    return this.nac.vay.id === 'vay-cuoi' && this.nac.cuoi?.chan === 'cuoi_chan_suong';
  }
  coLuoi(ten: string) {
    return this.luoi.has(ten);
  }
  /** Bản đứng yên của các lưới có tên khớp, dùng chung hình và vật liệu với bản mặc trên người. */
  phanTinh(ten: RegExp): [string, T.Object3D][] {
    const r: [string, T.Object3D][] = [];
    this.luoi.forEach((o, k) => {
      if (!ten.test(k)) return;
      const g = new T.Group();
      o.traverse((x) => {
        if (!(x instanceof T.SkinnedMesh) || !x.userData.tinh || (x.material as T.Material).name === 'da') return;
        const m = new T.Mesh(x.geometry, x.material);
        m.matrixAutoUpdate = false;
        m.matrix.copy(x.userData.tinh as T.Matrix4);
        m.castShadow = m.receiveShadow = true;
        m.frustumCulled = false;
        g.add(m);
      });
      r.push([k, g]);
    });
    return r;
  }
  /** Mở mắt thì hiện lông mi, nhắm hoặc cười thì hiện nắp mắt. */
  private doiMi() {
    const mo = this.matSan || (this.vatMat.map !== this.mat.nham && this.vatMat.map !== this.mat.cuoi),
      a = this.luoi.get('mi_mo'),
      b = this.luoi.get('mi_nham');
    if (a) a.visible = mo;
    if (b) b.visible = !mo;
  }
  cuoi(giay = 2) {
    this.vui = giay;
  }
  /** Giữ mắt mở trong hơn một giây, để ảnh chụp không dính lúc chớp mắt. */
  moMat() {
    this.chop = Math.max(this.chop, 1.2);
  }
  /** Làm một động tác trong vài giây rồi trở về bình thường. 0 là giữ tới khi gọi thoi(). */
  private _tay = new T.Vector3();
  tay(ten: string) {
    return this.xuong.get(ten)?.getWorldPosition(this._tay) ?? null;
  }
  dien(ten: string, giay = 0) {
    this.dong.dien(ten, giay);
  }
  thoi() {
    this.dong.thoi();
  }
  /** Đoạn động tác gốc, để người khác cùng bộ xương mượn. */
  doanPhim(ten: string) {
    return this.dong.doan(ten);
  }

  cap(dt: number, n: NhipDi) {
    this.dong.cap(dt, n);
    // chớp mắt không đều, thỉnh thoảng chớp hai cái liền
    this.vui = Math.max(0, this.vui - dt);
    this.chop -= dt;
    if (this.chop < -this.daiChop) {
      this.chop = Math.random() < 0.17 ? 0.13 : 1.5 + Math.random() * Math.random() * 6;
      this.daiChop = 0.09 + Math.random() * 0.05;
    }
    const m = this.vui > 0 ? this.mat.cuoi : this.chop < 0 ? this.mat.nham : this.mat.mo;
    if (this.vatMat.map !== m) {
      this.vatMat.map = m;
      this.doiMi();
    }
  }
}
const _v = new T.Vector3();
