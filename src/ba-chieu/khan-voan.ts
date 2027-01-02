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
      p.addScaledVector(d, -k)
        .applyMatrix4(m4.invert())
        .toArray(moi, i * 3);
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
    const k =
      sau *
      (1 - T.MathUtils.smoothstep(w, 0.35, 0.75)) *
      (1 - T.MathUtils.smoothstep(p.distanceTo(q), 0.1, 0.15)) *
      T.MathUtils.smoothstep(q.y - p.y, 0.022, 0.05);
    if (k < 1e-4) continue;
    d.fromBufferAttribute(n, i).applyMatrix3(e.getNormalMatrix(m4)).normalize();
    p.addScaledVector(d, -k)
      .applyMatrix4(m4.invert())
      .toArray(moi, i * 3);
  }
  return new T.BufferAttribute(moi, 3);
}

/** Da dưới vải lùi ra sau tối đa bao nhiêu mét. */
const LUI_TOI = 0.06;
/**
 * Giơ tay thì phần da sườn đang nằm dưới vải bị kéo phồng ra, cắt vào vải thành răng cưa. Tính sẵn cho mỗi đỉnh da quanh vai
 * khoảng cách tới mép vải: phần nằm dưới vải thì lúc vẽ lùi ra sau vải (`anDa` trong `sac-nguoi.ts`),
 * nên da luôn dừng đúng ở mép váy mà không để lại lỗ. Tính ở tư thế gốc (tay dang) nên không phụ thuộc dáng đang đứng.
 */
