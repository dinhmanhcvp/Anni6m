// Đồ nghề làm vườn cầm tay: túi hạt nghiêng đổ hạt lúc gieo, kéo cắt cành lúc hái. Chỉ dựng khi mở màn chăm vườn lần đầu.
import * as T from 'three';
import { amThanh } from '../am-thanh';
import { hoaNho } from './do';
import { Khoi, matCong, ngau, tron, type V3 } from './khoi';
import { batBong } from './nhe';

const VANG = '#e6b45c',
  NEN = 0.1;
/** Túi giấy miệng gập răng cưa, có hoa ở mặt trước, hạt đầy tới miệng. Gốc toạ độ ở chỗ tay cầm (giữa thân túi). */
function tuiHat(): { tui: T.Group; hoa: Map<string, T.Group> } {
  const k = new Khoi(),
    H = 0.2,
    W = 0.074,
    D = 0.036;
  const vach = (trong: number) =>
    matCong(
      (u, v) => {
        const a = u * Math.PI * 2,
          ph = 0.62 + 0.42 * Math.sin(Math.min(1, v * 1.25 + 0.1) * Math.PI * 0.62),
          vuong = (q: number, n: number) => Math.sign(q) * Math.pow(Math.abs(q), n),
          rang = v > 0.98 ? Math.abs(((u * 22) % 1) - 0.5) * 0.013 : 0;
        return [vuong(Math.cos(a), 0.55) * W * (0.92 + 0.08 * v) * trong, v * H - rang, vuong(Math.sin(a), 0.7) * D * ph * trong * (1 + 0.18 * v)];
      },
      66,
      10,
      true,
      (u, v) => {
        const e = 0.93 + 0.07 * v - 0.05 * Math.max(0, Math.cos(u * Math.PI * 4)) * (1 - v);
        return [e, e * 0.99, e * 0.965];
      },
    );
  k.nhom({ at: [0, -H * 0.5, 0] }, () => {
    k.them(vach(1), { mau: '#fae3bd', vl: 'rem' });
    k.them(vach(0.95), { mau: '#dcb583', vl: 'rem' });
    k.goi(W * 1.9, 0.012, D * 1.8, { at: [0, 0.004, 0], mau: '#e4c08e', vl: 'mo' });
    // dải ruy băng và nhãn tròn
    k.them(
      matCong(
        (u, v) => {
          const a = u * Math.PI * 2,
            y = 0.138 + v * 0.017,
            ph = 0.62 + 0.42 * Math.sin(Math.min(1, (y / H) * 1.25 + 0.1) * Math.PI * 0.62),
            w = (q: number, n: number) => Math.sign(q) * Math.pow(Math.abs(q), n);
          return [w(Math.cos(a), 0.55) * W * (0.92 + (0.08 * y) / H) * 1.025, y, w(Math.sin(a), 0.7) * D * ph * 1.035 * (1 + (0.18 * y) / H)];
        },
        44,
        1,
        true,
      ),
      { mau: '#e2858c', vl: 'rem' },
    );
    for (const s of [-1, 1]) k.them(new T.CylinderGeometry(0.041, 0.041, 0.004, 28), { at: [0, 0.074, s * D * 1.04], xoay: [Math.PI / 2, 0, 0], mau: '#fffaf0' });
    // hạt đầy tới miệng
    const r = ngau(4);
    k.cau(1, { at: [0, H * 0.86, 0], co: [W * 0.84, 0.014, D * 0.86], mau: '#5f3d2b', seg: 14 });
    for (let i = 0; i < 46; i++) {
      const a = i * 2.4,
        q = Math.sqrt(i / 46) * 0.86;
      k.cau(0.0068, {
        at: [Math.cos(a) * W * 0.86 * q, H * 0.862 + 0.013 * (1 - q * q), Math.sin(a) * D * 0.9 * q],
        co: [1, 0.75, 1.4],
        xoay: [0, r() * 6, 0],
        mau: tron('#7a4c30', '#c08a55', r()),
        vl: 'mo',
        seg: 6,
      });
    }
  });
  const tui = k.ra();
  return { tui, hoa: new Map() };
}
/** Hoa trên nhãn túi, mỗi màu nặn một lần. */
const hoaNhan = (mau: string) => {
  const k = new Khoi();
  for (const s of [-1, 1]) hoaNho(k, 0.032, mau, { at: [0, -0.026, s * 0.043], xoay: [(s * Math.PI) / 2, 0.2, 0], nhuy: '#f0bf5a' });
  return k.ra();
};
/** Một nửa kéo: lưỡi thép chỉ lên +Y, tay cầm là vòng tròn bên `s`. Chốt kéo ở gốc toạ độ. */
function nuaKeo(s: 1 | -1): T.Group {
  const k = new Khoi(),
    h = new T.Shape();
  h.moveTo(-0.012 * s, -0.012);
  h.lineTo(0.0145 * s, -0.01);
  h.quadraticCurveTo(0.027 * s, 0.05, 0.0015 * s, 0.135);
  h.quadraticCurveTo(-0.005 * s, 0.12, -0.0045 * s, 0.05);
  h.closePath();
  k.tam(h, 0.0052, { at: [0, 0, s * 0.0028 - 0.0026], mau: '#c9d2d8', mauTren: '#f4f8fa', vl: 'kim', vat: 0.0012 });
  const vong: V3[] = Array.from({ length: 22 }, (_, i): V3 => {
    const a = (i / 22) * Math.PI * 2;
    return [-s * 0.043 + Math.cos(a) * 0.0265, -0.092 + Math.sin(a) * 0.0365, 0];
  });
  k.ong(vong, 0.0092, { mau: '#e2858c', mauTren: '#f3b3b0', vl: 'bong', seg: 10, doan: 44, kin: true });
  k.ong(
    [
      [s * 0.003, 0.004, s * 0.0015],
      [-s * 0.008, -0.026, 0],
      [-s * 0.022, -0.052, 0],
      [-s * 0.03, -0.066, 0],
    ],
    (t) => 0.0078 + 0.0024 * t,
    { mau: '#eb9b9b', vl: 'bong', seg: 10, doan: 10 },
  );
  if (s > 0) {
    k.nhom({ at: [0, 0, 0.004], xoay: [Math.PI / 2, 0, 0] }, () => k.tru(0.0095, 0.007, { mau: VANG, vl: 'kim', seg: 18, bo: 0.002 }));
    k.hop(0.012, 0.0022, 0.002, { at: [0, 0, 0.0114], xoay: [0, 0, 0.6], mau: '#a8733f', bo: 0.001 });
  }
  return k.ra();
}

