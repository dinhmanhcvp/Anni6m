// Áp các lựa chọn trang trí (du-lieu/trang-tri.ts) lên căn nhà đã dựng: tường, ốp gỗ, sàn, đèn trần, rèm, khung cửa, mặt ngoài, vườn.
// Mỗi lần gọi `ap()` chỉ làm lại phần nào có mã khác lần trước; nhà chưa chọn gì thì không đụng tới.
import * as T from 'three';
import type { Nha3 } from '../luu';
import { dangChon, luaDang, phongTT, timKhe, type LuaChon } from '../du-lieu/trang-tri';
import { phongTren } from '../du-lieu/nha-3d';
import { chatLieu, nhuomChat, type Vl } from './chat-lieu';
import { coGlb, gopGlb, napGlb, saoGlb } from './kho-glb';
import { Khoi, tron } from './khoi';
import { bongTuong, CAO, SAN, SAN2, type Tuong } from './nha';
import type { Quang } from './quang';
import { vaiMau, type RemCua } from './rem-cua';

const HO = 0.8,
  nua = Math.PI / 2,
  VANG = '#e2ad55';
export interface NoiTrang {
  n: () => Nha3;
  tuong: Tuong[];
  san: Record<string, T.Mesh>;
  rem: RemCua[];
  canh: T.Object3D;
  /** Vỏ nhà hiện đại và cây sân, không có ở nhà mái ngói. */ nha?: T.Object3D;
  sanMoi?: T.Object3D;
  mauDen?(mau: string): void;
  /** Nhà kem gỗ sồi: đổi màu theo phần, null là màu gốc. */
  mauKem?: (phan: 'tuong' | 'go' | 'rao' | 'loi', mau: string | null) => void;
  vuon: T.Object3D;
  /** Trả mọi lưới về bản dày trước khi tô. */ truocMau(): void;
  /** Chép màu mới sang lưới thưa nhìn từ xa. */ toMau(): void;
  /** Một tệp hình vừa về. */ ve(): void;
}
/** Các đoạn tường chừa cửa ra vào. */
const doanTuong = (t: Tuong): [number, number][] => {
  const r: [number, number][] = [];
  let a = -t.nua;
  for (const l of t.lo.filter((q) => q.y < 0.1).sort((p, q) => p.x - q.x)) {
    r.push([a, l.x - l.w / 2 - 0.09]);
    a = l.x + l.w / 2 + 0.09;
  }
  r.push([a, t.nua]);
  return r.filter(([p, q]) => q - p > 0.06);
};
/** Ốp chân tường nặn bằng mã: nan dọc, ván to, hoặc chỉ còn len chân tường. */
function nanOp(kieu: string, t: Tuong, mau: string): Khoi {
  const k = new Khoi(),
    dam = tron(mau, '#5f3c28', 0.34);
  for (const [a, b] of doanTuong(t)) {
    const w = b - a,
      c = (a + b) / 2;
    if (kieu === 'khong') {
      k.hop(w, 0.1, 0.022, { at: [c, 0.05, 0.011], mau: '#fffaf0', bo: 0.008 });
      continue;
    }
    k.hop(w, HO, 0.012, { at: [c, HO / 2, 0.006], mau: dam, bo: 0.002 });
    if (kieu === 'nan') {
      const n = Math.max(1, Math.round(w / 0.056)),
        o = w / n;
      for (let i = 0; i < n; i++)
        k.them(new T.BoxGeometry(HO - 0.05, o * 0.62, 0.024), {
          at: [a + o * (i + 0.5), HO / 2 - 0.005, 0.022],
          xoay: [0, 0, nua],
          mau: tron(mau, '#fff4e2', ((i * 7) % 5) * 0.035),
          vl: 'go',
        });
    } else {
      const n = Math.max(1, Math.round(w / 0.34)),
        o = w / n;
      for (let i = 0; i < n; i++)
        k.hop(HO - 0.05, o - 0.007, 0.02, {
          at: [a + o * (i + 0.5), HO / 2 - 0.005, 0.02],
          xoay: [0, 0, nua],
          mau: tron(mau, i % 3 ? '#fff4e2' : '#8a5a3a', ((i * 5) % 4) * 0.045),
          vl: 'go',
          bo: 0.007,
        });
    }
    k.hop(w, 0.034, 0.05, { at: [c, HO - 0.004, 0.025], mau: tron(mau, '#fff4e2', 0.12), vl: 'go', bo: 0.01 });
    k.hop(w, 0.07, 0.042, { at: [c, 0.035, 0.021], mau: tron(mau, '#8a5a3a', 0.08), vl: 'go', bo: 0.01 });
  }
  return k;
}
/** Tấm ốp từ tệp hình, lặp dọc các đoạn tường. */
function hinhOp(c: LuaChon, t: Tuong, mau: string): T.Group {
  const g = new T.Group(),
    goc = saoGlb(c.glb!, mau, /mau/, c.nut ?? null),
    cho: T.Matrix4[] = [],
    R = c.rong ?? 0.6;
  for (const [a, b] of doanTuong(t)) {
    const n = Math.max(1, Math.round((b - a) / R)),
      o = (b - a) / n;
    for (let i = 0; i < n; i++) cho.push(new T.Matrix4().makeScale(o / R, 1, 1).setPosition(a + o * (i + 0.5), 0, 0));
  }
  goc.updateMatrixWorld(true);
  goc.traverse((o) => {
    if (!(o instanceof T.Mesh)) return;
    const im = new T.InstancedMesh(o.geometry, o.material, cho.length),
      m = new T.Matrix4();
    cho.forEach((q, i) => im.setMatrixAt(i, m.multiplyMatrices(q, o.matrixWorld)));
    im.receiveShadow = true;
    g.add(im);
  });
  g.userData.chung = true;
  return g;
}
/** Đèn trần, gốc ở điểm móc trên trần, thả xuống. */
function nanDen(kieu: string): T.Group {
  const k = new Khoi(),
    day = (y: number) => {
      k.tien(
        [
          [0, 0],
          [0.06, 0],
          [0.055, -0.018],
          [0.012, -0.03],
          [0, -0.03],
        ],
        { mau: VANG, vl: 'kim', seg: 20 },
      );
      k.ong(
        [
          [0, -0.02, 0],
          [0, y, 0],
        ],
        0.0055,
        { mau: '#c99a55', doan: 1, seg: 6 },
      );
    };
  if (kieu === 'long-giay') {
    day(-0.3);
    const R = 0.21,
      p: [number, number][] = [];
    for (let i = 0; i <= 28; i++) {
      const a = (i / 28) * Math.PI,
        g = i % 2 ? 1 : 0.972;
      p.push([Math.max(0.045, Math.sin(a) * R * g), -0.3 - R * 0.88 + Math.cos(a) * R * 0.88]);
    }
    k.tien(p, { mau: '#fff0cf', vl: 'den', seg: 28 });
    for (const y of [-0.3, -0.3 - R * 1.76]) k.tru(0.05, 0.012, { at: [0, y, 0], mau: VANG, vl: 'kim', seg: 20 });
  } else if (kieu === 'chup-vai') {
    day(-0.34);
    k.tien(
      [
        [0.165, -0.34],
        [0.235, -0.56],
        [0.228, -0.56],
        [0.158, -0.342],
      ],
      { mau: '#fdeccd', vl: 'den', seg: 36 },
    );
    for (const [r, y] of [
      [0.166, -0.342],
      [0.236, -0.558],
    ])
      k.them(new T.TorusGeometry(r, 0.0065, 8, 40), { at: [0, y, 0], xoay: [nua, 0, 0], mau: '#e2a69c' });
    for (let i = 0; i < 3; i++) k.nhom({ at: [0, -0.345, 0], xoay: [0, (i * Math.PI) / 3, 0] }, () => k.hop(0.32, 0.006, 0.006, { mau: VANG, vl: 'kim', bo: 0.002 }));
    k.cau(0.045, { at: [0, -0.45, 0], mau: '#fff6df', vl: 'den', seg: 14 });
  } else {
    day(-0.32);
    k.tien(
      [
        [0.05, -0.32],
        [0.13, -0.345],
        [0.21, -0.42],
        [0.255, -0.53],
        [0.25, -0.53],
        [0.2, -0.424],
        [0.125, -0.352],
        [0.05, -0.328],
      ],
      { mau: '#d9a869', vl: 'may', seg: 32 },
    );
    k.them(new T.TorusGeometry(0.253, 0.012, 8, 40), { at: [0, -0.53, 0], xoay: [nua, 0, 0], mau: '#c48f52', vl: 'may' });
    k.cau(0.06, { at: [0, -0.45, 0], mau: '#ffeec6', vl: 'den', seg: 16 });
  }
  return k.ra({ do: false });
}
/** Dải sáng hắt từ khe trần xuống đầu tường: chuyển sắc vẽ sẵn, cộng thêm vào màu tường, không phải đèn thật. */
function daiHat(L: number): T.BufferGeometry {
  const p: number[] = [],
    c: number[] = [],
    ix: number[] = [];
  [
    [0, 0.62],
    [0.05, 0.5],
    [0.16, 0.31],
    [0.36, 0.14],
    [0.68, 0.045],
    [1.05, 0],
  ].forEach(([k, a], i) => {
    p.push(-L, CAO - 0.115 - k, 0.0085, L, CAO - 0.115 - k, 0.0085);
    for (let j = 0; j < 2; j++) c.push(1, 1, 1, a);
    if (i) ix.push(i * 2 - 2, i * 2, i * 2 - 1, i * 2 - 1, i * 2, i * 2 + 1);
  });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(c, 4));
  g.setIndex(ix);
  return g;
}