export function cheNach(da: T.SkinnedMesh, vai: T.SkinnedMesh[], xaNach = 0.045): T.BufferAttribute {
  // mỗi tệp có cỡ riêng nằm trong boneInverses: đưa hết về tư thế gốc của thân, rồi về mét
  const X = new Map(da.skeleton.bones.map((x, i) => [x.name, da.skeleton.boneInverses[i].clone().invert()])),
    cho = (t: string) => new T.Vector3().setFromMatrixPosition(X.get(t)!),
    that = (t: string) => da.skeleton.bones.find((x) => x.name === t)!.getWorldPosition(new T.Vector3()),
    co = that('hips').distanceTo(that('chest')) / cho('hips').distanceTo(cho('chest')),
    khop = [cho('arm_L').multiplyScalar(co), cho('arm_R').multiplyScalar(co)],
    dat = (l: T.SkinnedMesh) => {
      const g = l.geometry,
        gi = g.getAttribute('skinIndex'),
        gw = g.getAttribute('skinWeight'),
        ds = l.skeleton.bones.map((x, i) => (X.get(x.name) ?? new T.Matrix4()).clone().multiply(l.skeleton.boneInverses[i]).multiply(l.bindMatrix));
      return (i: number) => {
        const e = m4.elements.fill(0);
        for (let k = 0; k < 4; k++) {
          const w = gw.getComponent(i, k);
          if (!w) continue;
          const f = ds[gi.getComponent(i, k)].elements;
          for (let j = 0; j < 16; j++) e[j] += f[j] * w;
        }
        return m4;
      };
    };
  const a = da.geometry.getAttribute('position'),
    ra = new Float32Array(a.count),
    V: number[] = [],
    N: number[] = [],
    M: number[] = [],
    G: number[] = [],
    hoMep = new Set<number>(),
    q = new T.Vector3(),
    nm = new T.Matrix3(),
    gan = (v: T.Vector3) => khop.some((k) => v.distanceTo(k) < 0.13);
  for (const l of vai) {
    const g = l.geometry,
      b = g.getAttribute('position'),
      n = g.getAttribute('normal'),
      ix = g.index!.array,
      kh = new Map<string, number>(),
      goc = new Int32Array(b.count),
      canh = new Map<number, number>(),
      mt = dat(l);
    for (let i = 0; i < b.count; i++) {
      const k = b.getX(i).toFixed(4) + ',' + b.getY(i).toFixed(4) + ',' + b.getZ(i).toFixed(4);
      if (!kh.has(k)) kh.set(k, i);
      goc[i] = kh.get(k)!;
      p.fromBufferAttribute(b, i).applyMatrix4(mt(i)).multiplyScalar(co);
      if (!gan(p)) continue;
      q.fromBufferAttribute(n, i).applyMatrix3(nm.getNormalMatrix(m4)).normalize();
      V.push(p.x, p.y, p.z);
      N.push(q.x, q.y, q.z);
      G.push(goc[i] + 1e6 * vai.indexOf(l));
    }
    for (let i = 0; i < ix.length; i += 3)
      for (let j = 0; j < 3; j++) {
        const x = goc[ix[i + j]],
          y = goc[ix[i + ((j + 1) % 3)]];
        if (x === y) continue;
        const k = Math.min(x, y) * 65536 + Math.max(x, y);
        canh.set(k, (canh.get(k) ?? 0) + 1);
      }
    // mép hở của vải, thêm điểm giữa mỗi cạnh cho đều
    for (const [k, c] of canh) {
      if (c !== 1) continue;
      const x = Math.floor(k / 65536),
        y = k % 65536;
      hoMep.add(x + 1e6 * vai.indexOf(l)).add(y + 1e6 * vai.indexOf(l));
      p.fromBufferAttribute(b, x).applyMatrix4(mt(x)).multiplyScalar(co);
      q.fromBufferAttribute(b, y).applyMatrix4(mt(y)).multiplyScalar(co);
      if (gan(p)) M.push(p.x, p.y, p.z, (p.x + q.x) / 2, (p.y + q.y) / 2, (p.z + q.z) / 2);
    }
  }
  if (!M.length) return new T.BufferAttribute(ra, 1);
  const md = dat(da);
  for (let i = 0; i < a.count; i++) {
    p.fromBufferAttribute(a, i).applyMatrix4(md(i)).multiplyScalar(co);
    if (!gan(p)) continue;
    let d = 1e9,
      o = -1,
      m = 1e9;
    for (let k = 0; k < V.length; k += 3) {
      const e = (V[k] - p.x) ** 2 + (V[k + 1] - p.y) ** 2 + (V[k + 2] - p.z) ** 2;
      if (e < d) {
        d = e;
        o = k;
      }
    }
    for (let k = 0; k < M.length; k += 3) m = Math.min(m, (M[k] - p.x) ** 2 + (M[k + 1] - p.y) ** 2 + (M[k + 2] - p.z) ** 2);
    if (o < 0) continue;
    let duoi = d < 0.03 * 0.03 && (V[o] - p.x) * N[o] + (V[o + 1] - p.y) * N[o + 1] + (V[o + 2] - p.z) * N[o + 2] > 0;
    // gần nhất là đỉnh ngay mép: phải nằm về phía có vải mới là ở dưới
    if (duoi && hoMep.has(G[o / 3])) {
      let t = 0;
      for (let k = 0; k < V.length; k += 3) {
        const x = V[k] - V[o],
          y = V[k + 1] - V[o + 1],
          z = V[k + 2] - V[o + 2];
        if (x * x + y * y + z * z < 0.03 * 0.03) t += x * (p.x - V[o]) + y * (p.y - V[o + 1]) + z * (p.z - V[o + 2]);
      }
      duoi = t > 0;
    }
    ra[i] = Math.min(0.06, Math.sqrt(m)) * (duoi ? 1 : -1);
  }
  // đỉnh lẻ tính sai mà quanh nó đều nằm dưới vải thì theo số đông
  const ke = new Map<number, Set<number>>(),
    ia = da.geometry.index!.array,
    dau = new Map<string, number>(),
    chung = new Int32Array(a.count);
  for (let i = 0; i < a.count; i++) {
    const k = a.getX(i) + ',' + a.getY(i) + ',' + a.getZ(i);
    if (!dau.has(k)) dau.set(k, i);
    chung[i] = dau.get(k)!;
  }
  for (let i = 0; i < ia.length; i += 3)
    for (let j = 0; j < 3; j++) {
      const x = chung[ia[i + j]],
        y = chung[ia[i + ((j + 1) % 3)]];
      (ke.get(x) ?? ke.set(x, new Set()).get(x)!).add(y);
      (ke.get(y) ?? ke.set(y, new Set()).get(y)!).add(x);
    }
  for (let l = 0; l < 2; l++)
    for (const [x, ds] of ke) {
      if (ra[x] > 0.012) continue;
      let n = 0,
        t = 0;
      for (const y of ds)
        if (ra[y] > 0.012) {
          n++;
          t += ra[y];
        }
      if (n >= ds.size * 0.7) ra[x] = t / n;
    }
  // qua khỏi nách, ra tới bắp tay thì không bao giờ bỏ: tay áo cộc phủ lên tay, nhấc tay là thấy
  const doc = ['L', 'R'].map((b, k) =>
    cho('forearm_' + b)
      .multiplyScalar(co)
      .sub(khop[k])
      .normalize(),
  );
  for (const x of ke.keys()) {
    if (ra[x] <= 0) continue;
    p.fromBufferAttribute(a, x).applyMatrix4(md(x)).multiplyScalar(co);
    const k = p.distanceTo(khop[0]) < p.distanceTo(khop[1]) ? 0 : 1;
    ra[x] = T.MathUtils.lerp(ra[x], -0.02, T.MathUtils.smoothstep(q.subVectors(p, khop[k]).dot(doc[k]), xaNach, xaNach + 0.02));
  }
  // làm mượt để đường cắt không gấp khúc theo từng mặt
  for (let l = 0; l < 2; l++) {
    const cu = ra.slice();
    for (const [x, ds] of ke) {
      if (!cu[x]) continue;
      let t = 0;
      for (const y of ds) t += cu[y];
      ra[x] = cu[x] * 0.5 + (t / ds.size) * 0.5;
    }
  }
  // đổi ra quãng lùi lại (mét): dưới vải thì lùi hết, sang phần da hở thì tắt dần
  for (const x of ke.keys()) ra[x] = ra[x] ? LUI_TOI * T.MathUtils.smoothstep(ra[x], -0.008, 0.004) : 0;
  for (let i = 0; i < a.count; i++) ra[i] = ra[chung[i]];
  return new T.BufferAttribute(ra, 1);
}

