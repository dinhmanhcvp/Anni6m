// Đoạn kết: đọc xong lá thư thì trời tối, có người ôm bó hoa đợi ở cổng vườn; lại gần thì đứng cạnh nhau chụp một tấm trước nhà.
// Đây chỉ là một cảnh: không đóng game, không khoá và không xoá gì. Xong cảnh vẫn đi lại, bày đồ, chăm vườn như thường; đọc lại thư thì cảnh diễn lại.
import * as T from 'three';
import type { TienTrinh } from '../luu';
import { khoAnh } from '../luu';
import { amThanh } from '../am-thanh';
import { h } from '../giao-dien/chung';
import type { Vat } from './do-dat';
import { napGlb, saoGlb } from './kho-glb';
import { NguoiDoi } from './man';
import { batBong } from './nhe';

/** Ghi vào `kyNiem` khi hai người đã gặp nhau ở cổng. */
export const DA_GAP = 201;
/** Các chỗ đứng đợi quanh cổng: x, z, hướng. Lấy chỗ đầu tiên hợp với nơi nhân vật chính đang đứng. */
const DOI: [number, number, number][] = [
  [0.3, 12.4, Math.PI],
  [0.4, 12.5, 0],
  [0.2, 9.2, 0],
];
/** Lúc chụp: chỗ nhân vật chính, chỗ người đợi, máy ảnh. */
export const CHUP = { ta: [0.02, 11.6, 0.12], doi: [0.62, 11.55, -0.18], giua: [0.32, 0.78, 11.6], may: [0.32, 1.15, 15.2], rong: 1.56, tl: 1.25 } as const;

export interface NoiKet {
  canh: T.Scene;
  cao: (x: number, z: number) => number;
  ve: T.WebGLRenderer;
  tt: () => TienTrinh;
  daDoi(): void;
  maMoi(): number;
  bao(s: string, ms?: number): void;
  lop: HTMLElement;
  khung: HTMLElement;
  /** Mở sổ ở trang thứ i trong các trang thêm. */
  moSo(i: number): void;
  cuoi(giay: number): void;
  moMat(): void;
  xong(): void;
}