// ---------- Đổi màu đỉnh cho phần dựng chung ----------
const gocMau = new WeakMap<object, Float32Array>(),
  c1 = new T.Color(),
  c2 = new T.Color(),
  hsl = { h: 0, s: 0, l: 0 };
type Loc = (r: number, g: number, b: number) => boolean;
/** Tô lại các đỉnh thuộc `loc` từ màu gốc `tu` sang `sang`, giữ sáng tối đã vẽ; `sang` trống là trả màu cũ. */
function nhuomDinh(m: T.Mesh, loc: Loc, tu: string, sang: string | null, pha = 1) {
  const a = m.geometry.getAttribute('color') as T.BufferAttribute | undefined;
  if (!a) return;
  let g = gocMau.get(a);
  if (!g) {
    if (!sang) return;
    g = new Float32Array(a.count * 3);
    for (let i = 0; i < a.count; i++) g.set([a.getX(i), a.getY(i), a.getZ(i)], i * 3);
    gocMau.set(a, g);
  }
  c1.set(tu);
  c2.set(sang ?? tu);
  const mm = (m.material as T.MeshStandardMaterial).color ?? { r: 1, g: 1, b: 1 };
  for (let i = 0; i < a.count; i++) {
    const r = g[i * 3],
      q = g[i * 3 + 1],
      b = g[i * 3 + 2];
    if (!loc(r * mm.r, q * mm.g, b * mm.b)) continue;
    if (!sang) a.setXYZ(i, r, q, b);
    else {
      // phần lốm đốm của màu gốc chỉ giữ một phần khi đổi sang tông khác hẳn
      const s = (r * mm.r) / c1.r / 3 + (q * mm.g) / c1.g / 3 + (b * mm.b) / c1.b / 3,
        x = ((r * mm.r) / c1.r) * pha + s * (1 - pha),
        y = ((q * mm.g) / c1.g) * pha + s * (1 - pha),
        z = ((b * mm.b) / c1.b) * pha + s * (1 - pha),
        // vượt quá sáng nhất thì hạ đều cả ba, để màu không ngả vàng
        k = 1 / Math.max(1, x * c2.r, y * c2.g, z * c2.b);
      a.setXYZ(i, (x * c2.r * k) / mm.r, (y * c2.g * k) / mm.g, (z * c2.b * k) / mm.b);
    }
  }
  a.needsUpdate = true;
}
const HSL = (r: number, g: number, b: number) => (c2w.setRGB(r, g, b).getHSL(hsl, T.SRGBColorSpace), hsl),
  c2w = new T.Color(),
  laTuong: Loc = (r, g, b) => {
    const q = HSL(r, g, b);
    return q.l > 0.74 && q.h > 0.055 && q.h < 0.16;
  },
  laGo: Loc = (r, g, b) => {
    const q = HSL(r, g, b);
    return q.l < 0.7 && q.s > 0.27 && q.h > 0.03 && q.h < 0.13;
  },
  laHoa: Loc = (r, g, b) => {
    const q = HSL(r, g, b);
    return !(q.h > 0.18 && q.h < 0.47) && q.l > 0.3;
  },
  /** Màu kem của rào; hoa hồng quấn cổng có tỉ lệ khác nên không dính. */ laRao: Loc = (r, g, b) => r > 0.02 && Math.abs(g / r - 0.956) < 0.03 && Math.abs(b / r - 0.888) < 0.04;

