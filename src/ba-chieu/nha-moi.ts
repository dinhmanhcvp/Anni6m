// Nhà hiện đại ấm cúng: vỏ nhà và cây sân từ mô hình; sáu phòng bên trong vẫn do nha.ts dựng, chỉ đổi lỗ cửa cho khớp.
import * as T from 'three';
import { napGlb } from './kho-glb';
import { gomBong, LOP_BONG } from './nhe';
import { Khoi } from './khoi';
import { hoaHong } from './do';
import { SAN2 } from './nha';

/** Thang gỗ nhỏ dốc lên sân thượng, nép giữa lan can và tường phòng đọc sách. */
export function dungThangNoc(): T.Group {
  const k = new Khoi(),
    X = -3.77,
    z0 = -1.32,
    z1 = -2.38,
    y = SAN2,
    H = 2.72,
    W = 0.33,
    n = 9,
    L = Math.hypot(H, z1 - z0),
    ng = Math.atan2(z0 - z1, H);
  for (const s of [-1, 1]) {
    k.hop(0.035, L, 0.11, { at: [X + (s * W) / 2, y + H / 2, (z0 + z1) / 2], xoay: [-ng, 0, 0], mau: '#fffaf0', bo: 0.012 });
    k.ong(
      [
        [X + s * (W / 2 + 0.035), y + 0.75, z0 + 0.06],
        [X + s * (W / 2 + 0.035), y + H + 0.1, z1 + 0.18],
      ],
      0.016,
      { mau: '#e2ad55', vl: 'kim', seg: 8, doan: 2 },
    );
    for (const t of [0.22, 0.5, 0.8])
      k.ong(
        [
          [X + s * (W / 2 + 0.01), y + H * t, z0 + (z1 - z0) * t + 0.04],
          [X + s * (W / 2 + 0.035), y + H * t + 0.16, z0 + (z1 - z0) * t + 0.13],
        ],
        0.008,
        { mau: '#e2ad55', vl: 'kim', seg: 6, doan: 1 },
      );
  }
  for (let i = 1; i <= n; i++) {
    const t = i / (n + 0.4);
    k.hop(W, 0.03, 0.17, { at: [X, y + H * t, z0 + (z1 - z0) * t + 0.02], mau: i % 2 ? '#c79468' : '#bd8759', vl: 'go', bo: 0.01 });
  }
  // dây hoa quấn tay vịn, đôi giày đi trong nhà để ở bậc đầu cho có hơi người
  for (let i = 0; i < 9; i++) {
    const t = 0.1 + i * 0.095,
      x = X - W / 2 - 0.04,
      p: [number, number, number] = [x + Math.sin(i * 2.3) * 0.02, y + 0.75 + (H - 0.65) * t, z0 + 0.06 + (z1 + 0.12 - z0) * t];
    if (i % 3 === 1) hoaHong(k, 0.034, i % 2 ? '#f3c0b4' : '#e58f95', { at: [p[0] - 0.02, p[1], p[2] + 0.01], xoay: [Math.PI / 2, 0, 0] });
    k.cau(0.026, { at: p, co: [1.5, 0.5, 1], xoay: [i, i * 1.7, 0], mau: i % 2 ? '#7da56d' : '#94b983', seg: 8 });
  }
  const g = k.ra();
  g.name = 'thang-noc';
  gomBong(g, 0.05);
  return g;
}
export interface LoCua {
  x: number;
  y: number;
  w: number;
  h: number;
  vom?: boolean;
}
/** Lỗ cửa của từng mảng tường ngoài, trong toạ độ riêng của mảng tường (theo nha_moi_lo.json). */
export const LO_MOI: Record<string, LoCua[]> = {
  tang1_tuong_nam_khach: [{ x: 0, y: 0, w: 5.5, h: 2.42 }],
  tang1_tuong_nam_bep: [{ x: 0, y: 0.8, w: 3, h: 1.55 }],
  tang1_tuong_nam_hoa: [{ x: 0, y: 0.42, w: 4, h: 2 }],
  tang1_tuong_tay_bep: [{ x: -0.6, y: 0.9, w: 1.1, h: 1.2 }],
  tang1_tuong_dong_hoa: [{ x: 0, y: 0.86, w: 1.45, h: 1.4, vom: true }],
  tang1_tuong_bac_khach: [{ x: 0, y: 0.86, w: 1.75, h: 1.55, vom: true }],
  tang1_tuong_bac_bep: [],
  tang1_tuong_bac_hoa: [],
  tang2_tuong_nam_ngu: [{ x: 0, y: 0, w: 5, h: 2.36 }],
  tang2_tuong_nam_doc: [{ x: 0.71, y: 0.62, w: 2.2, h: 1.65 }],
  tang2_tuong_nam_thay: [
    { x: 1.05, y: 0.35, w: 2.1, h: 1.91, vom: true },
    { x: -1.35, y: 0.35, w: 1.4, h: 1.9 },
  ],
  tang2_tuong_tay_doc: [{ x: -0.45, y: 0.9, w: 1.1, h: 1.2 }],
  tang2_tuong_dong_thay: [],
  tang2_tuong_bac_ngu: [
    { x: -1.9, y: 0.9, w: 0.95, h: 1.3, vom: true },
    { x: 1.9, y: 0.9, w: 0.95, h: 1.3, vom: true },
  ],
  tang2_tuong_bac_doc: [],
  tang2_tuong_bac_thay: [],
};
/** Nhà kem gỗ sồi: cùng khung, vài ô cửa xê dịch (theo nha_kem_go_lo.json). Gọi trước khi dựng phòng. */
const LO_KEM: Record<string, LoCua[]> = {
  tang1_tuong_nam_khach: [{ x: 0, y: 0, w: 5.5, h: 2.42 }],
  tang1_tuong_nam_bep: [{ x: 0.21, y: 0.8, w: 2.8, h: 1.55 }],
  tang1_tuong_nam_hoa: [{ x: 0.04, y: 0.42, w: 3.9, h: 2.0 }],
  tang2_tuong_nam_ngu: [{ x: 0, y: 0, w: 5.0, h: 2.3 }],
  tang2_tuong_nam_doc: [{ x: 0.71, y: 0.63, w: 2.2, h: 1.65 }],
  tang2_tuong_nam_thay: [{ x: 0.89, y: 0.3, w: 2.1, h: 1.96, vom: true }, { x: -1.36, y: 0.3, w: 1.3, h: 1.96 }],
  tang1_tuong_tay_bep: [{ x: -0.6, y: 0.9, w: 1.1, h: 1.2 }],
  tang1_tuong_dong_hoa: [{ x: 0, y: 0.86, w: 1.45, h: 1.4, vom: true }],
  tang2_tuong_tay_doc: [{ x: -0.45, y: 0.9, w: 1.1, h: 1.2 }],
  tang2_tuong_dong_thay: [],
  tang1_tuong_bac_khach: [{ x: 0, y: 0.86, w: 1.75, h: 1.55, vom: true }],
  tang1_tuong_bac_bep: [],
  tang1_tuong_bac_hoa: [],
  tang2_tuong_bac_ngu: [{ x: -1.9, y: 0.9, w: 0.95, h: 1.3, vom: true }, { x: 1.9, y: 0.9, w: 0.95, h: 1.3, vom: true }],
  tang2_tuong_bac_doc: [],
  tang2_tuong_bac_thay: [],
};
export const chonLo = (kem: boolean) => {
  if (kem) Object.assign(LO_MOI, LO_KEM);
};
/** Hiên gỗ trước nhà và bậc đá. */
export const HIEN = { x: 3.45, z0: 2.6, z1: 4.09, y: 0.19 },
  BAC = { x0: 0.33, x1: 2.38, z0: 4.09, z1: 4.44, y: 0.1 };
