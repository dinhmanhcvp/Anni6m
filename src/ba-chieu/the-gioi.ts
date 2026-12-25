// Vào thế giới 3D: ánh sáng, bầu trời, camera đi theo, điều khiển chạm, va chạm, lối ra vào nhà.
import '@fontsource/quicksand/500.css';
import '@fontsource/quicksand/600.css';
import '@fontsource/quicksand/700.css';
import '@fontsource/lora/500.css';
import '@fontsource/mali/500.css';
import '../giao-dien/kieu.css';
import './the-gioi.css';
import * as T from 'three';
import { ganPhongCach, tenBuoi, type Buoi } from '../phong-cach';
import { luu, moBanLuu, type TienTrinh } from '../luu';
import { amThanh } from '../am-thanh';
import { h, nut } from '../giao-dien/chung';
import { moSo } from '../giao-dien/so';
import { moTrangDiem, moTuDo } from '../giao-dien/tu-do';
import { chatLieu, dongHo, gio } from './chat-lieu';
import { dungDo } from './do';
import { bong, ngau, tron } from './khoi';
import { CAO, CUA, DAY, dungNha, RX, RZ, SAN } from './nha';
import { CAY_HOA, caoDat, CONG, dungVuon, LUONG, RAO } from './dat';
import { Nguoi } from './nguoi';

ganPhongCach();
const kep = T.MathUtils.clamp, muot = T.MathUtils.smoothstep;
interface AnhTroi { dinh: string; chan: string; nang: string; nangLuc: number; tren: string; duoi: string; moi: number; suong: string; huong: [number, number, number]; den: number; phoi: number }
const TROI: Record<Buoi, AnhTroi> = {
  ngay: { dinh: '#6fb6dc', chan: '#e2f1ec', nang: '#ffe3b8', nangLuc: 3.1, tren: '#dff0ff', duoi: '#d9b48c', moi: 1.25, suong: '#d5e9e6', huong: [-5, 9.5, 6.5], den: .25, phoi: 1 },
  chieu: { dinh: '#8ea6cf', chan: '#ffd9ae', nang: '#ffb775', nangLuc: 3.2, tren: '#f5d7d2', duoi: '#c98f6c', moi: 1.05, suong: '#f8dcc0', huong: [-8.5, 5, 5], den: .8, phoi: 1 },
  dem: { dinh: '#1c2650', chan: '#5a6596', nang: '#a9bcf2', nangLuc: .62, tren: '#5c6fb8', duoi: '#3c3858', moi: .4, suong: '#2c3763', huong: [5, 9, 5], den: 1.7, phoi: .98 },
  mua: { dinh: '#8fa6b0', chan: '#d3dcda', nang: '#e4ebee', nangLuc: 1.1, tren: '#dbe5e8', duoi: '#a99a88', moi: 1.35, suong: '#c4d0d0', huong: [-3, 10, 4], den: .9, phoi: .95 },
};