export class TrangTri {
  private da = new Map<string, string>();
  private op = new Map<Tuong, T.Object3D>();
  private hat = new Map<Tuong, T.Mesh>();
  private denTran = new Map<string, T.Group>();
  private vlHat = new Map<string, T.MeshBasicMaterial>();
  private bong = new Map<Tuong, { cu: T.BufferGeometry; moi?: T.BufferGeometry }>();
  private san = false;
  private rao: { m: T.Mesh; g: T.BufferGeometry }[] | null = null;
  /** Tệp đang tải, khay hỏi để ô chọn sáng nhẹ. */ readonly cho = new Set<string>();
  /** Đang nhìn lên trần: lúc bày đồ thì đèn trần ẩn đi cho khỏi che, trừ khi đang chọn đèn. */ anDen = false;
  constructor(private noi: NoiTrang) {}
  /** Gọi khi vỏ nhà, vườn, rèm đã gom xong lưới. */
  sanSang() {
    this.san = true;
    this.ap();
  }
  private doi(noi: string, khe: string, kh: string) {
    const k = noi + '/' + khe,
      cu = this.da.get(k);
    if (cu === kh) return false;
    this.da.set(k, kh);
    return cu !== undefined || kh !== '';
  }
  /** Tệp .glb của lựa chọn đã về chưa; chưa thì tải rồi áp lại. */
  private coTep(c: LuaChon | undefined) {
    if (!c?.glb || coGlb(c.glb)) return true;
    const f = c.glb;
    if (!this.cho.has(f)) {
      this.cho.add(f);
      void napGlb(f)
        .catch((e) => console.warn('Không tải được hình trang trí', f, e))
        .finally(() => {
          this.cho.delete(f);
          if (coGlb(f)) this.ap();
          if (this.san) this.noi.ve();
        });
    }
    return false;
  }
  ap() {
    const n = this.noi.n();
    for (const { id: p } of phongTT) {
      const v = n.vo[p];
      if (!v) continue;
      const mauT = luaDang(n, p, 'mau-tuong')?.mau ?? '#faf1e2',
        lt = timKhe.get('tuong')!.chon.find((c) => c.id === v.tuong),
        ls = timKhe.get('san')!.chon.find((c) => c.id === v.san),
        ds = this.noi.tuong.filter((t) => t.phong === p);
      const giay = matTuong(v.tuong, lt, mauT);
      for (const t of ds) if (t.giay && t.giay.material !== giay) t.giay.material = giay;
      if (this.noi.san[p]) this.noi.san[p].material = matSan(v.san, ls);
      this.apOp(n, p, ds);
      // khung cửa, phào trần
      const kh = dangChon(n, p, 'khung');
      if (this.doi(p, 'khung', kh === 'goc' ? '' : kh)) {
        const m = kh === 'goc' ? chatLieu('mo') : nhuomChat('mo', luaDang(n, p, 'khung')!.mau!);
        for (const t of ds) for (const o of t.nhom.children) if (o instanceof T.Mesh && o.name === 'mo') o.material = m;
      }
      this.apDen(n, p, ds);
      if (this.san) {
        const a = dangChon(n, p, 'rem-chat'),
          b = dangChon(n, p, 'rem-mau');
        if (this.doi(p, 'rem', a === 'lanh' && b === 'kem' ? '' : a + b)) {
          const vai = vaiMau(luaDang(n, p, 'rem-mau')?.mau ?? '#ffffff', a);
          for (const r of this.noi.rem) if (r.ma.startsWith(p + '-')) r.doiVai(vai);
        }
      }
    }
    if (this.san) this.apNgoai(n);
  }
  private apOp(n: Nha3, p: string, ds: Tuong[]) {
    const kieu = dangChon(n, p, 'op'),
      mau = dangChon(n, p, 'mau-op'),
      c = luaDang(n, p, 'op'),
      goc = kieu === 'pano';
    if (!this.coTep(c)) return;
    if (!this.doi(p, 'op', goc && mau === 'goc' ? '' : kieu + '/' + mau)) return;
    const sac = mau === 'goc' ? (goc ? '#ffffff' : '#e3bd92') : luaDang(n, p, 'mau-op')!.mau!;
    for (const t of ds) {
      const cu = this.op.get(t),
        pano = t.nhom.getObjectByName('op') as T.Object3D | undefined;
      if (cu) {
        t.nhom.remove(cu);
        if (!cu.userData.chung) cu.traverse((o) => o instanceof T.Mesh && o.geometry.dispose());
        this.op.delete(t);
      }
      if (pano) {
        pano.visible = goc;
        const m = mau === 'goc' ? chatLieu('mo') : nhuomChat('mo', sac);
        if (goc) pano.traverse((o) => o instanceof T.Mesh && (o.material = m));
      }
      this.bongThap(t, kieu === 'khong');
      if (goc) continue;
      const g = c?.glb ? hinhOp(c, t, sac) : nanOp(kieu, t, sac).ra({ do: false });
      // tên riêng để lúc đổi kiểu nhà không bị tô lại như cửa chớp
      for (const o of g.children) o.name = 'op-' + o.name;
      t.nhom.add(g);
      g.updateMatrixWorld(true);
      this.op.set(t, g);
    }
  }
  /** Không ốp thì bóng góc tường chạy tới tận sàn, bỏ vệt bóng trên gờ ốp. */
  private bongThap(t: Tuong, thap: boolean) {
    const b = t.nhom.getObjectByName('bong-tuong') as T.Mesh | undefined;
    if (!b) return;
    let q = this.bong.get(t);
    if (!q) {
      if (!thap) return;
      this.bong.set(t, (q = { cu: b.geometry }));
    }
    b.geometry = thap ? (q.moi ??= bongTuong(t.nua, true).geometry) : q.cu;
  }
  private apDen(n: Nha3, p: string, ds: Tuong[]) {
    const mau = luaDang(n, p, 'mau-den')?.mau ?? '#ffc880',
      bat = dangChon(n, p, 'hat-tran') === 'bat';
    if (this.doi(p, 'hat', bat ? mau : ''))
      for (const t of ds) {
        let o = this.hat.get(t);
        if (!o) {
          if (!bat) continue;
          o = new T.Mesh(daiHat(t.nua), undefined);
          o.raycast = () => {};
          o.name = 'hat-tran';
          t.nhom.add(o);
          o.updateMatrixWorld(true);
          this.hat.set(t, o);
        }
        o.visible = bat;
        if (bat) o.material = this.chatHat(mau);
      }
    const kieu = dangChon(n, p, 'den-tran'),
      c = luaDang(n, p, 'den-tran');
    if (!this.coTep(c)) return;
    if (this.doi(p, 'den-tran', kieu === 'khong' ? '' : kieu)) {
      const cu = this.denTran.get(p);
      if (cu) {
        this.noi.canh.remove(cu);
        if (!cu.userData.chung) cu.traverse((o) => o instanceof T.Mesh && o.geometry.dispose());
        this.denTran.delete(p);
      }
      if (kieu !== 'khong') {
        const g = c?.glb ? saoGlb(c.glb, '#ffffff', null, c.nut ?? null) : nanDen(kieu),
          q = phongTT.find((x) => x.id === p)!;
        g.position.set((q.x0 + q.x1) / 2, this.sanCua(p) + CAO - 0.01, (q.z0 + q.z1) / 2);
        g.name = 'den-tran';
        g.traverse((o) => {
          o.raycast = () => {};
        });
        this.noi.canh.add(g);
        this.denTran.set(p, g);
      }
    }
  }
  private sanCua(p: string) {
    return phongTren.some((q) => q.id === p) ? SAN2 : SAN;
  }
  private chatHat(mau: string) {
    let m = this.vlHat.get(mau);
    if (!m) {
      m = new T.MeshBasicMaterial({
        vertexColors: true,
        color: mau,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        side: T.DoubleSide,
        forceSinglePass: true,
        polygonOffset: true,
        polygonOffsetFactor: -1,
      });
      this.vlHat.set(mau, m);
    }
    return m;
  }
  private theo(goc: T.Object3D | undefined, dau: string) {
    const r: T.Mesh[] = [];
    goc?.traverse((o) => {
      if (o instanceof T.Mesh && o.userData.trang === dau) r.push(o);
    });
    return r;
  }
  private apNgoai(n: Nha3) {
    const mau = (k: string) => (dangChon(n, 'ngoai', k) === 'goc' ? null : (luaDang(n, 'ngoai', k)?.mau ?? null));
    let doi = false;
    const lam = (khe: string, f: (m: string | null) => void) => {
      const v = dangChon(n, 'ngoai', khe);
      if (!this.doi('ngoai', khe, v === timKhe.get(khe)!.macDinh ? '' : v)) return;
      if (!doi) this.noi.truocMau();
      doi = true;
      f(mau(khe));
    };
    const vo: T.Mesh[] = [];
    this.noi.nha?.traverse((o) => {
      if (o instanceof T.Mesh && (o.material as T.Material).name === 'vo_nha') vo.push(o);
    });
    const ten = (o: T.Object3D) => (o.name + ' ' + (o.parent?.name ?? '')).toLowerCase();
    lam('tuong-ngoai', (m) => {
      if (this.noi.mauKem) return this.noi.mauKem('tuong', m);
      for (const o of vo) if (/tuong|san_thuong|dai_giua|mai/.test(ten(o))) nhuomDinh(o, laTuong, '#f7ead4', m, 0.35);
    });
    lam('go-ngoai', (m) => {
      if (this.noi.mauKem) return this.noi.mauKem('go', m);
      for (const o of vo) if (!/^nen/.test(ten(o))) nhuomDinh(o, laGo, '#9a6242', m, 0.1);
    });
    const cr = luaDang(n, 'ngoai', 'rao');
    if (this.coTep(cr))
      lam('rao', (m) => {
        if (this.noi.mauKem) return this.noi.mauKem('rao', m);
        this.rao ??= this.theo(this.noi.vuon, 'rao').map((o) => ({ m: o, g: o.geometry }));
        for (const o of this.rao) {
          if (o.m instanceof T.InstancedMesh) o.m.geometry = cr?.glb ? gopGlb(cr.glb) : o.g;
          nhuomDinh(o.m, cr?.glb && o.m instanceof T.InstancedMesh ? () => true : laRao, '#fffaf2', m);
        }
      });
    lam('loi', (m) => {
      if (this.noi.mauKem) return this.noi.mauKem('loi', m);
      for (const o of this.theo(this.noi.vuon, 'loi')) nhuomDinh(o, () => true, '#dcc8b2', m, 0.3);
    });
    lam('den-vuon', () => this.noi.mauDen?.(luaDang(n, 'ngoai', 'den-vuon')!.mau!));
    lam('bui', (m) => {
      this.noi.sanMoi?.traverse((o) => {
        if (!(o instanceof T.InstancedMesh) || !/^bui_(?!xanh)/.test(o.name) || /_bong$/.test(o.name)) return;
        const g = o.name.includes('hong') ? '#dd8a9c' : o.name.includes('tim') ? '#b9a0dc' : o.name.includes('trang') ? '#f6eee2' : '#f0c25c';
        nhuomDinh(o, laHoa, g, m, 0.15);
      });
    });
    if (doi) this.noi.toMau();
  }