/** Nẹp trước của cardigan len: các vòng đỉnh nối lệch nhau nên ống nẹp bị thắt ở hai chỗ. Nối lại từng cặp vòng theo đỉnh gần nhất. */
export function nanNep(g: T.BufferGeometry) {
  const p = g.getAttribute('position'),
    n = g.getAttribute('normal'),
    ix = g.index;
  if (!ix) return;
  let ra = [...ix.array];
  const d = [0, 1, 2].map(() => new T.Vector3()),
    nn = new T.Vector3();
  for (const ben of [-1, 1]) {
    const ds: number[] = [];
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i) * ben;
      if (x > 0.05 && x < 0.24 && p.getY(i) > -0.28 && p.getY(i) < 0.13 && p.getZ(i) > 0.25) ds.push(i);
    }
    ds.sort((a, b) => p.getY(a) - p.getY(b));
    const vong: number[][] = [];
    for (const i of ds)
      if (vong.length && p.getY(i) - p.getY(vong[vong.length - 1][0]) < 0.03) vong[vong.length - 1].push(i);
      else vong.push([i]);
    const so = vong[vong.length >> 1]?.length;
    while (vong.length && vong[0].length !== so) vong.shift();
    if (vong.length < 2 || so < 5 || vong.some((v) => v.length !== so)) continue;
    for (const v of vong) {
      const cx = v.reduce((s, i) => s + p.getX(i), 0) / so,
        cz = v.reduce((s, i) => s + p.getZ(i), 0) / so,
        goc = (i: number) => Math.atan2(p.getZ(i) - cz, p.getX(i) - cx);
      v.sort((a, b) => goc(a) - goc(b));
    }
    const co = new Set(vong.flat()),
      cu = ra;
    ra = [];
    for (let i = 0; i < cu.length; i += 3) if (!(co.has(cu[i]) && co.has(cu[i + 1]) && co.has(cu[i + 2]))) ra.push(cu[i], cu[i + 1], cu[i + 2]);
    const mat = (...t: number[]) => {
      t.forEach((i, k) => d[k].fromBufferAttribute(p, i));
      nn.fromBufferAttribute(n, t[0]);
      const ngoai = d[1].sub(d[0]).cross(d[2].sub(d[0])).dot(nn) > 0;
      ra.push(t[0], ngoai ? t[1] : t[2], ngoai ? t[2] : t[1]);
    };
    for (let q = 0; q + 1 < vong.length; q++) {
      const [a, b] = [vong[q], vong[q + 1]];
      let lech = 0,
        tot = 1e9;
      for (let k = 0; k < so; k++) {
        const s = a.reduce((t, i, j) => t + (p.getX(i) - p.getX(b[(j + k) % so])) ** 2 + (p.getZ(i) - p.getZ(b[(j + k) % so])) ** 2, 0);
        if (s < tot) [tot, lech] = [s, k];
      }
      for (let j = 0; j < so; j++) {
        const j2 = (j + 1) % so;
        mat(a[j], a[j2], b[(j + lech) % so]);
        mat(a[j2], b[(j2 + lech) % so], b[(j + lech) % so]);
      }
    }
  }
  g.setIndex(ra);
}
