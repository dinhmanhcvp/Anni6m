// Kho mô hình .glb dùng chung: nạp một lần, nhân bản nhiều lần, đổi màu từng nhóm vật liệu.
import * as T from 'three';
import { GLTFLoader, type GLTF } from 'three/addons/loaders/GLTFLoader.js';
import { lenAm, lenAmNhom, type TuyAm } from './anh-am';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/** Mặt gương vẽ giả: chuyển sắc theo góc nhìn, hai vệt sáng chéo; nhẹ hơn soi thật. */
function mattGuong(m: T.MeshStandardMaterial) {
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      '#include <opaque_fragment>',
      `vec3 rG = reflect(-normalize(vViewPosition), normal); float sG = clamp(dot(outgoingLight, vec3(.33)), .12, 1.05), qG = rG.x * 1.1 + rG.y * .9; vec3 gG = mix(vec3(.62, .60, .62), vec3(.80, .89, .93), smoothstep(-.55, .5, rG.y + rG.x * .4)); gG += (smoothstep(.0, .03, qG) * smoothstep(.17, .14, qG) + .7 * smoothstep(.2, .22, qG) * smoothstep(.27, .25, qG)) * .13; outgoingLight = gG * sG;
#include <opaque_fragment>`,
    );
  };
  m.customProgramCacheKey = () => 'guong-gia';
}
const may = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder),
  kho = new Map<string, T.Group>(),
  cho = new Map<string, Promise<T.Group>>();
/** Tệp mà trang đã gọi sớm ngay trong the-gioi.html, trước cả khi mã tải xong. */
const som = (globalThis as unknown as { napSom?: Record<string, Promise<ArrayBuffer | null> | undefined> }).napSom ?? {};
/** Tải một tệp .glb: dùng bản gọi sớm nếu có, mạng chập chờn thì thử lại hai lần rồi mới báo lỗi. */
export async function taiGlb(ten: string): Promise<GLTF> {
  const p = som[ten];
  if (p) {
    delete som[ten];
    const b = await p;
    if (b)
      try {
        return await may.parseAsync(b, './mo-hinh/');
      } catch {
        /* tệp gọi sớm bị hỏng: tải lại như thường */
      }
  }
  for (let i = 0; ; i++)
    try {
      return await may.loadAsync(`./mo-hinh/${ten}.glb`);
    } catch (e) {
      if (i > 1) throw e;
      await new Promise((r) => setTimeout(r, 500 + i * 1500));
    }
}
export function napGlb(ten: string): Promise<T.Group> {
  let p = cho.get(ten);
  if (!p) {
    p = taiGlb(ten).then((g) => {
      g.scene.updateMatrixWorld(true);
      g.scene.traverse((o) => {
        if (!(o instanceof T.Mesh)) return;
        o.castShadow = o.receiveShadow = true;
        const m = o.material as T.MeshStandardMaterial;
        if (m.map) m.map.anisotropy = 4;
        if (m.name === 'guong') {
          m.metalness = 0.15;
          m.roughness = 0.18;
          m.color.set('#dfeaec');
          m.emissive.set('#9fb4ba');
          m.emissiveIntensity = 0.25;
          mattGuong(m);
          m.side = T.DoubleSide;
        }
        if (m.name === 'lua' || m.name === 'den_hat' || m.name === 'den_dai') {
          m.emissive.set('#ffc766');
          m.emissiveIntensity = 1.4;
        }
        if (m.name === 'chup_den') {
          m.emissive.set('#ffbe7a');
          m.emissiveIntensity = 0.75;
        }
        if (m.name === 'voan_man') {
          m.transparent = true;
          m.opacity = 0.5;
          m.depthWrite = false;
          m.side = T.DoubleSide;
          m.emissive.set('#fff0e8');
          m.emissiveIntensity = 0.22;
          o.castShadow = false;
        }
        if (m.name === 'kinh') {
          m.transparent = true;
          m.opacity = 0.2;
          m.depthWrite = false;
          o.castShadow = false;
        }
      });
      lenAmNhom(g.scene);
      kho.set(ten, g.scene);
      return g.scene;
    });
    cho.set(ten, p);
    p.catch(() => cho.delete(ten));
  }
  return p;
}
/** Mô hình có động tác, nạp riêng, không dùng chung. */
export const napHoat = (ten: string) => taiGlb(ten);
export const coGlb = (ten: string) => kho.has(ten);
/** Bản sao dùng chung hình; vật liệu chỉ sao khi cần đổi màu. */
export function saoGlb(ten: string, mau = '#ffffff', nhuom: RegExp | null = null, nut: string[] | null = null): T.Group {
  const g = new T.Group(),
    goc = kho.get(ten);
  if (!goc) return g;
  let s: T.Object3D;
  if (nut) {
    s = new T.Group();
    for (const n of nut) {
      const o = goc.getObjectByName(n);
      if (o) s.add(o.clone(true));
    }
  } else s = goc.clone(true);
  const c = new T.Color(mau),
    sao = new Map<T.Material, T.Material>();
  if (nhuom && c.getHex() !== 0xffffff)
    s.traverse((o) => {
      if (!(o instanceof T.Mesh)) return;
      const m = o.material as T.MeshStandardMaterial;
      if (!nhuom.test(m.name)) return;
      let k = sao.get(m);
      if (!k) {
        k = m.clone();
        if (m.userData.am) lenAm(k, m.userData.am as TuyAm); // bản sao không mang theo cách tô
        (k as T.MeshStandardMaterial).color.multiply(c);
        sao.set(m, k);
      }
      o.material = k;
    });
  g.add(s);
  g.userData.chung = true;
  return g;
}
/** Gộp cả mô hình chỉ có màu ở đỉnh thành một lưới, để vẽ một lần. */
export function gopGlb(ten: string): T.BufferGeometry {
  const ds: T.BufferGeometry[] = [];
  kho.get(ten)!.traverse((o) => {
    if (!(o instanceof T.Mesh)) return;
    const s = o.geometry as T.BufferGeometry,
      g = new T.BufferGeometry();
    for (const [k, n] of [
      ['position', 3],
      ['normal', 3],
      ['color', 3],
    ] as const) {
      const a = s.getAttribute(k),
        p = new Float32Array((a?.count ?? s.getAttribute('position').count) * n).fill(1);
      if (a) for (let i = 0; i < a.count; i++) for (let j = 0; j < n; j++) p[i * n + j] = a.getComponent(i, j);
      if (k === 'color') {
        const c = (o.material as T.MeshStandardMaterial).color;
        for (let i = 0; i < p.length; i += 3) {
          p[i] *= c.r;
          p[i + 1] *= c.g;
          p[i + 2] *= c.b;
        }
      }
      g.setAttribute(k, new T.BufferAttribute(p, n));
    }
    g.setIndex(Array.from(s.index!.array));
    g.applyMatrix4(o.matrixWorld);
    ds.push(g);
  });
  return mergeGeometries(ds);
}