  /** Chạm ngoài sân trúng phần nào của nhà và vườn. */
  chamNgoai(tia: T.Raycaster): string | null {
    const ds = [this.noi.nha, this.noi.sanMoi, this.noi.vuon].filter((o): o is T.Object3D => !!o),
      c = tia.intersectObjects(ds, true).find((q) => q.object.visible && q.object.name !== 'bong-tho' && !/bong/.test(q.object.name));
    if (!c) return null;
    const o = c.object as T.Mesh,
      ten = o.name;
    if (o.userData.trang) return o.userData.trang as string;
    if (/^bui_/.test(ten)) return 'bui';
    if (/^den/.test(ten)) return 'den-vuon';
    if (/^vo_nha/.test((o.material as T.Material).name ?? '') && c.face) {
      const l = o.geometry.getAttribute('color_1');
      if (l) return Math.round(l.getZ(c.face.a) * 255) === 120 ? 'go-ngoai' : 'tuong-ngoai';
      const a = o.geometry.getAttribute('color'),
        g = gocMau.get(a),
        i = c.face.a;
      return laGo(g ? g[i * 3] : a.getX(i), g ? g[i * 3 + 1] : a.getY(i), g ? g[i * 3 + 2] : a.getZ(i)) ? 'go-ngoai' : 'tuong-ngoai';
    }
    return null;
  }

