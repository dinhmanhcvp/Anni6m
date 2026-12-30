// Khung vẽ, máy quay và ngón tay. Mỗi cảnh (phòng, vườn) tự vẽ và tự xử lý chạm trong hệ toạ độ riêng.
export interface Diem {
  x: number;
  y: number;
}
export interface Canh {
  rong: number;
  cao: number;
  ve(g: CanvasRenderingContext2D, t: number, dt: number): void;
  /** Trả về true nếu cảnh nhận cú chạm này (đang kéo món gì đó), false thì ngón tay dùng để dạo ngang. */
  nhan?(p: Diem): boolean;
  keo?(p: Diem, man: Diem): void;
  tha?(p: Diem, man: Diem): void;
  cham?(p: Diem): void;
}

export const itChuyenDong = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const mem = (a: number, b: number, dt: number, toc = 10) => b + (a - b) * Math.exp(-toc * dt);

export class SanKhau {
  readonly khung: HTMLCanvasElement;
  readonly g: CanvasRenderingContext2D;
  canh: Canh | null = null;
  rong = 390;
  cao = 844;
  k = 0.5;
  x = 0;
  y = 0; // máy quay
  le = { tren: 60, duoi: 90 }; // phần màn hình bị giao diện che
  private kDich = 0.5;
  private vx = 0;
  private xDich: number | null = null;
  private tay: { id: number; dau: Diem; truoc: Diem; luc: number; kieu: 'cho' | 'dao' | 'canh' } | null = null;
  private truoc = 0;
  private dpr = 1;
  private nghi = false;
  sauKhung: (() => void) | null = null;

  constructor(khung: HTMLCanvasElement) {
    this.khung = khung;
    this.g = khung.getContext('2d', { alpha: false })!;
    khung.addEventListener('pointerdown', (e) => this.xuong(e));
    addEventListener('pointermove', (e) => this.di(e));
    addEventListener('pointerup', (e) => this.len(e));
    addEventListener('pointercancel', (e) => this.len(e, true));
    khung.addEventListener(
      'wheel',
      (e) => {
        this.xDich = null;
        this.x += (e.deltaX + e.deltaY) / this.k;
        this.kep();
      },
      { passive: true },
    );
    document.addEventListener('visibilitychange', () => {
      this.nghi = document.hidden;
      if (!this.nghi) {
        this.truoc = 0;
        requestAnimationFrame(this.vong);
      }
    });
    new ResizeObserver(() => this.doCo()).observe(khung.parentElement!);
    this.doCo();
    requestAnimationFrame(this.vong);
  }

  private doCo() {
    const r = this.khung.parentElement!.getBoundingClientRect();
    if (!r.width || !r.height) return;
    this.rong = r.width;
    this.cao = r.height;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    this.khung.width = Math.round(r.width * this.dpr);
    this.khung.height = Math.round(r.height * this.dpr);
    this.k = this.tinhK();
    this.kep();
  }
  private tinhK() {
    if (!this.canh) return this.kDich;
    return Math.max((this.cao - this.le.tren - this.le.duoi) / this.canh.cao, this.rong / this.canh.rong);
  }
  private kep() {
    if (!this.canh) return;
    const toiDa = this.canh.rong - this.rong / this.k;
    this.x = Math.min(Math.max(0, this.x), Math.max(0, toiDa));
    // chân cảnh luôn đứng ngay trên phần giao diện phía dưới
    this.y = this.canh.cao - (this.cao - this.le.duoi) / this.k;
  }
  datLe(tren: number, duoi: number) {
    this.le = { tren, duoi };
  }
  doiCanh(c: Canh, giuaX: number) {
    this.canh = c;
    this.k = this.kDich = this.tinhK();
    this.vx = 0;
    this.xDich = null;
    this.x = giuaX - this.rong / this.k / 2;
    this.kep();
  }
  luotToi(giuaX: number) {
    this.xDich = giuaX;
    this.vx = 0;
  }
  sangCanh(m: Diem): Diem {
    return { x: this.x + m.x / this.k, y: this.y + m.y / this.k };
  }
  sangMan(p: Diem): Diem {
    return { x: (p.x - this.x) * this.k, y: (p.y - this.y) * this.k };
  }
  trongKhung(e: { clientX: number; clientY: number }): Diem {
    const r = this.khung.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }
  giuaMan() {
    return this.x + this.rong / this.k / 2;
  }