export class DoanKet {
  pha: 'doi' | 'gap' | 'chup' = 'doi';
  readonly vat: Vat = { x: 0, z: 0, w: 0, d: 0, a: 0, r: 0.2 };
  private may2 = new T.PerspectiveCamera(40, 1 / CHUP.tl, 0.1, 220);
  private hen = -1;
  private tep: Blob | null = null;
  private daDan = -1;
  private lan = 0;
  /** Chỗ nhân vật chính nhìn khi đứng gần. */
  readonly dau = new T.Vector3();
  private chop = h('div', { class: 'chop-sang' });
  private constructor(
    private noi: NoiKet,
    readonly nguoi: NguoiDoi,
  ) {}
  static async mo(noi: NoiKet, may: T.Camera): Promise<DoanKet> {
    const [n] = await Promise.all([NguoiDoi.mo(), napGlb('bo-hoa/bo-f')]);
    n.omHoa(saoGlb('bo-hoa/bo-f'));
    n.theo = true;
    n.tamVay = 5.5;
    batBong(n.goc);
    n.goc.traverse((o) => {
      o.raycast = () => {};
    });
    // dịch sẵn chất liệu lúc còn đang đọc thư, chờ tối đa một giây rưỡi
    await Promise.race([noi.ve.compileAsync(n.goc, may, noi.canh).catch(() => {}), new Promise((r) => setTimeout(r, 1500))]);
    return new DoanKet(noi, n);
  }
  get x() {
    return this.nguoi.goc.position.x;
  }
  get z() {
    return this.nguoi.goc.position.z;
  }
  private dat(x: number, z: number, a: number) {
    this.nguoi.dung(x, this.noi.cao(x, z), z, a);
    this.dau.set(x, this.nguoi.goc.position.y + 1.3, z);
    this.vat.x = x;
    this.vat.z = z;
  }
  /** Ra cổng đứng đợi. Nhân vật chính ở ngoài cổng thì đứng phía trong quay ra, ở trong vườn hay trong nhà thì đứng dưới cổng quay vào. */
  raCong(x: number, z: number, trongNha: boolean) {
    const xa = (c: readonly number[]) => Math.hypot(c[0] - x, c[1] - z) > 1.5;
    const c = trongNha ? DOI[0] : z > 12.6 ? (DOI.slice(1).find(xa) ?? DOI[2]) : (DOI.find(xa) ?? DOI[0]);
    this.dat(c[0], c[1], c[2]);
    this.pha = 'doi';
    this.noi.canh.add(this.nguoi.goc);
  }
  xa(x: number, z: number) {
    return Math.hypot(this.x - x, this.z - z);
  }
  // ---------- Chụp chung ----------
  /** Vào chỗ chụp, gọi lúc màn đang che. */
  vaoChup() {
    this.pha = 'chup';
    this.nguoi.theo = false;
    this.dat(...CHUP.doi);
    this.noi.khung.append(this.chop);
    this.veMay();
  }
  raChup() {
    this.pha = 'gap';
    this.hen = -1;
    this.nguoi.theo = true;
    this.chop.remove();
    this.noi.lop.replaceChildren();
  }
  private veMay() {
    this.tep = null;
    this.daDan = -1;
    const bam = h('button', { type: 'button', class: 'nut-dai chinh' }, 'Chụp'),
      thoi = h('button', { type: 'button', class: 'nut-dai phu' }, 'Xong');
    bam.addEventListener('click', () => {
      if (this.hen >= 0) return;
      amThanh.phat('cham');
      bam.disabled = true;
      bam.textContent = 'Cười nào';
      this.nguoi.cuoi(3);
      // tấm đầu cười híp mắt, chụp lại thì mở mắt, cứ thế thay phiên
      if (this.lan++ % 2) this.noi.moMat();
      else this.noi.cuoi(1.5);
      this.hen = 1.1;
    });
    thoi.addEventListener('click', () => {
      amThanh.phat('cham');
      this.noi.xong();
    });
    this.noi.lop.replaceChildren(h('div', { class: 'ket-chup', role: 'dialog', 'aria-label': 'Chụp ảnh chung' }, h('div', { class: 'nut-dai-anh' }, bam, thoi)));
  }
  /** Đặt máy vẽ vào chỗ chụp; màn hẹp thì mở rộng góc để hai người vẫn lọt khung. */
  datMay(may: T.PerspectiveCamera, nhin: T.Vector3) {
    may.position.set(...CHUP.may);
    nhin.set(...CHUP.giua);
    const xa = may.position.distanceTo(nhin);
    may.fov = Math.max(30, T.MathUtils.radToDeg(2 * Math.atan(CHUP.rong / 2 / xa / may.aspect)));
    may.updateProjectionMatrix();
    may.lookAt(nhin);
  }
  /** Gọi ngay trước khi vẽ khung thường, như góc chụp ảnh: chụp bằng chính máy vẽ rồi khung thường vẽ đè lên. */
  chup(dt: number, truocVe: (m: T.PerspectiveCamera) => void) {
    if (this.hen < 0 || (this.hen -= dt) > 0) return;
    this.hen = -1;
    const v = this.noi.ve,
      M = this.may2,
      W = Math.floor(Math.min(1080, v.domElement.width, v.domElement.height / CHUP.tl)),
      H = Math.floor(W * CHUP.tl),
      dpr = v.getPixelRatio(),
      cu = v.getViewport(new T.Vector4());
    M.position.set(...CHUP.may);
    const g3 = new T.Vector3(...CHUP.giua);
    M.fov = T.MathUtils.radToDeg(2 * Math.atan((CHUP.rong * CHUP.tl) / 2 / M.position.distanceTo(g3)));
    M.lookAt(g3);
    M.updateProjectionMatrix();
    M.updateMatrixWorld();
    v.setViewport(0, 0, W / dpr, H / dpr);
    truocVe(M);
    v.render(this.noi.canh, M);
    const gl = v.getContext(),
      d = new Uint8Array(W * H * 4);
    gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, d);
    v.setViewport(cu);
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const g = c.getContext('2d')!,
      im = g.createImageData(W, H);
    for (let y = 0; y < H; y++) im.data.set(d.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4);
    for (let i = 3; i < im.data.length; i += 4) im.data[i] = 255;
    g.putImageData(im, 0, 0);
    amThanh.phat('den');
    this.chop.classList.remove('chop');
    void this.chop.offsetWidth;
    this.chop.classList.add('chop');
    c.toBlob(
      (b) => {
        this.tep = b;
      },
      'image/jpeg',
      0.92,
    );
    this.hienAnh(c);
  }
  private hienAnh(c: HTMLCanvasElement) {
    c.className = 'anh-ket';
    const dan = h('button', { type: 'button', class: 'nut-dai chinh' }, 'Dán vào sổ'),
      tai = h('button', { type: 'button', class: 'nut-dai phu' }, 'Tải ảnh'),
      lai = h('button', { type: 'button', class: 'nut-dai phu' }, 'Chụp lại'),
      xong = h('button', { type: 'button', class: 'nut-dai phu' }, 'Xong');
    const lay = (): Promise<Blob | null> => (this.tep ? Promise.resolve(this.tep) : new Promise((r) => c.toBlob(r, 'image/jpeg', 0.92)));
    dan.addEventListener('click', async () => {
      amThanh.phat('cham');
      if (this.daDan >= 0) {
        this.noi.moSo(this.daDan);
        return;
      }
      dan.disabled = true;
      const t = await lay().then((b) => this.danSo(b));
      dan.disabled = false;
      if (t < 0) return;
      this.daDan = t;
      amThanh.phat('giay');
      dan.textContent = 'Mở sổ xem';
      this.noi.bao('Tấm ảnh đã nằm ở trang cuối cuốn sổ');
    });
    tai.addEventListener('click', () => {
      amThanh.phat('cham');
      void lay().then(taiVe);
    });
    lai.addEventListener('click', () => {
      amThanh.phat('cham');
      this.veMay();
    });
    xong.addEventListener('click', () => {
      amThanh.phat('cham');
      this.noi.xong();
    });
    this.noi.lop.replaceChildren(
      h('div', { class: 'phu-mo giua xem-dai', role: 'dialog', 'aria-label': 'Ảnh chung vừa chụp' }, h('div', { class: 'giua-dai' }, c), h('div', { class: 'nut-dai-anh' }, dan, tai, lai, xong)),
    );
  }
  /** Cất ảnh vào kho của máy, mở một trang sổ mới và dán vào giữa. Trả về số trang, âm là không cất được. */
  private async danSo(b: Blob | null): Promise<number> {
    const n = this.noi,
      so = n.tt().so;
    if (so.them.length >= 60) {
      n.bao('Sổ đã dày 60 trang tự thêm rồi.');
      return -1;
    }
    const ma = 'may:' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    if (b) await khoAnh.cat(ma, b);
    if (!b || !(await khoAnh.lay(ma))) {
      n.bao('Máy này chưa cất được ảnh. Bạn bấm Tải ảnh để giữ lại nhé.', 5000);
      return -1;
    }
    const id = 'them-' + n.maMoi();
    so.sua[id] = { nen: 'hong', net: [], manh: [{ i: n.maMoi(), k: 'anh', x: 0.5, y: 0.47, w: 0.66, goc: -2, tl: CHUP.tl, khung: 'lay-lien', anh: ma }] };
    so.them.push(id);
    n.daDoi();
    return so.them.length - 1;
  }
  huy() {
    this.chop.remove();
    this.nguoi.goc.removeFromParent();
    this.nguoi.huy();
  }
}
async function taiVe(b: Blob | null) {
  if (!b) return;
  const f = new File([b], 'anh-chung.jpg', { type: 'image/jpeg' }),
    nv = navigator as Navigator & { canShare?(d: ShareData): boolean };
  if (nv.canShare?.({ files: [f] })) {
    try {
      await nv.share({ files: [f] });
      return;
    } catch (e) {
      if ((e as Error)?.name === 'AbortError') return;
    }
  }
  const u = URL.createObjectURL(b),
    a = h('a', { href: u, download: 'anh-chung.jpg', target: '_blank', rel: 'noopener' });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 60000);
}