  /** Vẽ sẵn vân tường, vân sàn và cách tô mới, mỗi mẩu một tấm tí hon giấu dưới đất, để lúc chọn không khựng. */
  chuanBi(): (() => T.Object3D)[] {
    const tam = (n: number, m: () => T.Material) => () => {
      const g = new T.PlaneGeometry(0.01, 0.01);
      g.setAttribute('color', new T.Float32BufferAttribute(new Array(4 * n).fill(1), n));
      const o = new T.Mesh(g, m());
      o.position.y = -40;
      o.visible = false;
      o.receiveShadow = true;
      o.raycast = () => {};
      return o;
    };
    return [
      tam(3, () => chatLieu('giay:son#faf1e2')),
      tam(3, () => chatLieu('giay:voi#faf1e2')),
      tam(3, () => chatLieu('san:xuong-ca')),
      tam(3, () => chatLieu('san:da')),
      tam(3, () => chatLieu('den')),
      tam(3, () => chatLieu('may')),
      tam(4, () => this.chatHat('#ffc880')),
      () => {
        const o = tam(3, () => vaiMau('#ffffff', 'voan'))() as T.Mesh;
        o.geometry.setAttribute('aSoi', new T.Float32BufferAttribute([0, 0, 0, 0], 1));
        return o;
      },
    ];
  }

