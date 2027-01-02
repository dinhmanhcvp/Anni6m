// Khăn voan phủ ra ngoài gốc bím tóc tết: nơi tóc nhô quá mặt khăn thì nới khăn ra một chút, mượt dần ra xung quanh.
import * as T from 'three';

const TAM_LAN = 0.075,
  HO = 0.012,
  NHIEU_NHAT = 0.06;
const m4 = new T.Matrix4(),
  b4 = new T.Matrix4(),
  p = new T.Vector3(),
  chiSo = new T.Vector4(),
  nang = new T.Vector4();

/** Ma trận đưa một đỉnh từ toạ độ trong tệp ra toạ độ cảnh, theo xương. */
function maTran(l: T.SkinnedMesh, i: number, ra: T.Matrix4) {
  const g = l.geometry;
  chiSo.fromBufferAttribute(g.getAttribute('skinIndex') as T.BufferAttribute, i);
  nang.fromBufferAttribute(g.getAttribute('skinWeight') as T.BufferAttribute, i);
  const e = ra.elements.fill(0);
  for (let k = 0; k < 4; k++) {
    const w = nang.getComponent(k);
    if (!w) continue;
    const q = chiSo.getComponent(k);
    b4.multiplyMatrices(l.skeleton.bones[q].matrixWorld, l.skeleton.boneInverses[q]);
    for (let j = 0; j < 16; j++) e[j] += b4.elements[j] * w;
  }
  return ra.multiply(l.bindMatrix);
}
const goc = new WeakMap<T.BufferGeometry, T.BufferAttribute>();
const luoiXuong = (o: T.Object3D) => {
  const r: T.SkinnedMesh[] = [];
  o.traverse((x) => {
    if (x instanceof T.SkinnedMesh) r.push(x);
  });
  return r;
};
/** `toc` rỗng thì trả khăn về dáng gốc. */
export function neKhan(khan: T.Object3D, toc: T.Object3D | undefined, dau: T.Object3D) {
  for (const l of luoiXuong(khan)) {
    const g = l.geometry,
      cu = goc.get(g);
    if (cu) g.setAttribute('position', cu);
    else goc.set(g, g.getAttribute('position') as T.BufferAttribute);
  }
  if (!toc) return;
  const C = dau.getWorldPosition(new T.Vector3()),
    H: number[] = [];
  for (const l of luoiXuong(toc)) {
    const a = l.geometry.getAttribute('position');
    for (let i = 0; i < a.count; i++) {
      p.fromBufferAttribute(a, i).applyMatrix4(maTran(l, i, m4));
      H.push(p.x - C.x, p.y - C.y, p.z - C.z);
    }
  }
  for (const l of luoiXuong(khan)) {
    const g = l.geometry,
      a = goc.get(g)!,
      moi = new Float32Array(a.count * 3);
    let doi = false;
    for (let i = 0; i < a.count; i++) {
      p.fromBufferAttribute(a, i);
      p.toArray(moi, i * 3);
      maTran(l, i, m4);
      p.applyMatrix4(m4);
      const x = p.x - C.x,
        y = p.y - C.y,
        z = p.z - C.z,
        r = Math.hypot(x, z) || 1,
        dx = x / r,
        dz = z / r;
      let can = 0;
      for (let k = 0; k < H.length; k += 3) {
        const hy = H[k + 1] - y;
        if (hy > TAM_LAN || hy < -TAM_LAN) continue;
        const doc = H[k] * dx + H[k + 2] * dz;
        if (doc < r - HO) continue;
        const ngang = H[k] * -dz + H[k + 2] * dx,
          f = 1 - (ngang * ngang + hy * hy) / (TAM_LAN * TAM_LAN);
        if (f <= 0) continue;
        const q = Math.min(NHIEU_NHAT, doc - r + HO) * f * f * (3 - 2 * f);
        if (q > can) can = q;
      }
      if (can < 1e-4) continue;
      doi = true;
      // đưa khoảng nới về toạ độ trong tệp
      p.x += dx * can;
      p.z += dz * can;
      p.applyMatrix4(m4.invert()).toArray(moi, i * 3);
    }
    if (doi) g.setAttribute('position', new T.BufferAttribute(moi, 3));
  }
}

/** Áo sát nách phủ kín vai: lùi phần da ở đỉnh vai vào trong vải, để tay thò ra theo một đường gọn chứ không lốm đốm. Trả về chỗ đứng mới của các đỉnh. */
export function luiVai(l: T.SkinnedMesh, goc: T.BufferAttribute, vai: T.Vector3[]) {
  const n = l.geometry.getAttribute('normal'),
    moi = new Float32Array(goc.count * 3),
    d = new T.Vector3(),
    e = new T.Matrix3();
  for (let i = 0; i < goc.count; i++) {
    p.fromBufferAttribute(goc, i).toArray(moi, i * 3);
    maTran(l, i, m4);
    p.applyMatrix4(m4);
    for (const q of vai) {
      const xa = p.distanceTo(q);
      if (xa > 0.085) continue;
      const k = 0.013 * T.MathUtils.smoothstep(p.y - q.y, -0.03, 0.002) * (1 - T.MathUtils.smoothstep(xa, 0.05, 0.085));
      if (k < 1e-4) break;
      d.fromBufferAttribute(n, i).applyMatrix3(e.getNormalMatrix(m4)).normalize();
      p.addScaledVector(d, -k).applyMatrix4(m4.invert()).toArray(moi, i * 3);
      break;
    }
  }
  return new T.BufferAttribute(moi, 3);
}

/** Váy hở vai: phần sườn sát nách (theo xương ngực nhiều hơn xương tay) lùi vào trong váy, giơ tay không phồng ra ngoài vải. Cánh tay giữ nguyên. */
export function luiSuon(l: T.SkinnedMesh, goc: T.BufferAttribute, vai: T.Vector3[], sau = 0.045) {
  const n = l.geometry.getAttribute('normal'),
    gi = l.geometry.getAttribute('skinIndex'),
    gw = l.geometry.getAttribute('skinWeight'),
    tay = l.skeleton.bones.map((b) => /^(fore)?arm_/.test(b.name)),
    moi = new Float32Array(goc.count * 3),
    d = new T.Vector3(),
    e = new T.Matrix3();
  for (let i = 0; i < goc.count; i++) {
    p.fromBufferAttribute(goc, i).toArray(moi, i * 3);
    maTran(l, i, m4);
    p.applyMatrix4(m4);
    const q = vai.find((v) => p.distanceTo(v) < 0.15 && p.y < v.y + 0.01);
    if (!q) continue;
    let w = 0;
    for (let k = 0; k < 4; k++) if (tay[gi.getComponent(i, k)]) w += gw.getComponent(i, k);
    const k = sau * (1 - T.MathUtils.smoothstep(w, 0.35, 0.75)) * (1 - T.MathUtils.smoothstep(p.distanceTo(q), 0.1, 0.15)) * T.MathUtils.smoothstep(q.y - p.y, 0.022, 0.05);
    if (k < 1e-4) continue;
    d.fromBufferAttribute(n, i).applyMatrix3(e.getNormalMatrix(m4)).normalize();
    p.addScaledVector(d, -k).applyMatrix4(m4.invert()).toArray(moi, i * 3);
  }
  return new T.BufferAttribute(moi, 3);
}