export type ChoCay = Record<string, [number, number, number, number][]>;

/** Lá hai mặt giữ pháp tuyến đã dựng, để tán lá không có mảng nâu tối. */
const giuPhap = (m: T.Material) => {
  if (!/^la_/.test(m.name) || m.userData.giu) return;
  m.userData.giu = true;
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      '#include <normal_fragment_begin>',
      'float faceDirection = 1.0;\n vec3 normal = normalize( vNormal );\n vec3 nonPerturbedNormal = normal;',
    );
  };
  m.customProgramCacheKey = () => 'la-giu-phap';
  m.needsUpdate = true;
};

export class NhaMoi {
  readonly nha = new T.Group();
  readonly san = new T.Group();
  cho: ChoCay = {};
  private kem = false;
  private nut = new Map<string, T.Object3D>();
  private kinh: T.Mesh | null = null;
  private kinhDuoi: T.Mesh | null = null;
  private cua: T.Object3D | null = null;
  private hat: T.MeshStandardMaterial[] = [];
  /** Loại của từng nút, tính một lần: 1 bóng, 2 kính trên, 3 kính dưới, 4 mái, 5 mảng tường, 6 phần tầng trên, 7 cửa chính, 0 luôn hiện. */
  private ds: { o: T.Object3D; loai: number; duoi: boolean; ma: string }[] | null = null;
  /** Tệp nhà không về được: vẫn vào chơi, chỉ thiếu vỏ nhà, phòng bên trong hiện thẳng ra ngoài. */
  hong = false;
  async nap(cao: (x: number, z: number) => number, tep = 'nha/nha_moi') {
    const [nha, san, cho] = await Promise.all([
      napGlb(tep),
      napGlb('nha/san_moi'),
      fetch('./mo-hinh/nha/san_moi.json').then((r) => r.json() as Promise<ChoCay>),
    ]);
    this.kem = tep !== 'nha/nha_moi';
    if (this.kem) {
      // ngưỡng gỗ che khe giữa sàn phòng khách và hiên
      const k = new Khoi();
      k.hop(6.4, 0.05, 0.62, { at: [0, 0.166, 2.88], mau: '#dcb68a', vl: 'go', bo: 0.006 });
      this.nha.add(k.ra());
    }
    this.nha.name = 'nha-moi';
    this.san.name = 'san-moi';
    this.nha.add(nha);
    const vat = (m: T.MeshStandardMaterial) => {
      giuPhap(m);
      if (m.name === 'kinh_nha' && !m.emissiveMap) {
        m.emissiveMap = m.map;
        m.emissive = new T.Color('#fff');
        m.color.set('#8a8a8a');
        m.needsUpdate = true;
      }
      if (m.name === 'den_hat' && !this.hat.includes(m)) this.hat.push(m);
    };
    nha.traverse((o) => {
      if (!(o instanceof T.Mesh)) return;
      const m = o.material as T.MeshStandardMaterial;
      vat(m);
      o.castShadow = false;
      o.receiveShadow = m.name.startsWith('vo_nha');
      if (o.name === 'nha_bong') {
        o.castShadow = true;
        o.layers.set(LOP_BONG);
        o.material = new T.MeshBasicMaterial();
      }
      if (o.name === 'kinh') this.kinh = o;
    });
    if (this.kinh) {
      /* tách kính tầng dưới, để đứng trên lầu nhìn xuống vẫn thấy cửa kính */ const g = this.kinh.geometry,
        y = g.getAttribute('position'),
        a: number[] = [],
        b: number[] = [],
        v = new T.Vector3();
      this.kinh.updateWorldMatrix(true, false);
      const x = g.index!;
      for (let i = 0; i < x.count; i += 3) {
        const t = [x.getX(i), x.getX(i + 1), x.getX(i + 2)];
        (v.fromBufferAttribute(y, t[0]).applyMatrix4(this.kinh.matrixWorld).y < 3 ? a : b).push(...t);
      }
      const d = g.clone(),
        c = g.clone();
      d.setIndex(a);
      c.setIndex(b);
      this.kinhDuoi = new T.Mesh(d, this.kinh.material);
      this.kinhDuoi.position.copy(this.kinh.position);
      this.kinhDuoi.quaternion.copy(this.kinh.quaternion);
      this.kinhDuoi.scale.copy(this.kinh.scale);
      this.kinhDuoi.name = 'kinh_duoi';
      this.kinh.geometry = c;
      nha.add(this.kinhDuoi);
    }
    for (const o of nha.children) this.nut.set(o.name, o);
    const c0 = nha.getObjectByName('cua_chinh');
    this.cua = c0 ?? null;
    for (const [ten, o] of [...this.nut]) if (!o.name) this.nut.delete(ten);
    const mt = new T.Matrix4(),
      q = new T.Quaternion(),
      tr = new T.Vector3(0, 1, 0),
      p = new T.Vector3(),
      co = new T.Vector3();
    san.updateMatrixWorld(true);
    for (const [ten, ds] of Object.entries(cho)) {
      if (!Array.isArray(ds)) continue;
      this.cho[ten] = ds;
      for (const n of [ten, ten + '_den', ten + '_bong']) {
        const l = san.getObjectByName(n) as T.Mesh | undefined;
        if (!l) continue;
        const bong = n.endsWith('_bong');
        if (!bong) vat(l.material as T.MeshStandardMaterial);
        const im = new T.InstancedMesh(l.geometry, bong ? new T.MeshBasicMaterial() : (l.material as T.Material), ds.length);
        ds.forEach(([x, z, a, s], i) => {
          mt.compose(p.set(x, cao(x, z), z), q.setFromAxisAngle(tr, a), co.set(s, s, s)).multiply(l.matrixWorld);
          im.setMatrixAt(i, mt);
        });
        im.name = n;
        im.castShadow = bong;
        im.receiveShadow = !bong && !n.startsWith('cay');
        if (bong) {
          im.layers.set(LOP_BONG);
          im.raycast = () => {};
        }
        im.computeBoundingSphere();
        this.san.add(im);
      }
    }
  }
  /** Đổi màu ánh đèn vườn. */
  mauDen(mau: string) {
    for (const m of this.hat) m.color.set(mau);
  }
  /** Bỏ hẳn một mảng vỏ, khi có mảng dựng bằng mã thay chỗ. */
  bo(ten: string) {
    this.nut.get(ten)?.removeFromParent();
    this.nut.delete(ten);
    this.nut.delete(ten + '_la');
    this.ds = null;
  }
  /** Chỗ các đèn cọc và đèn tường, để đặt quầng sáng. */
  den(): [number, number, number][] {
    return [...(this.cho.den_coc ?? []).map(([x, z]): [number, number, number] => [x, z, 0.56]), ...(this.kem ? [] : ([[-2.97, 2.95, 4.64], [2.97, 2.95, 4.64]] as [number, number, number][]))];
  }
  /** Ngoài sân: vỏ nhà kèm kính vẽ sẵn. Trong nhà: chỉ mảng tường nào phòng đang hiện thì vỏ ngoài mới hiện theo. */
  cap(tt: { ngoai: boolean; kinh: boolean; tang: number; tuong: (ma: string) => boolean; truoc: boolean; mo: number; toi: number; dem: number }) {
    this.ds ??= [...this.nut].map(([ten, o]) => ({
      o,
      loai:
        ten === 'nha_bong'
          ? 1
          : ten === 'kinh'
            ? 2
            : ten === 'kinh_duoi'
              ? 3
              : /^(mai|san_thuong|day_den|cua_tum)/.test(ten)
                ? 4
                : /^tang[12]_/.test(ten)
                  ? 5
                  : /^(ban_cong|dai_giua|den_tuong)/.test(ten)
                    ? 6
                    : ten === 'cua_chinh'
                      ? 7
                      : 0,
      duoi: ten[4] === '1',
      ma: ten.replace(/_la$/, ''),
    }));
    for (const { o, loai, duoi, ma } of this.ds) {
      let v = true;
      if (loai === 1) v = tt.ngoai;
      else if (loai === 2) v = tt.ngoai && tt.kinh;
      else if (loai === 3) v = tt.ngoai ? tt.kinh : tt.tang === 1;
      else if (!tt.ngoai) {
        if (loai === 4) v = false;
        else if (loai === 5) v = (tt.tang === 1 || duoi) && tt.tuong(ma);
        else if (loai === 6) v = tt.tang === 1;
        else if (loai === 7) v = tt.truoc;
      }
      o.visible = v;
    }
    if (this.cua) this.cua.rotation.y = tt.mo * 1.75;
    if (this.kinh) (this.kinh.material as T.MeshStandardMaterial).emissiveIntensity = T.MathUtils.lerp(0.35, 0.82, tt.toi);
    for (const m of this.hat) {
      m.emissive.copy(m.color);
      m.emissiveIntensity = T.MathUtils.lerp(0.25, 1.1, tt.toi);
    }
  }
}