  // ---------- Đèn, gọi mỗi khung: chỉ đọc số đã có ----------
  private pDen = '';
  private kSang = 1;
  private mSac = '#ffc880';
  private mVuon = '#ffc766';
  /** Đổi phòng thì đọc lại màu đèn và độ sáng. `toi` là trời tối tới đâu. */
  khung(p: string, tang: number, toi: number) {
    if (p !== this.pDen || this.doc !== this.da.size + this.lan) this.docDen(p);
    for (const m of this.vlHat.values()) m.opacity = 0.42 + 0.5 * toi;
    for (const [k, g] of this.denTran) g.visible = !this.anDen && k === p && tang === (this.sanCua(k) === SAN2 ? 1 : 0);
  }
  private doc = -1;
  private lan = 0;
  /** Bản lưu vừa đổi: đọc lại đèn ở khung sau. */
  docLai() {
    this.lan++;
  }
  private docDen(p: string) {
    this.doc = this.da.size + this.lan;
    this.pDen = p;
    const n = this.noi.n();
    this.kSang = p ? (luaDang(n, p, 'do-sang')?.so ?? 1) : 1;
    this.mSac = (p && luaDang(n, p, 'mau-den')?.mau) || '#ffc880';
    this.mVuon = luaDang(n, 'ngoai', 'den-vuon')?.mau ?? '#ffc766';
  }
  /** Ánh sáng chung của phòng theo màu đèn và độ sáng; `trong` là đang ở trong nhà tới đâu. */
  sang(tren: T.HemisphereLight, hat: T.DirectionalLight, canh: T.Scene, trong: number) {
    if (this.kSang === 1 && this.mSac === '#ffc880') return;
    const k = 1 + (this.kSang - 1) * trong;
    tren.intensity *= 1 + (k - 1) * 0.75;
    canh.environmentIntensity *= k;
    hat.intensity *= k;
    if (this.mSac !== '#ffc880') hat.color.lerp(c1.set(this.mSac === '#fff1dc' ? '#f4f6ff' : '#ff9d92'), 0.55 * trong);
  }
  get heSo() {
    return this.kSang;
  }
  /** Màu của một ngọn đèn trong phòng, lửa thì giữ nguyên. */
  mau(goc: string) {
    if (goc === '#ff9d55') return goc;
    if (goc === '#ffc070') return this.mVuon === '#ffc766' ? goc : this.mVuon;
    return this.mSac === '#ffc880' ? goc : this.mSac;
  }
  get quangVuon() {
    return this.mVuon === '#ffc766' ? '#ffb765' : this.mVuon;
  }
  /** Đèn trần của phòng đang đứng, xếp chung với các ngọn đèn khác. */
  den(p: string): { p: T.Vector3; mau: string; luc: number; xa: number }[] {
    const g = this.denTran.get(p);
    return g ? [{ p: new T.Vector3(g.position.x, g.position.y - 0.62, g.position.z), mau: '#ffc880', luc: 4.2, xa: 6.5 }] : [];
  }
  quang(): Quang[] {
    const r: Quang[] = [];
    for (const g of this.denTran.values()) if (g.visible) r.push({ x: g.position.x, y: g.position.y - 0.47, z: g.position.z, r: 0.62, mau: this.mSac, k: 0.42 });
    return r;
  }
}

