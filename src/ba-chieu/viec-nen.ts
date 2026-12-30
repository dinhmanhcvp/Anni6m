// Việc nền lúc đang chơi: chia nhỏ, mỗi khung làm một mẩu, mẩu nào nặng thì nghỉ thêm vài khung. Hâm sẵn hình, ảnh, cách tô của đồ tải sau.
import * as T from 'three';
import { sauRieng } from './nhe';

/** Lớp riêng để hâm đồ mới: ống kính hâm chỉ thấy lớp này nên không vẽ lại cả cảnh. */
const LOP_HAM = 5;

export class ViecNen {
  private hang: { f: () => void; le: boolean }[] = [];
  private roi: (() => void)[] = [];
  private nghi = 0;
  /** Việc chưa ai cần tới (quần áo còn trong tủ): chỉ làm lúc đứng yên và hàng chính đã hết. */
  luc(f: () => void) {
    this.roi.push(f);
  }
  /** Xếp một mẩu việc, trả lời hứa khi làm xong. `gap`: chen lên đầu hàng. `le`: việc của máy vẽ, mỗi khung chỉ một. */
  viec<R>(f: () => R, gap = false, le = false): Promise<R> {
    return new Promise((xong, hong) => {
      const v = {
        le,
        f: () => {
          try {
            xong(f());
          } catch (e) {
            hong(e);
          }
        },
      };
      if (gap) this.hang.unshift(v);
      else this.hang.push(v);
    });
  }
  get con() {
    return this.hang.length;
  }
  /** Gọi mỗi khung, trước khi vẽ. `ban`: đang đi hay đang xoay thì làm thưa hơn. `muc`: số ms được dùng liền trong khung này, cho lúc có màn che hoặc máy đang đứng yên; 0 là làm nhẹ tay. */
  lam(ban: boolean, muc = 0) {
    if (this.nghi > 0 && !muc) {
      this.nghi--;
      return;
    }
    const a = performance.now();
    const coViec = this.hang.length > 0;
    let ms = 0;
    // việc nhỏ thì làm liền vài mẩu, tới 3 ms là dừng
    for (let v = this.hang.shift(); v; v = muc ? (ms < muc ? this.hang.shift() : undefined) : ms < 3 && !v.le ? this.hang.shift() : undefined) {
      v.f();
      ms = performance.now() - a;
    }
    if (!coViec && !ban) {
      this.roi.shift()?.();
      ms = performance.now() - a;
    }
    // làm lâu bao nhiêu thì nghỉ bấy nhiêu, để hai khung nặng không đi liền nhau
    this.nghi = Math.min(10, Math.floor(ms / (ban ? 3 : 6))) + (ban ? 1 : 0);
  }
}

