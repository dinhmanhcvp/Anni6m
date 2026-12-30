// Trang sức hoa pha lê: năm món, ba màu, gắn thẳng vào xương; và ba bộ trang điểm bày trên bàn trang điểm.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { mauPhaLe, type MonMac3 } from '../du-lieu/tu-do-3d';
import type { NguoiMac } from '../luu';
import { LOP_BONG, LOP_GUONG } from './nhe';

/** Mỗi mặt cắt lóe sáng khi hướng phản chiếu lướt qua vài ngọn đèn tưởng tượng, nên đá lấp lánh nhẹ lúc xoay người. */
function lapLanh(m: T.MeshStandardMaterial) {
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      '#include <opaque_fragment>',
      `{ vec3 rP = reflect(-normalize(vViewPosition), normal); float gP = 0.; gP = max(gP, dot(rP, vec3(.33, .80, .50))); gP = max(gP, dot(rP, vec3(-.62, .45, .64))); gP = max(gP, dot(rP, vec3(.74, .10, .66))); gP = max(gP, dot(rP, vec3(-.20, -.45, .87))); gP = max(gP, dot(rP, vec3(-.85, -.1, .52)));
 float lP = dot(outgoingLight, vec3(.3, .55, .15)); outgoingLight = max(vec3(0.), mix(vec3(lP), outgoingLight, 1.75)) * .82; outgoingLight += diffuseColor.rgb * diffuseColor.rgb * .2 + vec3(1., .97, .95) * smoothstep(.93, .995, gP) * .75; }
#include <opaque_fragment>`,
    );
  };
  m.customProgramCacheKey = () => 'pha-le';
}
const may = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder),
  kho = new Map<string, Promise<T.Group>>();
function nap(tep: string): Promise<T.Group> {
  let p = kho.get(tep);
  if (p) return p;
  p = may.loadAsync(`./mo-hinh/${tep}.glb`).then((g) => {
    g.scene.updateMatrixWorld(true);
    g.scene.traverse((o) => {
      if (!(o instanceof T.Mesh)) return;
      const m = o.material as T.MeshStandardMaterial;
      if (m.name === 'pha_le') lapLanh(m);
      if (m.name === 'kim_loai') {
        m.metalness = 0.55;
        m.roughness = 0.3;
      }
    });
    return g.scene;
  });
  kho.set(tep, p);
  p.catch(() => kho.delete(tep));
  return p;
}
export const napBoTrangDiem = (k: string) => nap('trang-diem/bo_' + k);