  private xuong(e: PointerEvent) {
    if (this.tay || !this.canh || (e.pointerType === 'mouse' && e.button !== 0)) return;
    const m = this.trongKhung(e);
    this.vx = 0;
    this.xDich = null;
    const nhan = this.canh.nhan?.(this.sangCanh(m)) ?? false;
    this.tay = { id: e.pointerId, dau: m, truoc: m, luc: performance.now(), kieu: nhan ? 'canh' : 'cho' };
  }
  /** Khay đồ gọi khi ngón tay kéo một món từ khay lên phòng. */
  noiTay(e: PointerEvent) {
    const m = this.trongKhung(e);
    this.tay = { id: e.pointerId, dau: m, truoc: m, luc: performance.now(), kieu: 'canh' };
  }
  private di(e: PointerEvent) {
    const t = this.tay;
    if (!t || t.id !== e.pointerId || !this.canh) return;
    const m = this.trongKhung(e);
    if (t.kieu === 'canh') {
      this.canh.keo?.(this.sangCanh(m), m);
      t.truoc = m;
      return;
    }
    if (t.kieu === 'cho' && Math.hypot(m.x - t.dau.x, m.y - t.dau.y) > 7) t.kieu = 'dao';
    if (t.kieu === 'dao') {
      const dx = (m.x - t.truoc.x) / this.k;
      this.x -= dx;
      this.vx = -dx * 60 * 0.6 + this.vx * 0.4;
      this.kep();
    }
    t.truoc = m;
  }
  private len(e: PointerEvent, huy = false) {
    const t = this.tay;
    if (!t || t.id !== e.pointerId || !this.canh) return;
    this.tay = null;
    const m = huy ? t.truoc : this.trongKhung(e);
    if (t.kieu === 'canh') this.canh.tha?.(this.sangCanh(m), m);
    else if (t.kieu === 'cho' && !huy) this.canh.cham?.(this.sangCanh(m));
  }
  /** Khi đang kéo món đồ sát mép thì cảnh tự trôi theo. */
  troiMep(m: Diem, dt: number) {
    const le = 46,
      v = 620;
    if (m.x < le) this.x -= v * dt * (1 - m.x / le);
    else if (m.x > this.rong - le) this.x += v * dt * (1 - (this.rong - m.x) / le);
    else return;
    this.kep();
  }

  private vong = (t: number) => {
    if (this.nghi) return;
    const dt = this.truoc ? Math.min(0.05, (t - this.truoc) / 1000) : 0.016;
    this.truoc = t;
    if (this.canh) {
      this.kDich = this.tinhK();
      if (Math.abs(this.kDich - this.k) > 0.0004) {
        const giua = this.giuaMan();
        this.k = mem(this.k, this.kDich, dt, 9);
        this.x = giua - this.rong / this.k / 2;
      } else this.k = this.kDich;
      if (this.xDich !== null) {
        const d = this.xDich - this.rong / this.k / 2;
        this.x = mem(this.x, d, dt, 4);
        if (Math.abs(this.x - d) < 2) this.xDich = null;
      } else if (this.tay?.kieu !== 'dao' && Math.abs(this.vx) > 4) {
        this.x += this.vx * dt;
        this.vx *= Math.exp(-4 * dt);
      }
      this.kep();
      const g = this.g,
        s = this.dpr * this.k;
      g.setTransform(s, 0, 0, s, -this.x * s, -this.y * s);
      this.canh.ve(g, t / 1000, dt);
      this.sauKhung?.();
    }
    requestAnimationFrame(this.vong);
  };
  /** Vùng cảnh đang nhìn thấy, tính cả phần nằm sau giao diện. */
  vung() {
    return { x: this.x, y: this.y, w: this.rong / this.k, h: this.cao / this.k };
  }
}