// ---------- Mặt tường và mặt sàn ----------
const khoVan = new Map<string, T.Material>();
/** Vân từ tệp ảnh: hiện màu nền trước, ảnh về thì thay vào. */
function vanAnh(khoa: string, c: LuaChon, mau: string, san: boolean): T.Material {
  let m = khoVan.get(khoa) as T.MeshStandardMaterial | undefined;
  if (m) return m;
  m = (san ? chatLieu('san:da') : chatLieu(`giay:son${mau}`)).clone() as T.MeshStandardMaterial;
  khoVan.set(khoa, m);
  const q = m;
  new T.TextureLoader().loadAsync(`./mo-hinh/${c.anh}`).then(
    (t) => {
      t.wrapS = t.wrapT = T.RepeatWrapping;
      t.colorSpace = T.SRGBColorSpace;
      t.anisotropy = 4;
      t.repeat.setScalar(1 / (c.met ?? 1));
      q.map = t;
      if (san) q.bumpMap = t;
    },
    (e) => console.warn('Không tải được ảnh vân', c.anh, e),
  );
  return m;
}
export function matTuong(id: string, c: LuaChon | undefined, mau: string): T.Material {
  if (c?.anh) return vanAnh('t' + id + mau, c, mau, false);
  return chatLieu((id === 'son' || id === 'voi' ? `giay:${id}${mau}` : `giay:${id}`) as Vl);
}
export const matSan = (id: string, c: LuaChon | undefined): T.Material => (c?.anh ? vanAnh('s' + id, c, '#ffffff', true) : chatLieu(`san:${id}`));
