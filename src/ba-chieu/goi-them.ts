// Gối tựa xếp thêm trên sofa và giường, theo số và màu đã chọn trong khay trang trí.
import * as T from 'three';
import { goiMau } from '../du-lieu/trang-tri';
import type { Mon3 } from '../luu';
import { Khoi, tron, type V3 } from './khoi';

type Cho = [V3, V3, number];
/** Chỗ đặt từng gối: vị trí, góc xoay, cỡ. Khoá là món, dáng nào khác thì thêm `#số`. */
const CHO: Record<string, Cho[]> = {
  'sofa-nhung': [
    [[-0.12, 0.68, 0.0], [-0.28, 0.12, 0.1], 0.4],
    [[0.1, 0.65, 0.16], [-0.34, -0.14, -0.12], 0.34],
    [[-0.44, 0.65, 0.15], [-0.34, 0.24, 0.14], 0.34],
  ],
  'sofa-nhung#3': [
    [[-0.02, 0.6, 0.04], [-0.3, 0.1, 0.08], 0.42],
    [[-0.42, 0.55, 0.12], [-0.36, -0.12, -0.1], 0.34],
    [[-0.72, 0.56, 0.1], [-0.34, 0.2, 0.12], 0.34],
  ],
  'giuong#3': [
    [[0.02, 0.8, -0.36], [-0.72, 0.05, 0.05], 0.36],
    [[-0.4, 0.78, -0.3], [-0.84, 0.18, 0.12], 0.31],
    [[0.42, 0.78, -0.29], [-0.84, -0.18, -0.12], 0.31],
  ],
  giuong: [
    [[0.02, 0.82, -0.5], [-0.72, 0.05, 0.05], 0.36],
    [[-0.36, 0.79, -0.44], [-0.84, 0.18, 0.12], 0.31],
    [[0.37, 0.79, -0.43], [-0.84, -0.18, -0.12], 0.31],
  ],
};
export function xepGoi(g: T.Group, m: Mon3) {
  const ds = CHO[`${m.id}#${m.kieu ?? 0}`] ?? CHO[m.id];
  if (!ds) return;
  const k = new Khoi(),
    mau = m.mauGoi ?? goiMau[0];
  ds.slice(0, m.goi).forEach(([at, xoay, co], i) =>
    k.nhom({ at, xoay }, () => {
      const c = i === 0 ? mau : tron(mau, i === 1 ? '#fff6ea' : '#8a5a4a', i === 1 ? 0.45 : 0.14);
      k.goi(co, 0.14, co * 0.94, { xoay: [Math.PI / 2, 0, 0], mau: c, vl: i === 1 ? 'len' : 'vai', phong: 0.72 });
      // viền chỉ nổi quanh mép
      const r = co / 2,
        p: V3[] = [];
      for (let j = 0; j <= 32; j++) {
        const a = (j / 32) * Math.PI * 2,
          s = (v: number) => Math.sign(v) * Math.pow(Math.abs(v), 0.5);
        p.push([s(Math.cos(a)) * r * 0.985, s(Math.sin(a)) * r * 0.925, 0]);
      }
      k.ong(p, 0.006, { mau: tron(c, '#8a5040', 0.22), vl: 'vai', doan: 48, seg: 6 });
    }),
  );
  const o = k.ra();
  o.name = 'goi-them';
  g.add(o);
}
