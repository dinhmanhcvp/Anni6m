// Gộp đồ đứng yên trong từng phòng thành vài lưới để đỡ lượt vẽ; bóng đổ của nhân vật dùng một lưới thô.
// Lưới gốc vẫn còn đó (chạm, kéo, đổi màu như cũ), chỉ nghỉ vẽ bằng cách đổi lớp. Món nào đổi thì cả lô về lưới gốc ngay, đứng yên một lúc rồi mới gộp lại.
import * as T from 'three';
import { LOP_BONG, LOP_GUONG, rut } from './nhe';
import { chuanKhuc, khucTu, type Khuc, type LocNhin } from './loc-nhin';
import type { ViecNen } from './viec-nen';

/** Lớp của lưới gốc đang nghỉ: máy quay không thấy nhưng tia chạm vẫn thấy. */
export const LOP_NGHI = 6;
const BIT_BONG = 1 << LOP_BONG,
  BIT_VE = 1 | (1 << LOP_GUONG),
  BIT_NGHI = 1 << LOP_NGHI;
/** Phần cử động trong một món: đĩa hát, kim, nốt nhạc, nến, lửa, cánh tủ, rèm. */
const DONG = new Set(['dia-hat', 'can-kim', 'not-nhac', 'ngon-nen', 'lua', 'canh_trai', 'tu_ao_may_cua_trai', 'tu_ao_man_cua_trai', 'don', 'dai-anh', 'rem-cua']);
const vlBong = new T.MeshBasicMaterial({ color: '#000000' }),
  vlBongXuong = new T.MeshBasicMaterial({ color: '#000000' }),
  sauXuong = new T.MeshDepthMaterial(),
  v = new T.Vector3(),
  n3 = new T.Matrix3();

