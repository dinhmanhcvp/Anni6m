// Cánh cửa nhỏ phủ dây leo ở hàng rào phía tây, cạnh luống hoa: lối vào vườn bí mật. Hai bên và phía sau là một khóm giậu, nhìn như vườn còn nối tiếp phía trong.
import * as T from 'three';
import { napGlb, saoGlb } from './kho-glb';
import { chumLa, phuTan, type Khom } from './la-cay';
import { Khoi } from './khoi';
import { batBong, rut } from './nhe';

export const CUA_KIN = { x: -10.18, z: 9.35 };
export function dungCuaKin(canh: T.Scene, cao: number, lam: (f: () => void) => Promise<unknown>, xong: (g: T.Group) => void) {
  const g = new T.Group();
  g.name = 'cua-kin';
  g.position.set(CUA_KIN.x, cao, CUA_KIN.z);
  g.rotation.y = Math.PI / 2;
  let canhCua: T.Object3D | null = null,
    gocMo = 0,
    dich = 0;
  const chay = () => {
    gocMo += (dich - gocMo) * 0.13;
    if (canhCua) {
      canhCua.rotation.y = gocMo;
      canhCua.updateMatrixWorld(true);
    }
    if (Math.abs(dich - gocMo) > 0.004) requestAnimationFrame(chay);
  };
  void napGlb('vuon/cua_vuon_bi_mat')
    .then(async () => {
      const c = saoGlb('vuon/cua_vuon_bi_mat');
      canhCua = c.getObjectByName('canh_cua') ?? null;
      const vom = c.getObjectByName('vom_da');
      // vòm đá có dây leo rất dày mặt: ngoài vườn chỉ cần bản thưa
      await lam(() =>
        vom?.traverse((o) => {
          if (o instanceof T.Mesh) o.geometry = rut(o.geometry, 0.016, true);
        }),
      );
      g.add(c);
      await lam(() => {
        const ds: Khom[] = [
            { x: -0.98, y: 0.42, z: -0.42, R: 0.5, det: 0.95 },
            { x: 0.98, y: 0.42, z: -0.42, R: 0.5, det: 0.95 },
            { x: -0.84, y: 1.08, z: -0.5, R: 0.46, det: 0.95 },
            { x: 0.84, y: 1.08, z: -0.5, R: 0.46, det: 0.95 },
            { x: 0, y: 1.5, z: -0.6, R: 0.62, det: 0.7 },
          ],
          l = phuTan(ds, chumLa(0.19, 0.115), 40, ['#4a7c4a', '#5b8d52'], ['#8fbf68', '#a5cc78'], 61, {
            luc: 0.006,
            kin: (_, x, y, z) => z < -0.72 || y < 0 || (Math.abs(x) < 0.5 && y < 1.1),
          });
        g.add(l);
        // lõi tối phía trong để không nhìn xuyên qua lá
        const k = new Khoi();
        for (const c2 of ds) k.cau(c2.R * 0.84, { at: [c2.x, c2.y, c2.z - 0.1], co: [1, c2.det, 0.7], mau: '#3f6a41', mauTren: '#5f9150', seg: 14 });
        k.hop(0.78, 1.34, 0.04, { at: [0, 0.68, -0.09], mau: '#2f5236', mauTren: '#4f8048', bo: 0.01 });
        g.add(k.ra());
      });
      batBong(c);
      g.updateMatrixWorld(true);
      g.traverse((o) => (o.raycast = () => {}));
      canh.add(g);
      xong(g);
    })
    .catch(() => {});
  return {
    mo() {
      dich = -1.15;
      chay();
    },
    khep() {
      dich = gocMo = 0;
      if (canhCua) {
        canhCua.rotation.y = 0;
        canhCua.updateMatrixWorld(true);
      }
    },
  };
}