const DEN_VUON: [number, number, number][] = [[CUA.x, RZ + DAY + 1, 2], [2.55, 5.6, 1.75], [-1.35, 9.6, 1.75], [1.75, 11.4, 1.75]];
async function batDau() {
  const goc = document.getElementById('khung')!, cv = document.getElementById('canh') as HTMLCanvasElement;
  const man = h('div', { class: 'man-che' }, 'Đang mở cửa'); goc.append(man); await new Promise((r) => setTimeout(r, 30));
  const tt: TienTrinh = await moBanLuu(); let loiLuu = false;
  const ghi = () => { if (!luu(tt) && !loiLuu) { loiLuu = true; bao('Trình duyệt này không cho lưu. Mở bằng Safari hoặc Chrome thường nhé.'); } };
  const thamSo = new URLSearchParams(location.search);

  let ve: T.WebGLRenderer;
  try { ve = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); } catch { man.textContent = 'Máy này chưa mở được cảnh 3D. Bạn thử cập nhật trình duyệt nhé.'; return; }
  ve.shadowMap.enabled = true; ve.shadowMap.type = T.PCFShadowMap; ve.toneMapping = T.NeutralToneMapping; ve.toneMappingExposure = 1;
  let diem = Math.min(devicePixelRatio || 1, 1.75); const canh = new T.Scene(), may = new T.PerspectiveCamera(40, 1, .1, 220);

  // ---------- Trời, nắng ----------
  const uTroi = { dinh: { value: new T.Color() }, chan: { value: new T.Color() }, mat: { value: new T.Vector3() }, nang: { value: new T.Color() }, sao: { value: 0 } };
  const vom = new T.Mesh(new T.SphereGeometry(180, 32, 20), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: uTroi, vertexShader: 'varying vec3 v; void main(){ v = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }', fragmentShader: `varying vec3 v; uniform vec3 dinh, chan, mat, nang; uniform float sao;
 float bam(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
 void main(){ vec3 d = normalize(v); float t = pow(clamp(d.y*1.25,0.,1.), .62); vec3 c = mix(chan, dinh, t); float m = max(0., dot(d, normalize(mat))); c += nang * (pow(m, 7.)*.16 + pow(m, 60.)*.22 + smoothstep(.9988,.9994,m)*.9);
 vec2 q = vec2(atan(d.z,d.x)*42., asin(d.y)*42.); vec2 o = floor(q); float b = bam(o); vec2 f = fract(q)-.5-(vec2(bam(o+3.),bam(o+7.))-.5)*.6; c += sao*smoothstep(.1,.0,length(f))*step(.84,b)*smoothstep(.05,.3,d.y)*vec3(1.,.95,.82);
 gl_FragColor = vec4(c,1.); #include <colorspace_fragment>
 }`.replace(' #include', '\n#include') })); vom.renderOrder = -5; canh.add(vom);
  const nang = new T.DirectionalLight('#fff', 3), tren = new T.HemisphereLight('#fff', '#d9b48c', 1.2), hat = new T.DirectionalLight('#ffe9d8', .5); nang.castShadow = true; nang.shadow.mapSize.set(2048, 2048); nang.shadow.bias = -.0004; nang.shadow.normalBias = .025; nang.shadow.radius = 3.5; nang.shadow.autoUpdate = false; const sc = nang.shadow.camera; sc.near = 1; sc.far = 50; canh.add(nang, nang.target, tren, hat, hat.target); canh.fog = new T.Fog('#d5e9e6', 30, 125);
  const den = [new T.PointLight('#ffc880', 0, 6, 1.6), new T.PointLight('#ff9d55', 0, 4.5, 1.6), new T.PointLight('#ffc070', 0, 7, 1.5)]; den[0].position.set(1.75, SAN + 1.35, -1.6); den[1].position.set(2.55, SAN + .55, -.25); den[2].position.set(CUA.x, 2.0, RZ + DAY + 1.0); canh.add(...den);
  // ánh môi trường mềm, dùng cho gốm và kim loại
  { const s = new T.Scene(); s.background = new T.Color('#bcd8e2'); const sang = (m: string, x: number, y: number, z: number, r: number) => { const o = new T.Mesh(new T.SphereGeometry(r, 12, 8), new T.MeshBasicMaterial({ color: new T.Color(m).multiplyScalar(3) })); o.position.set(x, y, z); s.add(o); }; sang('#fff0d4', -4, 6, 4, 2.2); sang('#ffffff', 4, 5, -3, 1.4); const d = new T.Mesh(new T.CircleGeometry(12, 20), new T.MeshBasicMaterial({ color: '#c79a72' })); d.rotation.x = -Math.PI / 2; d.position.y = -2; s.add(d); const p = new T.PMREMGenerator(ve); canh.environment = p.fromScene(s, .06).texture; canh.environmentIntensity = .32; p.dispose(); }
  const gioThat = (): Buoi => { const g = new Date().getHours(); return g >= 18 || g < 5 ? 'dem' : g >= 16 ? 'chieu' : 'ngay'; };
  const buoi = (): Buoi => (thamSo.get('buoi') as Buoi | null) ?? (tt.cai.buoi === 'that' ? gioThat() : tt.cai.buoi); let trong = 0; // 0 ngoài trời, 1 trong nhà
  const huongNang = new T.Vector3();
  const doiTroi = () => { const b = TROI[buoi()]; uTroi.dinh.value.set(b.dinh); uTroi.chan.value.set(b.chan); uTroi.nang.value.set(b.nang); uTroi.sao.value = buoi() === 'dem' ? 1 : 0; huongNang.set(...b.huong).normalize(); uTroi.mat.value.copy(huongNang); nang.color.set(b.nang); tren.color.set(b.tren); tren.groundColor.set(b.duoi); (canh.fog as T.Fog).color.set(b.suong); ve.toneMappingExposure = b.phoi; amThanh.troiMua(buoi() === 'mua'); sangTheoCho(); };
  const sangTheoCho = () => { const b = TROI[buoi()]; canh.environmentIntensity = buoi() === 'dem' ? .14 + .1 * trong : .32; nang.intensity = b.nangLuc * (1 - .22 * trong); tren.intensity = b.moi * (1 + .35 * trong); hat.intensity = .28 + .4 * trong; den[0].intensity = b.den * 5; den[1].intensity = b.den * 4 + 1.2; den[2].intensity = Math.max(0, b.den - .5) * 6 * (1 - trong); };

  // ---------- Dựng cảnh ----------
  const nha = dungNha(), vuon = dungVuon(); canh.add(nha.goc, vuon);
  interface Vat { x: number; z: number; w: number; d: number; a: number; r?: number } const vat: Vat[] = [];
  const diemChoi: { x: number; z: number; r: number; hinh: string; ten: string; viec: () => void }[] = [];
  const trongPhong = new T.Group(); canh.add(trongPhong);
  const dat = (id: string, x: number, z: number, xoay = 0, mau = '#ffffff', y = 0, chan?: [number, number] | number) => { const g = dungDo(id, mau); g.position.set(x, SAN + y, z); g.rotation.y = xoay; trongPhong.add(g); if (typeof chan === 'number') vat.push({ x, z, w: 0, d: 0, a: 0, r: chan }); else if (chan) vat.push({ x, z, w: chan[0], d: chan[1], a: xoay }); return g; };
  const N = Math.PI / 2; dat('tham-det', .05, .35); dat('sofa-nhung', 0, -1.75, 0, '#d98a86', 0, [2.05, .9]); dat('ban-tra', .02, -.05, .3, '#fff', 0, .45); dat('ghe-may-trung', -1.72, .1, .85, '#d3607a', 0, .42); dat('meo', -1.68, .16, .75, '#fff', .515); dat('pouf-len', 1.35, .62, 0, '#8fb2a4', 0, .33); dat('den-cay', 1.42, -2.12, -.2, '#f2c98f', 0, .16); dat('cay-la', -2.72, -2.12, 0, '#fff', 0, .24); dat('cay-la', 2.78, 2.15, 1.2, '#fff', 0, .24).scale.setScalar(.82); dat('ke-sach', -2.98, 1.55, N, '#c08a5e', 0, [.92, .3]); dat('lo-suoi', 2.98, -.25, -N, '#fbead6', 0, [1.5, .5]); dat('tu-thap', 2.55, -2.32, -.0, '#e9c9a0', 0, [.95, .42]).scale.x = .9; dat('may-hat', 2.42, -2.32, 0, '#d98a86', .64); dat('lo-hoa', 2.86, -2.34, 0, '#8fb0c4', .64); dat('gio-len', -1.05, .95, .3, '#fff', 0, .24); dat('chong-sach', -2.35, .72, .4); dat('cuon-so', .2, .12, -.2, '#cf7f86', .478);
  { const t = (id: string, x: number, y: number, z: number, a: number, m: string) => { const g = dungDo(id, m); g.position.set(x, SAN + y, z); g.rotation.y = a; trongPhong.add(g); }; t('khung-anh', -1.75, 1.72, -RZ + .01, 0, '#b0764e'); t('ke-treo', 1.86, 1.62, -RZ + .01, 0, '#b0764e'); t('day-den', -1.95, 2.42, -RZ + .06, 0, '#fff'); t('day-den', 1.95, 2.42, -RZ + .06, 0, '#fff'); t('khung-anh', -RX + .01, 1.75, -1.35, N, '#d8a06a'); }
  // bóng tiếp xúc mềm dưới chân đồ
  { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d')!, l = g.createRadialGradient(32, 32, 4, 32, 32, 32); l.addColorStop(0, 'rgba(70,35,25,.5)'); l.addColorStop(.6, 'rgba(70,35,25,.24)'); l.addColorStop(1, 'rgba(70,35,25,0)'); g.fillStyle = l; g.fillRect(0, 0, 64, 64); const m = new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 }); for (const v of vat) { const o = new T.Mesh(new T.PlaneGeometry(1, 1), m); o.rotation.set(-N, 0, v.a, 'YXZ'); o.rotation.set(-N, 0, 0); const q = new T.Group(); q.position.set(v.x, SAN + .024, v.z); q.rotation.y = v.a; o.scale.set((v.r ? v.r * 2 : v.w) * 1.28, (v.r ? v.r * 2 : v.d) * 1.45, 1); q.add(o); trongPhong.add(q); } }
  // mây trôi, cánh hoa rơi
  const may2 = new T.Group(); { const r = ngau(71), m = new T.MeshLambertMaterial({ vertexColors: true, color: '#ffffff', emissive: '#8fa3b0', emissiveIntensity: .45, fog: false }); for (let i = 0; i < 11; i++) { const g = new T.Group(), a = i / 11 * 6.283 + r() * .4, R = 78 + r() * 34; for (let j = 0; j < 5; j++) { const q = new T.Mesh(bong(1, i * 5 + j, .12, 3, .72), m); const s = 3.4 + r() * 3 - Math.abs(j - 2) * .9; q.scale.setScalar(s); q.position.set((j - 2) * 3.1, r() * 1.6 + (2 - Math.abs(j - 2)) * 1.3, r() * 2.6); g.add(q); } g.position.set(Math.cos(a) * R, 25 + r() * 22, Math.sin(a) * R); g.lookAt(0, g.position.y, 0); may2.add(g); } canh.add(may2); }
  const SO_CANH = 70, canhHoa = new T.InstancedMesh((() => { const g = new T.CircleGeometry(.035, 6); g.scale(1, .72, 1); return g; })(), new T.MeshLambertMaterial({ color: '#f7b3bf', side: T.DoubleSide, emissive: '#c96a7a', emissiveIntensity: .25 }), SO_CANH), roi = Array.from({ length: SO_CANH }, () => ({ x: CAY_HOA[0] + (Math.random() - .5) * 4, y: Math.random() * 3.6, z: CAY_HOA[1] + (Math.random() - .5) * 4, p: Math.random() * 9 })); canhHoa.frustumCulled = false; canh.add(canhHoa);

  // ---------- Va chạm ----------
  const hop = (x0: number, z0: number, x1: number, z1: number) => vat.push({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, w: x1 - x0, d: z1 - z0, a: 0 });
  { const a = RX + DAY, b = RZ + DAY, c0 = CUA.x - CUA.w / 2, c1 = CUA.x + CUA.w / 2; hop(-a, -b, a, -RZ); hop(-a, -b, -RX, b); hop(RX, -b, a, b); hop(-a, RZ, c0, b); hop(c1, RZ, a, b); hop(-3.3, 3, .02, 3.85); for (const s of [-1, 1]) { hop(CUA.x + s * 1.08 - .07, b, CUA.x + s * 1.08 + .07, b + 1.24); vat.push({ x: 1.35 + s * 1.05, z: 4.62, w: 0, d: 0, a: 0, r: .24 }); }
    const { x0, x1, z0, z1 } = RAO; hop(x0 - .1, z0, x0 + .1, z1); hop(x1 - .1, z0, x1 + .1, z1); hop(x0, z0 - .1, x1, z0 + .1); hop(x0, z1 - .1, CONG.x - CONG.w / 2 + .05, z1 + .1); hop(CONG.x + CONG.w / 2 - .05, z1 - .1, x1, z1 + .1);
    const tr = (x: number, z: number, r: number) => vat.push({ x, z, w: 0, d: 0, a: 0, r }); tr(CAY_HOA[0], CAY_HOA[1], .36); for (const [x, z] of [[-8.6, 1.6], [-8.4, -4.2], [8.7, -3.6], [9, 11.4], [-9, 12]]) tr(x, z, .26); for (const [x, z] of [[4.35, 2.9], [4.4, -.2], [4.3, -2.6], [-4.35, 2.8], [-4.4, -2.4]]) tr(x, z, .6); for (const [x, z] of [[2.55, 5.6], [-1.35, 9.6], [1.75, 11.4]]) tr(x, z, .12); vat.push({ x: CAY_HOA[0] - 1.9, z: CAY_HOA[1] + .9, w: 1.4, d: .55, a: -.55 }); }
  const RN = .2; const day = (p: T.Vector3) => { for (let l = 0; l < 3; l++) for (const v of vat) { const dx = p.x - v.x, dz = p.z - v.z; if (v.r) { const d = Math.hypot(dx, dz), m = v.r + RN; if (d < m) { const q = d || 1; p.x = v.x + dx / q * m; p.z = v.z + dz / q * m; } continue; } const c = Math.cos(v.a), s = Math.sin(v.a), lx = dx * c - dz * s, lz = dx * s + dz * c, X = v.w / 2 + RN, Z = v.d / 2 + RN; if (Math.abs(lx) >= X || Math.abs(lz) >= Z) continue; const ex = X - Math.abs(lx), ez = Z - Math.abs(lz); let nx = lx, nz = lz; if (ex < ez) nx = Math.sign(lx || 1) * X; else nz = Math.sign(lz || 1) * Z; p.x = v.x + nx * c + nz * s; p.z = v.z - nx * s + nz * c; } const R = Math.hypot(p.x, p.z - 8); if (R > 21) { p.x *= 21 / R; p.z = 8 + (p.z - 8) * 21 / R; } };
  const trongNha = (x: number, z: number) => Math.abs(x) < RX + .05 && z > -RZ - .05 && z < RZ + DAY;
  const cao = (x: number, z: number) => { if (trongNha(x, z)) return SAN; if (Math.abs(x - 1.35) < 1.28 && z >= RZ && z < 4.75) return z < 4.1 ? .2 : z < 4.5 ? T.MathUtils.lerp(.2, .1, muot(z, 4.08, 4.22)) : T.MathUtils.lerp(.1, 0, muot(z, 4.45, 4.62)); return caoDat(x, z); };

  // ---------- Nhân vật ----------
  const nguoi = new Nguoi(tt.nhanVat); canh.add(nguoi.goc); const vt = new T.Vector3(1.3, 0, 7.6), v = new T.Vector3(), muonDi = new T.Vector2(); let gocNguoi = Math.PI, dich: T.Vector3 | null = null, ket = 0; nguoi.goc.rotation.y = gocNguoi;
  if (thamSo.has('o')) { const [x, z] = thamSo.get('o')!.split(',').map(Number); vt.set(x, 0, z); }
  if (thamSo.has('huong')) gocNguoi = Number(thamSo.get('huong'));

  // ---------- Camera ----------
  let yaw = 0, pitch = .36, xa = 1, yawDich = 0; const tam = new T.Vector3().copy(vt); const coCanh = () => { const w = goc.clientWidth, ht = goc.clientHeight; ve.setPixelRatio(diem); ve.setSize(w, ht, false); may.aspect = w / ht; may.fov = w < ht ? 44 : 34; may.updateProjectionMatrix(); }; coCanh(); new ResizeObserver(coCanh).observe(goc);

  // ---------- Ngón tay: rê ở nửa dưới để đi, rê ở nửa trên để xoay, chạm để đi tới ----------
  const can = h('div', { class: 'can' }, h('i', {})), nam = can.firstChild as HTMLElement; interface Ng { x0: number; y0: number; x: number; y: number; t: number; di: boolean; da: boolean } const ng = new Map<number, Ng>(); let chum = 0;
  cv.style.touchAction = 'none'; cv.addEventListener('pointerdown', (e) => { amThanh.bat(); try { cv.setPointerCapture(e.pointerId); } catch { /* bỏ qua */ } const coDi = [...ng.values()].some((n) => n.di); ng.set(e.pointerId, { x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, t: performance.now(), di: !coDi && e.clientY > goc.clientHeight * .5, da: false }); chum = 0; });
  cv.addEventListener('pointermove', (e) => { const n = ng.get(e.pointerId); if (!n) return; const dx = e.clientX - n.x, dy = e.clientY - n.y; n.x = e.clientX; n.y = e.clientY; if (!n.da && Math.hypot(n.x - n.x0, n.y - n.y0) > 9) n.da = true; const quay = [...ng.values()].filter((q) => !q.di); if (quay.length === 2) { const d = Math.hypot(quay[0].x - quay[1].x, quay[0].y - quay[1].y); if (chum) xa = kep(xa * chum / d, .6, 1.5); chum = d; return; } if (n.di) { if (!n.da) return; dich = null; const X = n.x - n.x0, Y = n.y - n.y0, d = Math.hypot(X, Y), k = Math.min(1, d / 52); muonDi.set(X / (d || 1) * k, Y / (d || 1) * k); can.style.opacity = '1'; can.style.transform = `translate(${n.x0}px,${n.y0}px)`; nam.style.transform = `translate(${X / (d || 1) * Math.min(d, 46)}px,${Y / (d || 1) * Math.min(d, 46)}px)`; } else if (n.da) { yaw -= dx * .0062; yawDich = yaw; pitch = kep(pitch + dy * .0042, .08, 1.05); } });
  const tia = new T.Raycaster(), matSan = new T.Plane(new T.Vector3(0, 1, 0), 0), cham = new T.Vector3();
  const nha2 = (e: PointerEvent) => { const n = ng.get(e.pointerId); if (!n) return; ng.delete(e.pointerId); chum = 0; if (n.di) { muonDi.set(0, 0); can.style.opacity = '0'; } if (!n.da && e.type === 'pointerup' && performance.now() - n.t < 500) { tia.setFromCamera(new T.Vector2(e.clientX / goc.clientWidth * 2 - 1, 1 - e.clientY / goc.clientHeight * 2), may); const u = nguoi.goc.position; if (tia.ray.distanceSqToPoint(new T.Vector3(u.x, u.y + .9, u.z)) < .09) { nguoi.cuoi(2.4); amThanh.phat('nhac-len'); return; } matSan.constant = -vt.y; if (tia.ray.intersectPlane(matSan, cham) && cham.distanceTo(vt) < 26) { dich = timDuong(cham.x, cham.z); ket = 0; } } }; cv.addEventListener('pointerup', nha2); cv.addEventListener('pointercancel', nha2);
  const phim = new Set<string>(); addEventListener('keydown', (e) => phim.add(e.key.toLowerCase())); addEventListener('keyup', (e) => phim.delete(e.key.toLowerCase()));

  // ---------- Tìm đường trên lưới ô, chỉ khi chạm để đi ----------
  let loTrinh: T.Vector2[] = []; const O = .25, X0 = -11, Z0 = -7, NX = 88, NZ = 96; const chan = new Uint8Array(NX * NZ); { const p = new T.Vector3(); for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const x = X0 + (i + .5) * O, z = Z0 + (j + .5) * O; p.set(x, 0, z); day(p); chan[j * NX + i] = Math.hypot(p.x - x, p.z - z) > .02 ? 1 : 0; } }
  function timDuong(x: number, z: number): T.Vector3 { loTrinh = []; const ra = new T.Vector3(x, 0, z); const oi = (a: number, g: number) => Math.floor((a - g) / O), trongO = (i: number, j: number) => i >= 0 && j >= 0 && i < NX && j < NZ; const gan = (i: number, j: number) => { for (let r = 0; r < 9; r++) for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (Math.max(Math.abs(a), Math.abs(b)) === r && trongO(i + a, j + b) && !chan[(j + b) * NX + i + a]) return (j + b) * NX + i + a; return -1; }; const si = oi(vt.x, X0), sj = oi(vt.z, Z0), ti = oi(x, X0), tj = oi(z, Z0); if (!trongO(si, sj) || !trongO(ti, tj)) return ra; const s = gan(si, sj), t = gan(ti, tj); if (s < 0 || t < 0) return ra;
    const xaS = new Float32Array(NX * NZ).fill(1e9), cha = new Int32Array(NX * NZ).fill(-1); let hang = [s]; xaS[s] = 0; const xo: number[][] = [hang]; for (let k = 0; k < 4000 && xaS[t] === 1e9; k++) { hang = xo[k] ?? []; for (const c of hang) { const ci = c % NX, cj = (c / NX) | 0; for (const [a, b, w] of [[1, 0, 2], [-1, 0, 2], [0, 1, 2], [0, -1, 2], [1, 1, 3], [1, -1, 3], [-1, 1, 3], [-1, -1, 3]]) { const i = ci + a, j = cj + b; if (!trongO(i, j)) continue; const n = j * NX + i; if (chan[n] || (a && b && (chan[cj * NX + i] || chan[j * NX + ci]))) continue; const d = k + w; if (d < xaS[n]) { xaS[n] = d; cha[n] = c; (xo[d] ??= []).push(n); } } } if (!xo.slice(k + 1).length) break; }
    if (cha[t] < 0) return ra; const p: T.Vector2[] = []; for (let c = t; c !== s && c >= 0; c = cha[c]) p.unshift(new T.Vector2(X0 + (c % NX + .5) * O, Z0 + (((c / NX) | 0) + .5) * O)); loTrinh = p; const c = p[p.length - 1]; return new T.Vector3(c?.x ?? x, 0, c?.y ?? z); }

  // ---------- Giao diện ----------
  const lopMan = h('div', {}), lopNhac = h('div', {}); let hen = 0; const bao = (s: string, ms = 3200) => { clearTimeout(hen); const e = h('div', { class: 'nhac kinh', role: 'status' }, s); lopNhac.replaceChildren(e); hen = window.setTimeout(() => { e.style.opacity = '0'; setTimeout(() => e.remove(), 500); }, ms); };
  const dong = () => { lopMan.replaceChildren(); nguoi.thay(tt.nhanVat); nguoi.cuoi(2.4); }; let ma = () => tt.dem++; const mo = (k: 'tu' | 'guong' | 'so') => { dich = null; loTrinh = []; const noi = { tt: () => tt, daDoi: ghi, dong, bao }; amThanh.phat('giay'); lopMan.replaceChildren(k === 'so' ? moSo({ ...noi, maMoi: ma }) : k === 'tu' ? moTuDo(noi) : moTrangDiem(noi)); };
  diemChoi.push({ x: .15, z: .1, r: 1.15, hinh: 'so', ten: 'Mở scrapbook', viec: () => mo('so') }, { x: -1.7, z: .15, r: .95, hinh: 'tim', ten: 'Vuốt ve mèo', viec: () => { nguoi.cuoi(2.6); amThanh.phat('no'); bao('Mèo khẽ kêu gừ gừ trong giấc ngủ'); } }, { x: 2.42, z: -2.1, r: .95, hinh: 'tim', ten: 'Bật máy hát', viec: () => { hatNhac = !hatNhac; amThanh.mayHat(hatNhac); amThanh.phat('den'); } }); let hatNhac = false;
  const choNut = h('div', { class: 'cho-nut' }); let nutDang = ''; const tren2 = h('div', { class: 'tren' }); const veTren = () => tren2.replaceChildren(h('span', {}), h('div', { class: 'cum kinh' }, nut(tt.cai.buoi, tt.cai.buoi === 'that' ? 'Giờ thật' : tenBuoi[tt.cai.buoi], () => { const ds = ['that', 'ngay', 'chieu', 'dem', 'mua'] as const; tt.cai.buoi = ds[(ds.indexOf(tt.cai.buoi) + 1) % 5]; doiTroi(); veTren(); ghi(); }), nut('ao', 'Thay đồ', () => mo('tu')), nut('son', 'Trang điểm', () => mo('guong')), nut('so', 'Sổ', () => mo('so')))); veTren();
  goc.append(tren2, choNut, can, lopNhac, lopMan); amThanh.muc(tt.cai.nhac, tt.cai.tieng);

  // vật che ống kính ngoài trời: tán cây và căn nhà. Gặp thì camera lại gần nhân vật.
  const [hx0, hz0] = CAY_HOA, tan: [number, number, number, number][] = [[hx0, 3.0, hz0, 1.75], [hx0 - 1.15, 2.5, hz0 + .15, .95], [hx0 + 1.15, 2.65, hz0 - .15, .98], [hx0, .9, hz0, .4], [-8.6, 2.3, 1.6, 1.45], [-8.4, 2.8, -4.2, 1.7], [8.7, 2.6, -3.6, 1.6], [9, 2.0, 11.4, 1.25], [-9, 1.9, 12, 1.2]];
  const chanMay = (x: number, y: number, z: number) => (Math.abs(x) < RX + .55 && Math.abs(z) < RZ + .6 && y < 3.4 + Math.max(0, 2 - Math.abs(z) * .62)) || (Math.abs(x - CUA.x) < 1.5 && z > 0 && z < 4.3 && y > 1.9 && y < 3.4) || tan.some((q) => (x - q[0]) ** 2 + (y - q[1]) ** 2 + (z - q[2]) ** 2 < q[3] ** 2); let xaThat = 5.6;
  // ---------- Mỗi khung hình ----------
  doiTroi(); const xem = thamSo.get('xem')?.split(',').map(Number), dong2 = thamSo.has('dung'); let truoc = performance.now(), tb = 16, dem = 0, moCua = 0, tuongAn = 1, giamCo = false; const m4 = new T.Matrix4(), qt = new T.Quaternion(), eu = new T.Euler(), mot = new T.Vector3(1, 1, 1), nhin = new T.Vector3(), p3 = new T.Vector3();
  const khung = (nay: number) => {
    const that = nay - truoc, dt = Math.min(.05, that / 1000); truoc = nay; dongHo.value += dt; const t = dongHo.value; gio.value = .8 + .35 * Math.sin(t * .23) + .2 * Math.sin(t * .61);
    // muốn đi hướng nào
    let mx = muonDi.x, my = muonDi.y; if (phim.size) { const k = (a: string, b: string) => (phim.has(a) || phim.has(b) ? 1 : 0); mx += k('d', 'arrowright') - k('a', 'arrowleft'); my += k('s', 'arrowdown') - k('w', 'arrowup'); if (mx || my) { dich = null; loTrinh = []; } } let ml = Math.hypot(mx, my); if (ml > 1) { mx /= ml; my /= ml; ml = 1; }
    const w = new T.Vector2(mx * Math.cos(yaw) + my * Math.sin(yaw), -mx * Math.sin(yaw) + my * Math.cos(yaw));
    if (!ml && dich) { while (loTrinh.length > 1 && Math.hypot(loTrinh[0].x - vt.x, loTrinh[0].y - vt.z) < .3) loTrinh.shift(); const q = loTrinh[0] ?? { x: dich.x, y: dich.z }, dx = q.x - vt.x, dz = q.y - vt.z, d = Math.hypot(dx, dz), het = Math.hypot(dich.x - vt.x, dich.z - vt.z); if (het < .12 || ket > .7) { dich = null; loTrinh = []; } else { const k = Math.min(.8, .3 + het * .8); w.set(dx / (d || 1) * k, dz / (d || 1) * k); ml = k; } }
    const TOC = 2.35; v.x += (w.x * TOC - v.x) * Math.min(1, dt * 10); v.z += (w.y * TOC - v.z) * Math.min(1, dt * 10); const cx = vt.x, cz = vt.z; vt.x += v.x * dt; vt.z += v.z * dt; day(vt); const di = Math.hypot(vt.x - cx, vt.z - cz) / Math.max(dt, .001); if (ml > .2 && di < .25) ket += dt; else ket = 0; const yS = cao(vt.x, vt.z); vt.y += (yS - vt.y) * Math.min(1, dt * 14);
    if (ml > .05) { const a = Math.atan2(w.x, w.y); let d = a - gocNguoi; d = ((d + Math.PI * 3) % (Math.PI * 2)) - Math.PI; gocNguoi += d * Math.min(1, dt * 11); } nguoi.goc.position.copy(vt); nguoi.goc.rotation.y = gocNguoi; nguoi.cap(dt, new T.Vector3(di > .1 ? v.x : 0, 0, di > .1 ? v.z : 0));
    // trong hay ngoài
    const o = trongNha(vt.x, vt.z) ? 1 : 0; trong += (o - trong) * Math.min(1, dt * 4.5); sangTheoCho(); tuongAn += ((o ? 0 : 1) - tuongAn) * Math.min(1, dt * 7); nha.mai.visible = tuongAn > .5; nha.hien.visible = tuongAn > .5 || vt.z < 1; if (o) nha.hien.visible = false;
    const hx = Math.sin(yaw), hz = Math.cos(yaw); for (const u of nha.tuong) { const doi = u.ra[0] * hx + u.ra[2] * hz; u.nhom.visible = !(o && doi > .12); } nha.canhCua.visible = nha.tuong[1].nhom.visible;
    const gc = Math.hypot(vt.x - CUA.x, vt.z - RZ) < 1.9 ? 1 : 0; moCua += (gc - moCua) * Math.min(1, dt * 5); nha.canhCua.rotation.y = moCua * 1.75;
    if (den[2].intensity > .01) { let gan = 1e9; for (const [x, z, y] of DEN_VUON) { const q = Math.hypot(x - vt.x, z - vt.z); if (q < gan) { gan = q; p3.set(x, y, z); } } den[2].position.lerp(p3, Math.min(1, dt * 3)); }
    // camera
    if (!o && ml > .1 && ![...ng.values()].some((q) => !q.di)) { let d = 0; if (Math.abs(mx) > .25) d = -mx * .32 * dt; yaw += d; yawDich = yaw; } void yawDich;
    tam.x += (vt.x - tam.x) * Math.min(1, dt * 7); tam.y += (vt.y - tam.y) * Math.min(1, dt * 5); tam.z += (vt.z - tam.z) * Math.min(1, dt * 7); const D = (T.MathUtils.lerp(5.6, 6.3, trong)) * xa, P = kep(pitch + .2 * trong, .06, 1.2), cy = tam.y + T.MathUtils.lerp(.98, .8, trong); let gan = D; if (!o) for (let i = 4; i <= 24; i++) { const q = D * i / 24; if (chanMay(tam.x + Math.sin(yaw) * Math.cos(P) * q, cy + Math.sin(P) * q, tam.z + Math.cos(yaw) * Math.cos(P) * q)) { gan = Math.max(1.5, q - .35); break; } } xaThat += (gan - xaThat) * Math.min(1, dt * (gan < xaThat ? 9 : 2.5)); const DD = xaThat; may.position.set(tam.x + Math.sin(yaw) * Math.cos(P) * DD, cy + Math.sin(P) * DD, tam.z + Math.cos(yaw) * Math.cos(P) * DD); const dat2 = caoDat(may.position.x, may.position.z) + .25; if (may.position.y < dat2) may.position.y = dat2; may.lookAt(nhin.set(tam.x, cy, tam.z)); if (xem && xem.length >= 6) { may.position.set(xem[0], xem[1], xem[2]); may.lookAt(xem[3], xem[4], xem[5]); if (xem[6]) { may.fov = xem[6]; may.updateProjectionMatrix(); } }
    // bóng nắng bám theo
    const R = T.MathUtils.lerp(9.5, 5.2, trong); sc.left = sc.bottom = -R; sc.right = sc.top = R; sc.updateProjectionMatrix(); const buocB = R * 2 / 2048 * 8; const tx = Math.round((tam.x - hx * 2.2 * (1 - trong)) / buocB) * buocB, tz = Math.round((tam.z - hz * 2.2 * (1 - trong)) / buocB) * buocB; nang.target.position.set(tx, 0, tz); nang.position.copy(huongNang).multiplyScalar(24).add(nang.target.position); hat.target.position.copy(nang.target.position); hat.position.set(tx + hx * 6 + 3, 7, tz + hz * 6); vom.position.copy(may.position); may2.rotation.y = t * .0025; den[1].intensity *= .85 + .15 * Math.sin(t * 9) * Math.sin(t * 5.3);
    roi.forEach((c, i) => { c.y -= dt * .32; c.x += dt * (.18 + .22 * Math.sin(t * .9 + c.p)); c.z += dt * .15 * Math.cos(t * .7 + c.p); if (c.y < .02) { if (c.y > -1.2) { c.y = Math.max(c.y, -1.2); } else { c.x = CAY_HOA[0] + (Math.random() - .5) * 3.6; c.z = CAY_HOA[1] + (Math.random() - .5) * 3.6; c.y = 2.2 + Math.random() * 1.6; } } const ye = Math.max(.02, c.y); eu.set(c.y > .02 ? t * 1.6 + c.p : -N, c.p, c.y > .02 ? t * 1.1 : 0); canhHoa.setMatrixAt(i, m4.compose(p3.set(c.x, ye, c.z), qt.setFromEuler(eu), mot)); }); canhHoa.instanceMatrix.needsUpdate = true;
    // nút gần món đồ
    const g = lopMan.childElementCount ? undefined : diemChoi.filter((q) => (trongNha(q.x, q.z) ? o : 1) && Math.hypot(q.x - vt.x, q.z - vt.z) < q.r).sort((a, b) => Math.hypot(a.x - vt.x, a.z - vt.z) - Math.hypot(b.x - vt.x, b.z - vt.z))[0]; if ((g?.ten ?? '') !== nutDang) { nutDang = g?.ten ?? ''; choNut.replaceChildren(...(g ? [nut(g.hinh, g.ten, g.viec, 'chinh')] : [])); }
    nang.shadow.needsUpdate = dem % 2 === 0 || dem < 6; ve.render(canh, may); // tự hạ độ nét khi máy đuối
    tb += (that - tb) * .04; if (++dem % 90 === 0 && dem > 150 && !dong2 && !xem) { if (tb > 27 && diem > 1) { diem = Math.max(1, diem - .25); coCanh(); } else if (tb > 40 && diem <= 1 && nang.shadow.mapSize.x > 1024) { nang.shadow.mapSize.set(1024, 1024); nang.shadow.map?.dispose(); nang.shadow.map = null; } else if (tb > 36 && !giamCo) { giamCo = true; vuon.traverse((q) => { if (q instanceof T.InstancedMesh && q.name === 'co') q.count = q.count >> 1; }); } }
    if (!dong2 || dem < 4) requestAnimationFrame(khung); if (dem === 3) { man.style.transition = 'opacity .9s'; man.style.opacity = '0'; man.style.pointerEvents = 'none'; Object.assign(goc.dataset, { luotVe: ve.info.render.calls, tamGiac: ve.info.render.triangles }); if (!tt.cai.goiY.includes('di3d') && !xem) { tt.cai.goiY.push('di3d'); ghi(); bao('Rê ngón ở nửa dưới màn hình để đi, rê ở nửa trên để ngắm quanh', 6000); } }
  }; requestAnimationFrame(khung);
  addEventListener('pagehide', () => luu(tt)); addEventListener('contextmenu', (e) => e.preventDefault()); if (thamSo.has('dem-luoi')) { const d: Record<string, number> = {}; canh.traverse((o) => { if (o instanceof T.Mesh) { let p: T.Object3D | null = o; const ten: string[] = []; while (p && p !== canh) { if (p.name) ten.unshift(p.name); p = p.parent; } const g = o.geometry as T.BufferGeometry, n = (g.index ? g.index.count : g.getAttribute('position').count) / 3 * (o instanceof T.InstancedMesh ? o.count : 1); const k = ten.join('/') || 'khac'; d[k] = (d[k] ?? 0) + n; } }); console.warn(JSON.stringify(Object.entries(d).sort((a, b) => b[1] - a[1]).slice(0, 34).map(([a, b]) => a + ':' + Math.round(b / 1000) + 'k'))); }
  void LUONG; void CAO; void chatLieu; void tron;
}
void batDau().catch((e) => { console.error(e); const m = document.querySelector('.man-che'); if (m) m.textContent = 'Có lỗi khi mở cảnh: ' + String(e?.message ?? e).slice(0, 140); });