type Khoi = { p: Float32Array; n: Float32Array; u: Float32Array | null; c: Float32Array | null; i: Uint32Array; g?: T.Object3D };
const mang = (a: T.BufferAttribute | T.InterleavedBufferAttribute, k: number) => {
  // mảng số thực liền nhau thì chép thẳng
  if (a instanceof T.BufferAttribute && a.itemSize === k && a.array instanceof Float32Array) return a.array.slice(0, a.count * k);
  const r = new Float32Array(a.count * k);
  for (let i = 0; i < a.count; i++) for (let j = 0; j < k; j++) r[i * k + j] = a.getComponent(i, j);
  return r;
};
/** Chép một lưới ra toạ độ chung của cảnh. */
function chep(g: T.BufferGeometry, m: T.Matrix4): Khoi {
  const p = mang(g.getAttribute('position'), 3),
    n = mang(g.getAttribute('normal'), 3),
    gu = g.getAttribute('uv'),
    gc = g.getAttribute('color'),
    sl = p.length / 3;
  n3.getNormalMatrix(m);
  const e = m.elements,
    f = n3.elements;
  for (let i = 0; i < p.length; i += 3) {
    const x = p[i],
      y = p[i + 1],
      z = p[i + 2],
      a = n[i],
      b = n[i + 1],
      c = n[i + 2];
    p[i] = e[0] * x + e[4] * y + e[8] * z + e[12];
    p[i + 1] = e[1] * x + e[5] * y + e[9] * z + e[13];
    p[i + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
    const q = f[0] * a + f[3] * b + f[6] * c,
      r = f[1] * a + f[4] * b + f[7] * c,
      s = f[2] * a + f[5] * b + f[8] * c,
      l = Math.sqrt(q * q + r * r + s * s) || 1;
    n[i] = q / l;
    n[i + 1] = r / l;
    n[i + 2] = s / l;
  }
  const ix = new Uint32Array(g.index ? g.index.count : sl),
    ic = g.index?.array;
  for (let i = 0; i < ix.length; i++) ix[i] = ic ? ic[i] : i;
  if (m.determinant() < 0)
    for (let i = 0; i < ix.length; i += 3) {
      const t = ix[i + 1];
      ix[i + 1] = ix[i + 2];
      ix[i + 2] = t;
    }
  return { p, n, u: gu ? mang(gu, 2) : null, c: gc ? mang(gc, gc.itemSize) : null, i: ix };
}
function noi(ds: Khoi[], cc: number): T.BufferGeometry {
  let sl = 0,
    si = 0;
  for (const k of ds) {
    sl += k.p.length / 3;
    si += k.i.length;
  }
  const g = new T.BufferGeometry(),
    p = new Float32Array(sl * 3),
    n = new Float32Array(sl * 3),
    u = ds[0].u && new Float32Array(sl * 2),
    c = ds[0].c && new Float32Array(sl * cc),
    ix = sl > 65535 ? new Uint32Array(si) : new Uint16Array(si);
  let a = 0,
    b = 0;
  const kh: Khuc[] = [];
  for (const k of ds) {
    p.set(k.p, a * 3);
    n.set(k.n, a * 3);
    if (u && k.u) u.set(k.u, a * 2);
    if (c && k.c) c.set(k.c, a * cc);
    for (let i = 0; i < k.i.length; i++) ix[b + i] = k.i[i] + a;
    // mỗi món một khúc, để lọc món ngoài khung hình
    kh.push({ ...khucTu(p, ix, b, k.i.length), g: k.g });
    a += k.p.length / 3;
    b += k.i.length;
  }
  g.setAttribute('position', new T.BufferAttribute(p, 3));
  g.setAttribute('normal', new T.BufferAttribute(n, 3));
  if (u) g.setAttribute('uv', new T.BufferAttribute(u, 2));
  if (c) g.setAttribute('color', new T.BufferAttribute(c, cc));
  g.setIndex(new T.BufferAttribute(ix, 1));
  g.computeBoundingBox();
  g.computeBoundingSphere();
  chuanKhuc(g, kh);
  return g;
}
const soTG = (g: T.BufferGeometry) => (g.index ? g.index.count : g.getAttribute('position').count) / 3;

/** Gom phần đổ bóng của một lưới (kể cả lưới có xương đang đứng yên) vào một đống đỉnh thô. */
function themBong(m: T.Mesh, o: number, p: number[], ix: number[]) {
  m.updateWorldMatrix(true, false);
  let g = m.geometry as T.BufferGeometry;
  if (m instanceof T.SkinnedMesh) {
    const a = g.getAttribute('position'),
      r = new Float32Array(a.count * 3);
    for (let i = 0; i < a.count; i++) m.applyBoneTransform(i, v.fromBufferAttribute(a, i)).toArray(r, i * 3);
    const q = new T.BufferGeometry();
    q.setAttribute('position', new T.BufferAttribute(r, 3));
    q.setIndex(g.index);
    g = q;
  }
  let r = rut(g, o, false, m.matrixWorld);
  // món mảnh (vòng đèn, chân ghế) mà gộp thô quá thì mất bóng: làm lại mịn hơn
  if (soTG(r) < soTG(g) * 0.35 && soTG(g) < 9000) r = rut(g, Math.min(o, 0.024), false, m.matrixWorld);
  const a = p.length / 3,
    q = r.getAttribute('position').array,
    l = r.index!.array,
    lat = m.matrixWorld.determinant() < 0,
    hai = ([m.material].flat()[0] as T.Material).side === T.DoubleSide && m.name !== 'la';
  for (let i = 0; i < q.length; i++) p.push(q[i]);
  for (let i = 0; i < l.length; i += 3) {
    const [b, c, d] = [l[i] + a, l[i + (lat ? 2 : 1)] + a, l[i + (lat ? 1 : 2)] + a];
    ix.push(b, c, d);
    if (hai) ix.push(b, d, c);
  }
}

const khoGiong = new WeakMap<T.Material, string>();
/** Chất liệu chỉ khác nhau một chút độ nhám thì coi là một, để một món nhỏ khỏi tốn tám lượt vẽ. */
function giong(m: T.Material): string {
  let k = khoGiong.get(m);
  if (k) return k;
  k = m.uuid;
  const p = m as T.MeshPhysicalMaterial;
  if (
    p.isMeshPhysicalMaterial &&
    !p.transparent &&
    !p.alphaTest &&
    !(p.emissiveIntensity && p.emissive.getHex()) &&
    !p.normalMap &&
    !p.bumpMap &&
    !p.roughnessMap &&
    !p.metalnessMap &&
    !p.aoMap &&
    !p.lightMap &&
    !p.clearcoat &&
    !p.sheen &&
    !p.transmission
  )
    k = [p.vertexColors, p.map?.uuid, p.color.getHex(), p.side, Math.round(p.roughness * 7), Math.round(p.metalness * 10), p.envMapIntensity, p.flatShading, p.customProgramCacheKey()].join();
  khoGiong.set(m, k);
  return k;
}

interface Lo {
  goc: T.Object3D[];
  bam: number;
  yen: number;
  /** 0 chưa gộp, 1 đang gộp, 2 đã gộp. */
  tt: number;
  dot: number;
  nghi: { m: T.Mesh; bit: number }[];
  ve: { m: T.Mesh; cao: T.BufferGeometry; thap: T.BufferGeometry }[];
  bong: T.Mesh | null;
  hop: T.Box3;
  xa: boolean;
  bat: boolean;
  con: boolean;
  /** Từng gốc tắt bật riêng (mảng tường). */
  rieng: boolean;
}
export class GopTinh {
  readonly nhom = new T.Group();
  private lo = new Map<string, Lo>();
  private ds: Lo[] = [];
  private i = 0;
  private dangLam = false;
  private tatTruoc = false;
  constructor(
    private nen: ViecNen,
    private ham: (g: T.Object3D, gap: boolean) => void,
    /** Kê mọi món đứng yên: gọi `them` cho từng gốc với tên lô của nó. */
    private ke: (them: (g: T.Object3D, khoa: string, rieng?: boolean) => void) => void,
    private loc: LocNhin,
  ) {
    this.nhom.name = 'gop';
    this.nhom.matrixAutoUpdate = false;
  }
  private them = (g: T.Object3D, k: string, rieng = false) => {
    let l = this.lo.get(k);
    if (!l) {
      l = { goc: [], bam: 0, yen: 0, tt: 0, dot: 0, nghi: [], ve: [], bong: null, hop: new T.Box3(), xa: false, bat: false, con: true, rieng };
      this.lo.set(k, l);
      this.ds.push(l);
    }
    if (!l.con) {
      l.con = true;
      l.goc.length = 0;
    }
    l.goc.push(g);
  };
  private h = 0;
  /** Dấu của một lô: lưới, chất liệu, chỗ đứng. Đổi gì thì dấu đổi. */
  private bamNut(o: T.Object3D) {
    if (DONG.has(o.name) || (o as T.Light).isLight) return;
    let h = this.h;
    h = Math.imul(h ^ (o.visible ? 1 : 2), 16777619);
    const m = o as T.Mesh;
    if (m.isMesh) {
      const e = o.matrixWorld.elements;
      // lưới gần xa của tường thay nhau theo chỗ đứng, không phải tường đổi; sơn lại thì bản màu đổi
      h = Math.imul(h ^ (m.userData.cao ? 7 : m.geometry.id), 16777619);
      h = Math.imul(h ^ (((m.userData.cao ?? m.geometry) as T.BufferGeometry).getAttribute('color') as T.BufferAttribute | undefined)?.version! | 0, 16777619);
      h = Math.imul(h ^ (Array.isArray(m.material) ? m.material[0].id : m.material.id), 16777619);
      for (let k = 0; k < 15; k++) h = Math.imul(h ^ Math.round(e[k] * 4096), 16777619);
    }
    this.h = h;
    if (o.visible) for (let k = 0; k < o.children.length; k++) this.bamNut(o.children[k]);
  }
  private bam(l: Lo) {
    this.h = 2166136261;
    for (const g of l.goc) {
      // gốc ẩn hiện theo phòng, không phải vì món đổi
      this.h = Math.imul(this.h ^ g.id, 16777619);
      const e = g.matrixWorld.elements;
      for (let k = 0; k < 15; k++) this.h = Math.imul(this.h ^ Math.round(e[k] * 4096), 16777619);
      for (let k = 0; k < g.children.length; k++) this.bamNut(g.children[k]);
    }
    return this.h;
  }
  private bo(l: Lo) {
    this.tra(l);
    for (const q of l.ve) {
      this.nhom.remove(q.m);
      this.loc.boLuoi(q.m);
      q.cao.dispose();
      if (q.thap !== q.cao) q.thap.dispose();
    }
    if (l.bong) {
      this.nhom.remove(l.bong);
      this.loc.boLuoi(l.bong);
      l.bong.geometry.dispose();
    }
    l.ve = [];
    l.nghi = [];
    l.bong = null;
    l.tt = 0;
    l.dot++;
    l.yen = 0;
  }
  /** Trả việc vẽ về lưới gốc. */
  private tra(l: Lo) {
    if (!l.bat) return;
    l.bat = false;
    for (const q of l.nghi) q.m.layers.mask = (q.m.layers.mask | q.bit) & ~BIT_NGHI;
    for (const q of l.ve) q.m.visible = false;
    if (l.bong) l.bong.visible = false;
  }
  private nhan(l: Lo) {
    if (l.bat) return;
    l.bat = true;
    for (const q of l.nghi) q.m.layers.mask = (q.m.layers.mask & ~q.bit) | BIT_NGHI;
  }
  /** Làm dần từng lưới, mỗi khung chừng 2,5 ms. Trả lời sai khi lô đã đổi giữa chừng. */
  private async dan(ds: T.Mesh[], gap: boolean, f: (m: T.Mesh) => void, con: () => boolean) {
    for (let i = 0; i < ds.length; ) {
      await this.nen.viec(() => {
        const t = performance.now();
        do f(ds[i++]);
        while (i < ds.length && performance.now() - t < 2.5);
      }, gap);
      if (!con()) return false;
    }
    return true;
  }
  /** `gap`: phòng đang đứng, chen lên trước các việc nền khác. */
  private async gop(l: Lo, gap: boolean) {
    const dot = l.dot,
      nen = this.nen,
      ve = new Map<string, T.Mesh[]>(),
      bong: T.Mesh[] = [];
    l.tt = 1;
    this.dangLam = true;
    const di = (o: T.Object3D) => {
      if (DONG.has(o.name)) return;
      const m = o as T.Mesh;
      if (m.isMesh && !(m as unknown as T.InstancedMesh).isInstancedMesh && !Array.isArray(m.material) && !(m as unknown as { isReflector?: boolean }).isReflector) {
        const g = (m.userData.cao ?? m.geometry) as T.BufferGeometry,
          mk = m.layers.mask;
        nha.set(m, goc);
        if (mk & BIT_BONG && (m.castShadow || m.userData.cs) && !m.material.alphaTest && !m.customDistanceMaterial) bong.push(m);
        if (mk & BIT_VE && !(m as T.SkinnedMesh).isSkinnedMesh && g.getAttribute('normal') && !Object.keys(g.morphAttributes).length) {
          const c = g.getAttribute('color'),
            la = Object.keys(g.attributes).some((t) => !/^(position|normal|uv|color)$/.test(t));
          if (!la) {
            const k = `${giong(m.material)}${m.receiveShadow ? 1 : 0}${m.renderOrder},${mk & BIT_VE},${g.getAttribute('uv') ? 'u' : ''}${c ? c.itemSize : 0}`,
              x = ve.get(k);
            if (x) x.push(m);
            else ve.set(k, [m]);
          }
        }
      }
      for (const c of o.children) if (c.visible) di(c);
    };
    let goc: T.Object3D = l.goc[0];
    const nha = new Map<T.Mesh, T.Object3D>();
    for (const g of l.goc) di((goc = g));
    const con = () => l.dot === dot,
      ra: Lo['ve'] = [],
      nghi = new Map<T.Mesh, number>();
    let sBong: T.Mesh | null = null;
    try {
      // lô quá lớn thì cắt ra, để không lần nào phải gửi một tệp đỉnh vài MB lên máy vẽ
      const nhom: T.Mesh[][] = [];
      for (const ds of ve.values()) {
        let x: T.Mesh[] = [],
          sl = 0;
        for (const m of ds) {
          const n = ((m.userData.cao ?? m.geometry) as T.BufferGeometry).getAttribute('position').count;
          if (sl + n > 24000 && x.length) {
            nhom.push(x);
            x = [];
            sl = 0;
          }
          x.push(m);
          sl += n;
        }
        nhom.push(x);
      }
      for (const ds of nhom) {
        if (ds.length < 2) continue;
        const a: Khoi[] = [],
          b: Khoi[] = [];
        let cc = 3;
        const du = await this.dan(
          ds,
          gap,
          (m) => {
            const g = (m.userData.cao ?? m.geometry) as T.BufferGeometry,
              rg = l.rieng ? nha.get(m) : undefined;
            cc = g.getAttribute('color')?.itemSize ?? 3;
            m.updateWorldMatrix(true, false); // món đang ẩn có thể chưa được tính lại chỗ
            const k = chep(g, m.matrixWorld);
            k.g = rg;
            a.push(k);
            nghi.set(m, (nghi.get(m) ?? 0) | (m.layers.mask & BIT_VE));
            const s = m.matrixWorld.getMaxScaleOnAxis();
            if (!l.rieng && soTG(g) > 300) {
              const t = rut(g, 0.02 / s, true);
              if (soTG(t) < soTG(g) * 0.8) {
                b.push(chep(t, m.matrixWorld));
                return;
              }
            }
            b.push(k);
          },
          con,
        );
        if (!du) return;
        await nen.viec(() => {
          const cao = noi(a, cc),
            thap = b.some((k, i) => k !== a[i]) ? noi(b, cc) : cao,
            q = ds[0],
            x = new T.Mesh(cao, q.material);
          x.receiveShadow = q.receiveShadow;
          x.renderOrder = q.renderOrder;
          x.layers.mask = q.layers.mask & BIT_VE;
          x.raycast = () => {};
          ra.push({ m: x, cao, thap });
        }, gap);
      }
      if (bong.length > 1) {
        const p: number[] = [],
          ix: number[] = [],
          kh: Khuc[] = [];
        const du = await this.dan(
          bong,
          gap,
          (m) => {
            const a = ix.length;
            themBong(m, l.rieng ? 0.01 : 0.045, p, ix);
            kh.push({ a, n: ix.length - a, x: 0, y: 0, z: 0, r: 99, g: nha.get(m) });
            nghi.set(m, (nghi.get(m) ?? 0) | BIT_BONG);
          },
          con,
        );
        if (!du) return;
        if (ix.length)
          await nen.viec(() => {
            const g = new T.BufferGeometry();
            g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
            g.setIndex(p.length / 3 > 65535 ? new T.Uint32BufferAttribute(ix, 1) : new T.Uint16BufferAttribute(ix, 1));
            g.computeBoundingSphere();
            if (l.rieng) chuanKhuc(g, kh);
            sBong = new T.Mesh(g, vlBong);
            sBong.name = 'bong-tho';
            sBong.castShadow = true;
            sBong.layers.set(LOP_BONG);
            sBong.raycast = () => {};
          }, gap);
      }
      if (!con()) return;
      const t = new T.Group();
      for (const q of ra) {
        q.m.visible = false;
        t.add(q.m);
        if (q.thap !== q.cao) t.add(new T.Mesh(q.thap, q.m.material));
      }
      // đưa lên máy vẽ trước, rải ra nhiều khung, rồi mới đổi
      this.nhom.add(t);
      // chen đầu hàng thì vào sau đứng trước, nên mốc đợi phải xếp trước phần hâm
      const xong = gap ? nen.viec(() => {}, true) : null;
      this.ham(t, gap);
      await (xong ?? nen.viec(() => {}));
      this.nhom.remove(t);
      if (!con()) return;
      l.ve = ra;
      l.bong = sBong;
      l.nghi = [...nghi].map(([m, bit]) => ({ m, bit }));
      l.hop.makeEmpty();
      for (const q of ra) {
        this.nhom.add(q.m);
        // đồ soi được trong gương thì giữ đủ, vì gương nhìn về hướng khác
        if (!(q.m.layers.mask & (1 << LOP_GUONG))) this.loc.themLuoi(q.m, l.rieng);
        l.hop.union(q.cao.boundingBox!);
      }
      if (sBong) {
        this.nhom.add(sBong);
        if (l.rieng) this.loc.themLuoi(sBong, true);
      }
      this.nhom.updateMatrixWorld(true);
      l.tt = 2;
    } finally {
      if (l.tt === 1 && con()) l.tt = 0;
      this.dangLam = false;
    }
  }
  /** Gọi mỗi khung sau khi đã định món nào hiện. `tat`: đang bày đồ hay ngắm gần, vẽ lưới gốc. */
  cap(dem: number, x: number, y: number, z: number, tat: boolean) {
    // vừa bày xong: soát lại mọi lô ngay, đừng để cách bày cũ hiện lại một thoáng
    const vuaXong = this.tatTruoc && !tat;
    this.tatTruoc = tat;
    if (dem % 12 === 0 || vuaXong) {
      for (const l of this.ds) l.con = false;
      this.ke(this.them);
      for (const l of this.ds) if (!l.con && l.goc.length) {
          l.goc.length = 0;
          this.bo(l);
        }
    }
    // mỗi khung soát ba lô
    for (let k = 0, n = vuaXong ? this.ds.length : Math.min(3, this.ds.length); k < n; k++) {
      const l = this.ds[(this.i = (this.i + 1) % this.ds.length)];
      if (!l.goc.length) continue;
      const b = this.bam(l);
      if (b !== l.bam) {
        l.bam = b;
        if (l.tt) this.bo(l);
        l.yen = 0;
      } else l.yen++;
    }
    const vang = this.nen.con < 6;
    if (dem % 4 === 0 && dem > 60 && !tat && !this.dangLam && (vang || dem > 240)) {
      // lô ở gần chỗ đứng và đang hiện thì gộp trước
      let r: Lo | null = null,
        gan = !vang ? 6 : dem > 1200 ? 1e9 : 30;
      for (const l of this.ds) {
        if (l.tt || l.yen < 3 || !l.goc.length) continue;
        const g = l.goc[0],
          d = Math.hypot(g.matrixWorld.elements[12] - x, g.matrixWorld.elements[14] - z) + (g.visible ? 0 : 30);
        if (d < gan) {
          gan = d;
          r = l;
        }
      }
      if (r) {
        r.goc = [...r.goc];
        r.yen = -8;
        void this.gop(r, gan < 6).catch(() => {});
      }
    }
    for (const l of this.ds) {
      if (l.tt !== 2) continue;
      if (tat) {
        this.tra(l);
        continue;
      }
      let hien = false,
        bong = false;
      for (const g of l.goc) if (g.visible && g.parent?.visible && g.parent.parent?.visible !== false) hien = true;
      for (const q of l.nghi)
        if (q.bit & BIT_BONG) {
          bong = q.m.castShadow;
          break;
        }
      this.nhan(l);
      const h = l.hop,
        d = Math.max(h.min.x - x, x - h.max.x, h.min.z - z, z - h.max.z, y < h.min.y - 2.4 || y > h.max.y + 0.6 ? 9 : 0);
      l.xa = d > (l.xa ? 0.9 : 1.3);
      for (const q of l.ve) {
        q.m.visible = hien;
        q.m.geometry = l.xa ? q.thap : q.cao;
      }
      if (l.bong) {
        l.bong.visible = hien;
        l.bong.castShadow = bong;
      }
    }
  }
}

/** Bóng nắng của nhân vật: gom mọi mảnh đang mặc thành một lưới thô cùng bộ xương, thay cho vẽ lại cả người lần nữa. */
export class BongNguoi {
  private luoi: T.SkinnedMesh | null = null;
  private bam = 0;
  private yen = 0;
  private nghi: T.SkinnedMesh[] = [];
  private lam = false;
  constructor(
    private goc: T.Object3D,
    private nen: ViecNen,
    private o = 0.024,
  ) {}
  private ds: T.SkinnedMesh[] = [];
  /** Hai đôi mi thay nhau mỗi lần chớp mắt: không cho chúng đổ bóng, nếu không thì cứ chớp mắt là gom lại bóng cả người và khựng một nhịp. */
  private tim(o: T.Object3D) {
    const m = o as T.SkinnedMesh;
    if (/^mi_/.test(o.name)) {
      o.traverse((x) => x.layers.disable(LOP_BONG));
      return;
    }
    if (m.isSkinnedMesh && m !== this.luoi && m.castShadow && (m.layers.mask & BIT_BONG || this.nghi.includes(m)) && !([m.material].flat()[0] as T.Material).alphaTest) this.ds.push(m);
    for (let k = 0; k < o.children.length; k++) if (o.children[k].visible) this.tim(o.children[k]);
  }
  private tra() {
    for (const m of this.nghi) m.layers.enable(LOP_BONG);
    this.nghi = [];
    if (this.luoi) {
      this.luoi.removeFromParent();
      this.luoi.geometry.dispose();
      this.luoi.skeleton.dispose();
      this.luoi = null;
    }
  }
  /** `gan`: máy đang soi gần thì dùng lưới đẹp để bóng trên mặt thật mịn. */
  cap(dem: number, gan: boolean) {
    if (dem % 6 === 0) {
      this.ds.length = 0;
      this.tim(this.goc);
      let h = gan ? 1 : 2;
      for (const m of this.ds) h = Math.imul(h ^ m.geometry.id, 16777619) ^ m.skeleton.bones.length;
      if (h !== this.bam) {
        this.bam = h;
        this.yen = 0;
        this.tra();
      } else if (!this.luoi && !gan && !this.lam && ++this.yen > 5 && this.ds.length > 1 && this.nen.con < 6) void this.gom([...this.ds], h);
    }
  }
  private async gom(tat: T.SkinnedMesh[], h: number) {
    this.lam = true;
    try {
      // xương của mọi mảnh gom thành một bộ chung, mỗi cặp xương và tư thế gốc chỉ giữ một lần
      const ds = tat,
        xuong: T.Bone[] = [],
        nguoc: T.Matrix4[] = [],
        dich = (m: T.SkinnedMesh) =>
          m.skeleton.bones.map((x, i) => {
            const e = m.skeleton.boneInverses[i].elements;
            for (let j = 0; j < xuong.length; j++) if (xuong[j] === x && nguoc[j].elements.every((c, k) => Math.abs(c - e[k]) < 1e-5)) return j;
            xuong.push(x);
            return nguoc.push(m.skeleton.boneInverses[i].clone()) - 1;
          }),
        p: number[] = [],
        si: number[] = [],
        sw: number[] = [],
        ix: number[] = [];
      for (const m of ds) {
        await this.nen.viec(() => {
          const bo = dich(m),
            // cỡ thật của mảnh sau khi qua xương
            s = new T.Matrix4().multiplyMatrices(m.skeleton.bones[0].matrixWorld, m.skeleton.boneInverses[0]).multiply(m.bindMatrix).getMaxScaleOnAxis(),
            g = m.geometry as T.BufferGeometry,
            q = new T.BufferGeometry();
          for (const t of ['position', 'skinIndex', 'skinWeight']) q.setAttribute(t, g.getAttribute(t));
          q.setAttribute('normal', g.getAttribute('normal'));
          q.setIndex(g.index);
          const hai = ([m.material].flat()[0] as T.Material).side === T.DoubleSide,
            r = rut(q, this.o / s, false),
            goc2 = r.getAttribute('position'),
            a = p.length / 3,
            // trọng số xương lấy từ đỉnh đầu tiên trong cùng ô
            gi = g.getAttribute('skinIndex'),
            gw = g.getAttribute('skinWeight'),
            kho = r.userData.goc as number[];
          for (let i = 0; i < goc2.count; i++) {
            const j = kho[i];
            v.fromBufferAttribute(goc2, i).applyMatrix4(m.bindMatrix);
            p.push(v.x, v.y, v.z);
            for (let k = 0; k < 4; k++) {
              si.push(bo[gi.getComponent(j, k)]);
              sw.push(gw.getComponent(j, k));
            }
          }
          const l = r.index!.array;
          for (let i = 0; i < l.length; i += 3) {
            ix.push(l[i] + a, l[i + 1] + a, l[i + 2] + a);
            if (hai) ix.push(l[i] + a, l[i + 2] + a, l[i + 1] + a);
          }
        });
        if (this.bam !== h) return;
      }
      await this.nen.viec(() => {
        if (this.bam !== h) return;
        const g = new T.BufferGeometry();
        g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
        g.setAttribute('skinIndex', new T.Uint16BufferAttribute(si, 4));
        g.setAttribute('skinWeight', new T.Float32BufferAttribute(sw, 4));
        g.setIndex(p.length / 3 > 65535 ? new T.Uint32BufferAttribute(ix, 1) : new T.Uint16BufferAttribute(ix, 1));
        const s = new T.SkinnedMesh(g, vlBongXuong);
        s.name = 'bong-tho';
        s.castShadow = true;
        s.frustumCulled = false;
        s.customDepthMaterial = sauXuong;
        s.layers.set(LOP_BONG);
        s.raycast = () => {};
        ds[0].parent!.add(s);
        s.position.copy(ds[0].position);
        s.quaternion.copy(ds[0].quaternion);
        s.scale.copy(ds[0].scale);
        s.updateMatrixWorld(true);
        s.bind(new T.Skeleton(xuong, nguoc), new T.Matrix4());
        this.luoi = s;
        this.nghi = ds;
        for (const m of ds) m.layers.disable(LOP_BONG);
      });
    } finally {
      this.lam = false;
    }
  }
}