const XUONG: Record<string, string> = { vong_co: 'chest', hoa_tai: 'head', vong_tay: 'forearm_L', cai_toc: 'head', nhan: 'hand_L' };
export class TrangSuc {
  private bo = new Map<string, Map<string, T.Object3D>>();
  private dang: NguoiMac | null = null;
  private ngoc: T.Object3D[] = [];
  /** `nghi` là ma trận nghịch đảo của xương ở dáng gốc, so với nhân vật. */
  constructor(
    private xuong: Map<string, T.Object3D>,
    private nghi: Map<string, T.Matrix4>,
    dau: T.Object3D | undefined,
    private than: T.Mesh | null,
  ) {
    dau?.traverse((o) => {
      if (o instanceof T.Mesh && (o.material as T.Material).name === 'ngoc_trai') this.ngoc.push(o);
    });
  }
  static mauCua(mau: string) {
    return (mauPhaLe.find((m) => m.mau === mau) ?? mauPhaLe[0]).k;
  }
  co(mau: string) {
    return this.bo.has(TrangSuc.mauCua(mau));
  }
  /** Nạp một màu rồi gắn cả năm món vào xương, ẩn sẵn. */
  async nap(mau: string): Promise<void> {
    const k = TrangSuc.mauCua(mau);
    if (this.bo.has(k)) return;
    const g = await nap('trang-suc/hoa_pha_le_' + k);
    if (this.bo.has(k)) return;
    const b = new Map<string, T.Object3D>();
    this.bo.set(k, b);
    for (const n of [...g.children]) {
      const ten = n.name.replace(/[._]?\d+$/, ''),
        x = this.xuong.get(XUONG[ten]),
        q = this.nghi.get(XUONG[ten]);
      if (!x || !q) continue;
      const h = new T.Group();
      h.name = 'pha-le';
      h.matrixAutoUpdate = false;
      h.matrix.copy(q);
      h.userData.nut = n.clone(true);
      h.add(n);
      if (ten === 'nhan') DAT_NHAN(n);
      if (ten === 'vong_co') this.omVai(n);
      n.traverse((o) => {
        o.layers.enable(LOP_GUONG);
        if (o instanceof T.Mesh) {
          o.receiveShadow = false;
          if (ten === 'cai_toc') {
            o.castShadow = true;
            o.layers.enable(LOP_BONG);
          }
        }
      });
      h.visible = false;
      x.add(h);
      b.set(ten, h);
    }
    if (this.dang) this.thay(this.dang);
  }
  /** Dây vòng cổ thả xuống nằm sát vai thay vì lơ lửng, tính trên thân ở dáng gốc. */
  private omVai(n: T.Object3D) {
    const than = this.than;
    if (!than) return;
    const tia = new T.Raycaster(),
      v = new T.Vector3(),
      N = 72,
      ds: { o: T.Mesh; m: T.Matrix4 }[] = [],
      tong = new Float32Array(N * 4);
    const goc = (x: number, z: number) => ((Math.atan2(x, z) / (Math.PI * 2) + 1) % 1) * N;
    n.traverse((o) => {
      if (!(o instanceof T.Mesh)) return;
      const m = new T.Matrix4();
      for (let k: T.Object3D | null = o; k; k = k === n ? null : k.parent) {
        k.updateMatrix();
        m.premultiply(k.matrix);
      }
      ds.push({ o, m });
    });
    // tâm dây ở từng góc quanh cổ, độ hở tới vai ngay bên dưới, rồi làm mượt theo vòng để dây không gãy
    for (const { o, m } of ds) {
      const a = o.geometry.getAttribute('position');
      for (let i = 0; i < a.count; i++) {
        v.fromBufferAttribute(a, i).applyMatrix4(m);
        const k = (Math.floor(goc(v.x, v.z)) % N) * 4;
        tong[k] += v.x;
        tong[k + 1] += v.y;
        tong[k + 2] += v.z;
        tong[k + 3]++;
      }
    }
    const om = (x: number, z: number) => Math.max(T.MathUtils.smoothstep(Math.abs(x), 0.03, 0.06), T.MathUtils.smoothstep(-z, -0.01, 0.02)),
      gon = (x: number, z: number) => 1 - 0.2 * om(x, z);
    let ha = Array.from({ length: N }, (_, k) => {
      const c = tong[k * 4 + 3];
      if (!c) return 0;
      const x = tong[k * 4] / c,
        y = tong[k * 4 + 1] / c,
        z = tong[k * 4 + 2] / c,
        w = om(x, z),
        t = gon(x, z);
      if (!w) return 0;
      tia.set(v.set(x * t, y + 0.05, z * t), new T.Vector3(0, -1, 0));
      const h = tia.intersectObject(than, false)[0];
      return h ? T.MathUtils.clamp(y - h.point.y - 0.0065, -0.03, 0.06) * w : 0;
    });
    for (let l = 0; l < 6; l++) ha = ha.map((x, k) => (ha[(k + N - 1) % N] + 2 * x + ha[(k + 1) % N]) / 4);
    for (const { o, m } of ds) {
      const ng = m.clone().invert(),
        a = o.geometry.getAttribute('position'),
        r = new Float32Array(a.count * 3);
      for (let i = 0; i < a.count; i++) {
        v.fromBufferAttribute(a, i).applyMatrix4(m);
        const q = goc(v.x, v.z) - 0.5 + N,
          k = Math.floor(q),
          f = q - k;
        v.y -= ha[k % N] * (1 - f) + ha[(k + 1) % N] * f;
        {
          const t = gon(v.x, v.z);
          v.x *= t;
          v.z *= t;
        }
        v.applyMatrix4(ng).toArray(r, i * 3);
      }
      o.geometry = o.geometry.clone();
      o.geometry.setAttribute('position', new T.BufferAttribute(r, 3));
    }
  }
  /** Hiện những món đang đeo. Màu chưa có thì nạp rồi tự hiện sau. */
  thay(n: NguoiMac, ds?: MonMac3[]) {
    this.dang = n;
    void ds;
    const can = new Set<string>();
    for (const p of n.phuKien) {
      if (!p.id.startsWith('pl-')) continue;
      const k = TrangSuc.mauCua(p.mau);
      if (!this.bo.has(k)) void this.nap(p.mau).catch(() => {});
      const ten = NUT[p.id];
      if (ten && !(ten === 'vong_co' && kinCo(n))) can.add(ten + k);
    }
    this.bo.forEach((b, k) =>
      b.forEach((o, ten) => {
        o.visible = can.has(ten + k);
      }),
    );
    const tai = n.phuKien.some((p) => p.id === 'pl-tai' && this.co(p.mau));
    for (const o of this.ngoc) o.visible = !tai;
  }
  /** Bản đứng riêng của một món, để chụp hình cho khay. */
  hinh(id: string, mau: string): T.Object3D | null {
    const o = this.bo.get(TrangSuc.mauCua(mau))?.get(NUT[id]);
    return o ? (o.userData.nut as T.Object3D).clone(true) : null;
  }
}
const NUT: Record<string, string> = { 'pl-co': 'vong_co', 'pl-tai': 'hoa_tai', 'pl-tay': 'vong_tay', 'pl-cai': 'cai_toc', 'pl-nhan': 'nhan' };
/** Nhẫn đeo ở ngón áp út tay trái: vòng ôm quanh ngón đang buông xuống, bông hoa hướng ra mu bàn tay. */
function DAT_NHAN(n: T.Object3D) {
  n.scale.multiplyScalar(1.12);
  n.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(0, 0, -1), new T.Vector3(1, 0, 0), new T.Vector3(0, -1, 0)));
  n.position.set(0.3295, 0.554, -0.0235);
}
/** Áo cổ kín hoặc có nơ to: vòng cổ sẽ chìm vào vải nên tạm cất. */
export const kinCo = (n: NguoiMac) => KIN.has(n.vay.id) || (!!n.khoac && KIN.has(n.khoac.id));
const KIN = new Set<string>(['vay-hoa-nhi', 'vay-trang', 'vay-cham-bi', 'ao-dai', 'ao-cai-no', 'ao-len', 'ao-long']);
