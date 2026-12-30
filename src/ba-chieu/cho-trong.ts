// Tìm chỗ đứng trống: đẩy người ra khỏi đồ vừa thả, tìm chỗ sàn trống cho vật kỷ niệm.
import type { Vat } from './do-dat';

/** Đứng ở (x, z) thì lún vào vật nào sâu nhất bao nhiêu mét; từ 0 trở xuống là chỗ trống. */
export const doLun = (ds: Vat[], x: number, z: number, rn: number): number => {
  let g = -1e9;
  for (const v of ds) {
    const dx = x - v.x,
      dz = z - v.z;
    if (v.r) g = Math.max(g, v.r + rn - Math.hypot(dx, dz));
    else {
      const c = Math.cos(v.a),
        s = Math.sin(v.a);
      g = Math.max(g, Math.min(v.w / 2 + rn - Math.abs(dx * c - dz * s), v.d / 2 + rn - Math.abs(dx * s + dz * c)));
    }
  }
  return g;
};

export interface LuoiO {
  chan: Uint8Array;
  NX: number;
  NZ: number;
  O: number;
  X0: number;
  Z0: number;
}
/** Ô trống gần (x, z) nhất trong các ô `trong` cho phép. Bỏ qua kẽ hở bị đồ vây kín khi còn vùng rộng hơn, để không kẹt trong kẽ. */
export function oGanNhat(l: LuoiO, x: number, z: number, trong: (x: number, z: number) => boolean): [number, number] | null {
  const { chan, NX, NZ, O, X0, Z0 } = l,
    vung = new Int32Array(NX * NZ).fill(-1),
    co: number[] = [],
    cho: number[] = [];
  for (let j = 0; j < NZ; j++)
    for (let i = 0; i < NX; i++) {
      const n = j * NX + i;
      if (!chan[n] && trong(X0 + (i + 0.5) * O, Z0 + (j + 0.5) * O)) vung[n] = -2;
    }
  for (let n0 = 0; n0 < vung.length; n0++) {
    if (vung[n0] !== -2) continue;
    const s = co.length;
    let k = 0;
    cho.length = 0;
    cho.push(n0);
    vung[n0] = s;
    while (cho.length) {
      const n = cho.pop()!,
        i = n % NX;
      k++;
      for (const m of [i ? n - 1 : -1, i < NX - 1 ? n + 1 : -1, n - NX, n + NX])
        if (m >= 0 && m < vung.length && vung[m] === -2) {
          vung[m] = s;
          cho.push(m);
        }
    }
    co.push(k);
  }
  const du = Math.min(24, Math.max(0, ...co));
  let gan = 1e9,
    r: [number, number] | null = null;
  for (let n = 0; n < vung.length; n++) {
    if (vung[n] < 0 || co[vung[n]] < du) continue;
    const X = X0 + ((n % NX) + 0.5) * O,
      Z = Z0 + (Math.floor(n / NX) + 0.5) * O,
      d = (X - x) ** 2 + (Z - z) ** 2;
    if (d < gan) {
      gan = d;
      r = [X, Z];
    }
  }
  return r;
}

/** Chỗ sàn trống gần (x, z), dò theo vòng rộng dần; không có thì trả lại đúng chỗ đó. */
export function sanTrong(ds: Vat[], x: number, z: number, rn: number, trong: (x: number, z: number) => boolean): [number, number] {
  for (let r = 0; r < 6; r += 0.2)
    for (let i = 0, n = r ? Math.ceil(r * 16) : 1; i < n; i++) {
      const X = x + Math.cos((i / n) * 6.2832) * r,
        Z = z + Math.sin((i / n) * 6.2832) * r;
      if (trong(X, Z) && doLun(ds, X, Z, rn) <= 0) return [X, Z];
    }
  return [x, z];
}
