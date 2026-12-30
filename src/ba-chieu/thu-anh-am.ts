// Bản xem thử `?thu-anh-am`: phòng khách mặc ánh ấm của `anh-am.ts` để so với hôm nay. Không ghi gì vào bản lưu.
import * as T from 'three';
import { ChanDo, lenAm, matNuong, VET_MON, vetTrong, type TuyAm } from './anh-am';
import { chatLieu } from './chat-lieu';
import type { DoNha } from './do-dat';
import { Khoi } from './khoi';
import { RX, RZ, SAN, type Tuong } from './nha';

const muot = (x: number) => Math.max(0, Math.min(1, x));
export class ThuAnhAm {
  readonly chan = new ChanDo();
  constructor(
    canh: T.Scene,
    nha: { goc: T.Group; tuong: Tuong[]; san: Record<string, T.Mesh> },
    private doNha: DoNha,
  ) {
    canh.add(this.chan.luoi);
    const kho = new Map<T.Material, T.Material>(),
      ban = (m: T.Material, o: TuyAm) => {
        let k = kho.get(m);
        if (!k) {
          k = m.clone();
          k.onBeforeCompile = m.onBeforeCompile;
          k.customProgramCacheKey = m.customProgramCacheKey;
          kho.set(m, lenAm(k, o));
        }
        return k;
      };
    const kem = chatLieu('giay:kem') as T.MeshStandardMaterial;
    for (const u of nha.tuong) {
      if (u.phong !== 'khach') continue;
      const toi = u.nhom.getObjectByName('bong-tuong');
      if (toi) toi.visible = false; // chỗ đó nay là chỗ sáng nhất
      for (const c of u.nhom.children) {
        if (!(c instanceof T.Mesh) || !(c.material instanceof T.MeshStandardMaterial)) continue;
        c.material = c === u.giay ? ban(kem, { tren: 1, tuong: 1 }) : ban(c.material, { tren: 0.9 });
      }
      u.giay = null;
      // gờ trần có dải đèn giấu phía sau
      const k = new Khoi(),
        L = u.nua * 2;
      k.hop(L, 0.024, 0.22, { at: [0, 2.665, 0.11], mau: '#fffaf0', bo: 0.008 });
      k.hop(L, 0.052, 0.024, { at: [0, 2.676, 0.215], mau: '#fffaf0', bo: 0.009 });
      for (const [z, w, m, cao] of [
        [0.09, 0.03, '#ffe9c4', 0.055],
        [0.125, 0.045, '#fcd7a2', 0.028],
        [0.172, 0.055, '#f3c08a', 0.008],
      ] as const)
        k.hop(L, 0.05, w, { at: [0, 2.665 + cao, z], mau: m, vl: 'den', bo: 0.004 });
      const g = k.ra();
      g.traverse((o) => {
        if (o instanceof T.Mesh && o.material instanceof T.MeshStandardMaterial) o.material = ban(o.material, { tren: 0.9 });
      });
      u.nhom.add(g);
    }
    const s = nha.san.khach,
      m = (chatLieu('san:go-sang') as T.MeshStandardMaterial).clone();
    m.color.set('#efcfa2');
    s.visible = false;
    // sàn: khuất sáng sát tường, ánh hắt chạy viền chân tường
    const g = matNuong(-RX - 0.18, RX + 0.18, -RZ - 0.15, RZ + 0.15, SAN + 0.002, 0.16, (x, z) => {
      const d = Math.min(RX - Math.abs(x), RZ + z);
      return [0.72 + 0.28 * muot(Math.pow(muot(d / 0.9), 0.6)), 0.21 + 0.3 * Math.exp(-Math.max(0, d) * 1.7)];
    });
    {
      const p = g.getAttribute('position'),
        uv = g.getAttribute('uv'),
        c = new Float32Array(p.count * 3).fill(1);
      for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) + 0.9, 0.5 - p.getZ(i));
      g.setAttribute('color', new T.BufferAttribute(c, 3));
    }
    const o = new T.Mesh(g, lenAm(m, { nuong: true, go: 0.5 }));
    o.receiveShadow = true;
    o.name = 'san-am';
    s.parent!.add(o);
  }
  /** Mỗi khung: gom chỗ đứng của mọi món đang hiện. Không cấp phát. */
  cap() {
    const c = this.chan;
    c.dau();
    this.doNha.nhom.forEach(this.mot);
    c.xong();
  }
  private mot = (g: T.Group, i: number) => {
    const m = this.doNha.tim(i),
      l = m && this.doNha.loai(m);
    if (!m || !l || m.id === 'goc-anh' || (l.be !== 'san' && l.be !== 'nho')) return;
    if (g.userData.boBong !== true) {
      // bóng cũ là tấm tô riêng; vài món có phần sứ cũng tên `bong` nên phải nhìn cả chất liệu
      for (const b of g.children) if (b.name === 'bong' && (b as T.Mesh).material instanceof T.ShaderMaterial) b.visible = false;
      g.userData.boBong = true;
    }
    if (!g.visible || !this.doNha.goc.visible) return;
    const s = l.be === 'san',
      y = g.position.y + (s ? 0.026 : 0.004),
      v = VET_MON[m.id] ?? 0,
      p = g.position;
    this.chan.bong(p.x, y, p.z, m.a, l.w * m.co * (s ? 0.92 : 0.8), l.d * m.co * (s ? 0.92 : 0.8), !!l.tron, s ? 0.3 : 0.06, s ? (v ? 0.46 : 0.54) : 0.5);
    if (v) this.chan.vet(p.x, y, p.z, m.a, l.w * m.co * 0.96, l.d * m.co * 0.94, 0.7, v * 1.35);
    const co = Math.cos(m.a) * m.co,
      si = Math.sin(m.a) * m.co;
    for (const q of vetTrong(g)) this.chan.vet(p.x + q[0] * co + q[2] * si, p.y + q[1] * m.co + 0.004, p.z - q[0] * si + q[2] * co, m.a, q[3] * m.co, q[4] * m.co, 0.62, 0.6);
  };
}