/** Đưa đồ mới lên máy vẽ từng chút: ảnh một mẩu, cách tô một mẩu, rồi vẽ thử vào một chấm nhỏ để nhận lưới. */
export class HamDan {
  private may = new T.PerspectiveCamera(40, 1, 0.1, 220);
  private da = new WeakSet<object>();
  private daSoi = new WeakSet<object>();
  private co = new T.Vector2();
  constructor(
    private ve: T.WebGLRenderer,
    private canh: T.Scene,
    private nen: ViecNen,
  ) {
    this.may.layers.set(LOP_HAM);
    canh.traverse((o) => {
      if ((o as T.Light).isLight) o.layers.enable(LOP_HAM);
    });
  }
  /** `soi`: cách tô khi soi trong gương khác khi vẽ thẳng, nên dịch thêm bản cho gương. */
  xep(g: T.Object3D, soi: T.WebGLRenderTarget | null = null, gap = false, roi = false) {
    const { ve, canh, nen, da } = this;
    let lo: T.Object3D[] = [],
      nang = 0;
    const viec: (() => void)[] = [],
      luoi: (() => void)[] = [],
      day = () => {
        const ds = lo;
        lo = [];
        nang = 0;
        if (ds.length) luoi.push(() => this.ve1(ds));
      };
    sauRieng(g);
    g.traverse((o) => {
      const m = o as T.Mesh;
      if (!m.geometry || !m.material || (o as { isReflector?: boolean }).isReflector) return;
      let moi = !da.has(m.geometry);
      for (const v of [m.material].flat() as T.Material[]) {
        for (const a of Object.values(v))
          if (a instanceof T.Texture && a.image && !a.isRenderTargetTexture && !da.has(a)) {
            da.add(a);
            viec.push(() => ve.initTexture(a));
          }
        if (!da.has(v)) {
          da.add(v);
          moi = true;
          viec.push(() => void ve.compile(m, this.may, canh));
        }
        if (soi && !this.daSoi.has(v) && this.daSoi.add(v))
          viec.push(() => {
            const cu = ve.getRenderTarget();
            ve.setRenderTarget(soi);
            ve.compile(m, this.may, canh);
            ve.setRenderTarget(cu);
          });
      }
      if (!moi) return;
      da.add(m.geometry);
      let b = m.geometry.index?.array.byteLength ?? 0;
      for (const a of Object.values(m.geometry.attributes)) if (!da.has(a) && 'array' in a) b += a.array.byteLength;
      lo.push(o);
      nang += b;
      if (nang > 300000 || lo.length > 11) day();
    });
    day();
    const ds = [...viec, ...luoi];
    if (gap) ds.reverse();
    for (const v of ds)
      if (roi)
        nen.luc(() => {
          try {
            v();
          } catch {
            /* hâm hỏng thì lúc dùng tới sẽ tự dịch */
          }
        });
      else void nen.viec(v, gap, true).catch(() => {});
  }
  /** Đã hâm bằng cách khác (lúc mở game) thì ghi lại cho khỏi làm hai lần. */
  coi(g: T.Object3D) {
    g.traverse((o) => {
      const m = o as T.Mesh;
      if (!m.geometry || !m.material) return;
      this.da.add(m.geometry);
      for (const v of [m.material].flat() as T.Material[]) {
        this.da.add(v);
        for (const a of Object.values(v)) if (a instanceof T.Texture) this.da.add(a);
      }
    });
  }
  private ve1(ds: T.Object3D[]) {
    const { ve } = this,
      an: T.Object3D[] = [],
      cat: T.Object3D[] = [];
    for (const o of ds) {
      let goc: T.Object3D | null = o;
      while (goc && goc !== this.canh) {
        if (!goc.visible) {
          an.push(goc);
          goc.visible = true;
        }
        goc = goc.parent;
      }
      o.layers.enable(LOP_HAM);
      if (o.frustumCulled) {
        cat.push(o);
        o.frustumCulled = false;
      }
    }
    ve.getSize(this.co);
    ve.setScissorTest(true);
    ve.setScissor(0, 0, 1, 1);
    ve.setViewport(0, 0, 1, 1);
    try {
      ve.render(this.canh, this.may);
    } finally {
      for (const o of an) o.visible = false;
      for (const o of cat) o.frustumCulled = true;
      for (const o of ds) o.layers.disable(LOP_HAM);
      ve.setScissorTest(false);
      ve.setViewport(0, 0, this.co.x, this.co.y);
    }
  }
}

/** Món về trễ, lúc Ngọc Anh đã đứng đó: lớn dần từ dưới đất lên cho êm, không hiện phụt ra. */
export class MocLen {
  private ds: { g: T.Object3D; k: number; y: number }[] = [];
  them(g: T.Object3D, cho = 0) {
    this.ds.push({ g, k: -cho, y: g.scale.y });
    g.scale.y = 0.001 * g.scale.y;
  }
  cap(dt: number) {
    for (let i = this.ds.length - 1; i >= 0; i--) {
      const q = this.ds[i];
      let hien = true;
      for (let o: T.Object3D | null = q.g; o; o = o.parent) if (!o.visible) hien = false;
      q.k = hien ? q.k + dt / 0.75 : 1;
      const k = Math.min(1, Math.max(0, q.k)),
        e = 1 - (1 - k) ** 3;
      q.g.scale.y = q.y * Math.max(0.001, e * (1 + 0.18 * Math.sin(e * Math.PI) * (1 - k)));
      if (k >= 1) {
        q.g.scale.y = q.y;
        this.ds.splice(i, 1);
      }
    }
  }
}