interface Canh {
  m: T.InstancedMesh;
  t: number;
  x: number;
  z: number;
}
export class DoVuon {
  readonly nhom = new T.Group();
  private tui: T.Group;
  private hoa: Map<string, T.Group>;
  private keo = new T.Group();
  private nua: [T.Group, T.Group];
  private tuiCon = 0;
  private tuiK = 0;
  private keoT = 9;
  private daCat = false;
  private canh: Canh[] = [];
  private hat: T.InstancedMesh;
  private roi: { x: number; y: number; z: number; vx: number; vy: number; vz: number; q: number }[] = [];
  private cho = 0;
  private m4 = new T.Matrix4();
  private e = new T.Euler();
  private q = new T.Quaternion();
  private v = new T.Vector3();
  private mot = new T.Vector3(1, 1, 1);
  constructor() {
    const t = tuiHat();
    this.tui = t.tui;
    this.hoa = t.hoa;
    this.nua = [nuaKeo(1), nuaKeo(-1)];
    this.keo.add(...this.nua);
    this.keo.scale.setScalar(1.75);
    this.tui.visible = this.keo.visible = false;
    const g = new T.IcosahedronGeometry(0.0085, 1);
    g.scale(1, 0.75, 1.35);
    this.hat = new T.InstancedMesh(g, new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 1 }), 90);
    const mau = new T.Color();
    for (let i = 0; i < 90; i++) this.hat.setColorAt(i, mau.set(tron('#7a4c30', '#c79157', (i * 0.37) % 1)));
    this.hat.count = 0;
    this.hat.frustumCulled = false;
    this.nhom.add(this.tui, this.keo, this.hat);
    this.nhom.name = 'do-vuon';
    batBong(this.tui);
    batBong(this.keo);
    this.nhom.traverse((o) => {
      o.raycast = () => {};
    });
  }
  /** Gieo ở (x, z): túi hiện trên tay, vài hạt rơi xuống đúng chỗ. */
  gieo(x: number, z: number, mau: string) {
    this.tuiCon = 1.25;
    for (const [m, g] of this.hoa) g.visible = m === mau;
    if (!this.hoa.has(mau)) {
      const g = hoaNhan(mau);
      this.hoa.set(mau, g);
      this.tui.add(g);
    }
    for (let i = 0; i < 9; i++) this.them(x + (Math.random() - 0.5) * 0.13, NEN + 0.42 + i * 0.05, z + (Math.random() - 0.5) * 0.13, 0, -0.3, 0);
  }
  private them(x: number, y: number, z: number, vx: number, vy: number, vz: number) {
    if (this.roi.length >= 90) this.roi.shift();
    this.roi.push({ x, y, z, vx, vy, vz, q: Math.random() * 6 });
  }
  /** Hái ở (x, z), hoa cao H: kéo khép lại ở cuống, nhành hoa bay lên rồi thu vào giỏ. */
  cat(x: number, z: number, H: number, hinh: T.BufferGeometry, vl: T.Material, yaw: number) {
    this.keoT = 0;
    this.daCat = false;
    this.keo.position.set(x + Math.sin(yaw) * 0.2, NEN + H * 0.62, z + Math.cos(yaw) * 0.2);
    // lưỡi kéo chĩa vào khóm hoa, mặt kéo ngửa lên phía người nhìn
    this.keo.rotation.set(-1.02, yaw, 0.32, 'YXZ');
    const m = new T.InstancedMesh(hinh, vl, 1);
    m.castShadow = false;
    m.frustumCulled = false;
    m.raycast = () => {};
    this.canh.push({ m, t: 0, x, z });
    this.nhom.add(m);
    if (this.canh.length > 6) this.bo(this.canh.shift()!);
  }
  private bo(c: Canh) {
    c.m.removeFromParent();
    c.m.dispose();
  }
  /** Mỗi khung hình; `tay` là chỗ bàn tay phải, `huong` là hướng mặt. */
  cap(dt: number, tay: T.Vector3 | null, huong: number) {
    this.tuiCon = Math.max(0, this.tuiCon - dt);
    this.tuiK += ((this.tuiCon > 0 ? 1 : 0) - this.tuiK) * Math.min(1, dt * 11);
    this.tui.visible = this.tuiK > 0.03 && !!tay;
    if (tay && this.tui.visible) {
      const s = Math.min(1, this.tuiK * 1.15),
        do2 = T.MathUtils.smoothstep(this.tuiCon, 0, 0.35) * this.tuiK;
      this.tui.position.set(tay.x + Math.sin(huong) * 0.05, tay.y - 0.005, tay.z + Math.cos(huong) * 0.05);
      // nghiêng miệng túi ra trước, lắc nhẹ cho hạt rơi
      this.tui.rotation.set(0.35 + 1.5 * do2 + 0.09 * Math.sin(this.tuiCon * 34) * do2, huong, 0, 'YXZ');
      this.tui.scale.setScalar(1.05 * s);
      this.cho -= dt;
      if (do2 > 0.7 && this.cho <= 0) {
        this.cho = 0.045;
        this.v.set((Math.random() - 0.5) * 0.08, 0.1, 0.01).applyEuler(this.tui.rotation).add(this.tui.position);
        this.them(this.v.x, this.v.y, this.v.z, Math.sin(huong) * 0.35, -0.1, Math.cos(huong) * 0.35);
      }
    }
    if (this.roi.length || this.hat.count) {
      this.roi = this.roi.filter((p) => {
        p.vy -= 5.2 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.z += p.vz * dt;
        p.q += dt * 7;
        return p.y > NEN - 0.02;
      });
      this.roi.forEach((p, i) => this.hat.setMatrixAt(i, this.m4.compose(this.v.set(p.x, p.y, p.z), this.q.setFromEuler(this.e.set(p.q, p.q * 0.7, 0)), this.mot)));
      this.hat.count = this.roi.length;
      this.hat.instanceMatrix.needsUpdate = true;
    }
    // kéo: hiện ra đang mở, khép lại, hé mở rồi tan
    if (this.keoT < 1.1) {
      this.keoT += dt;
      const t = this.keoT,
        S = T.MathUtils.smoothstep,
        hien = S(t, 0, 0.14) * (1 - S(t, 0.72, 0.98)),
        mo = 0.46 * (1 - S(t, 0.17, 0.3)) + 0.2 * S(t, 0.42, 0.6);
      this.keo.visible = hien > 0.02;
      this.keo.scale.setScalar(1.75 * (0.55 + 0.45 * hien) * (hien > 0.02 ? 1 : 0.001));
      this.nua[0].rotation.z = -mo;
      this.nua[1].rotation.z = mo;
      if (!this.daCat && t > 0.28) {
        this.daCat = true;
        amThanh.phat('cat');
      }
    } else this.keo.visible = false;
    if (this.canh.length)
      this.canh = this.canh.filter((c) => {
        c.t += dt;
        const t = Math.max(0, c.t - 0.3),
          len = 1 - Math.pow(1 - Math.min(1, t / 0.75), 3),
          s = 1 - T.MathUtils.smoothstep(t, 0.5, 0.95);
        if (s <= 0.01) {
          this.bo(c);
          return false;
        }
        const g = 0.9 * s;
        c.m.setMatrixAt(
          0,
          this.m4.compose(this.v.set(c.x, NEN + len * 0.34, c.z), this.q.setFromEuler(this.e.set(0, len * 1.1, len * 0.16)), this.mot.set(g, g, g)),
        );
        this.mot.set(1, 1, 1);
        c.m.instanceMatrix.needsUpdate = true;
        return true;
      });
  }
}
