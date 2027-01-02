// Vào thế giới 3D: ánh sáng, bầu trời, camera đi theo, điều khiển chạm, va chạm, lối ra vào nhà.
import '@fontsource/quicksand/500.css';
import '@fontsource/quicksand/600.css';
import '@fontsource/quicksand/700.css';
import '@fontsource/lora/500.css';
import '@fontsource/mali/500.css';
import '../giao-dien/kieu.css';
import './the-gioi.css';
import './may-nho.css';
import * as T from 'three';
import { sauRieng, itTinhDo } from './nhe';
import { BongNguoi, GopTinh, LOP_NGHI } from './gop-tinh';
import { LocNhin, chiaKhuc, nhapCay, thuaLa } from './loc-nhin';
import { GanXa, LOP_BONG, LOP_GUONG, Nhip, batBong, chiaCum, chiaO, dungYen, gomBong, gonMon, rut, tachChat, tron as tronCay, vaoGuong } from './nhe';
import { ganPhongCach, tenBuoi, type Buoi } from '../phong-cach';
import { dungThangNoc } from './nha-moi';
import { cuoiMacDinh, luu, moBanLuu, moi, veDoThuong, type Mon3, type TienTrinh } from '../luu';
import { amThanh, type NoiNghe } from '../am-thanh';
import { h, hinhNho, nut } from '../giao-dien/chung';
import { hoaHiem } from '../du-lieu/vuon';
import { denTrang, moSo } from '../giao-dien/so';
import { caiDat, moTam } from '../giao-dien/tam';
import { napBi, phongBiVe } from './giay-hoa';
import { dongHat, CAY_THONG, KyNiem, hoiCau } from './ky-niem';
import { DomDom } from './dom-dom';
import { canhKyNiem } from '../du-lieu/ky-niem-3d';
import { goiRieng, moLai, napVo } from '../rieng';
import { moTrangDiem3, moTuDo3 } from './guong';
import { napBoTrangDiem } from './trang-suc';
import { doLun, oGanNhat, sanTrong } from './cho-trong';
import { cuaTren, cuaTrong, moiPhong, PHONG_TAM, phong3, phongTai, phongTren, THANG } from '../du-lieu/nha-3d';
import { caoBucKhach, laKem, laKhachKem } from '../du-lieu/bo-khach-kem';
import { CAU_BEP, CAU_DOC, CAU_HOA, CAU_THAY, CAU_KHACH, CAU_NGU, CAU_TAM, VoKhach } from './vo-khach';
import { laNguKem, VACH_NGU } from '../du-lieu/bo-ngu-kem';
import { conCho, mauTam, VAT_DOC, VAT_TAM } from '../du-lieu/bo-bep-tam-kem';
import { PhongTam } from './phong-tam';
import { capAm } from './anh-am';
import { ThuAnhAm } from './thu-anh-am';
import { dungCanhXa } from './canh-xa';
import { dungMayTroi, dungNuiMoi } from './nui-xa';
import { MeoCon, type Nem } from './meo-con';
import { coDang, DoNha, dungMon, MayChup, napDang, napDoGlb, type Vat } from './do-dat';
import { xuongGocAnh } from './do-dat';
import { canKhach, coKhach, khiCoKhach, napKhach } from './do-dat';
import type { GocAnh } from './goc-anh';
import { trangSan } from '../du-lieu/so';
import { PhongBoHoa } from './phong-bo-hoa';
import { BayDo } from './bay';
import { dongHo, gio } from './chat-lieu';
import type { MonMac3 } from '../du-lieu/tu-do-3d';
import { tron } from './khoi';
import { CAO, CUA, DAY, dungNha, RX, RZ, SAN, SAN2 } from './nha';
import { vatBep } from './bep';
import { dangNha, laNhaMoi, oKieuNha, sonNha, tepNha } from './kieu-nha';
import { TrangTri } from './trang-tri';
import { BAC, chonLo, HIEN, NhaMoi } from './nha-moi';
import { caoBuc, moPhoiVay, PhongThayDo, TAM } from './phong-thay-do';
import { CAY_HOA, caoDat, CHAU, CONG, dungVuon, LUONG, RAO, TIEM, xaLoi } from './dat';
import { canhDao } from './la-cay';
import { caoTiem, TiemHoa, trongTiem, kinhTiem } from './tiem-hoa';
import { coGlb, gopGlb, napGlb, saoGlb } from './kho-glb';
import { NguoiMoi } from './nguoi-glb';
import { CacRem, type RemCua } from './rem-cua';
import { DoSong } from './do-song';
import { BienNha, moBienNha } from './bien-nha';
import { khiCoAnh, moKhungTranh, quenThieu } from './khung-tranh';
import { QuangDen } from './quang';
import { uHiem, uXuyen } from './hoa-hiem';
import { dan, gocGon, LoXo } from './chuyen-dong';
import { manNen, nangNguoi } from './sac-nguoi';
import { canhLuong, ChamVuon, LuongHoa } from './gieo';
import type { SanKhau } from './san-khau';
import { BIEN_BEN, dungBienBen } from './bien-ben';
import type { ChuyenThuyen } from './chuyen-thuyen';
import type { VuonKin } from './vuon-kin';
import { CUA_KIN, dungCuaKin } from './cua-kin';
import type { DoanKet } from './doan-ket';
import { HamDan, MocLen, ViecNen } from './viec-nen';
import { BacNet } from './bac-net';
import { moManCho } from './man-cho';
import { DoVuon } from './do-vuon';
import { choCay } from './gieo';

ganPhongCach();
const kep = T.MathUtils.clamp,
  muot = T.MathUtils.smoothstep;
interface AnhTroi {
  dinh: string;
  chan: string;
  nang: string;
  nangLuc: number;
  tren: string;
  duoi: string;
  moi: number;
  suong: string;
  huong: [number, number, number];
  den: number;
  phoi: number;
}
const TROI: Record<Buoi, AnhTroi> = {
  ngay: {
    dinh: '#6fb6dc',
    chan: '#e2f1ec',
    nang: '#ffe3b8',
    nangLuc: 3.1,
    tren: '#dff0ff',
    duoi: '#d9b48c',
    moi: 1.25,
    suong: '#d5e9e6',
    huong: [-5, 9.5, 6.5],
    den: 0.25,
    phoi: 1,
  },
  chieu: {
    dinh: '#8ea6cf',
    chan: '#ffd9ae',
    nang: '#ffb775',
    nangLuc: 3.2,
    tren: '#f5d7d2',
    duoi: '#c98f6c',
    moi: 1.05,
    suong: '#f8dcc0',
    huong: [-8.5, 5, 5],
    den: 0.8,
    phoi: 1,
  },
  dem: {
    dinh: '#1c2650',
    chan: '#5a6596',
    nang: '#a9bcf2',
    nangLuc: 0.62,
    tren: '#5c6fb8',
    duoi: '#3c3858',
    moi: 0.4,
    suong: '#2c3763',
    huong: [5, 9, 5],
    den: 1.7,
    phoi: 0.98,
  },
  mua: {
    dinh: '#8fa6b0',
    chan: '#d3dcda',
    nang: '#e4ebee',
    nangLuc: 1.1,
    tren: '#dbe5e8',
    duoi: '#a99a88',
    moi: 1.35,
    suong: '#c4d0d0',
    huong: [-3, 10, 4],
    den: 0.9,
    phoi: 0.95,
  },
};

const DEN_VUON: [number, number, number][] = [
  [CUA.x, RZ + DAY + 1, 2],
  [2.55, 5.6, 1.75],
  [-1.35, 9.6, 1.75],
  [1.75, 11.4, 1.75],
];
/** Nhường một nhịp cho trình duyệt vẽ màn đợi giữa hai việc nặng. */
const nghiVe = () => new Promise<void>((r) => setTimeout(r, 12));
async function batDau() {
  const goc = document.getElementById('khung')!,
    cv = document.getElementById('canh') as HTMLCanvasElement;
  const { man, toi: toiCho } = moManCho(goc);
  await new Promise((r) => setTimeout(r, 30));
  document.documentElement.dataset.cho = '1';
  let tt: TienTrinh = await moBanLuu();
  const napNguoi = NguoiMoi.nap(tt.mac3);
  napNguoi.catch(() => {});
  // Vào chơi sớm: đứng ngoài vườn chỉ cần vỏ nhà, vườn và nhân vật; đồ trong nhà, tiệm hoa, phòng hoa tới sau, theo thứ tự gần xa.
  const TS0 = new URLSearchParams(location.search),
    vuonTruoc = laNhaMoi(tt.nha3.kieu) && !['o', 'tang', 'noc', 'xem', 'dung', 'day-du', 'kiem-khay', 'kiem-mat'].some((k) => TS0.has(k)),
    napVoNha = laNhaMoi(tt.nha3.kieu) ? [tepNha(tt.nha3.kieu), 'nha/san_moi'].map((k) => napGlb(k)) : [];
  for (const p of napVoNha) p.catch(() => {});
  const canTruoc = Promise.allSettled([napNguoi, ...napVoNha]),
    napDo = (vuonTruoc ? canTruoc : Promise.resolve()).then(async () => {
      await napDoGlb();
      await napDang().catch(() => null);
      await napKhach(...tt.nha3.mon).catch(() => null);
    });
  void napNguoi.then(() => toiCho(0.45)).catch(() => {});
  let loiLuu = false;
  const ghi = () => {
    if (!luu(tt) && !loiLuu) {
      loiLuu = true;
      // chờ các lời chỉ dẫn lúc mới vào hiện xong, không thì bị đè mất ngay
      setTimeout(() => bao('Trình duyệt này không cho lưu. Mở bằng Safari hoặc Chrome thường nhé.', 9000), 15000);
    }
  };
  const thamSo = new URLSearchParams(location.search);

  if (thamSo.has('kiem-mat')) {
    const { kiemMat } = await import('./kiem-mat');
    await kiemMat(goc, napNguoi);
    return;
  }

  if (thamSo.has('kiem-khay')) {
    const { kiemKhay } = await import('./kiem-mat');
    await kiemKhay(goc);
    return;
  }

  let ve: T.WebGLRenderer;
  try {
    ve = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
  } catch {
    man.textContent = 'Máy này chưa mở được cảnh 3D. Bạn thử cập nhật trình duyệt nhé.';
    return;
  }
  ve.localClippingEnabled = true;
  ve.shadowMap.enabled = true;
  ve.shadowMap.type = T.PCFShadowMap;
  ve.toneMapping = T.NeutralToneMapping;
  ve.toneMappingExposure = 1;
  const DPR = devicePixelRatio || 1;
  const CAM = matchMedia('(pointer: coarse)').matches || thamSo.has('cam'),
    MUC = [
      [2, 1, 2048],
      [1.75, 0.85, 1536],
      [1.5, 0.65, 1536],
      [1.3, 0.5, 1024],
      [1.1, 0.4, 1024],
      [1, 0.3, 1024],
    ] as const;
  // nhớ bậc lần trước (máy chặn bộ nhớ thì thôi); lên lại thì `BacNet` tự thử khi đã êm lâu
  const netCu = () => {
    try {
      return localStorage.getItem('anni6m.net');
    } catch {
      return null;
    }
  };
  let muc = CAM ? kep(Math.floor(Number(thamSo.get('muc') ?? netCu() ?? 1)) || 0, thamSo.has('muc') ? 0 : 1, thamSo.has('muc') ? 5 : 4) : 0,
    diem = Math.min(DPR, MUC[muc][0]),
    diemSoi = false;
  const canh = new T.Scene(),
    may = new T.PerspectiveCamera(40, 1, 0.1, 220);

  // ---------- Trời, nắng ----------
  const uTroi = {
    dinh: { value: new T.Color() },
    chan: { value: new T.Color() },
    mat: { value: new T.Vector3() },
    nang: { value: new T.Color() },
    sao: { value: 0 },
  };
  const vom = new T.Mesh(
    new T.SphereGeometry(180, 32, 20),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: uTroi,
      vertexShader: 'varying vec3 v; void main(){ v = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: `varying vec3 v; uniform vec3 dinh, chan, mat, nang; uniform float sao;
 float bam(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
 void main(){ vec3 d = normalize(v); float t = pow(clamp(d.y*1.25,0.,1.), .62); vec3 c = mix(chan, dinh, t); float m = max(0., dot(d, normalize(mat))); c += nang * (pow(m, 7.)*.16 + pow(m, 60.)*.22 + smoothstep(.9988,.9994,m)*.9);
 vec2 q = vec2(atan(d.z,d.x)*42., asin(d.y)*42.); vec2 o = floor(q); float b = bam(o); vec2 f = fract(q)-.5-(vec2(bam(o+3.),bam(o+7.))-.5)*.6; c += sao*smoothstep(.1,.0,length(f))*step(.84,b)*smoothstep(.05,.3,d.y)*vec3(1.,.95,.82);
 gl_FragColor = vec4(c,1.); #include <colorspace_fragment>
 }`.replace(' #include', '\n#include'),
    }),
  );
  vom.renderOrder = -5;
  canh.add(vom);
  const nang = new T.DirectionalLight('#fff', 3),
    tren = new T.HemisphereLight('#fff', '#d9b48c', 1.2),
    hat = new T.DirectionalLight('#ffe9d8', 0.5);
  nang.castShadow = true;
  nang.shadow.mapSize.setScalar(MUC[muc][2]);
  nang.shadow.bias = -0.0004;
  nang.shadow.normalBias = 0.025;
  nang.shadow.radius = 2.2;
  nang.shadow.autoUpdate = false;
  const sc = nang.shadow.camera;
  sc.layers.set(LOP_BONG);
  sc.near = 1;
  sc.far = 50;
  canh.add(nang, nang.target, tren, hat, hat.target);
  canh.fog = new T.Fog('#d5e9e6', 30, 125);
  const den = [0, 1, 2].map(() => new T.PointLight('#ffc880', 0, 6, 1.6));
  canh.add(...den);
  // ánh môi trường mềm, dùng cho gốm và kim loại
  {
    const s = new T.Scene();
    s.background = new T.Color('#bcd8e2');
    const sang = (m: string, x: number, y: number, z: number, r: number) => {
      const o = new T.Mesh(new T.SphereGeometry(r, 12, 8), new T.MeshBasicMaterial({ color: new T.Color(m).multiplyScalar(3) }));
      o.position.set(x, y, z);
      s.add(o);
    };
    sang('#fff0d4', -4, 6, 4, 2.2);
    sang('#ffffff', 4, 5, -3, 1.4);
    const d = new T.Mesh(new T.CircleGeometry(12, 20), new T.MeshBasicMaterial({ color: '#c79a72' }));
    d.rotation.x = -Math.PI / 2;
    d.position.y = -2;
    s.add(d);
    const p = new T.PMREMGenerator(ve);
    canh.environment = p.fromScene(s, 0.06).texture;
    canh.environmentIntensity = 0.32;
    p.dispose();
  }
  const gioThat = (): Buoi => {
    const g = new Date().getHours();
    return g >= 18 || g < 5 ? 'dem' : g >= 16 ? 'chieu' : 'ngay';
  };
  let epBuoi: Buoi | null = null;
  const buoi = (): Buoi => epBuoi ?? (thamSo.get('buoi') as Buoi | null) ?? (tt.cai.buoi === 'that' ? gioThat() : tt.cai.buoi);
  let trong = 0; // 0 ngoài trời, 1 trong nhà
  const huongNang = new T.Vector3();
  // trời hiện tại trôi dần sang trời cần có
  const troi = { ...TROI[buoi()] },
    mTam = new T.Color(),
    mDich = new T.Color();
  const mauTroi = {
    dinh: uTroi.dinh.value,
    chan: uTroi.chan.value,
    nang: uTroi.nang.value,
    tren: new T.Color(),
    duoi: new T.Color(),
    suong: (canh.fog as T.Fog).color,
  };
  void mTam;
  const troiDan = (k: number) => {
    const b = TROI[buoi()];
    for (const q of ['nangLuc', 'moi', 'den', 'phoi'] as const) troi[q] += (b[q] - troi[q]) * k;
    for (const q of Object.keys(mauTroi) as (keyof typeof mauTroi)[]) mauTroi[q].lerp(mDich.set(b[q]), k);
    nang.color.copy(uTroi.nang.value);
    uTroi.sao.value += ((buoi() === 'dem' ? 1 : 0) - uTroi.sao.value) * k;
    const [x, y, z] = b.huong,
      l = Math.hypot(x, y, z);
    huongNang.lerp(nhinT.set(x / l, y / l, z / l), k).normalize();
    uTroi.mat.value.copy(huongNang);
    ve.toneMappingExposure = troi.phoi;
  };
  const nhinT = new T.Vector3();
  const doiTroi = () => {
    amThanh.troiMua(buoi() === 'mua');
  };
  // quầng sáng quanh đèn, và ánh đèn vàng hắt sau cửa sổ khi đứng ngoài vườn
  const quang = new QuangDen();
  canh.add(quang.luoi);
  const kinhVang = new T.Mesh(
    new T.PlaneGeometry(1.46, 1.26),
    new T.MeshBasicMaterial({ color: '#ff9a3c', transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending }),
  );
  kinhVang.position.set(-CUA.x, SAN + 0.82 + 0.64, RZ + DAY * 0.5 - 0.03);
  kinhVang.raycast = () => {};
  canh.add(kinhVang);
  {
    const zc = 1.8 + DAY * 0.5 - 0.03;
    for (const [x, y, w, c, z] of [
      [-5.74, SAN + 1.56, 1.42, 1.36, zc],
      [5.94, SAN + 1.56, 1.42, 1.36, zc],
      [-5.74, SAN2 + 1.56, 1.42, 1.36, zc],
      [5.94, SAN2 + 1.56, 1.42, 1.36, zc],
      [-2.05, SAN2 + 1.51, 0.96, 1.26, 0],
      [2.05, SAN2 + 1.51, 0.96, 1.26, 0],
      [0, SAN2 + 1.1, 1.24, 2.1, 0],
    ]) {
      const q = new T.Mesh(new T.PlaneGeometry(w, c), kinhVang.material);
      q.position.set(x - kinhVang.position.x, y - kinhVang.position.y, z ? z - kinhVang.position.z : 0);
      q.raycast = () => {};
      kinhVang.add(q);
    }
  }
  let ph0 = () => '';
  const sangTheoCho = () => {
    const b = troi;
    nang.intensity = b.nangLuc * (1 - 0.22 * trong) * (ph0() === 'thay' ? 0.72 : 1);
    tren.intensity = b.moi * (1 + 0.35 * trong) + (ph0() === 'thay' ? 0.75 * uTroi.sao.value : 0);
    canh.environmentIntensity = T.MathUtils.lerp(0.32, 0.14 + 0.1 * trong, uTroi.sao.value);
    {
      // tối đứng trong nhà: ánh đèn ấm lấp vào mặt khuất, đồ kem khỏi ngả xám; ngoài vườn vẫn là đêm xanh
      const q = trong * uTroi.sao.value;
      tren.color.copy(mauTroi.tren).lerp(mTam.set('#ffd3a6'), 0.8 * q);
      tren.groundColor.copy(mauTroi.duoi).lerp(mTam.set('#c98a5c'), 0.75 * q);
      tren.intensity += 0.28 * q;
    }
    hat.intensity = 0.28 + 0.4 * trong;
    {
      // khép rèm ban ngày: phòng dịu và ấm hơn một chút
      const q = cacRem.diu * trong * (1 - uTroi.sao.value);
      nang.intensity *= 1 - 0.34 * q;
      nang.color.lerp(mTam.set('#ffc98a'), 0.4 * q);
      tren.intensity *= 1 - 0.3 * q;
      canh.environmentIntensity *= 1 - 0.25 * q;
      hat.intensity *= 1 + 0.25 * q;
      hat.color.set('#ffe9d8').lerp(mTam.set('#ffbd80'), 0.75 * q);
    }
  };

  /** Mặt ngoài của tường trước tại một điểm, dò bằng tia từ sân vào. */
  const matTuong = (o: T.Object3D, x: number, y: number, z: number) => {
    o.updateMatrixWorld(true);
    return new T.Raycaster(new T.Vector3(x, y, z + 0.9), new T.Vector3(0, 0, -1), 0, 1.6).intersectObject(o, true)[0]?.point.z ?? z;
  };
  // ---------- Dựng cảnh ----------
  const MOI = laNhaMoi(tt.nha3.kieu),
    KEM = MOI && tepNha(tt.nha3.kieu) !== 'nha/nha_moi',
    tepVo = tepNha(tt.nha3.kieu),
    nhaMoi = MOI ? new NhaMoi() : null;
  const napTroi = [dungMayTroi(uTroi, dongHo), dungNuiMoi(uTroi, dongHo)].map((p) => p.then((m) => (canh.add(m), m)).catch(() => null));
  if (!vuonTruoc) await napDo;
  toiCho(0.2);
  await nghiVe();
  chonLo(KEM);
  const nha = dungNha(MOI);
  toiCho(0.3);
  await nghiVe();
  const vuon = dungVuon(MOI, KEM);
  toiCho(0.4);
  if (nhaMoi) {
    await nhaMoi
      .nap((x, z) => caoDat(x, z), tepVo)
      .catch((e) => {
        console.warn('Không nạp được vỏ nhà', e);
        nhaMoi.hong = true;
      });
    canh.add(nhaMoi.nha, nhaMoi.san);
  }
  const tam7 = MOI && PHONG_TAM ? new PhongTam(nhaMoi!, KEM) : null;
  if (tam7) canh.add(tam7.nhom);
  const denVuon3 = nhaMoi ? nhaMoi.den() : DEN_VUON.slice(1),
    denSan = nhaMoi ? [[1.35, 3.5, 2.5] as [number, number, number], ...nhaMoi.den()] : DEN_VUON;
  canh.add(nha.goc, nha.tren, vuon);
  const cacRem = new CacRem(nha.cacRem, () => tt.nha3.rem);
  const bienNha = new BienNha(nhaMoi ? [3.17, 1.72, matTuong(nhaMoi.nha, 3.17, 1.72, RZ + DAY)] : [CUA.x - 1.16, 1.42, RZ + DAY + 0.002]);
  canh.add(bienNha.nhom);
  const canhXa = dungCanhXa(uTroi);
  canh.add(canhXa);
  const namTren = nha.tuongTren.find((u) => u.phong === 'thay' && u.ra[2] > 0.5)!.nhom,
    thay = new PhongThayDo(ve, () => {
      const a = vuon.visible,
        b = namTren.visible;
      vuon.visible = false;
      namTren.visible = true;
      return () => {
        vuon.visible = a;
        namTren.visible = b;
      };
    });
  canh.add(thay.nhom);
  const ganXa = new GanXa();
  const loc = new LocNhin();
  const laNoc: { m: T.Mesh; gan: T.BufferGeometry; xa: T.BufferGeometry }[] = [];
  let mepNoc = true;
  const doNha = new DoNha(() => tt, [...nha.tuong, ...nha.tuongTren]);
  canh.add(doNha.goc);
  const doSong = new DoSong(doNha.nhom, (i) => doNha.tim(i));
  const vatNen: Vat[] = [],
    vat: Vat[] = [];
  const N = Math.PI / 2;
  const trangTri = new TrangTri({
    n: () => tt.nha3,
    tuong: [...nha.tuong, ...nha.tuongTren],
    san: nha.san,
    rem: nha.cacRem,
    canh,
    nha: nhaMoi?.nha,
    sanMoi: nhaMoi?.san,
    mauDen: (m) => nhaMoi?.mauDen(m),
    mauKem: KEM ? (p, m) => nhaMoi!.mauKem(p, m) : undefined,
    vuon,
    truocMau: () => ganXa.tatCa(false),
    toMau: () => ganXa.toMau(),
    ve: () => {
      if (bay instanceof BayDo) bay.ve();
    },
  });
  const veVo = () => {
    trangTri.ap();
    trangTri.docLai();
  };
  veVo();
  const thuAm = thamSo.has('thu-anh-am') ? new ThuAnhAm(canh, nha, doNha) : null;
  let kieuDang = 'do';
  const veKieu = () => {
    if (laNhaMoi(tt.nha3.kieu) !== MOI || (MOI && tepNha(tt.nha3.kieu) !== tepVo)) {
      luu(tt);
      man.style.pointerEvents = 'auto';
      man.style.visibility = 'visible';
      man.style.opacity = '1';
      setTimeout(() => location.reload(), 350);
      return;
    }
    if (MOI) return;
    const k = tt.nha3.kieu ?? 'do';
    if (k !== kieuDang) {
      kieuDang = k;
      ganXa.tatCa(false);
      sonNha([nha.goc, nha.tren], k);
      ganXa.toMau();
    }
  };
  veKieu();
  const thangNoc = MOI ? dungThangNoc() : null;
  if (thangNoc) {
    thangNoc.visible = false;
    canh.add(thangNoc);
    vaoGuong(thangNoc);
  }
  const mayChup = new MayChup(ve, canh.environment);
  // mây trôi, cánh hoa rơi
  await Promise.race([Promise.all(napTroi), new Promise((r) => setTimeout(r, vuonTruoc ? 900 : 6000))]);
  // mưa: sợi mưa rơi quanh ống kính, chỉ ngoài trời
  const uMua = { t: dongHo, tam: { value: new T.Vector3() }, k: { value: 0 } };
  const mua = (() => {
    const N = 620,
      p = new Float32Array(N * 6),
      d = new Float32Array(N * 2);
    for (let i = 0; i < N; i++) {
      const x = Math.random() * 14,
        y = Math.random() * 9,
        z = Math.random() * 14;
      p.set([x, y, z, x, y, z], i * 6);
      d.set([0, 0.16 + Math.random() * 0.14], i * 2);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(p, 3));
    g.setAttribute('d', new T.BufferAttribute(d, 1));
    const o = new T.LineSegments(
      g,
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: uMua,
        vertexShader:
          'attribute float d; uniform float t; uniform vec3 tam; varying float a; void main(){ vec3 q = position; q.y -= t*6.5; q.x += t*.5; vec3 g0 = tam - vec3(7.,2.5,7.); q = g0 + mod(q - g0, vec3(14.,9.,14.)); q.y += d; q.x -= d*.08; a = d > 0. ? 0. : 1.; vec4 m = viewMatrix * vec4(q,1.); a *= smoothstep(.8,2.5,-m.z); gl_Position = projectionMatrix * m; }',
        fragmentShader: 'varying float a; uniform float k; void main(){ gl_FragColor = vec4(.93,.97,1., a*k*.75); }',
      }),
    );
    o.frustumCulled = false;
    o.visible = false;
    canh.add(o);
    return o;
  })();
  const SO_CANH = 70,
    canhHoa = new T.InstancedMesh(
      canhDao(0.034),
      new T.MeshLambertMaterial({ color: '#f7b3bf', side: T.DoubleSide, emissive: '#c96a7a', emissiveIntensity: 0.25 }),
      SO_CANH,
    ),
    roi = Array.from({ length: SO_CANH }, () => ({
      x: CAY_HOA[0] + (Math.random() - 0.5) * 4,
      y: Math.random() * 3.6,
      z: CAY_HOA[1] + (Math.random() - 0.5) * 4,
      p: Math.random() * 9,
    }));
  canhHoa.frustumCulled = false;
  canh.add(canhHoa);

  // ---------- Va chạm ----------
  const vatTren: Vat[] = [];
  let dsVat = vatNen;
  const hop = (x0: number, z0: number, x1: number, z1: number) => dsVat.push({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, w: x1 - x0, d: z1 - z0, a: 0 });
  {
    const a = RX + DAY,
      b = RZ + DAY,
      c0 = CUA.x - CUA.w / 2,
      c1 = CUA.x + CUA.w / 2;
    hop(-a, -b, a, -RZ);
    const khe = (x: number, c: { z: number; w: number }) => {
      hop(x - 0.19, -b, x + 0.19, c.z - c.w / 2);
      hop(x - 0.19, c.z + c.w / 2, x + 0.19, b);
    };
    khe(cuaTrong.bep.x, cuaTrong.bep);
    khe(cuaTrong.hoa.x, cuaTrong.hoa);
    for (const p of phong3.slice(1)) {
      hop(p.x0 - DAY, p.z0 - DAY, p.x1 + DAY, p.z0);
      hop(p.x0 - DAY, p.z1, p.x1 + DAY, p.z1 + DAY);
      if (p.id === 'bep') hop(p.x0 - DAY, p.z0, p.x0, p.z1);
      else hop(p.x1, p.z0, p.x1 + DAY, p.z1);
    }
    hop(-a, RZ, c0, b);
    hop(c1, RZ, a, b);
    if (!MOI) hop(-3.3, 3, 0.02, 3.85);
    for (const s of [-1, 1]) {
      if (MOI) vatNen.push({ x: s * 3.34, z: 3.8, w: 0, d: 0, a: 0, r: 0.1 });
      else hop(CUA.x + s * 1.08 - 0.07, b, CUA.x + s * 1.08 + 0.07, b + 1.24);
      vatNen.push({ x: CHAU.x + s * CHAU.r, z: CHAU.z, w: 0, d: 0, a: 0, r: 0.24 });
    }
    const { x0, x1, z0, z1 } = RAO;
    hop(x0 - 0.1, z0, x0 + 0.1, z1);
    hop(x1 - 0.1, z0, x1 + 0.1, z1);
    hop(x0, z0 - 0.1, x1, z0 + 0.1);
    hop(x0, z1 - 0.1, CONG.x - CONG.w / 2 + 0.05, z1 + 0.1);
    hop(CONG.x + CONG.w / 2 - 0.05, z1 - 0.1, x1, z1 + 0.1);
    const tr = (x: number, z: number, r: number) => vatNen.push({ x, z, w: 0, d: 0, a: 0, r });
    tr(CAY_HOA[0], CAY_HOA[1], 0.36);
    // hai chậu cây hai bên cửa và ghế bồn hoa ngoài hiên của nhà kem gỗ sồi
    if (KEM) {
      for (const x of [0.42, 2.42]) vatNen.push({ x, z: 3.28, w: 0, d: 0, a: 0, r: 0.24 });
      vatNen.push({ x: -2.15, z: 3.65, w: 2.2, d: 0.6, a: 0, r: 0 });
    }
    if (nhaMoi) {
      for (const [k, ds] of Object.entries(nhaMoi.cho)) if (k.startsWith('cay')) for (const [x, z, , s] of ds) tr(x, z, 0.17 * s);
    } else
      for (const [x, z] of [
        [-9.2, 4.7],
        [-8.6, -5],
        [9, -5],
        [9, 11.4],
        [-9, 12],
      ])
        tr(x, z, 0.26);
    if (!MOI) {
      for (const [x, z] of [
        [4.5, 2.75],
        [8.15, 2.7],
        [2.2, -3.7],
        [-4.45, 2.75],
        [-7.8, 2.7],
      ])
        tr(x, z, 0.6);
      for (const [x, z] of [
        [2.55, 5.6],
        [-1.35, 9.6],
        [1.75, 11.4],
      ])
        tr(x, z, 0.12);
    }
    vatNen.push({ x: CAY_HOA[0] - 1.9, z: CAY_HOA[1] + 0.9, w: 1.4, d: 0.55, a: -0.55 });
  }
  hop(THANG.x1 - 0.15, THANG.z0, THANG.x0 - 0.36, THANG.z1 + 0.04);
  if (tam7) vatNen.push(...tam7.vatDuoi);
  {
    dsVat = vatTren;
    const a = RX + DAY,
      b = RZ + DAY,
      [, H2, D2, C2] = phongTren,
      khe = (x: number, c: { z: number; w: number }) => {
        hop(x - 0.19, -b, x + 0.19, c.z - c.w / 2);
        hop(x - 0.19, c.z + c.w / 2, x + 0.19, b);
      },
      c = cuaTren.bancong;
    if (tam7) tam7.vaCham(hop, D2.x0 - DAY, H2.x1 + DAY);
    else hop(D2.x0 - DAY, -b, H2.x1 + DAY, -RZ);
    khe(cuaTren.doc.x, cuaTren.doc);
    khe(cuaTren.thay.x, cuaTren.thay);
    hop(-a, RZ, c.x - c.w / 2, b);
    hop(c.x + c.w / 2, RZ, a, b);
    hop(D2.x0 - DAY, D2.z1, -a, D2.z1 + DAY);
    hop(a, H2.z1, H2.x1 + DAY, H2.z1 + DAY);
    hop(D2.x0 - DAY, D2.z0, D2.x0, D2.z1);
    hop(H2.x1, H2.z0, H2.x1 + DAY, H2.z1);
    hop(THANG.x1 + 0.02, THANG.z0, THANG.x0 + 0.06, THANG.z1 + 0.08);
    hop(C2.x0 - 0.3, C2.z1 + 0.06, C2.x1 + 0.3, C2.z1 + 0.3);
    hop(C2.x0 - 0.3, b, C2.x0, C2.z1 + 0.3);
    hop(C2.x1, b, C2.x1 + 0.3, C2.z1 + 0.3);
    dsVat = vatNen;
  }
  /** Sân khấu cưới đang mở (null là đang ở nhà hay ngoài vườn) và mã của nơi đó, chỉ tải khi cần. */
  let nb: ChuyenThuyen | null = null;
  /** Vườn bí mật sau cánh cửa nhỏ. */
  let vk: VuonKin | null = null,
    maVK: typeof import('./vuon-kin') | null = null;
  const nbHuong = new T.Vector2();
  let nbNoi: NoiNghe = 'nha',
    nbYaw = 0;
  let sk: SanKhau | null = null,
    maSK: typeof import('./san-khau') | null = null,
    vongSK = 0,
    canhDoi = false;
  const RN = 0.2;
  const day = (p: T.Vector3) => {
    if (nb) return;
    if (sk) {
      maSK!.daySK(p);
      return;
    }
    if (vk) {
      maVK!.dayVK(p);
      return;
    }
    for (let l = 0; l < 3; l++)
      for (const v of vat) {
        const dx = p.x - v.x,
          dz = p.z - v.z;
        if (v.r) {
          const d = Math.hypot(dx, dz),
            m = v.r + RN;
          if (d < m) {
            const q = d || 1;
            p.x = v.x + (dx / q) * m;
            p.z = v.z + (dz / q) * m;
          }
          continue;
        }
        const c = Math.cos(v.a),
          s = Math.sin(v.a),
          lx = dx * c - dz * s,
          lz = dx * s + dz * c,
          X = v.w / 2 + RN,
          Z = v.d / 2 + RN;
        if (Math.abs(lx) >= X || Math.abs(lz) >= Z) continue;
        const ex = X - Math.abs(lx),
          ez = Z - Math.abs(lz);
        let nx = lx,
          nz = lz;
        if (ex < ez) nx = Math.sign(lx || 1) * X;
        else nz = Math.sign(lz || 1) * Z;
        p.x = v.x + nx * c + nz * s;
        p.z = v.z - nx * s + nz * c;
      }
    const R = Math.hypot(p.x, p.z - 8);
    const q = Math.hypot(p.x - 13, p.z - 23);
    if (R > 21 && q > 8) {
      if (R - 21 < q - 8) {
        p.x *= 21 / R;
        p.z = 8 + ((p.z - 8) * 21) / R;
      } else {
        p.x = 13 + ((p.x - 13) * 8) / q;
        p.z = 23 + ((p.z - 23) * 8) / q;
      }
    }
  };
  let tang = thamSo.get('tang') === '1' ? 1 : 0; /** Đang ở sân thượng của nhà mới: mọi thứ khác coi như đứng ngoài trời, chỉ khác độ cao và chỗ va. */
  let noc = MOI && thamSo.has('noc');
  const SAN3 = 6.045;
  const trongNha = (x: number, z: number) => !noc && !!phongTai(x, z, tang);
  const vatNoc: Vat[] = [];
  {
    dsVat = vatNoc;
    hop(-9.4, -4, 9.6, -2.7);
    hop(8.7, -4, 9.8, 4.4);
    hop(3.3, KEM ? 1.75 : 2, 9.8, 4.4);
    hop(-9.4, KEM ? 3.05 : 3.35, 9.8, 4.6);
    hop(-9.4, KEM ? 1.75 : 2.05, -3.3, 4.6);
    hop(-9.6, -4, -8.3, 4.4);
    hop(-8.5, -2.8, -3.3, 0.75);
    hop(-1.05, 0.3, 1.65, 1);
    for (const [x, z, r] of [
      [0.3, 1.75, 0.3],
      [-2.4, -0.6, 0.1],
      [3, -0.6, 0.1],
      [-2.4, KEM ? 2.6 : 2.9, 0.1],
      [3, KEM ? 2.6 : 2.9, 0.1],
    ])
      vatNoc.push({ x, z, w: 0, d: 0, a: 0, r });
    dsVat = vatNen;
  }
  let leo: { t: number; len: boolean } | null = null;
  const caoThang = (x: number) => {
    const k = kep((THANG.x0 - x) / (THANG.x0 - THANG.x1), 0, 1) * THANG.bac,
      b = Math.floor(k),
      f = k - b;
    return SAN + ((b + muot(f, 0.15, 0.6)) / THANG.bac) * (SAN2 - SAN);
  };
  /** Lên bục phòng khách: dốc nhẹ ở mép để bước chân không giật. */
  const buocBuc = (x: number, z: number) =>
    (caoBucKhach(tt.nha3, x - 0.07, z) + caoBucKhach(tt.nha3, x + 0.07, z) + caoBucKhach(tt.nha3, x, z - 0.07) + caoBucKhach(tt.nha3, x, z + 0.07)) / 4;
  const cao = (x: number, z: number) => {
    if (nb) return vt.y;
    if (sk) return maSK!.caoSK(x, z - maSK!.SK_Z);
    if (vk) return maVK!.caoVK(x, z - maVK!.VK_Z);
    if (noc) return SAN3;
    if (leo ? z < THANG.z1 + 0.2 && x < -3.5 : !tang && z < THANG.z1 && x < THANG.x0 && x > THANG.x1) return caoThang(x);
    if (tang) return SAN2 + caoBuc(x, z);
    if (trongNha(x, z)) return SAN + (laKhachKem(tt.nha3) ? buocBuc(x, z) : 0);
    if (MOI && z > 1.8 && z < BAC.z1 && Math.abs(x) < HIEN.x) {
      if (z < HIEN.z1) return HIEN.y + 0.005;
      if (x > BAC.x0 && x < BAC.x1) return (z < BAC.zGiua ? BAC.yTren : BAC.y) + 0.004;
    }
    if (!MOI && Math.abs(x - 1.35) < 1.28 && z >= RZ && z < 4.75)
      return z < 4.1 ? 0.2 : z < 4.5 ? T.MathUtils.lerp(0.2, 0.1, muot(z, 4.08, 4.22)) : T.MathUtils.lerp(0.1, 0, muot(z, 4.45, 4.62));
    return caoTiem(x, z) ?? caoDat(x, z) + 0.024 * (1 - T.MathUtils.smoothstep(xaLoi(x, z), 0.4, 0.72));
  };

  // ---------- Nhân vật ----------
  const nguoi = await napNguoi;
  toiCho(0.6);
  canh.add(nguoi.goc);
  const vt = new T.Vector3(1, 0, 7),
    v = new T.Vector3(),
    muonDi = new T.Vector2();
  let gocNguoi = Math.PI,
    xoayToi: number | null = null,
    dich: T.Vector3 | null = null,
    ket = 0;
  nguoi.goc.rotation.y = gocNguoi;
  if (thamSo.has('o')) {
    const [x, z] = thamSo.get('o')!.split(',').map(Number);
    vt.set(x, 0, z);
  }
  if (thamSo.has('huong')) gocNguoi = Number(thamSo.get('huong'));

  /** Tà áo dài chưa theo được dáng ngồi nên mặc áo dài thì chưa hiện nút ngồi. */
  const ngoiDuoc = () => true;
  /** Chỗ ngồi: x, y, z là mặt ghế; px, pz là chỗ đứng trước ghế; k đi từ 0 (đứng) tới 1 (ngồi hẳn). */
  interface ChoNgoi {
    i: number;
    x: number;
    y: number;
    z: number;
    a: number;
    px: number;
    pz: number;
    py: number;
    k: number;
    huong: 1 | -1;
    pha: 'toi' | 'ngoi';
    cho: number;
  }
  let ngoiO: ChoNgoi | null = null,
    henNgoi: (() => void) | null = null;
  const dungDay = () => {
    henNgoi = null;
    if (!ngoiO) return;
    if (ngoiO.pha === 'toi') ngoiO = null;
    else ngoiO.huong = -1;
  };
  /** Đi tới trước ghế, xoay lại rồi ngồi xuống. Xa thì đi vòng theo đường trống trước. */
  const ngoiVao = (i: number, x: number, y: number, z: number, a: number, vui: number) => {
    const px = x + Math.sin(a) * 0.275,
      pz = z + Math.cos(a) * 0.275,
      t0 = new T.Vector3(px, 0, pz);
    day(t0);
    const vao = () => {
      henNgoi = null;
      dich = null;
      loTrinh = [];
      ngoiO = { i, x, y, z, a, px: t0.x, pz: t0.z, py: cao(t0.x, t0.z), k: 0, huong: 1, pha: 'toi', cho: 0 };
      nguoi.cuoi(vui);
    };
    if (Math.hypot(t0.x - vt.x, t0.z - vt.z) > 0.3) {
      dich = timDuong(t0.x, t0.z);
      ket = 0;
      if (dich) {
        henNgoi = vao;
        return;
      }
    }
    vao();
  };
  // ---------- Camera ----------
  let soi: 'than' | 'mat' | 'toc' | 'chan' | 'co' | null = null,
    soiK = 0;
  const SOI = { than: [2.65, 0.7, 0.5], mat: [1.05, 1.037, 0.13], toc: [1.55, 0.94, 0.22], chan: [1.3, 0.24, 0.22], co: [1.12, 0.93, 0.16] } as const,
    soiHien = [2.65, 0.7, 0.5];
  const man2 = manNen();
  canh.add(man2);
  const denNguoi = new T.DirectionalLight('#fff0df', 0);
  canh.add(denNguoi, denNguoi.target);
  let ngamK = 0;
  const ngamTam = new T.Vector3(),
    mayNgam = new T.Vector3(),
    nhinNgam = new T.Vector3();
  let coMayNgam = false;
  let canhTu: T.Object3D[] = [],
    moTu = 0,
    moTuDich = 0;
  let bay: BayDo | ChamVuon | null = null,
    bayK = 0,
    xaBay = 9.2;
  const tamBay = new T.Vector3(),
    nhinBay = [0.92, 1.14, 0, 1.5],
    choThat = new T.Vector3(),
    dichBay = new T.Vector3();
  let daNgo = false;
  /** Ngắm gần: 0 là góc đi chơi, 1 là ngang tầm mặt. `ngam` đang bật, `hetNgam` là lúc tự lùi ra (0 là chờ người chơi). */
  let phuP = 0.2,
    ngam = false,
    hetNgam = 0,
    ngamKK = 0,
    quayYaw: number | null = null,
    yenLau = 0,
    chao = false;
  const GAN = [1.62, 0.91, 0.1];
  const vaoNgam = (giay = 0) => {
      ngam = true;
      hetNgam = giay;
      dich = null;
      loTrinh = [];
      if (ngoiO) quayYaw = ngoiO.a;
      else xoayToi = yaw;
      veTren();
    },
    raNgam = () => {
      if (!ngam) return;
      ngam = false;
      quayYaw = null;
      veTren();
    };
  let yaw = 0,
    pitch = 0.36,
    xa = 1,
    yawDich = 0;
  const tam = new T.Vector3().copy(vt);
  const nhipDo = new Nhip(),
    bacNet = new BacNet(1, 5);
  let coCu = '',
    canCo = false;
  const coCanh = () => {
    const w = goc.clientWidth,
      ht = goc.clientHeight,
      net = diemSoi ? Math.max(diem, Math.min(DPR, 2.25)) : diem;
    // đặt lại cỡ là khung vẽ bị xoá trắng và cấp lại bộ nhớ, nên chỉ làm khi cỡ đổi thật
    if (coCu !== `${w},${ht},${net}`) {
      coCu = `${w},${ht},${net}`;
      ve.setDrawingBufferSize(w, ht, net);
    }
    may.aspect = w / ht;
    may.fov = w < ht ? 44 : 34;
    may.updateProjectionMatrix();
  };
  coCanh();
  // đổi cỡ ở đầu khung sau, trước khi vẽ, để không có khung nào trống
  new ResizeObserver(() => (canCo = true)).observe(goc);

  // ---------- Ngón tay: rê ở nửa dưới để đi, rê ở nửa trên để xoay, chạm để đi tới ----------
  const can = h('div', { class: 'can' }, h('i', {})),
    nam = can.firstChild as HTMLElement;
  interface Ng {
    x0: number;
    y0: number;
    x: number;
    y: number;
    t: number;
    di: boolean;
    da: boolean;
  }
  const ng = new Map<number, Ng>();
  const dangXoay = () => {
    for (const q of ng.values()) if (!q.di) return true;
    return false;
  };
  let chum = 0;
  /** Xoay góc nhìn: phần còn nợ được trả dần mỗi khung, thả tay thì trôi thêm một chút rồi dừng. */
  let yawCho = 0,
    pitchCho = 0,
    troiYaw = 0,
    tocYaw = 0,
    luotNhin = 0;
  cv.style.touchAction = 'none';
  const tiaTu = (e: PointerEvent) => {
    tia.setFromCamera(new T.Vector2((e.clientX / goc.clientWidth) * 2 - 1, 1 - (e.clientY / goc.clientHeight) * 2), may);
    return tia;
  };
  /** Bỏ mọi ngón đang ghi: điện thoại có lúc nuốt mất lần nhấc tay (cuộc gọi, vuốt về màn hình chính), để lại là không đi được nữa. */
  const boTayHet = () => {
    ng.clear();
    chum = 0;
    muonDi.set(0, 0);
    can.style.opacity = '0';
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) boTayHet();
    else {
      nhipDo.xoa();
      bacNet.cho(3);
    }
  });
  for (const k of ['gesturestart', 'dblclick']) document.addEventListener(k, (e) => e.preventDefault(), { passive: false });
  cv.addEventListener('pointerdown', (e) => {
    if (e.isPrimary && ng.size) boTayHet();
    amThanh.bat();
    if (bay && ng.size === 0 && bay.xuong(tiaTu(e))) {
      ng.set(e.pointerId, { x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, t: performance.now(), di: false, da: false });
      return;
    }
    try {
      cv.setPointerCapture(e.pointerId);
    } catch {
      /* bỏ qua */
    }
    troiYaw = 0;
    const coDi = [...ng.values()].some((n) => n.di);
    ng.set(e.pointerId, {
      x0: e.clientX,
      y0: e.clientY,
      x: e.clientX,
      y: e.clientY,
      t: performance.now(),
      di: !gocAnh?.mo && !soi && !bay && !phoi && phongBo.ngam < 0 && !coDi && e.clientY > goc.clientHeight * 0.5,
      da: false,
    });
    chum = 0;
  });
  cv.addEventListener('pointermove', (e) => {
    const n = ng.get(e.pointerId);
    if (!n) return;
    const dx = e.clientX - n.x,
      dy = e.clientY - n.y;
    n.x = e.clientX;
    n.y = e.clientY;
    if (!n.da && Math.hypot(n.x - n.x0, n.y - n.y0) > 9) n.da = true;
    if (bay?.dangKeo()) {
      if (n.da) bay.re(tiaTu(e));
      return;
    }
    if (soi || gocAnh?.mo || (phoi && dangCuoi())) {
      if (gocAnh?.mo && ngoiO) return;
      xoayToi = (xoayToi ?? gocNguoi) + dx * 0.012;
      return;
    }
    if (phoi) {
      thay.xoay(dx);
      return;
    }
    if (phongBo.ngam >= 0) {
      phongBo.xoay(dx);
      return;
    }
    const quay = [...ng.values()].filter((q) => !q.di);
    if (quay.length === 2) {
      const d = Math.hypot(quay[0].x - quay[1].x, quay[0].y - quay[1].y);
      if (chum) xa = kep((xa * chum) / d, 0.6, 1.5);
      chum = d;
      return;
    }
    if (n.di) {
      if (!n.da || (dich && Math.hypot(n.x - n.x0, n.y - n.y0) < 26 && performance.now() - n.t < 160)) return;
      dich = null;
      dungDay();
      let X = n.x - n.x0,
        Y = n.y - n.y0,
        d = Math.hypot(X, Y);
      if (d > 58) {
        /* tâm cần trôi theo ngón, đổi hướng là đi theo ngay */ n.x0 = n.x - (X / d) * 58;
        n.y0 = n.y - (Y / d) * 58;
        X = n.x - n.x0;
        Y = n.y - n.y0;
        d = 58;
      }
      const k = Math.min(1, Math.max(0, d - 6) / 42);
      muonDi.set((X / (d || 1)) * k, (Y / (d || 1)) * k);
      can.style.opacity = '1';
      can.style.transform = `translate(${n.x0}px,${n.y0}px)`;
      nam.style.transform = `translate(${(X / (d || 1)) * Math.min(d, 46)}px,${(Y / (d || 1)) * Math.min(d, 46)}px)`;
    } else if (n.da) {
      quayYaw = null;
      if (hetNgam) hetNgam = Math.max(hetNgam, 2.5);
      yawCho -= dx * 0.0062;
      pitchCho += dy * 0.0042;
      luotNhin = performance.now();
    }
  });
  const tia = new T.Raycaster(),
    matSan = new T.Plane(new T.Vector3(0, 1, 0), 0),
    cham = new T.Vector3();
  const nha2 = (e: PointerEvent) => {
    const n = ng.get(e.pointerId);
    if (!n) return;
    ng.delete(e.pointerId);
    chum = 0;
    if (bay) {
      if (bay.dangKeo()) bay.len();
      else if (!n.da) {
        if (bay instanceof BayDo) bay.cham(tiaTu(e));
        else bay.chonMon(null);
      }
      return;
    }
    if (soi || phoi || gocAnh?.mo) {
      if (!n.da) nguoi.cuoi(1.6);
      return;
    }
    if (phongBo.ngam >= 0) return;
    if (n.di) {
      const X = n.x - n.x0,
        Y = n.y - n.y0,
        d = Math.hypot(X, Y);
      if (n.da && e.type === 'pointerup' && performance.now() - n.t < 260 && d > 24) {
        /* vuốt nhanh rồi nhả: đi tiếp một đoạn theo hướng vuốt */ const a = X / d,
          b = Y / d;
        dich = timDuong(vt.x + (a * Math.cos(yaw) + b * Math.sin(yaw)) * 2.5, vt.z + (-a * Math.sin(yaw) + b * Math.cos(yaw)) * 2.5);
        ket = 0;
      }
      muonDi.set(0, 0);
      can.style.opacity = '0';
    } else if (n.da && performance.now() - luotNhin < 90) {
      troiYaw = kep(tocYaw, -4, 4);
      yawCho = 0;
    }
    if (!n.da && e.type === 'pointerup' && performance.now() - n.t < 500) {
      tiaTu(e);
      const u = nguoi.goc.position;
      if (tia.ray.distanceSqToPoint(new T.Vector3(u.x, u.y + 0.9, u.z)) < 0.09) {
        nguoi.cuoi(2.4);
        if (!ngoiO) {
          xoayToi = Math.atan2(may.position.x - vt.x, may.position.z - vt.z);
          nguoi.dien('vay_tay', 2);
        }
        vaoNgam(4.5);
        amThanh.phat('nhac-len');
        return;
      }
      if (
        !sk &&
        !vk &&
        nha.thang.visible &&
        !leo &&
        Math.abs(vt.x + 5.6) < 3 &&
        tia.intersectObject(nha.thang, true).length &&
        tia.intersectObject(nha.thang, true)[0].point.y > SAN + 0.15
      ) {
        sangTang(tang ? 0 : 1);
        return;
      }
      if (!sk && !vk && ph0() === 'thay' && tia.intersectObject(thay.gia, true).length) {
        void moPhoi();
        return;
      }
      if (!sk && !vk && (chamMeo() || chamMon() || chamBien())) return;
      matSan.constant = -vt.y;
      if (tia.ray.intersectPlane(matSan, cham) && cham.distanceTo(vt) < 26) {
        dungDay();
        dich = timDuong(cham.x, cham.z);
        ket = 0;
      }
    }
  };
  cv.addEventListener('pointerup', nha2);
  cv.addEventListener('pointercancel', nha2);
  const phim = new Set<string>();
  addEventListener('keydown', (e) => phim.add(e.key.toLowerCase()));
  addEventListener('keyup', (e) => phim.delete(e.key.toLowerCase()));

  // ---------- Tìm đường trên lưới ô, chỉ khi chạm để đi ----------
  let loTrinh: T.Vector2[] = [];
  const O = 0.25,
    X0 = -11,
    Z0 = -7,
    NX = 124,
    NZ = 150;
  const chan = new Uint8Array(NX * NZ);
  const ngoaiRia = new Uint8Array(NX * NZ);
  for (let j = 0; j < NZ; j++)
    for (let i = 0; i < NX; i++) {
      const x = X0 + (i + 0.5) * O,
        z = Z0 + (j + 0.5) * O;
      ngoaiRia[j * NX + i] = Math.hypot(x, z - 8) > 21.02 && Math.hypot(x - 13, z - 23) > 8.02 ? 1 : 0;
    }
  /** Ô nào bị vật chặn: chỉ xét các ô quanh từng vật, nên lên xuống tầng hay thả đồ không khựng. */
  const tinhLuoi = () => {
    chan.set(ngoaiRia);
    const h0 = 0.02;
    for (const v of vat) {
      const m = v.r ? v.r + RN : Math.hypot(v.w / 2 + RN, v.d / 2 + RN),
        c = Math.cos(v.a),
        s = Math.sin(v.a),
        X = v.w / 2 + RN - h0,
        Z = v.d / 2 + RN - h0;
      for (let j = Math.max(0, Math.floor((v.z - m - Z0) / O)), J = Math.min(NZ - 1, Math.floor((v.z + m - Z0) / O)); j <= J; j++)
        for (let i = Math.max(0, Math.floor((v.x - m - X0) / O)), I = Math.min(NX - 1, Math.floor((v.x + m - X0) / O)); i <= I; i++) {
          const dx = X0 + (i + 0.5) * O - v.x,
            dz = Z0 + (j + 0.5) * O - v.z;
          if (v.r ? Math.hypot(dx, dz) < m - h0 : Math.abs(dx * c - dz * s) < X && Math.abs(dx * s + dz * c) < Z) chan[j * NX + i] = 1;
        }
    }
  };
  const nen = new ViecNen(),
    mocLen = new MocLen();
  let xongTangDuoi = () => {};
  /** Tiệm hoa ở xa: đang đi thì khoan nặn tiếp, trừ khi đang đi về phía tiệm. */
  let choTiem = async () => {};
  const tiem = vuonTruoc ? new TiemHoa(napDo, (f) => choTiem().then(() => nen.viec(f)), new Promise<void>((r) => (xongTangDuoi = r))) : new TiemHoa();
  tiem.khiXong = (g) => ganXa.them(g, 0.03);
  canh.add(tiem.nhom);
  const XICH = { x: 6.4, z: 9.9, vat: { x: 6.4, z: 9.9, w: 2, d: 0.9, a: 0 } as Vat, ghe: null as T.Object3D | null };
  let xichK = 0;
  void napGlb('vuon/xich_du_doi')
    .then(() => {
      const g = saoGlb('vuon/xich_du_doi');
      g.position.set(XICH.x, caoDat(XICH.x, XICH.z), XICH.z);
      batBong(g);
      canh.add(g);
      XICH.ghe = g.getObjectByName('ghe_du') ?? null;
    })
    .catch(() => {});
  let binh: T.Group | null = null;
  void napGlb('vuon/binh_tuoi')
    .then(() => {
      binh = saoGlb('vuon/binh_tuoi');
      batBong(binh);
      binh.visible = false;
      canh.add(binh);
    })
    .catch(() => {});
  const phongBo = new PhongBoHoa(),
    vachHoa = (h: string): T.Object3D => nha.tuong.find((u) => u.phong === 'hoa' && u.nhom.name === 'tuong-' + h)!.nhom,
    tuongHoa = { bac: vachHoa('bac'), dong: vachHoa('dong') };
  canh.add(phongBo.nhom);
  const cayTo = vuon.getObjectByName('cay-hoa')!;
  /** Bóng thô cho từng món trong phòng thay đồ; gọi lại sau khi đổi món thì chỉ làm món mới. */
  const bongThay = () => {
    for (const c of [...thay.nhom.children])
      if (c !== thay.gia && !c.userData.bongRieng) {
        c.userData.bongRieng = true;
        gomBong(c, 0.03);
      }
    batBong(thay.nhom);
  };
  const vatKN: Vat[] = [];
  /** Đoạn kết đang diễn: người đợi ở cổng vườn. */
  let ket2: DoanKet | null = null;
  doNha.tu = vuonTruoc;
  /** Vật cản của vỏ phòng, đổi theo kiểu phòng đang chọn. */
  const vatPhong = (g: number): Vat[] => {
    const k = (p: string) => MOI && laKem(tt.nha3, p);
    return g ? [...(k('ngu') ? [VACH_NGU] : []), ...(k('tam') ? VAT_TAM : []), ...(k('doc') ? VAT_DOC : [])] : vatBep(k('bep'));
  };
  const xepLai = () => {
    doNha.capNhat();
    vat.splice(
      0,
      vat.length,
      ...(noc
        ? vatNoc
        : tang
          ? [...vatTren, ...vatPhong(1), ...thay.vat, ...doNha.vatTren]
          : [...vatNen, ...vatPhong(0), ...doNha.vat, ...phongBo.vat, ...tiem.vat, XICH.vat, ...vatKN, ...(ket2 ? [ket2.vat] : [])]),
    );
    tinhLuoi();
    thoatDo();
  };
  /** Đồ vừa bày đè lên chỗ đang đứng: dời sang ô trống gần nhất trong cùng phòng, không để đồ đẩy người qua tường. */
  const thoatDo = () => {
    if (noc || leo || sk || vk || nb || doLun(vat, vt.x, vt.z, RN) <= 0.01) return;
    const ph = phongTai(vt.x, vt.z, tang),
      p = vt.clone();
    day(p);
    // kẹt giữa hai vật thì `day` cứ đẩy qua đẩy lại: phải đo lại xem đã thật sự ra ngoài chưa
    if (ph && p.distanceTo(vt) < 0.35 && doLun(vat, p.x, p.z, RN) < 0.01 && phongTai(p.x, p.z, tang) === ph) return;
    if (!ph && !tang && doLun(vat, p.x, p.z, RN) < 0.01) return;
    const l = { chan, NX, NZ, O, X0, Z0 },
      q =
        oGanNhat(l, vt.x, vt.z, (x, z) =>
          ph ? x > ph.x0 + 0.15 && x < ph.x1 - 0.15 && z > ph.z0 + 0.15 && z < ph.z1 - 0.15 : tang ? !!phongTai(x, z, tang) : !phongTai(x, z, 0),
        ) ?? oGanNhat(l, vt.x, vt.z, (x, z) => !!phongTai(x, z, tang));
    if (!q) return;
    vt.x = q[0];
    vt.z = q[1];
    v.set(0, 0, 0);
    dich = null;
    loTrinh = [];
  };
  xepLai();
  toiCho(0.7);
  await nghiVe();
  if (!vuonTruoc) await Promise.race([Promise.allSettled([tiem.xong]), new Promise((r) => setTimeout(r, 6000))]);
  if (!vuonTruoc && coDang()) {
    thay.doiDo();
    xepLai();
  }
  {
    // bóng thô cho từng khối tắt bật được, chia ô vườn, lưới thưa cho chỗ xa
    const khoi = [...nha.tuong.map((u) => u.nhom), ...nha.tuongTren.map((u) => u.nhom), nha.mai, nha.hien, nha.canhCua, nha.thang, nha.bep];
    if (nhaMoi) dungYen(nhaMoi.san);
    for (const g of khoi) g.userData.bongRieng = true;
    for (const g of [...khoi, nha.goc, nha.tren]) gomBong(g, 0.07);
    gomBong(vuon, 0.08);
    const to: T.Mesh[] = [];
    vuon.traverse((o) => {
      if (o instanceof T.Mesh && !(o instanceof T.InstancedMesh) && o.name !== 'dat' && o.name !== 'bong-tho' && (o.geometry.index?.count ?? 0) > 18000)
        to.push(o);
    });
    for (const m of to) chiaO(m, 8);
    // ngói, cọc rào, thông xa: một mẫu lặp hàng trăm lần nên bớt ngay trên mẫu
    for (const [g, o] of [
      [nha.mai, 0.034],
      [nha.hien, 0.034],
      [vuon, 0.016],
    ] as const)
      g.traverse((q) => {
        if (q instanceof T.InstancedMesh && !/^(co|la-|hoa-|mep-|bong-tho)/.test(q.name)) {
          const xa = q.name === 'thong';
          q.geometry = rut(q.geometry, xa ? 0.2 : q.name === 'soi' ? 0.02 : o, true);
        }
      });
    for (const g of [nha.goc, nha.tren]) gonMon(g, 0.012);
    const lap: T.InstancedMesh[] = [],
      day2: T.Mesh[] = [];
    for (const g of [vuon, nha.mai, nha.goc])
      g.traverse((o) => {
        if (o instanceof T.InstancedMesh && o.name !== 'bong-tho' && o.name !== 'co' && o.name !== 'la-cay' && o.count > 40) {
          if (!lap.includes(o)) lap.push(o);
        } else if (o instanceof T.Mesh && g === nha.goc && o.name === 'vua' && (o.geometry.index?.count ?? 0) > 90000) day2.push(o);
      });
    const trongVuon = (o: T.Object3D | null): boolean => !!o && (o === vuon || trongVuon(o.parent));
    for (const o of lap) if (!trongVuon(o)) chiaCum(o, o.parent === nha.mai ? 3.4 : 7.5);
    for (const o of day2) chiaO(o, 3.4);
    {
      const k = new Map<T.Material, T.Material>();
      for (const g of [nha.mai, nha.goc, vuon]) tachChat(g, k);
    }
    ganXa.them(nha.goc);
    ganXa.them(nha.tren);
    ganXa.them(vuon, 0.035);
    const cayLoc: [T.InstancedMesh, number][] = [];
    vuon.traverse((o) => {
      if (o instanceof T.InstancedMesh && o.name !== 'bong-tho') {
        if (o.name === 'co') cayLoc.push([o, 0.3]);
        else if (o.name === 'la-cay') ganXa.themCay(o, 0.45);
        else if (/^(la-|hoa-|mep-)/.test(o.name)) cayLoc.push([o, 0.45]);
        else if (lap.includes(o)) cayLoc.push([o, 1]);
      }
    });
    if (nhaMoi) for (const o of nhaMoi.san.children) if (o instanceof T.InstancedMesh && !o.name.endsWith('_bong')) cayLoc.push([o, 1]);
    for (const it of [0.3, 0.45, 1]) {
      const ds = cayLoc.filter((q) => q[1] === it).map((q) => q[0]),
        trongSan = ds.filter((o) => o.parent === nhaMoi?.san);
      for (const o of [
        ...trongSan,
        ...nhapCay(
          vuon,
          ds.filter((q) => !trongSan.includes(q)),
        ),
      ]) {
        if (it < 1) tronCay(o);
        loc.themCay(o, it);
      }
    }
    const dat = vuon.getObjectByName('dat') as T.Mesh;
    chiaKhuc(dat, 11);
    // giàn lá trên sân thượng: dưới đất nhìn lên thì dùng tán thưa
    for (const t of ['san_thuong_la', 'san_thuong_la_nam']) {
      const l = nhaMoi?.nha.getObjectByName(t) as T.Mesh | undefined;
      if (l?.geometry?.index?.count) laNoc.push({ m: l, gan: l.geometry, xa: thuaLa(l.geometry) });
    }
    loc.themLuoi(dat);
    cacRem.treo();
    trangTri.sanSang();
    for (const g of [vuon, canhXa, ...khoi.filter((g) => g !== nha.canhCua)]) dungYen(g);
    bongThay();
    for (const g of [thay.nhom, nguoi.goc, namTren, nha.san.thay]) vaoGuong(g);
    canh.traverse((o) => {
      if ((o as T.Light).isLight) o.layers.enable(LOP_GUONG);
    });
  }
  const TAM_HUONG = [
    [1, 0, 2],
    [-1, 0, 2],
    [0, 1, 2],
    [0, -1, 2],
    [1, 1, 3],
    [1, -1, 3],
    [-1, 1, 3],
    [-1, -1, 3],
  ];
  function timDuong(x: number, z: number): T.Vector3 {
    loTrinh = [];
    const ra = new T.Vector3(x, 0, z);
    if (sk) {
      maSK!.daySK(ra);
      return ra;
    }
    if (vk) return duongKin(ra);
    const oi = (a: number, g: number) => Math.floor((a - g) / O),
      trongO = (i: number, j: number) => i >= 0 && j >= 0 && i < NX && j < NZ;
    const gan = (i: number, j: number) => {
      for (let r = 0; r < 9; r++)
        for (let b = -r; b <= r; b++)
          for (let a = -r; a <= r; a++)
            if (Math.max(Math.abs(a), Math.abs(b)) === r && trongO(i + a, j + b) && !chan[(j + b) * NX + i + a]) return (j + b) * NX + i + a;
      return -1;
    };
    const si = oi(vt.x, X0),
      sj = oi(vt.z, Z0),
      ti = oi(x, X0),
      tj = oi(z, Z0);
    if (!trongO(si, sj) || !trongO(ti, tj)) return ra;
    const s = gan(si, sj);
    let t = gan(ti, tj);
    if (s < 0 || t < 0) return ra;
    const xaS = new Float32Array(NX * NZ).fill(1e9),
      cha = new Int32Array(NX * NZ).fill(-1);
    let hang = [s];
    xaS[s] = 0;
    const xo: number[][] = [hang];
    for (let k = 0; k < 4000 && xaS[t] === 1e9; k++) {
      hang = xo[k] ?? [];
      for (const c of hang) {
        const ci = c % NX,
          cj = (c / NX) | 0;
        if (xaS[c] < k) continue;
        for (const [a, b, w] of TAM_HUONG) {
          const i = ci + a,
            j = cj + b;
          if (!trongO(i, j)) continue;
          const n = j * NX + i;
          if (chan[n] || (a && b && (chan[cj * NX + i] || chan[j * NX + ci]))) continue;
          const d = k + w;
          if (d < xaS[n]) {
            xaS[n] = d;
            cha[n] = c;
            (xo[d] ??= []).push(n);
          }
        }
      }
      if (xo.length <= k + 1) break;
    }
    if (cha[t] < 0 && t !== s) {
      // chỗ định tới bị đồ vây kín: tới ô đi được gần đó nhất, trong vòng hai mét
      let g = 2;
      for (let n = 0; n < cha.length; n++) {
        if (cha[n] < 0) continue;
        const d = Math.hypot(X0 + ((n % NX) + 0.5) * O - x, Z0 + (((n / NX) | 0) + 0.5) * O - z);
        if (d < g) {
          g = d;
          t = n;
        }
      }
    }
    if (cha[t] < 0) return ra;
    const p: T.Vector2[] = [];
    for (let c = t; c !== s && c >= 0; c = cha[c]) p.unshift(new T.Vector2(X0 + ((c % NX) + 0.5) * O, Z0 + (((c / NX) | 0) + 0.5) * O));
    loTrinh = p;
    const c = p[p.length - 1];
    return new T.Vector3(c?.x ?? x, 0, c?.y ?? z);
  }

  // ---------- Giao diện ----------
  const lopMan = h('div', {}),
    lopNhac = h('div', {});
  let hen = 0;
  const bao = (s: string, ms = 3200) => {
    clearTimeout(hen);
    const e = h('div', { class: 'nhac kinh', role: 'status' }, s);
    lopNhac.replaceChildren(e);
    hen = window.setTimeout(() => {
      e.style.opacity = '0';
      setTimeout(() => e.remove(), 500);
    }, ms);
  };
  let choBi = thamSo.has('phong-bi') || (!tt.daMoThu && !thamSo.has('thu') && !thamSo.has('xem') && !thamSo.has('kiem-mat') && !thamSo.has('kiem-khay'));
  if (choBi) void napBi().catch(() => {});
  const lopPhu = h('div', {}),
    dongPhu = () => lopPhu.replaceChildren();
  const maMoi = () => tt.dem++;
  const chupDo = (l: { id: string }, mau: string, kieu = 0, chat = 0): HTMLCanvasElement => {
    if (coKhach({ id: l.id, kieu })) return chupDo1(l, mau, kieu, chat);
    // tệp chưa về: để ô trống, về rồi mới vẽ vào
    const c = h('canvas', {}) as HTMLCanvasElement;
    c.style.opacity = '0';
    napKhach({ id: l.id, kieu }).then(
      () => c.replaceWith(chupDo1(l, mau, kieu, chat)),
      () => {},
    );
    return c;
  };
  const chupDo1 = (l: { id: string }, mau: string, kieu = 0, chat = 0) =>
    mayChup.chup(
      `${l.id}${mau}#${kieu}#${chat}${coDang() ? '' : 'c'}${l.id !== 'goc-anh' || xuongGocAnh.dung ? '' : 'c'}`,
      () => {
        const g = dungMon(l.id, mau, 0, kieu, chat);
        return {
          vat: g,
          hop: new T.Box3().setFromObject(g),
          xong: () =>
            g.userData.chung ||
            g.traverse((o) => {
              if (o instanceof T.Mesh) o.geometry.dispose();
            }),
        };
      },
      -0.5,
    );
  const dong = () => {
    lopMan.replaceChildren();
    soi = null;
    if (phoi) {
      phoi = false;
      quayYaw = null;
      if (dangCuoi()) {
        {
          const [x, z] = canhBuc(0, 1.22);
          vt.set(x, SAN2, z);
        }
        gocNguoi = yaw;
      }
      void cam();
    }
    phongBo.thoi();
    gocAnh?.thoi();
    moTuDich = 0;
    if (bay) {
      canh.remove(bay.vien);
      bay = null;
      xepLai();
    }
    goc.classList.remove('mo-khay');
  };
  // bộ trang điểm đang dùng bày trên mặt bàn trang điểm, chỉ hiện khi đứng gần
  const tdSan = new Map<string, T.Object3D>(),
    napTD = (k: string) =>
      napBoTrangDiem(k).then((g) => {
        tdSan.set(k, g);
      });
  const tdNhom = new T.Group();
  tdNhom.name = 'bo-trang-diem';
  tdNhom.visible = false;
  canh.add(tdNhom);
  let tdKhoa = '';
  const TD_CHO: Record<number, [number, number, number]> = { 3: [0.61, 0.13, -0.1], 0: [0.13, -0.075, -0.2], 1: [0.04, -0.09, -0.15], 2: [0.1, -0.035, -0.2] };
  const bayBoTD = () => {
    const k = tt.mac3.boTD;
    if (!k) {
      tdNhom.visible = false;
      tdNhom.clear();
      tdKhoa = '';
      return;
    }
    if (!tdSan.has(k)) {
      void napTD(k)
        .then(bayBoTD)
        .catch(() => {});
      return;
    }
    let gan: { m: Mon3; d: number } | null = null;
    for (const m of tt.nha3.mon) {
      if (m.id !== 'ban-trang-diem' || (m.tang ?? 0) !== tang) continue;
      const d = Math.hypot(m.x - vt.x, m.z - vt.z);
      if (d < 3.2 && (!gan || d < gan.d)) gan = { m, d };
    }
    if (!gan) {
      tdNhom.visible = false;
      return;
    }
    const m = gan.m,
      g = doNha.nhom.get(m.i);
    if (!g) return;
    tdNhom.visible = g.visible;
    const kh = `${k}${m.i}${m.x},${m.z},${m.a},${m.kieu ?? 0},${m.co}`;
    if (kh === tdKhoa) return;
    tdKhoa = kh;
    const [x, z, a] = TD_CHO[m.kieu ?? 0] ?? TD_CHO[0];
    const c = Math.cos(m.a),
      s = Math.sin(m.a),
      X = m.x + (x * c + z * s) * m.co,
      Z = m.z + (-x * s + z * c) * m.co;
    tia.set(new T.Vector3(X, (tang ? SAN2 : SAN) + 1.0, Z), new T.Vector3(0, -1, 0));
    g.updateMatrixWorld(true);
    const cham2 = tia.intersectObject(g, true).find((q) => q.object.name !== 'bong-tho');
    const o = tdSan.get(k)!.clone(true);
    o.traverse((q) => {
      q.raycast = () => {};
      q.castShadow = false;
    });
    tdNhom.clear();
    tdNhom.add(o);
    tdNhom.position.set(X, cham2?.point.y ?? (tang ? SAN2 : SAN) + 0.72, Z);
    tdNhom.rotation.y = m.a + a;
    tdNhom.scale.setScalar(m.co);
  };
  const noiGuong = {
    tt: () => tt,
    daDoi: () => ghi(),
    dong,
    bao,
    soi: (k: 'than' | 'mat' | 'toc' | 'chan' | 'co') => {
      if (!soi) {
        dungDay();
        xoayToi = yaw;
      }
      soi = k;
    },
    mac: (cuoi = true) => {
      nguoi.thay(tt.mac3);
      if (tang) capGia();
      if (cuoi) nguoi.cuoi(1.8);
    },
    veMat: () => nguoi.veMat(tt.mac3),
    cho: (k: string) =>
      k.startsWith('pl:') ? (nguoi.suc.co(k.slice(3)) ? null : nguoi.suc.nap(k.slice(3))) : tdSan.has(k.slice(3)) ? null : napTD(k.slice(3)),
    chupBo: (k: string) =>
      mayChup.chup(
        'td:' + k,
        () => {
          const g = tdSan.get(k)!.clone(true);
          return { vat: g, hop: new T.Box3().setFromObject(g), xong: () => {} };
        },
        0.25,
      ),
    bayBo: () => bayBoTD(),
    chup: (m: MonMac3, mau: string) =>
      !m.luoi.length
        ? mayChup.chup(
            'pl:' + m.id + mau,
            () => {
              const g = nguoi.suc.hinh(m.id, mau)!;
              const q = new T.Group();
              q.add(g);
              q.scale.setScalar(5);
              if (m.id === 'pl-tay') q.rotation.set(0.75, -0.9, 0, 'YXZ');
              if (m.id === 'pl-nhan') q.rotation.set(0.9, 0.3, 0);
              if (m.id === 'pl-cai') q.rotation.set(0, -0.9, 0);
              q.updateMatrixWorld(true);
              const hop2 = new T.Box3().setFromObject(q);
              if (m.id === 'pl-tai') hop2.min.x = hop2.max.x - 0.13;
              return { vat: q, hop: hop2, xong: () => {} };
            },
            0.1,
          )
        : mayChup.chup(
            'mac:' + m.id + mau,
            () => {
              const cu = new Map([...nguoi.luoi].map(([k, o]) => [k, o.visible])),
                q = nguoi.goc.rotation.y,
                v = nguoi.goc.position.clone(),
                giu = structuredClone(tt.mac3);
              nguoi.goc.rotation.y = 0;
              nguoi.goc.position.set(0, 0, 0);
              const x = { ...structuredClone(giu), phuKien: [] } as typeof giu;
              delete x.khoac;
              if (m.nhom === 'phu-kien') x.phuKien = [{ id: m.id, mau }];
              else x[m.nhom] = { id: m.id, mau };
              nguoi.thay(x, false);
              nguoi.luoi.forEach((o, k) => {
                o.visible = m.luoi.includes(k.replace(/__tay$/, ''));
              });
              nguoi.goc.updateMatrixWorld(true);
              const b = new T.Box3();
              nguoi.luoi.forEach((o) => {
                if (o.visible)
                  o.traverse((s) => {
                    if (s instanceof T.SkinnedMesh) {
                      s.computeBoundingBox();
                      b.union(s.boundingBox!.clone().applyMatrix4(s.matrixWorld));
                    }
                  });
              });
              return {
                vat: nguoi.goc,
                hop: b,
                xong: () => {
                  nguoi.goc.rotation.y = q;
                  nguoi.goc.position.copy(v);
                  nguoi.thay(giu, false);
                  nguoi.luoi.forEach((o, k) => {
                    o.visible = cu.get(k)!;
                  });
                },
              };
            },
            0.35,
          ),
  };
  const mo = (k: 'tu' | 'guong' | 'so') => {
    dich = null;
    loTrinh = [];
    if (k === 'so') {
      amThanh.phat('giay');
      lopMan.replaceChildren(moSo({ tt: () => tt, daDoi: () => ghi(), dong, bao, maMoi }));
      return;
    }
    amThanh.phat('vai');
    if (k === 'tu') {
      void nguoi.themTep('tu-do-them');
      void nguoi.themTep('toc-them');
      moTuDich = 1;
      canhTu = [...doNha.nhom.values()]
        .map((g) => ['canh_trai', 'tu_ao_may_cua_trai', 'tu_ao_man_cua_trai'].map((t) => g.getObjectByName(t)).find((q) => !!q))
        .filter((g) => !!g);
    }
    goc.classList.add('mo-khay');
    lopMan.replaceChildren(k === 'tu' ? moTuDo3(noiGuong) : moTrangDiem3(noiGuong));
  };
  // ---------- Phòng thay đồ váy cưới ----------
  ph0 = () => phongTai(vt.x, vt.z, tang)?.id ?? '';
  let raiThay = () => {};
  let phoi = false,
    phoiK = 0,
    boTay: T.Group | null = null,
    boTayMa = '';
  const boCuoi = () => (tt.mac3.cuoi ??= cuoiMacDinh()),
    dangCuoi = () => tt.mac3.vay.id === 'vay-cuoi';
  /** Chỗ trống cạnh bục váy cưới: chỗ quen trước, có ghế hay đôn kê ở đó thì lấy chỗ trống kế bên. */
  const canhBuc = (x: number, z: number): [number, number] => {
    for (const [a, b] of [
      [x, z],
      [-1.25, 0.8],
      [1.25, 0.8],
      [-1.45, 0.1],
      [1.45, 0.1],
      [-1.15, -0.95],
    ])
      if (doLun(vat, TAM.x + a, TAM.z + b, RN) <= 0.01) return [TAM.x + a, TAM.z + b];
    return [TAM.x + x, TAM.z + z];
  };
  const capGia = () => {
    thay.doiBuc(boCuoi().buc);
    thay.nhanVay(nguoi);
    thay.trung(boCuoi(), dangCuoi() && nguoi.coLuoi(boCuoi().than));
    batBong(thay.nhom);
    vaoGuong(thay.nhom);
  };
  /** Lên hoặc xuống thang: đi tới chân thang rồi tự bước, giữa đường thì đổi tầng. */
  const zT = (THANG.z0 + THANG.z1) / 2,
    xChan = -3.9,
    xDau = -7.62;
  const sangTang = (t: 0 | 1) => {
    if (leo) return;
    dungDay();
    raNgam();
    const x = t ? xChan : xDau,
      di2 = () => {
        dich = null;
        loTrinh = [];
        leo = { t: 0, len: !!t };
      };
    if (t) {
      void nguoi.themTep('vay-cuoi').then(() => {
        capGia();
        raiThay();
      });
      void nguoi.themTep('tu-do-them');
      void nguoi.themTep('toc-them');
    }
    if (Math.hypot(vt.x - x, vt.z - zT) < 0.35) {
      di2();
      return;
    }
    dich = timDuong(x, zT);
    ket = 0;
    henLeo = di2;
  };
  let henLeo: (() => void) | null = null;
  /** Lên xuống sân thượng: đi tới chân thang, màn sáng khép lại rồi mở ra ở chỗ mới. */
  const DEN_NOC: [number, number, number][] = [[-5.05, 7.5, 0.8]];
  for (const z of [-0.6, 1.15, 2.9]) for (let i = 1; i < 9; i++) DEN_NOC.push([-2.4 + i * 0.6, 7.92 - 0.3 * Math.sin((i / 9) * Math.PI), z]);
  let dangNoc = false;
  const sangNoc = (len: boolean) => {
    if (dangNoc || leo || noc === len) return;
    dungDay();
    raNgam();
    dangNoc = true;
    const lam = () => {
      const m = h('div', { class: 'man-noc' });
      goc.append(m);
      requestAnimationFrame(() => {
        m.style.opacity = '1';
      });
      setTimeout(() => {
        noc = len;
        tang = len ? 0 : 1;
        if (len) {
          vt.set(-4.4, SAN3, 1.5);
          gocNguoi = 0.5;
          pitch = 0.34;
        } else {
          vt.set(-3.77, SAN2, -0.95);
          gocNguoi = 0;
          pitch = 0.36;
        }
        yaw = len ? 1.95 : 0;
        yawCho = 0;
        troiYaw = 0;
        xoayToi = null;
        dich = null;
        loTrinh = [];
        v.set(0, 0, 0);
        xepLai();
        camLx[0].dat(vt.x);
        camLx[1].dat(vt.y);
        camLx[2].dat(vt.z);
        xaThat = 4.4;
        nutDang = '-';
        m.style.opacity = '0';
        dangNoc = false;
        amThanh.phat('nhac-len');
        setTimeout(() => m.remove(), 500);
        if (len) {
          nguoi.cuoi(2.4);
          if (!thamSo.has('thu')) bao('Sân thượng có giàn hoa, ghế dài ngắm núi');
        }
      }, 420);
    };
    if (len && Math.hypot(vt.x + 3.77, vt.z + 1.05) > 0.5) {
      dich = timDuong(-3.77, -1.05);
      ket = 0;
      henNoc = lam;
    } else lam();
  };
  let henNoc: (() => void) | null = null;
  const cam = async () => {
    if (!sk) nguoi.dong.omHoa = false;
    const ma = (phoi || sk) && dangCuoi() ? boCuoi().hoa || (sk ? 'g' : '') : '';
    /* ra sân khấu mà chưa chọn hoa thì cầm bó giấy ren trắng */ if (ma === boTayMa) return;
    boTayMa = ma;
    if (boTay) {
      boTay.removeFromParent();
      boTay = null;
    }
    nguoi.dong.omHoa = !!(ma && sk);
    if (!ma) {
      nguoi.thoi();
      return;
    }
    if (!sk) nguoi.dien('om_hoa', 0);
    try {
      await napGlb(`bo-hoa/bo-${ma}-nhe`);
    } catch {
      return;
    }
    if (boTayMa !== ma) return;
    const m = new T.Mesh(gopGlb(`bo-hoa/bo-${ma}-nhe`), new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.72 }));
    m.castShadow = true;
    m.geometry.computeBoundingBox();
    const b = m.geometry.boundingBox!,
      c = 0.3 / Math.max(0.01, b.max.y - b.min.y);
    m.scale.setScalar(c);
    m.position.y = -b.min.y * c - 0.11;
    m.layers.enable(LOP_BONG);
    boTay = new T.Group();
    boTay.add(m);
    (sk?.canh ?? canh).add(boTay);
  };
  const doiCuoi = () => {
    ghi();
    nguoi.thay(tt.mac3, false);
    capGia();
    void cam();
  };
  const moPhoi = async () => {
    dungDay();
    dich = null;
    loTrinh = [];
    phoi = true;
    quayYaw = Math.round(yaw / 6.2832) * 6.2832;
    goc.classList.add('mo-khay');
    amThanh.phat('nhac-len');
    if (!dangCuoi()) {
      dich = timDuong(...canhBuc(1, 1.02));
      ket = 0;
    } else {
      xoayToi = quayYaw;
      nguoi.cuoi(2);
    }
    void cam();
    const mo2 = () =>
      moPhoiVay({
        sanKhau: () => {
          dong();
          void sangSK(true);
        },
        bo: boCuoi,
        dangMac: dangCuoi,
        doi: doiCuoi,
        dong,
        co: (t) => thay.co(t),
        mac: (on) => {
          if (on) {
            tt.truocCuoi = structuredClone(tt.mac3);
            tt.mac3.vay = { id: 'vay-cuoi', mau: '#ffffff' };
            delete tt.mac3.khoac;
            {
              const [x, z] = canhBuc(0, 1.22);
              vt.set(x, SAN2, z);
            }
            v.set(0, 0, 0);
            gocNguoi = yaw;
            xoayToi = yaw;
            nguoi.cuoi(2.6);
          } else {
            veDoThuong(tt);
            {
              const [x, z] = canhBuc(1, 1.02);
              vt.set(x, SAN2, z);
            }
            gocNguoi = yaw + 0.2;
            xoayToi = null;
          }
          dich = null;
          loTrinh = [];
          doiCuoi();
        },
        chup: (t) =>
          t.startsWith('buc:')
            ? thay.hinhBuc(t.slice(4))
              ? mayChup.chup(
                  t,
                  () => {
                    const g = thay.hinhBuc(t.slice(4))!;
                    g.visible = true;
                    return { vat: g, hop: new T.Box3().setFromObject(g), xong: () => {} };
                  },
                  0.3,
                )
              : null
            : t.startsWith('hoa:')
              ? coGlb(`bo-hoa/bo-${t.slice(4)}-nhe`)
                ? mayChup.chup(
                    'tay' + t,
                    () => {
                      const g = new T.Mesh(gopGlb(`bo-hoa/bo-${t.slice(4)}-nhe`), new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide }));
                      return { vat: g, hop: new T.Box3().setFromObject(g), xong: () => {} };
                    },
                    0.2,
                  )
                : null
              : thay.mot(t)
                ? mayChup.chup(
                    'cuoi:' + t,
                    () => {
                      const g = nguoi.phanTinh(new RegExp(`^${t}$`))[0][1];
                      g.updateMatrixWorld(true);
                      return { vat: g, hop: new T.Box3().setFromObject(g), xong: () => {} };
                    },
                    0.3,
                  )
                : null,
      });
    lopMan.replaceChildren(mo2());
    if (await nguoi.themTep('vay-cuoi')) capGia();
    else bao('Chưa tải được váy cưới, bạn thử lại sau nhé');
    await phongBo.nap().catch(() => {});
    if (phoi) lopMan.replaceChildren(mo2());
  };
  const datBoTay = () => {
    if (boTay) {
      const a = nguoi.tay('hand_L')?.clone(),
        b = nguoi.tay('hand_R');
      if (a && b) {
        boTay.position.copy(a.add(b).multiplyScalar(0.5));
        boTay.rotation.set(0.35, gocNguoi, 0, 'YXZ');
      }
    }
  };
  /** Ra sân khấu cưới: kéo rèm che, tải và dựng xong mới mở; về thì bỏ hết những gì vừa dựng. */
  let macSK = false;
  const sangSK = async (len: boolean) => {
    if (dangNoc || leo || nb || vk || !!sk === len) return;
    dungDay();
    raNgam();
    dangNoc = true;
    muonDi.set(0, 0);
    can.style.opacity = '0';
    amThanh.phat('vai');
    const m = h('div', { class: 'man-noc rem-cuoi' }, h('span', {}, len ? 'Đang kéo rèm' : ''));
    goc.append(m);
    await new Promise((r) => requestAnimationFrame(r));
    m.style.opacity = '1';
    await cho(430);
    const dat = (x: number, y: number, z: number, g: number) => {
      vt.set(x, y, z);
      v.set(0, 0, 0);
      gocNguoi = g;
      yaw = 0;
      yawCho = troiYaw = 0;
      xoayToi = quayYaw = null;
      dich = null;
      loTrinh = [];
      yenLau = 0;
      ngam = false;
      ngamKK = 0;
      camLx[0].dat(x);
      camLx[1].dat(y);
      camLx[2].dat(z);
      nutDang = '-';
    };
    try {
      if (len) {
        maSK ??= await import('./san-khau');
        if (!(await nguoi.themTep('vay-cuoi'))) throw new Error('vay');
        if (!dangCuoi()) {
          tt.truocCuoi = structuredClone(tt.mac3);
          tt.mac3.vay = { id: 'vay-cuoi', mau: '#ffffff' };
          delete tt.mac3.khoac;
          macSK = true;
          boCuoi();
          doiCuoi();
        }
        const s = await maSK.SanKhau.mo(canh.environment, MUC[muc][2]);
        s.canh.add(nguoi.goc);
        if (boTay) s.canh.add(boTay);
        sk = s;
        dat(0, maSK.caoSK(0, 12), maSK.SK_Z + 12, Math.PI);
        pitch = 0.12;
        xaThat = 4.6;
        goc.classList.add('o-san-khau');
        veTren();
        void cam();
        s.cap(0, dongHo.value, vt, yaw, ve.domElement.height, may.position);
        await ve.compileAsync(s.canh, may).catch(() => {});
        await cho(260);
        if (!thamSo.has('thu')) bao('Đi dọc tấm thảm lên bục nhé', 5200);
      } else {
        const s = sk!;
        sk = null;
        canh.add(nguoi.goc);
        if (boTay) canh.add(boTay);
        s.huy();
        goc.classList.remove('o-san-khau');
        // váy mặc lên chỉ để ra sân khấu thì về phòng lại thay ra; tự phối và mặc từ trước thì để nguyên
        if (macSK) {
          veDoThuong(tt);
          ghi();
          nguoi.thay(tt.mac3, false);
        }
        macSK = false;
        dat(canhBuc(0, 1.22)[0], SAN2, canhBuc(0, 1.22)[1], 0);
        pitch = 0.36;
        xaThat = 4.4;
        vongSK = 0;
        coCanh();
        capGia();
        veTren();
        void cam();
        await cho(120);
      }
    } catch {
      if (len) {
        if (sk) {
          canh.add(nguoi.goc);
          sk = null;
          goc.classList.remove('o-san-khau');
          dat(canhBuc(0, 1.22)[0], SAN2, canhBuc(0, 1.22)[1], 0);
          coCanh();
          veTren();
        }
        bao('Chưa mở được sân khấu, bạn thử lại sau nhé');
      }
    }
    m.style.opacity = '0';
    dangNoc = false;
    amThanh.phat('nhac-len');
    setTimeout(() => m.remove(), 700);
  };
  const cho = (ms: number) => new Promise((r) => setTimeout(r, thamSo.has('thu') ? 0 : ms));
  const viecThay = (): { hinh: string; ten: string; viec: () => void }[] => {
    const r: { hinh: string; ten: string; viec: () => void }[] = [],
      gan = (x: number, z: number) => Math.hypot(vt.x - TAM.x - x, vt.z - TAM.z - z);
    if (gan(0, 0) < 1.95)
      r.push({ hinh: 'tim', ten: 'Phối váy cưới', viec: () => void moPhoi() }, { hinh: 'hoa', ten: 'Ra sân khấu', viec: () => void sangSK(true) });
    if (thay.laKem) {
      const b = tt.nha3.mon.find((m) => m.tang && m.id === 'ban-trang-diem' && phongTai(m.x, m.z, 1)?.id === 'thay');
      if (vt.x > 6.9) r.unshift({ hinh: 'ao', ten: 'Mở tủ đồ', viec: () => mo('tu') });
      else if (b && Math.hypot(vt.x - b.x, vt.z - b.z) < 1.25) r.unshift({ hinh: 'son', ten: 'Trang điểm', viec: () => mo('guong') });
    } else if (gan(2.06, 1.32) < 1.15) r.unshift({ hinh: 'ao', ten: 'Mở tủ đồ', viec: () => mo('tu') });
    else if (gan(1.98, -0.72) < 1.25) r.unshift({ hinh: 'son', ten: 'Trang điểm', viec: () => mo('guong') });
    return r.slice(0, 2);
  };
  let daHamTrang = false;
  const hamTrang = () => {
    if (daHamTrang) return;
    daHamTrang = true;
    for (const f of trangTri.chuanBi())
      void nen.viec(() => {
        const o = f();
        canh.add(o);
        ham.xep(o);
      });
  };
  const noiBay = (id: string) => ({
    tt: () => tt,
    doNha,
    tuong: [...nha.tuong, ...nha.tuongTren],
    san: tang ? SAN2 : SAN,
    tang: (tang ? 1 : 0) as 0 | 1,
    phong: () => id,
    maMoi,
    daDoi: () => ghi(),
    veVo,
    dong,
    bao,
    quayTruoc: () => {
      yaw = Math.round(yaw / 6.2832) * 6.2832;
    },
    chup: chupDo,
    remCua: (p: string) => nha.cacRem.filter((r) => r.nhom.visible && r.ma.startsWith(p + '-')).map((r) => r.ma),
    chamRem: (t: T.Ray) => cacRem.cham(t, tang, id)?.d ?? -1,
    coPhan: (p: string) =>
      (ph0() === 'tam' && laKem(tt.nha3, 'tam') ? !/^(op|khung|rem)$/.test(p) : true) && (MOI || !/^(tuong-ngoai|go-ngoai|bui|khach-vo)$/.test(p)),
    chamNgoai: (t: T.Raycaster) => (noc ? null : trangTri.chamNgoai(t)),
    dangTai: (f: string) => trangTri.cho.has(f),
    doiNot: () => {
      for (const i of doNha.sau) void nen.viec(() => doNha.capNhat('-', i), false, true);
      doNha.sau.clear();
    },
  });
  const moBay = () => {
    const p = noc ? null : phongTai(vt.x, vt.z, tang);
    if (!p) {
      dungDay();
      dich = null;
      loTrinh = [];
      amThanh.phat('nhac-len');
      goc.classList.add('mo-khay');
      if (!noc) {
        xaBay = 9.2;
        yaw = Math.round(yaw / 6.2832) * 6.2832;
      }
      bay = new BayDo({
        ...noiBay('ngoai'),
        ngoai: true,
        kieuNha: (ve2) =>
          oKieuNha(
            {
              dang: () => dangNha(tt.nha3.kieu),
              chon: (k) => {
                tt.nha3.kieu = k;
                veKieu();
                ghi();
              },
            },
            ve2,
          ),
      });
      canh.add(bay.vien);
      lopMan.replaceChildren(bay.goc);
      return;
    }
    if (leo || (dangNoc && !henNoc)) {
      bao('Đi hết cầu thang rồi mình bày đồ nhé');
      return;
    }
    if (p.id === 'bancong') {
      bao('Vào trong phòng rồi mình bày đồ nhé');
      return;
    }
    dungDay();
    dich = null;
    doNha.dungHet();
    amThanh.phat('nhac-len');
    void napGocAnh().catch(() => {});
    goc.classList.add('mo-khay');
    xaBay = 9.2;
    hamTrang();
    bay = new BayDo(noiBay(p.id));
    canh.add(bay.vien);
    lopMan.replaceChildren(bay.goc);
    if (!tt.cai.goiY.includes('bay3d')) {
      tt.cai.goiY.push('bay3d');
      ghi();
      bao('Kéo một món để dời, chạm món trong khay để thêm', 5000);
    }
  };
  const thayTT = (t: TienTrinh) => {
    boKet();
    tt = t;
    ghi();
    nguoi.thay(tt.mac3);
    quenThieu();
    xepLai();
    veVo();
    veKieu();
    doiTroi();
    veTren();
    amThanh.muc(tt.cai.nhac, tt.cai.tieng);
    dongPhu();
    sauThay();
  };
  let sauThay = () => {};
  const luong = new LuongHoa({ tt: () => tt, mua: () => buoi() === 'mua', maMoi, daDoi: () => ghi(), bao });
  canh.add(luong.nhom);
  let doVuon: DoVuon | null = null;
  const moVuon = () => {
    dungDay();
    if (!doVuon) {
      doVuon = new DoVuon();
      canh.add(doVuon.nhom);
    }
    dich = null;
    loTrinh = [];
    yaw = Math.round(yaw / 6.2832) * 6.2832;
    amThanh.phat('nhac-len');
    goc.classList.add('mo-khay');
    xaBay = 7.4;
    bay = new ChamVuon({
      tt: () => tt,
      mua: () => buoi() === 'mua',
      maMoi,
      daDoi: () => ghi(),
      bao,
      luong,
      dong,
      tuoi: (x, z) => {
        xoayToi = Math.atan2(x - vt.x, z - vt.z);
        nguoi.dien('tuoi_hoa', 1.6);
        tuoiCon = 1.6;
      },
      lam: (viec, c, mau, H) => {
        const { x, z } = choCay(c);
        xoayToi = Math.atan2(x - vt.x, z - vt.z);
        tuoiCon = 0;
        nguoi.dien('tuoi_hoa', viec === 'gieo' ? 1.2 : 0.9);
        if (viec === 'gieo') doVuon?.gieo(x, z, mau);
        else doVuon?.cat(x, z, H, luong.hinh(c.loai, mau, 3), luong.vatLieu, yaw);
      },
      chup: (k, f) =>
        mayChup.chup(
          k,
          () => {
            const g = f();
            return { vat: g, hop: new T.Box3().setFromObject(g), xong: () => {} };
          },
          -0.35,
        ),
    });
    canh.add(bay.vien);
    lopMan.replaceChildren(bay.goc);
  };
  let tuoiCon = 0;
  let gocAnh: GocAnh | null = null;
  const xemBo = (i: number) => {
    dungDay();
    dich = null;
    loTrinh = [];
    yaw = Math.round(yaw / 6.2832) * 6.2832;
    if (phongBo.ngam < 0) amThanh.phat('giay');
    goc.classList.add('mo-khay');
    void phongBo.xem(i);
    lopMan.replaceChildren(phongBo.the(i, { dong, chon: xemBo }));
  };
  // ---------- Góc chụp ảnh: tệp riêng, tải khi lên lầu, mở màn bày đồ hoặc lúc bấm ----------
  let maGocAnh: Promise<typeof import('./goc-anh')> | null = null;
  const taiGocAnh = async () => {
    const q = await import('./goc-anh');
    await q.nanSanGoc((f) => nen.viec(f, true));
    xuongGocAnh.dung = q.dungGocAnh;
    xepLai();
    for (const m of tt.nha3.mon) if (m.id === 'goc-anh' && doNha.nhom.has(m.i)) khiCoAnh.rai(doNha.nhom.get(m.i)!);
    return q;
  };
  const napGocAnh = () => (maGocAnh ??= taiGocAnh());
  const moGocAnh = async (m: Mon3) => {
    dungDay();
    raNgam();
    const q = await napGocAnh().catch(() => {
      maGocAnh = null;
      return null;
    });
    if (!q || bay || phoi || soi || sk || vk || nb || lopMan.childElementCount || gocAnh?.mo) return;
    amThanh.phat('nhac-len');
    goc.classList.add('mo-khay');
    quayYaw = yaw + gocGon(m.a - yaw);
    yawCho = troiYaw = 0;
    gocAnh = new q.GocAnh({
      mon: m,
      san: m.tang ? SAN2 : SAN,
      tt: () => tt,
      daDoi: () => ghi(),
      maMoi,
      bao,
      dong,
      moSo: (i) => {
        dong();
        denTrang(trangSan.length + i);
        mo('so');
      },
      nhom: () => doNha.nhom.get(m.i),
      doTrong: () => tt.nha3.mon.flatMap((q) => (doNha.nhom.has(q.i) ? [[q, doNha.nhom.get(q.i)!] as [Mon3, T.Group]] : [])),
      xepLai,
      nguoi,
      ve,
      canh,
      khung: goc,
      lop: lopMan,
      den: denNguoi,
      vt,
      di: (x, z) => {
        dich = timDuong(x, z);
        ket = 0;
      },
      dangDi: () => !!dich,
      xoay: (a) => {
        xoayToi = a;
      },
      ngoi: (x, y, z, a) => ngoiVao(-4, x, y, z, a, 2),
      dungDay,
      dangNgoi: () => (ngoiO ? (ngoiO.pha === 'ngoi' ? Math.max(0.03, ngoiO.k) : 0.03) : 0),
    });
    lopMan.replaceChildren(gocAnh.goc);
  };
  let oSo: HTMLElement | null = null;
  const hienSo = (co: boolean) => {
    oSo?.remove();
    oSo = co ? h('div', { class: 'do-so' }, 'Đang đo') : null;
    if (oSo) goc.append(oSo);
  };
  const moCai = () =>
    lopPhu.replaceChildren(
      moTam(
        caiDat({
          hienSo: { dang: () => !!oSo, doi: (co) => hienSo(co) },
          tt: () => tt,
          daDoi: () => ghi(),
          doiBuoi: (b) => {
            epBuoi = null;
            tt.cai.buoi = b;
            doiTroi();
            veTren();
            ghi();
          },
          dong: dongPhu,
          bao,
          thay: thayTT,
          lamLai: () => {
            const t = moi();
            t.daMoThu = true;
            thayTT(t);
          },
        }),
        false,
        dongPhu,
      ),
    );
  // ---------- Chạm vào món đồ ----------
  const NGOI: Record<string, { y: number; z: number; x?: number; ds?: number[] }> = {
    'sofa-nhung': { y: 0.5, z: 0.12, x: 0.42 },
    'ghe-may-trung': { y: 0.42, z: 0.08 },
    'pouf-len': { y: 0.39, z: 0 },
    giuong: { y: 0.55, z: 0, x: 0.62 },
    'sofa-nhung#3': { y: 0.385, z: 0.18, ds: [-0.86, 0, 0.86] },
    'ghe-may-trung#2': { y: 0.42, z: 0.0 },
    'pouf-len#3': { y: 0.41, z: -0.08 },
    'pouf-len#4': { y: 0.385, z: 0.12 },
    'pouf-len#5': { y: 0.44, z: -0.06, ds: [-0.36, 0.05] },
    'ghe-ban': { y: 0.48, z: 0.0 },
    'ghe-ban#1': { y: 0.46, z: 0.0 },
    'ghe-ban#2': { y: 0.47, z: 0.0 },
    'pouf-len#6': { y: 0.46, z: 0 },
    'pouf-len#7': { y: 0.43, z: -0.04, ds: [-0.4, 0.4] },
    'pouf-len#8': { y: 0.37, z: 0 },
    'ghe-dai': { y: 0.43, z: 0.02, ds: [-0.45, 0.45] },
    'ghe-may-trung#3': { y: 0.45, z: 0.04 },
    'ghe-dai#1': { y: 0.44, z: 0.0, ds: [-0.02, 0.1] },
    'goi-hoc': { y: 0, z: 0.56, ds: [-0.3, 0.35] },
    'giuong#3': { y: 0.55, z: 0, x: 0.8 },
  };
  /** Ghế dài có nhiều chỗ: lấy chỗ gần người nhất mà phía trước không bị đôn hay bàn chắn. */
  const choNem = (m: Mon3, ds: number[], z: number) => {
    const c = Math.cos(m.a),
      s = Math.sin(m.a),
      dsV = m.tang ? doNha.vatTren : doNha.vat,
      ben = (vt.x - m.x) * c - (vt.z - m.z) * s,
      trong = (x: number) => {
        const X = m.x + (x * c + z * s) * m.co,
          Z = m.z + (-x * s + z * c) * m.co;
        return !dsV.some((q) => {
          const dx = X - q.x,
            dz = Z - q.z,
            k = Math.cos(q.a),
            n = Math.sin(q.a);
          return q.r ? Math.hypot(dx, dz) < q.r + 0.16 : Math.abs(dx * k - dz * n) < q.w / 2 + 0.16 && Math.abs(dx * n + dz * k) < q.d / 2 + 0.06;
        });
      };
    return [...ds].sort((a, b) => Number(!trong(a)) - Number(!trong(b)) || Math.abs(a - ben) - Math.abs(b - ben))[0];
  };
  const viecMon = (m: Mon3): { hinh: string; ten: string; viec: () => void } | null => {
    const batTat = () => {
      if (m.tat) delete m.tat;
      else m.tat = 1;
      amThanh.phat('den');
      doNha.xep(m);
      if (m.id === 'may-hat') amThanh.mayHat(!m.tat && hatNhac);
      ghi();
    };
    if (m.id === 'cuon-so' || m.id === 'ban-so') return { hinh: 'so', ten: 'Mở scrapbook', viec: () => mo('so') };
    if (m.id === 'meo') return null;
    if (m.id === 'lo-hoa' && (tt.gio.length || (m.hoa && !m.kieu)))
      return tt.gio.length
        ? {
            hinh: 'hoa',
            ten: 'Cắm hoa vườn',
            viec: () => {
              if (m.hoa && !m.kieu) tt.gio.unshift(...m.hoa);
              m.hoa = tt.gio.splice(-3);
              delete m.kieu;
              amThanh.phat('no');
              doNha.capNhat();
              nguoi.dien('tuoi_hoa', 1.3);
              nguoi.cuoi(3);
              xoayToi = Math.atan2(m.x - vt.x, m.z - vt.z);
              nutDang = '';
              ghi();
            },
          }
        : {
            hinh: 'hoa',
            ten: 'Ngửi hoa',
            viec: () => {
              nguoi.cuoi(3);
              amThanh.phat('no');
              xoayToi = Math.atan2(m.x - vt.x, m.z - vt.z);
              bao('Hoa nhà trồng thơm dịu cả phòng');
            },
          };
    if (m.id === 'may-hat')
      return {
        hinh: 'tim',
        ten: hatNhac ? 'Tắt máy hát' : 'Bật máy hát',
        viec: () => {
          hatNhac = !hatNhac;
          amThanh.mayHat(hatNhac);
          amThanh.phat('den');
          nutDang = '';
        },
      };
    if (m.id === 'khung-anh') return { hinh: 'anh', ten: 'Đổi tranh', viec: () => moTranh(m) };
    if (m.id === 'banh-kem')
      return {
        hinh: m.tat ? 'dem' : 'gio',
        ten: m.tat ? 'Thắp nến' : 'Thổi nến',
        viec: () => {
          xoayToi = Math.atan2(m.x - vt.x, m.z - vt.z);
          nutDang = '';
          if (m.tat) {
            batTat();
            return;
          }
          nguoi.cuoi(3.2);
          amThanh.phat('thoi');
          setTimeout(() => {
            m.tat = 1;
            doNha.xep(m);
            nutDang = '';
            ghi();
          }, 380);
        },
      };
    if (m.id === 'goc-anh') return { hinh: 'anh', ten: 'Chụp ảnh', viec: () => void moGocAnh(m) };
    if (m.id === 'tu-quan-ao') return { hinh: 'ao', ten: 'Mở tủ đồ', viec: () => mo('tu') };
    if (m.id === 'ban-trang-diem') return { hinh: 'son', ten: 'Trang điểm', viec: () => mo('guong') };
    if (m.id.startsWith('den-') || m.id === 'day-den' || m.id === 'lo-suoi')
      return {
        hinh: 'dem',
        ten: (m.tat ? 'Bật ' : 'Tắt ') + (m.id === 'lo-suoi' ? 'lò sưởi' : 'đèn'),
        viec: () => {
          batTat();
          nutDang = '';
        },
      };
    const n = ngoiDuoc() ? (NGOI[`${m.id}#${m.kieu ?? 0}`] ?? NGOI[m.id]) : undefined;
    if (n)
      return {
        hinh: 'sofa',
        ten: 'Ngồi xuống',
        viec: () => {
          const c = Math.cos(m.a),
            s = Math.sin(m.a),
            canh2 = m.id === 'giuong',
            x = n.ds
              ? choNem(m, n.ds, n.z + 0.75) * m.co
              : (n.x ?? 0) * (canh2 ? ((vt.x - m.x) * c - (vt.z - m.z) * s < 0 ? -1 : 1) : (vt.x - m.x) * c - (vt.z - m.z) * s < 0 ? -1 : 1) * m.co,
            z = (canh2 ? 0.35 : n.z + 0.1) * m.co;
          ngoiVao(m.i, m.x + x * c + z * s, (m.tang ? SAN2 : SAN) + m.y + n.y * m.co, m.z - x * s + z * c, canh2 ? m.a + Math.sign(x) * N : m.a, 2);
          amThanh.phat('dat');
        },
      };
    return null;
  };
  const moTranh = (m: Mon3) => {
    dich = null;
    loTrinh = [];
    xoayToi = Math.atan2(m.x - vt.x, m.z - vt.z);
    amThanh.phat('nhac-len');
    lopPhu.replaceChildren(
      moTam(
        moKhungTranh({
          mon: m,
          hinh: (i) =>
            mayChup.chup(
              `tranh${i}${m.mau}`,
              () => {
                const g = dungMon('khung-anh', m.mau, -1 - i);
                return { vat: g, hop: new T.Box3().setFromObject(g), xong: () => {} };
              },
              -0.2,
            ),
          doi: () => {
            doNha.capNhat();
            ghi();
          },
          bao,
          dong: dongPhu,
        }),
        false,
        dongPhu,
      ),
    );
  };
  const gocMon = (o: T.Object3D | null) => {
    while (o && o.userData.i === undefined) o = o.parent;
    return o ? doNha.tim(o.userData.i) : undefined;
  };
  /** Khép hoặc vén rèm một cửa sổ, nhớ vào bản lưu. */
  const keoRem = (r: RemCua) => {
    const ds = (tt.nha3.rem ??= []),
      i = ds.indexOf(r.ma);
    if (i >= 0) ds.splice(i, 1);
    else ds.push(r.ma);
    if (!ds.length) delete tt.nha3.rem;
    xoayToi = Math.atan2(r.cho.x - vt.x, r.cho.z - vt.z);
    amThanh.phat('keo-rem');
    nutDang = '';
    ghi();
  };
  const doiBien = () => {
    dungDay();
    dich = null;
    loTrinh = [];
    amThanh.phat('nhac-len');
    lopPhu.replaceChildren(
      moTam(
        moBienNha({
          so: tt.nha3.bien ?? '',
          doi: (b) => {
            if (b) tt.nha3.bien = b;
            else delete tt.nha3.bien;
            ghi();
          },
          dong: dongPhu,
        }),
        false,
        dongPhu,
      ),
    );
  };
  const ganBien = (xa: number) => bienNha.nhom.visible && Math.hypot(bienNha.nhom.position.x - vt.x, bienNha.nhom.position.z - vt.z) < xa;
  const chamBien = () => {
    if (!ganBien(3.4) || tia.ray.distanceSqToPoint(bienNha.nhom.position) > 0.045) return false;
    doiBien();
    return true;
  };
  /** Chỗ trống trong phòng gần một vật trên tường nhất: lùi dần từ tường ra, để không đi vòng ra sau nhà. */
  const choTruoc = (x: number, z: number, nx: number, nz: number): [number, number] => {
    const p = ph0();
    for (let d = 0.45; d < 2.1; d += 0.2)
      for (const s of [0, 0.35, -0.35, 0.75, -0.75, 1.15, -1.15]) {
        const X = x + nx * d + nz * s,
          Z = z + nz * d - nx * s;
        if (phongTai(X, Z, tang)?.id === p && !chan[Math.floor((Z - Z0) / O) * NX + Math.floor((X - X0) / O)]) return [X, Z];
      }
    return [vt.x, vt.z];
  };
  const viecRem = () => {
    if (ganBien(1.15)) return [{ hinh: 'nha', ten: 'Biển số nhà', viec: doiBien }];
    if (noc || ngoiO || !phongTai(vt.x, vt.z, tang)) return [];
    const r = cacRem.gan(vt.x, vt.z, tang, ph0());
    return r ? [{ hinh: 'rem', ten: r.dich ? 'Vén rèm' : 'Khép rèm', viec: () => keoRem(r) }] : [];
  };
  const chamMon = (): boolean => {
    if (noc || !phongTai(vt.x, vt.z, tang)) return false;
    if (phongTai(vt.x, vt.z, tang)!.id === 'hoa') {
      const b = phongBo.cham(tia);
      if (b >= 0) {
        xemBo(b);
        return true;
      }
    }
    const c = tia.intersectObjects(
      [...doNha.nhom.values()].filter((g) => g.visible),
      true,
    )[0];
    const m = c && gocMon(c.object),
      v = m && viecMon(m),
      re = cacRem.cham(tia.ray, tang, phongTai(vt.x, vt.z, tang)!.id);
    if (re && (!c || re.d < c.distance)) {
      if (Math.hypot(re.r.cho.x - vt.x, re.r.cho.z - vt.z) < 2.1) keoRem(re.r);
      else {
        dungDay();
        dich = timDuong(...choTruoc(re.r.cho.x - re.r.ra.x * 0.55, re.r.cho.z - re.r.ra.z * 0.55, re.r.ra.x, re.r.ra.z));
        ket = 0;
        if (dich) henNgoi = () => keoRem(re.r);
        else keoRem(re.r);
      }
      return true;
    }
    if (!m || !v) return false;
    if (Math.hypot(m.x - vt.x, m.z - vt.z) < 1.9) {
      v.viec();
      return true;
    }
    dich = doNha.loai(m)?.be === 'tuong' ? timDuong(...choTruoc(m.x, m.z, Math.sin(m.a), Math.cos(m.a))) : timDuong(m.x, m.z);
    ket = 0;
    henMon = m.i;
    return true;
  };
  let henMon = 0,
    hatNhac = false;
  const ganNhat = () => {
    if (!phongTai(vt.x, vt.z, tang) || ngoiO || noc) return null;
    const p = phongTai(vt.x, vt.z, tang)!.id;
    let r: Mon3 | null = null,
      g = 1e9;
    for (const m of tt.nha3.mon) {
      const l = doNha.loai(m);
      if (!l || (m.tang ?? 0) !== tang || doNha.nhom.get(m.i)?.userData.phong !== p || m.id === 'day-den') continue;
      const d =
        Math.hypot(m.x - vt.x, m.z - vt.z) -
        Math.max(l.w, l.d) * 0.4 -
        (m.id === 'cuon-so'
          ? 0.35
          : m.id === 'goi-hoc'
            ? 0.25
            : m.id === 'goc-anh'
              ? 0.3
              : m.id === 'banh-kem'
                ? 0.4
                : m.id === 'khung-anh'
                  ? -0.25
                  : m.id === 'ghe-ban'
                    ? -0.2
                    : m.id === 'lo-hoa' && tt.gio.length
                      ? 0.45
                      : 0);
      if (d < 0.62 && d < g && viecMon(m)) {
        g = d;
        r = m;
      }
    }
    return r;
  };
  // ---------- Mèo con ----------
  const meo = new MeoCon({ chan, NX, NZ, O, X0, Z0, phongTai: (x, z, g) => phongTai(x, z, g)?.id ?? null, cao: (g) => (g ? SAN2 : SAN) });
  canh.add(meo.goc);
  const nemMeo = (g: number): Nem | null => {
    const m = tt.nha3.mon.find((q) => q.id === 'meo' && (q.tang ?? 0) === g);
    return m ? { x: m.x, y: m.y + [0.045, 0.1, 0.13][m.kieu ?? 0] * m.co, z: m.z, tang: g, a: m.a, ...(m.kieu === 2 ? { cua: 0.62 * m.co } : {}) } : null;
  };
  const meoNap = new Promise<void>((r) => {
    setTimeout(
      () =>
        void meo
          .nap()
          .then(() => {
            meo.datNem(nemMeo(0));
            r();
          })
          .catch(() => r()),
      600,
    );
  });
  const vuotMeo = () => {
    dich = null;
    loTrinh = [];
    xoayToi = Math.atan2(meo.p.x - vt.x, meo.p.z - vt.z);
    const ngu = meo.vuot(vt.x, vt.z);
    nguoi.cuoi(3);
    nguoi.dien('tuoi_hoa', 1.8);
    amThanh.phat('gu');
    if (!ngu) setTimeout(() => amThanh.phat('meo'), 700);
    const c = kn.cho3(kn.xong),
      n = kn.xong;
    if (n < canhKyNiem.length && c) {
      const ngoai = canhKyNiem[n].id === 'hoa' || canhKyNiem[n].id === 'thong',
        cung = c.tang === tang && !ngoai;
      if (cung) meo.dan(c.x, c.z);
      else if (!tang && ngoai) meo.dan(CUA.x, RZ - 0.5);
      else meo.dan(tang ? xDau + 0.5 : xChan + 0.4, zT);
      setTimeout(() => bao(cung ? 'Mèo muốn dẫn Ngọc Anh đi đâu đó' : kn.goiY(n), 5200), 2100);
      return;
    }
    bao(ngu ? 'Mèo khẽ gừ gừ trong giấc ngủ' : 'Mèo dụi đầu vào tay Ngọc Anh');
  };
  const chamMeo = (): boolean => {
    if (!meo.goc.visible || ngoiO || leo) return false;
    if (tia.ray.distanceSqToPoint(new T.Vector3(meo.p.x, meo.p.y + 0.16, meo.p.z)) > 0.035) return false;
    if (Math.hypot(meo.p.x - vt.x, meo.p.z - vt.z) < 1.1) {
      vuotMeo();
      return true;
    }
    dich = timDuong(meo.p.x, meo.p.z);
    ket = 0;
    return !!dich;
  };
  // ---------- Kỷ niệm, phong bì, lá thư ----------
  const sanTrongKN = (x: number, z: number, g: 0 | 1) => {
    const ph = phongTai(x, z, g);
    return sanTrong(
      g ? [...vatTren, ...vatPhong(1), ...thay.vat, ...doNha.vatTren] : [...vatNen, ...vatPhong(0), ...doNha.vat, ...phongBo.vat],
      x,
      z,
      0.24,
      (a, b) => !!ph && phongTai(a, b, g) === ph,
    );
  };
  const kn = new KyNiem({
    tt: () => tt,
    canh,
    nhomMon: (i) => doNha.nhom.get(i),
    moi: MOI,
    cao: caoDat,
    hien: MOI ? 0.19 : cao(2.2, 3.2),
    sanNoc: SAN3,
    trong: sanTrongKN,
  });
  const domDom = new DomDom();
  canh.add(domDom.diem);
  let coGoi: { goiY: string } | null = null;
  void napVo().then((g) => {
    coGoi = g;
  });
  let dangKN = false;
  /** Lúc mở một kỷ niệm, máy quay lượn sang bên cạnh và lại gần để thấy cả gương mặt lẫn món đồ. */
  const canKN = { mo: false, k: 0, cao: 0.55, vat: new T.Vector3(), yawCu: 0 };
  const lienKN = (c: { x: number; y: number; z: number }, g: 0 | 1) => {
    const f = Math.atan2(c.x - vt.x, c.z - vt.z),
      ph = phongTai(vt.x, vt.z, g);
    const che = [...doNha.nhom.values(), ...['hien_do', 'nen_la'].map((t) => nhaMoi?.nha.getObjectByName(t))].filter((q): q is T.Object3D => !!q),
      tia2 = new T.Raycaster(),
      goc2 = new T.Vector3(),
      toi2 = new T.Vector3();
    /** Có đồ đạc nào chắn giữa máy quay và điểm này không. */
    const khuat = (x: number, y: number, z: number, mx: number, my: number, mz: number) => {
      toi2.set(x - mx, y - my, z - mz);
      tia2.far = toi2.length() - 0.35;
      tia2.set(goc2.set(mx, my, mz), toi2.normalize());
      return tia2.intersectObjects(che, true).length > 0;
    };
    let tot = Infinity,
      chon = yaw;
    for (const [q, len] of [1.15, 1.5, 1.9, 2.4].flatMap((n) => [
      [n, 0.55],
      [n, 1.5],
    ]))
      for (const s of [-1, 1]) {
        const a = f + s * q,
          x = (vt.x + c.x) / 2 + Math.sin(a) * 3.1,
          y = Math.max(vt.y + 0.72, (vt.y + 1 + c.y) / 2) + len,
          z = (vt.z + c.z) / 2 + Math.cos(a) * 3.1;
        const diem =
          Math.abs(gocGon(a - yaw)) * 0.35 +
          (q - 1.15) * 0.5 +
          (len > 1 ? 0.45 : 0) +
          (noc || phongTai(x, z, g) === ph ? 0 : ph ? 0.6 : 3) +
          (khuat(vt.x, vt.y + 1.2, vt.z, x, y, z) ? 2 : 0) +
          (khuat(c.x, c.y + 0.1, c.z, x, y, z) ? 1.5 : 0) +
          [0.35, 0.65].reduce((t, k) => t + (khuat(vt.x + (c.x - vt.x) * k, vt.y + 0.8, vt.z + (c.z - vt.z) * k, x, y, z) ? 1 : 0), 0);
        if (diem < tot) {
          tot = diem;
          chon = a;
          canKN.cao = len;
        }
      }
    canKN.vat.set(c.x, c.y, c.z);
    canKN.yawCu = yaw;
    canKN.mo = true;
    quayYaw = yaw + gocGon(chon - yaw);
    yawCho = troiYaw = 0;
  };
  /** Hạt hoa hiếm kèm theo kỷ niệm thứ i: hình nhỏ và một dòng chữ trên thẻ. */
  const theHat = (i: number) => {
    const l = hoaHiem[i];
    return dongHat(
      l.ten,
      mayChup.chup(
        'hoa:' + l.id + l.mau[0],
        () => {
          const g = new T.Mesh(luong.hinh(l.id, l.mau[0], 3), new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.6 }));
          return { vat: g, hop: new T.Box3().setFromObject(g), xong: () => {} };
        },
        0,
      ),
    );
  };
  const hienThe = (i: number, moi: boolean) => {
    const xong = () => {
      dongPhu();
      dangKN = false;
      nutDang = '-';
      if (canKN.mo) {
        canKN.mo = false;
        quayYaw = yaw + gocGon(canKN.yawCu - yaw);
      }
      if (!moi) {
        moHop();
        return;
      }
      const n = kn.xong;
      setTimeout(() => bao(n >= canhKyNiem.length ? 'Đủ sáu kỷ niệm rồi. Ngoài cổng, hòm thư vừa có thư.' : kn.goiY(n), 6000), 500);
    };
    lopPhu.replaceChildren(moTam(kn.the(i, moi, xong, theHat(i)), true, xong));
    if (moi) void nen.viec(() => luong.sanHiem(i)).then(() => ham.xep(luong.nhom));
  };
  const moKN = (i: number) => {
    if (dangKN) return;
    dangKN = true;
    dungDay();
    raNgam();
    dich = null;
    loTrinh = [];
    const c = kn.cho3(i)!,
      id = canhKyNiem[i].id;
    xoayToi = Math.atan2(c.x - vt.x, c.z - vt.z);
    if (id !== 'thong') lienKN(c, c.tang === 1 ? 1 : 0);
    kn.bungSang();
    amThanh.phat(id === 'ly' ? 'nuoc' : id === 'thong' ? 'den' : id === 'anh' ? 'giay' : 'nhac-len');
    if (id === 'dia') {
      hatNhac = true;
      amThanh.mayHat(true);
    }
    if (id !== 'thong') nguoi.dien('tuoi_hoa', 1.3);
    nguoi.cuoi(4);
    if (id === 'thong') {
      kn.giu(i);
      ghi();
    }
    setTimeout(
      () => {
        if (!tt.kyNiem.includes(100 + i)) {
          kn.giu(i);
          ghi();
        }
        amThanh.phat('no');
        hienThe(i, true);
      },
      id === 'thong' ? 2600 : 2300,
    );
  };
  // ---------- Đoạn kết ở cổng vườn: một cảnh sau lá thư, xong cảnh vẫn chơi tiếp như thường ----------
  const LOI_KET = 'Cảm ơn vì đã về nhà.',
    LOI_SUA = 'Ngôi nhà vẫn ở đây, muốn sửa gì cứ sửa nhé.';
  let maKet: Promise<DoanKet> | null = null,
    dangKet = false;
  const napKet = () =>
    (maKet ??= import('./doan-ket')
      .then((q) =>
        q.DoanKet.mo(
          {
            canh,
            cao: caoDat,
            ve,
            tt: () => tt,
            daDoi: () => ghi(),
            maMoi,
            bao,
            lop: lopMan,
            khung: goc,
            cuoi: (n) => nguoi.cuoi(n),
            moMat: () => nguoi.moMat(),
            xong: () => void chupKet(false),
            moSo: (i) => {
              raChupKet();
              denTrang(trangSan.length + i);
              mo('so');
            },
          },
          may,
        ),
      )
      .catch((e) => {
        maKet = null;
        throw e;
      }));
  const boKet = () => {
    if (!ket2) return;
    if (ket2.pha === 'chup') raChupKet();
    ket2.huy();
    ket2 = maKet = null;
    epBuoi = null;
    doiTroi();
    xepLai();
  };
  /** Màn chiều tối phủ lên rồi tan, `giua` chạy lúc đang che. */
  const phuToi = async (giua: () => Promise<void> | void) => {
    const m = h('div', { class: 'man-noc phu-toi' });
    goc.append(m);
    await new Promise((x) => requestAnimationFrame(x));
    m.style.opacity = '1';
    await cho(560);
    try {
      await giua();
      await cho(160);
    } finally {
      m.style.opacity = '0';
      setTimeout(() => m.remove(), 900);
    }
  };
  /** Cho người đợi ra cổng. Trả về false nếu chưa tải được. */
  const raKet = async (coMan: boolean): Promise<boolean> => {
    // đọc lại lá thư lúc người đợi còn ở ngoài vườn: cảnh diễn lại từ đầu, trời cũng về đêm
    if (dangKet || sk || vk || nb || (ket2 && !coMan)) return true;
    dangKet = true;
    let duoc = true;
    const xep = async () => {
      const k = await Promise.race([napKet(), new Promise<never>((_, x) => setTimeout(() => x(new Error('cham')), 8000))]).catch(() => null);
      if (!k) {
        duoc = false;
        return;
      }
      const trongNhaNay = !!noc || !!tang || trongNha(vt.x, vt.z);
      // đọc thư ở hòm thư thì bước ra giữa lối đá, nhìn thẳng qua cổng vào nhà
      if (coMan && !trongNhaNay && vt.z > 12.6 && Math.hypot(vt.x - 0.4, vt.z - 13.6) < 4) {
        vt.set(0.4, caoDat(0.4, 15.3), 15.3);
        v.set(0, 0, 0);
        [vt.x, vt.y, vt.z].forEach((q, i) => camLx[i].dat(q));
      }
      k.raCong(vt.x, vt.z, trongNhaNay);
      ket2 = k;
      xepLai();
      epBuoi = 'dem';
      doiTroi();
      if (coMan && !trongNhaNay) {
        gocNguoi = Math.atan2(k.x - vt.x, k.z - vt.z);
        yaw = gocNguoi + Math.PI - 0.3; // lệch một chút để người đợi không khuất sau lưng nhân vật chính
        yawCho = troiYaw = 0;
        xoayToi = quayYaw = null;
        pitch = 0.16;
      }
    };
    if (coMan) await phuToi(xep);
    else await xep();
    dangKet = false;
    if (duoc) bao('Trời tối rồi. Có ai đang đợi ở cổng vườn kìa.', 7000);
    return duoc;
  };
  const raChupKet = () => {
    if (!ket2 || ket2.pha !== 'chup') return;
    ket2.raChup();
    goc.classList.remove('mo-khay');
    yaw = 0.3;
    pitch = 0.16;
    yawCho = troiYaw = 0;
    canCo = true;
  };
  const chupKet = async (vao: boolean) => {
    const k = ket2;
    if (!k || dangNoc || leo || (k.pha === 'chup') === vao) return;
    dungDay();
    raNgam();
    dangNoc = true;
    dich = null;
    loTrinh = [];
    muonDi.set(0, 0);
    can.style.opacity = '0';
    await phuToi(async () => {
      if (!vao) {
        raChupKet();
        return;
      }
      const { CHUP } = await import('./doan-ket');
      const [x, z, a] = CHUP.ta;
      k.vaoChup();
      goc.classList.add('mo-khay');
      vt.set(x, cao(x, z), z);
      v.set(0, 0, 0);
      gocNguoi = a;
      xoayToi = quayYaw = null;
      [vt.x, vt.y, vt.z].forEach((q, i) => camLx[i].dat(q));
      nutDang = '-';
      xepLai();
    });
    dangNoc = false;
    if (!vao) bao(LOI_SUA, 6000);
  };
  const capKet = (dt: number, trongNha2: boolean) => {
    const k = ket2;
    if (!k) return;
    const chup = k.pha === 'chup',
      xa = k.xa(vt.x, vt.z);
    k.nguoi.goc.visible = !trongNha2 || noc;
    if (k.nguoi.goc.visible) k.nguoi.cap(dt, chup ? may.position : vt, 1);
    if (k.pha === 'doi' && !trongNha2 && !noc && !tang && xa < 2.1) {
      k.pha = 'gap';
      if (!tt.kyNiem.includes(201)) tt.kyNiem.push(201);
      ghi();
      nguoi.cuoi(6);
      amThanh.phat('no');
      bao(LOI_KET, 6000);
    }
    // gặp nhau rồi mà vào nhà thì cảnh khép lại nhẹ nhàng, trời về đúng giờ đang chọn
    if (k.pha === 'gap' && trongNha2 && !noc && trong > 0.9) boKet();
  };
  const moThuCuoi = () => {
    dungDay();
    raNgam();
    dich = null;
    loTrinh = [];
    const truoc = kn.docThu;
    epBuoi = 'chieu';
    doiTroi();
    amThanh.phat('giay');
    nguoi.cuoi(5);
    const xong = () => {
      dongPhu();
      ghi();
      nutDang = '-';
      void raKet(true).then((co) => {
        if (co) return;
        // chưa tải được cảnh: giữ lời cảm ơn và trời đêm như cũ, lần đọc thư sau cảnh sẽ diễn lại
        epBuoi = truoc ? null : 'dem';
        doiTroi();
        if (truoc) return;
        bao(LOI_KET + ' ' + LOI_SUA, 7000);
        setTimeout(() => {
          if (ket2) return;
          epBuoi = null;
          doiTroi();
        }, 90000);
      });
    };
    void napKet().catch(() => {});
    lopPhu.replaceChildren(kn.thu(xong));
    ghi();
  };
  const moHop = () => {
    amThanh.phat('giay');
    lopPhu.replaceChildren(
      moTam(
        kn.hop({
          dong: dongPhu,
          xem: (i) => hienThe(i, false),
          thu: moThuCuoi,
          cau:
            coGoi && !goiRieng()
              ? () =>
                  lopPhu.replaceChildren(
                    hoiCau(coGoi!.goiY, () => {
                      if (goiRieng()) moHop();
                      else dongPhu();
                    }),
                  )
              : null,
        }),
        false,
        dongPhu,
      ),
    );
  };
  /** Ghế dài ngoài trời: x, z, hướng, chiều cao mặt ghế, hai chỗ ngồi lệch giữa. */
  const GHE: [number, number, number, number, number[]][] = [
    [CAY_HOA[0] - 1.9, CAY_HOA[1] + 0.9, -0.55, 0.455, [0.28]],
    [17.25, 24.05, -0.25, 0.47, [-0.26]],
  ];
  const gheGan = () => {
    for (const [x, z, a, y, ds] of GHE) {
      if (Math.hypot(vt.x - x, vt.z - z) > 1.5) continue;
      let r: [number, number, number, number] | null = null,
        g = 1e9;
      for (const u of ds) {
        const X = x + u * Math.cos(a) + 0.04 * Math.sin(a),
          Z = z - u * Math.sin(a) + 0.04 * Math.cos(a),
          d = Math.hypot(vt.x - X, vt.z - Z);
        if (d < g) {
          g = d;
          r = [X, Z, a, y];
        }
      }
      return r;
    }
    return null;
  };
  const viecKN = (): { hinh: string; ten: string; viec: () => void }[] => {
    if (dangKN) return [];
    const i = kn.gan(vt.x, vt.z, noc ? 2 : tang);
    if (i >= 0) return [{ hinh: 'tim', ten: canhKyNiem[i].viec, viec: () => moKN(i) }];
    if (ket2 && ket2.pha !== 'chup' && !noc && !tang && !trongNha(vt.x, vt.z) && ket2.xa(vt.x, vt.z) < 2.1)
      return [{ hinh: 'tim', ten: 'Đứng cạnh nhau', viec: () => void chupKet(true) }];
    return kn.xong >= canhKyNiem.length && !noc && !tang && kn.ganThu(vt.x, vt.z)
      ? [{ hinh: 'tim', ten: kn.docThu ? 'Đọc lại lá thư' : 'Mở hòm thư', viec: moThuCuoi }]
      : [];
  };
  let chipCu = '';
  const chipKN = h('button', { type: 'button', class: 'chip-kn kinh', 'aria-label': 'Hộp kỷ niệm', onclick: () => moHop() }),
    veChip = () => {
      const n = kn.xong,
        moi = `${n}${kn.docThu}`;
      if (moi === chipCu) return;
      chipCu = moi;
      chipKN.replaceChildren(hinhNho('tim'), h('span', {}, n >= canhKyNiem.length && !kn.docThu ? 'Có thư' : `${n}/${canhKyNiem.length}`));
      chipKN.classList.toggle('sang', n >= canhKyNiem.length && !kn.docThu);
    };
  veChip();
  const viecMonGan = () => {
    const m = ganNhat();
    return m ? viecMon(m) : null;
  };
  const boTruocNut = () => trongNha(vt.x, vt.z);
  const choNut = h('div', { class: 'cho-nut' });
  let nutDang = '';
  const nutNgam = () =>
    nut('tim', ngam ? 'Lùi ra' : 'Ngắm gần', () => {
      if (ngam) raNgam();
      else {
        vaoNgam();
        nguoi.cuoi(2.2);
        amThanh.phat('nhac-len');
      }
    });
  const hienNut = (dsN: { hinh: string; ten: string; viec: () => void }[]) => {
    const ten = dsN.map((q) => q.ten).join('|');
    if (ten !== nutDang) {
      nutDang = ten;
      choNut.replaceChildren(...dsN.map((q) => nut(q.hinh, q.ten, q.viec, 'chinh')));
    }
  };
  const tren2 = h('div', { class: 'tren' });
  const veTren = () =>
    tren2.replaceChildren(
      h('span', {}),
      h(
        'div',
        { class: 'cum kinh' },
        ...(sk || vk || nb
          ? [nutNgam(), nut('cai', 'Cài đặt', moCai)]
          : [
              nut(tt.cai.buoi, tt.cai.buoi === 'that' ? 'Giờ thật' : tenBuoi[tt.cai.buoi], () => {
                const ds = ['that', 'ngay', 'chieu', 'dem', 'mua'] as const;
                epBuoi = null;
                tt.cai.buoi = ds[(ds.indexOf(tt.cai.buoi) + 1) % 5];
                doiTroi();
                veTren();
                ghi();
              }),
              boTruocNut() ? nut('sofa', 'Bày đồ', moBay) : nut('nha', 'Kiểu nhà', moBay),
              nutNgam(),
              nut('ao', 'Thay đồ', () => mo('tu')),
              nut('so', 'Sổ', () => mo('so')),
              nut('cai', 'Cài đặt', moCai),
            ]),
      ),
    );
  veTren();
  goc.append(tren2, chipKN, choNut, can, lopMan, lopNhac, lopPhu);
  amThanh.muc(tt.cai.nhac, tt.cai.tieng);

  // vật che ống kính ngoài trời: tán cây và căn nhà. Gặp thì camera lại gần nhân vật.
  const [hx0, hz0] = CAY_HOA,
    tan: [number, number, number, number][] = [
      [hx0, 3.0, hz0, 1.75],
      [hx0 - 1.15, 2.5, hz0 + 0.15, 0.95],
      [hx0 + 1.15, 2.65, hz0 - 0.15, 0.98],
      [hx0, 0.9, hz0, 0.4],
      [-8.6, 2.3, 1.6, 1.45],
      [-8.4, 2.8, -4.2, 1.7],
      [8.7, 2.6, -3.6, 1.6],
      [9, 2.0, 11.4, 1.25],
      [-9, 1.9, 12, 1.2],
    ];
  if (nhaMoi) {
    tan.splice(4);
    for (const [k, ds] of Object.entries(nhaMoi.cho))
      if (k.startsWith('cay')) for (const [x, z, , s] of ds) tan.push(k.startsWith('cay_mat') ? [x, 4.4 * s, z, 1.95 * s] : [x, 3.1 * s, z, 1.3 * s]);
  }
  const theoMa = new Map([...nha.tuong, ...nha.tuongTren].filter((u) => u.ma).map((u) => [u.ma!, u.nhom] as const));
  let kinhMo = false;
  const trongTan = (x: number, y: number, z: number) => {
    for (const q of tan) if ((x - q[0]) ** 2 + (y - q[1]) ** 2 + (z - q[2]) ** 2 < q[3] ** 2) return true;
    return false;
  };
  /** Vòm hoa ở cổng: máy quay chui qua lòng vòm, không lơ lửng giữa giàn lá. */
  const trongVom = (x: number, y: number, z: number) =>
    KEM && z > 12.35 && z < 13.65 && y < 3.2 && x > -1.1 && x < 1.75 && !(Math.abs(x - CONG.x) < 0.62 && y < 2.15);
  const chanMay = (x: number, y: number, z: number) =>
    noc
      ? y < SAN3 + 0.3 ||
        (y < SAN3 + 1.9 && (x > 9.8 || x < -9.5 || z < -3.9 || z > (x > 3.8 || x < -3.8 ? 3.9 : 5.4))) ||
        (x > -8.2 && x < -3.8 && z > -2.9 && z < 0.85 && y < 8.45)
      : MOI
        ? (!trongTiem(vt.x, vt.z) && Math.abs(x - 12.5) < 3.3 && z > 18 && z < 23.9 && y < 4.8) ||
          (y < 6.2 && z > -3.1 && ((x > -8.5 && x < 8.9 && z < 2.1) || (Math.abs(x) < 3.6 && z < 2.95))) ||
          (Math.abs(x) < 3.6 && z > 2.8 && z < 4.15 && y > 2.7 && y < 3.9) ||
          trongTan(x, y, z) ||
          trongVom(x, y, z) ||
          !!tam7?.che(x, y, z)
        : (!trongTiem(vt.x, vt.z) && Math.abs(x - 12.5) < 3.3 && z > 18 && z < 23.9 && y < 4.8) ||
          (Math.abs(x) < RX + 0.55 && Math.abs(z) < RZ + 0.6 && y < 6.3 + Math.max(0, 2 - Math.abs(z) * 0.62)) ||
          (Math.abs(x - CUA.x) < 1.5 && z > 0 && z < 4.3 && y > 1.9 && y < 3.4) ||
          trongTan(x, y, z);
  let xaThat = 5.6,
    nocK = noc ? 1 : 0;
  // ---------- Mỗi khung hình ----------
  if (tang) {
    vt.y = SAN2;
    xepLai();
    void nguoi.themTep('vay-cuoi').then(() => {
      capGia();
      raiThay();
    });
  }
  if (thamSo.has('thu')) (window as unknown as { phoi: unknown }).phoi = moPhoi;
  doiTroi();
  troiDan(1);
  delete document.documentElement.dataset.cho;
  if (thamSo.has('thu'))
    (window as unknown as { thu: unknown }).thu = {
      nguoi,
      may,
      vt,
      canh,
      kn,
      vat,
      chan,
      NX,
      bay: () => bay,
      meo,
      xepLai: () => xepLai(),
      nen,
      sangNoc,
      sangSK,
      sk: () => sk,
      vk: () => vk,
      sangVK: (q: boolean) => sangVK(q),
      nb: () => nb,
      dat: (q: { yaw: number; pitch: number; xa: number }) => {
        ({ yaw, pitch, xa } = q);
        nbYaw = yaw;
      },
      sangNB: (l: boolean) => sangNB(l),
      ket: () => ket2,
      raKet,
      moThu: () => moThuCuoi(),
      mo: (k: 'tu' | 'guong' | 'so') => mo(k),
      tt: () => tt,
      datNhin: (x: number, z: number, y: number) => {
        vt.set(x, cao(x, z), z);
        v.set(0, 0, 0);
        dich = null;
        yaw = y;
      },
      di: (x: number, z: number) => {
        dich = timDuong(x, z);
        ket = 0;
      },
    };
  const xem = thamSo.get('xem')?.split(',').map(Number),
    dong2 = thamSo.has('dung');
  const xoayLx = new LoXo(10.5, 1),
    camLx = [new LoXo(11, 1), new LoXo(8, 1), new LoXo(11, 1)];
  let vatNhin: T.Vector3 | null = null;
  let boTruoc = -1,
    truoc = performance.now(),
    dem = 0,
    moCua = 0,
    tuongAn = 1,
    boNet = false,
    tuXoay = 0;
  const bx = new T.Vector3(),
    by = new T.Vector3(),
    bz = new T.Vector3(),
    m4 = new T.Matrix4(),
    qt = new T.Quaternion(),
    eu = new T.Euler(),
    mot = new T.Vector3(1, 1, 1),
    nhin = new T.Vector3(),
    p3 = new T.Vector3();
  // ---------- Làm nhẹ cảnh ----------
  /** Cấp lại ảnh bóng làm máy khựng một nhịp, nên để tới lúc đứng yên mới đổi. */
  const doiBong = () => {
    if (nang.shadow.mapSize.x === MUC[muc][2]) return;
    nang.shadow.mapSize.setScalar(MUC[muc][2]);
    nang.shadow.map?.dispose();
    nang.shadow.map = null;
  };
  const datMuc = (m: number) => {
    muc = m;
    diem = Math.min(DPR, MUC[m][0]);
    ganXa.heSo = loc.heSo = MUC[m][1];
    if (m >= 4 && !boNet) {
      boNet = true;
      nguoi.nhe();
    }
    canCo = true;
    nhipDo.xoa();
    try {
      localStorage.setItem('anni6m.net', String(m));
    } catch {
      /* bỏ qua */
    }
  };
  ganXa.heSo = loc.heSo = MUC[muc][1];
  hienSo(thamSo.has('so'));
  // vẽ thử vào một chấm nhỏ để máy dịch sẵn chất liệu và nhận sẵn lưới, ảnh; lần đầu nhìn thấy món nào cũng không phải đợi
  const amMay = (g: T.Object3D, ca = false) => {
    const an: T.Object3D[] = [],
      guong: T.Object3D[] = [],
      cat: T.Object3D[] = [];
    for (let c = g.parent; c; c = c.parent)
      if (!c.visible) {
        an.push(c);
        c.visible = true;
      }
    g.traverse((o) => {
      if ((o as { isReflector?: boolean }).isReflector) {
        // gương soi lại cả phòng, tốn gấp đôi: để `ham` lo riêng
        if (o.visible) guong.push(o);
        o.visible = false;
      } else if (!o.visible) {
        an.push(o);
        o.visible = true;
      }
      if (o.frustumCulled) {
        cat.push(o);
        o.frustumCulled = false;
      }
    });
    ve.setScissorTest(true);
    ve.setScissor(0, 0, 1, 1);
    ve.setViewport(0, 0, 1, 1);
    for (const xa of ca ? [true, false] : [false]) {
      if (ca) ganXa.tatCa(xa);
      nang.shadow.needsUpdate = true;
      ve.render(canh, may);
    }
    for (const o of an) o.visible = false;
    for (const o of guong) o.visible = true;
    for (const o of cat) o.frustumCulled = true;
    ve.setScissorTest(false);
    ve.setViewport(0, 0, goc.clientWidth, goc.clientHeight);
  };
  // ---------- Đồ tới sau: dựng và hâm rải ra từng khung, theo thứ tự gần xa ----------
  const ham = new HamDan(ve, canh, nen),
    soiRT = thay.anhSoi();
  let ranh = 0;
  khiCoAnh.rai = (g) => ham.xep(g);
  // đồ đứng yên trong từng phòng gộp lại cho đỡ lượt vẽ; bóng nhân vật dùng lưới thô
  const gop = new GopTinh(
      nen,
      (g, gap) => ham.xep(g, null, gap),
      (them) => {
        for (const g of doNha.nhom.values()) them(g, `do${g.userData.tang}${g.userData.phong}${g.userData.tuong ? g.userData.tuong.nhom.id : ''}`);
        for (const g of phongBo.nhom.children) them(g, 'phong-hoa' + (g.userData.treo ?? ''));
        for (const u of nha.tuong) them(u.nhom, 'tuong', true);
        for (const u of nha.tuongTren) them(u.nhom, 'tuong-tren', true);
        for (const g of thay.nhom.children) them(g, g === thay.gia ? 'gia-vay' : 'phong-thay');
      },
      loc,
    ),
    bongNguoi = new BongNguoi(nguoi.goc, nen),
    [voKhach, voBep, voHoa, voNgu, voTam, voDoc, voThay] = [CAU_KHACH, CAU_BEP, CAU_HOA, CAU_NGU, CAU_TAM, CAU_DOC, CAU_THAY].map(
      (c) =>
        new VoKhach(
          nha,
          (g) => ham.xep(g),
          () => (canCo = true),
          c,
          // vỏ phòng là thứ thấy ngay khi bước vào nhà nên chen lên đầu hàng
          (f) => nen.viec(f, true),
        ),
    );
  const lanCanCu = nha.tren.getObjectByName('lan-can-thang')!;
  canh.add(gop.nhom);
  for (const g of [doNha.goc, nha.goc, nha.tren, tiem.nhom, phongBo.nhom, thay.nhom]) itTinhDo(g);
  tia.layers.enable(LOP_NGHI);
  khiCoAnh.dung = () => doNha.capNhat();
  khiCoKhach.xong = () => {
    if (doNha.tu) return; // còn đang dựng dần: món chờ trong hàng tự tới lượt
    doNha.capNhat();
    for (const m of tt.nha3.mon) if (canKhach(m) && doNha.nhom.has(m.i)) ham.xep(doNha.nhom.get(m.i)!);
    kn.timLai();
  };
  raiThay = () => {
    ham.xep(thay.nhom, soiRT);
    ham.xep(nguoi.goc, soiRT, false, true);
  };
  /** Đợi lúc không ai đi hay xoay, quá `toiDa` giây thì thôi đợi. */
  const doiYen = (giay: number, toiDa: number) =>
    new Promise<void>((r) => {
      let t = 0;
      const xet = () => {
        if (ranh > giay || (t += 0.25) > toiDa) r();
        else setTimeout(xet, 250);
      };
      xet();
    });
  choTiem = () => (Math.hypot(vt.x - TIEM.x, vt.z - TIEM.z) < 13 ? Promise.resolve() : doiYen(0.3, 3));
  let napHoa = false;
  const napPhongHoa = async (gap = false) => {
    if (gap) phongBo.lam = (f) => nen.viec(f, true);
    if (napHoa) return;
    napHoa = true;
    if (!gap) phongBo.lam = (f) => nen.viec(f);
    await phongBo.nap();
    ham.xep(phongBo.nhom, null, gap);
  };
  const hangKhay: T.Mesh[] = [],
    raiKhay = (g: T.Object3D) => {
      const co = new Set<T.Material>();
      g.traverse((o) => {
        if (o instanceof T.Mesh && !co.has([o.material].flat()[0])) {
          co.add([o.material].flat()[0]);
          hangKhay.push(o);
        }
      });
    };
  /** Đồ trong nhà: món gần trước. Ngọc Anh đứng sẵn trong phòng thì món mới lớn dần lên. */
  const dungDoDan = async () => {
    let het = false;
    const xong = napDo.then(
      () => (het = true),
      () => (het = true),
    );
    while (doNha.hang.size) {
      const i = doNha.keTiep(vt.x, vt.z, tang, het);
      if (het && ![...doNha.hang].some((q) => !doNha.tim(q)?.tang)) xongTangDuoi();
      if (i < 0) {
        await Promise.race([xong, new Promise((r) => setTimeout(r, 60))]);
        continue;
      }
      // đồ ở tầng khác: đợi lúc đứng yên cho khỏi vấp bước; đi mãi thì nửa giây làm một món
      if ((doNha.tim(i)?.tang ?? 0) !== tang) await doiYen(0.35, 0.5);
      const g = await doNha.dungDan(i, (f) => nen.viec(f));
      if (!g) continue;
      if (trongNha(vt.x, vt.z)) mocLen.them(g);
      ham.xep(g, null, true);
    }
    await xong;
    if (vuonTruoc && coDang()) {
      await nen.viec(() => thay.doiDo());
      await nen.viec(() => {
        bongThay();
        vaoGuong(thay.nhom);
        xepLai();
      });
    }
  };
  const napDan = async () => {
    const thu2 = async (f: () => Promise<unknown>) => {
      try {
        await f();
      } catch (e) {
        console.warn('Chưa nạp được một nơi', e);
      }
    };
    // món kỷ niệm đầu tiên nằm ngay trước hiên nên đi trước hết
    await thu2(async () => {
      await kn.nap();
      ham.xep(kn.nhom);
    });
    await thu2(dungDoDan);
    xongTangDuoi();
    kn.timLai();
    await thu2(async () => {
      await tiem.xong;
      if (!vuonTruoc) return;
      const thua = ganXa.luoiThua(tiem.nhom);
      thua.visible = false;
      canh.add(thua);
      ham.xep(tiem.nhom);
      ham.xep(thua);
      await nen.viec(() => {
        canh.remove(thua);
        tiem.san = true;
        // đang nhìn về phía tiệm thì cho mọc lên, không thì hiện sẵn
        may.getWorldDirection(nhinT);
        if ((TIEM.x - vt.x) * nhinT.x + (TIEM.z - vt.z) * nhinT.z > 0) mocLen.them(tiem.nhom);
      });
    });
    await thu2(async () => {
      await meoNap;
      ham.xep(meo.goc);
    });
    for (let i = 0; i < hoaHiem.length; i++) if (tt.kyNiem.includes(100 + i)) await nen.viec(() => luong.sanHiem(i));
    // xích đu, bình tưới và những món lẻ nạp riêng: món nào chưa hâm thì hâm nốt
    ham.xep(canh);
    raiThay();
    await thu2(async () => void (await napGocAnh()));
    await thu2(() => napPhongHoa());
    // tủ váy cưới và tủ đồ thêm: nặng, chọn lúc đang đứng yên; đi lâu quá thì cứ rải ra mà làm
    for (const t of ['vay-cuoi', 'tu-do-them', 'toc-them']) {
      await doiYen(1, 25);
      await thu2(async () => {
        if (!(await nguoi.themTep(t))) return;
        if (t === 'vay-cuoi') await nen.viec(capGia);
        raiThay();
      });
    }
    raiKhay(nguoi.goc);
    raiKhay(doNha.goc);
  };
  nguoi.lam = (f) => nen.viec(f, true);
  if (!thamSo.has('thu') || thamSo.has('am')) {
    nguoi.anhMat().forEach((q) => ve.initTexture(q));
    may.position.set(0, 3, 12);
    may.lookAt(0, 1, 0);
    // gửi mọi cách tô đi dịch cùng một lượt, máy dịch song song trong lúc vạch đợi còn chạy
    toiCho(0.8);
    sauRieng(canh);
    await Promise.race([ve.compileAsync(canh, may).catch(() => {}), new Promise((r) => setTimeout(r, 4000))]);
    toiCho(0.95);
    await nghiVe();
    amMay(canh, true);
    ham.coi(canh);
  }
  void napDan();
  // mở game: Ngọc Anh đứng quay mặt lại, máy ở gần rồi lùi ra
  if (!thamSo.has('huong') && !xem) {
    gocNguoi = yaw + 0.12;
    nguoi.goc.rotation.y = gocNguoi;
    ngam = true;
    hetNgam = 4.2;
    ngamKK = 1;
    veTren();
    chao = true;
  }
  if (nguoi.loiMat) bao('Mặt Ngọc Anh: ' + nguoi.loiMat + '. Bạn chụp màn hình này gửi mình nhé.', 20000);
  /** Một khung ở sân khấu cưới: ánh sáng, ống kính và nút riêng; nhà và vườn không vẽ. */
  let nhinSK = 0;
  const khungSK = (s: SanKhau, dt: number, t: number, ban: boolean, ml: number, tay: T.Vector3) => {
    const S = maSK!,
      hx = Math.sin(yaw),
      hz = Math.cos(yaw),
      zS = vt.z - S.SK_Z;
    if (vongSK > 0) {
      if (ml || ban) vongSK = 0;
      else {
        vongSK -= dt;
        gocNguoi += (Math.PI * 2 * dt) / 2.6;
        xoayToi = null;
        yenLau = 0;
      }
    }
    if (canhDoi) {
      // tới nơi thì cả hai cùng quay ra phía thảm, cười và vẫy tay
      if (ban || (!dich && ml < 0.05)) {
        if (Math.hypot(vt.x - S.CHO_DUNG.ngocAnh.x, zS - S.CHO_DUNG.ngocAnh.z) < 0.3) {
          xoayToi = 0;
          yenLau = 0;
          nguoi.cuoi(5);
          s.doi?.cuoi(5);
          setTimeout(() => sk === s && s.doi?.vayTay(), 900);
        }
        canhDoi = false;
      }
    }
    nguoi.goc.visible = true;
    datBoTay();
    const truoc2 = s.bat;
    s.cap(dt, t, vt, yaw, ve.domElement.height, may.position);
    if (s.bat && !truoc2) {
      amThanh.phat('no');
      nguoi.cuoi(3);
    }
    nangNguoi.huong.value.copy(s.nang.position).sub(vt).normalize();
    nangNguoi.mau.value.copy(s.nang.color);
    nangNguoi.sang.value = T.MathUtils.lerp(0.7, 1, s.sang);
    tam.set(camLx[0].toi(vt.x, dt), camLx[1].toi(vt.y, dt), camLx[2].toi(vt.z, dt));
    nhinSK += (muot(s.sang, 0, 1) * (1 - T.MathUtils.smoothstep(zS, 4, 9)) - nhinSK) * dan(1.2, dt);
    const D = T.MathUtils.lerp(4.9, 6.8, nhinSK) * xa,
      P = kep(pitch - 0.05 * nhinSK, 0.02, 0.8),
      cy = tam.y + 1.0;
    let gan = D;
    const cham2 = (q: number) => S.chanMaySK(tam.x + hx * Math.cos(P) * q, cy + Math.sin(P) * q, tam.z + hz * Math.cos(P) * q);
    for (let i = 5; i <= 24; i++)
      if (cham2((D * i) / 24)) {
        gan = Math.max(1.5, (D * (i - 1)) / 24 - 0.15);
        break;
      }
    xaThat += (gan - xaThat) * Math.min(1, dt * (gan < xaThat ? 6 : 1.8));
    may.position.set(tam.x + hx * Math.cos(P) * xaThat, cy + Math.sin(P) * xaThat, tam.z + hz * Math.cos(P) * xaThat);
    nhin.set(tam.x, cy + 0.34 + 0.62 * nhinSK * Math.max(0, hz), tam.z);
    ngamKK += ((ngam ? 1 : 0) - ngamKK) * dan(ngam ? 4 : 2.6, dt);
    const e = T.MathUtils.smootherstep(ngamKK, 0, 1),
      c = nguoi.goc.position;
    if (e > 0.001) {
      const d2 = kep(pitch - 0.12, -0.05, 0.5),
        r = GAN[0] * kep(xa, 0.7, 1.3);
      may.position.lerp(tay.set(c.x + hx * Math.cos(d2) * r, c.y + GAN[1] + Math.sin(d2) * r, c.z + hz * Math.cos(d2) * r), e);
      nhin.lerp(tay.set(c.x, c.y + GAN[1] - GAN[2], c.z), e);
    }
    may.lookAt(nhin);
    const doc = goc.clientWidth < goc.clientHeight,
      fov = T.MathUtils.lerp(doc ? 58 : 42, doc ? 44 : 34, e);
    if (xem && xem.length >= 6) {
      may.position.set(xem[0], xem[1], xem[2] + S.SK_Z);
      may.lookAt(xem[3], xem[4], xem[5] + S.SK_Z);
    }
    if (Math.abs(may.fov - (xem?.[6] ?? fov)) > 0.01) {
      may.fov = xem?.[6] ?? fov;
      may.updateProjectionMatrix();
    }
    if (dem % 20 === 1) vatNhin = zS > 1.5 && zS < 9 ? new T.Vector3(0, 3.4, S.SK_Z - 3.5) : null;
    if (dem % 6 === 0)
      hienNut(
        ban || dangNoc
          ? []
          : [
              ...(s.sang >= 1 && zS < 3.2 && !ml && vongSK <= 0
                ? [
                    {
                      hinh: 'tim',
                      ten: 'Xoay một vòng',
                      viec: () => {
                        vongSK = 2.6;
                        nguoi.cuoi(3);
                        amThanh.phat('vai');
                      },
                    },
                  ]
                : []),
              ...(s.doi && s.sang >= 1 && zS < 4.5 && !ml && vongSK <= 0 && !(Math.hypot(vt.x - S.CHO_DUNG.ngocAnh.x, zS - S.CHO_DUNG.ngocAnh.z) < 0.25)
                ? [
                    {
                      hinh: 'tim',
                      ten: 'Đứng cạnh nhau',
                      viec: () => {
                        dich = timDuong(S.CHO_DUNG.ngocAnh.x, S.CHO_DUNG.ngocAnh.z + S.SK_Z);
                        canhDoi = true;
                      },
                    },
                  ]
                : []),
              { hinh: 'nha', ten: 'Về phòng thay đồ', viec: () => void sangSK(false) },
            ],
      );
    s.nang.shadow.needsUpdate = true;
    ve.render(s.canh, may);
  };
  // ---------- Góc sông núi: ra từ biển Bến thuyền ngoài cổng vườn, tải riêng khi bấm ----------
  canh.add(dungBienBen(caoDat(BIEN_BEN.x, BIEN_BEN.z)));
  vatNen.push({ x: BIEN_BEN.x, z: BIEN_BEN.z, w: 0, d: 0, a: 0, r: 0.3 });
  const khungNB = (s: ChuyenThuyen, dt: number, t: number, ban: boolean, tay: T.Vector3) => {
    const k = ban || dangNoc ? 0 : 1;
    // đưa tay xoay máy quay thì thôi cảnh gần, trả lại góc nhìn cho người chơi
    if (Math.abs(yaw - nbYaw) > 0.012) s.boQua();
    yaw += s.di(dt, t, nbHuong.y * k, nbHuong.x * k, vt, may.position);
    nbYaw = yaw;
    gocNguoi = s.noi.thuyen.rotation.y;
    nguoi.goc.visible = true;
    if (s.vuaCheo) amThanh.phat('cheo');
    if (dem % 15 === 0) {
      const q = s.s > 127 && s.s < 153 ? 'hang' : s.s >= 153 ? 'sen' : 'song';
      if (q !== nbNoi) amThanh.noiChoi((nbNoi = q));
    }
    if (Math.abs(s.s - 168) < 0.1 && s.toc > 0.05) nguoi.cuoi(5);
    s.ngoi(dt, t);
    const d = s.noi.nang;
    nangNguoi.huong.value.copy(d.position).sub(d.target.position).normalize();
    nangNguoi.mau.value.copy(d.color);
    nangNguoi.sang.value = kep(d.intensity / 2, 0.35, 1);
    const hx = Math.sin(yaw),
      hz = Math.cos(yaw),
      doc = goc.clientWidth < goc.clientHeight;
    ngamKK += ((ngam ? 1 : 0) - ngamKK) * dan(ngam ? 4 : 2.6, dt);
    const e = T.MathUtils.smootherstep(ngamKK, 0, 1),
      D = T.MathUtils.lerp(doc ? 5 : 4.4, 2.5, e) * xa,
      P = kep(pitch - 0.1, 0.02, 0.8);
    tam.set(vt.x, vt.y + 0.95, vt.z);
    may.position.set(tam.x + hx * Math.cos(P) * D, tam.y + Math.sin(P) * D, tam.z + hz * Math.cos(P) * D);
    s.giuMay(may.position);
    nhin.set(tam.x - hx * 0.5, tam.y + 0.22 - 0.2 * e, tam.z - hz * 0.5);
    // bốn khoảnh khắc dọc đường: máy quay khẽ lại gần rồi trả về chỗ cũ
    const w = T.MathUtils.smootherstep(s.kGan, 0, 1),
      mw = ngamKK > 0.05 ? 0 : w;
    if (mw > 0.001) {
      const q = s.gocGan,
        g = gocNguoi + q.goc,
        R = q.xa * (doc ? 1.12 : 1);
      tay.set(vt.x + Math.sin(g) * Math.cos(q.doc) * R, vt.y + 0.92 + Math.sin(q.doc) * R, vt.z + Math.cos(g) * Math.cos(q.doc) * R);
      s.giuMay(tay);
      may.position.lerp(tay, mw);
      nhin.lerp(tay.set(vt.x, vt.y + 0.86, vt.z), mw);
    }
    may.lookAt(nhin);
    const fov = T.MathUtils.lerp(T.MathUtils.lerp(doc ? 62 : 46, doc ? 46 : 36, e), doc ? 48 : 36, mw);
    if (Math.abs(may.fov - (xem?.[6] ?? fov)) > 0.01) {
      may.fov = xem?.[6] ?? fov;
      may.updateProjectionMatrix();
    }
    if (dem % 6 === 0)
      hienNut(
        ban || dangNoc
          ? []
          : [
              s.cuoiSong
                ? { hinh: 'thuyen', ten: 'Chèo lại từ bến', viec: () => s.veBen() }
                : { hinh: 'thuyen', ten: s.tuDi ? 'Nghỉ tay' : 'Chèo đi', viec: () => (s.tuDi = !s.tuDi) },
              ...(s.lucNay ? [{ hinh: 'tim', ten: 'Bỏ qua', viec: () => s.boQua() }] : []),
              ...(s.s > 162
                ? [
                    {
                      hinh: 'hoa',
                      ten: 'Thả hoa đăng',
                      viec: () => {
                        s.noi.thaDang();
                        amThanh.phat('nuoc');
                        nguoi.cuoi(3);
                      },
                    },
                  ]
                : []),
              { hinh: 'nha', ten: 'Về nhà', viec: () => void sangNB(false) },
            ],
      );
    ve.render(s.canh, may);
  };
  // ---------- Vườn bí mật: sau cánh cửa nhỏ cạnh luống hoa, tải riêng khi bấm ----------
  const cuaKin = dungCuaKin(
    canh,
    caoDat(CUA_KIN.x, CUA_KIN.z),
    (f) => nen.viec(f),
    (q) => ham.xep(q),
  );
  vatNen.push({ x: CUA_KIN.x, z: CUA_KIN.z, w: 0.5, d: 1.7, a: 0, r: 0 });
  const THU_TU = ['đầu tiên', 'thứ hai', 'thứ ba', 'thứ tư', 'thứ năm', 'thứ sáu'];
  /** Đường đi trong vườn kín: có luống hay ghế chắn giữa thì ghé khoảng lát đá trước. */
  function duongKin(ra: T.Vector3): T.Vector3 {
    const V = maVK!;
    V.dayVK(ra);
    const p = new T.Vector3();
    for (let i = 1; i < 12; i++) {
      p.lerpVectors(vt, ra, i / 12);
      const x = p.x,
        z = p.z;
      V.dayVK(p, 1);
      if (Math.hypot(p.x - x, p.z - z) < 0.04) continue;
      const giua = new T.Vector2(ra.x, ra.z - V.VK_Z).normalize().multiplyScalar(1.5);
      loTrinh = [new T.Vector2(giua.x, giua.y + V.VK_Z), new T.Vector2(ra.x, ra.z)];
      break;
    }
    return ra;
  }
  const khungVK = (s: VuonKin, dt: number, t: number, ban: boolean, tay: T.Vector3) => {
    const V = maVK!,
      hx = Math.sin(yaw),
      hz = Math.cos(yaw),
      doc = goc.clientWidth < goc.clientHeight;
    nguoi.goc.visible = true;
    s.cap(dt, t, vt, yaw, ve.domElement.height);
    nangNguoi.huong.value.copy(s.nang.position).sub(vt).normalize();
    nangNguoi.mau.value.copy(s.nang.color);
    nangNguoi.sang.value = 0.72;
    tam.set(camLx[0].toi(vt.x, dt), camLx[1].toi(vt.y, dt), camLx[2].toi(vt.z, dt));
    const D = (doc ? 4.7 : 4.1) * xa,
      P = kep(pitch, 0.02, 0.95),
      cy = tam.y + 0.95;
    xaThat += (D - xaThat) * Math.min(1, dt * 3);
    may.position.set(tam.x + hx * Math.cos(P) * xaThat, cy + Math.sin(P) * xaThat, tam.z + hz * Math.cos(P) * xaThat);
    V.giuMayVK(may.position);
    nhin.set(tam.x, cy + 0.1, tam.z);
    ngamKK += ((ngam ? 1 : 0) - ngamKK) * dan(ngam ? 4 : 2.6, dt);
    const e = T.MathUtils.smootherstep(ngamKK, 0, 1),
      c = nguoi.goc.position;
    if (e > 0.001) {
      const d2 = kep(pitch - 0.12, -0.05, 0.5),
        r = GAN[0] * kep(xa, 0.7, 1.3);
      may.position.lerp(tay.set(c.x + hx * Math.cos(d2) * r, c.y + GAN[1] + Math.sin(d2) * r, c.z + hz * Math.cos(d2) * r), e);
      nhin.lerp(tay.set(c.x, c.y + GAN[1] - GAN[2], c.z), e);
    }
    may.lookAt(nhin);
    const fov = xem?.[6] ?? T.MathUtils.lerp(doc ? 58 : 44, doc ? 44 : 34, e);
    if (Math.abs(may.fov - fov) > 0.01) {
      may.fov = fov;
      may.updateProjectionMatrix();
    }
    const l = V.ganLuongKin(vt.x, vt.z);
    if (dem % 20 === 1) vatNhin = l >= 0 ? new T.Vector3(V.LUONG_KIN[l].x, vt.y + 0.5, V.LUONG_KIN[l].z + V.VK_Z) : null;
    if (dem % 6 === 0) {
      const no = l >= 0 && tt.kyNiem.includes(100 + l),
        g = V.GHE_KIN;
      hienNut(
        ban || dangNoc
          ? []
          : ngoiO
            ? [{ hinh: 'nha', ten: 'Đứng dậy', viec: () => dungDay() }]
            : [
                ...(l >= 0
                  ? [
                      {
                        hinh: 'hoa',
                        ten: no ? 'Ngắm hoa' : 'Xem mầm',
                        viec: () => {
                          amThanh.phat(no ? 'no' : 'cham');
                          if (no) nguoi.cuoi(4);
                          xoayToi = Math.atan2(V.LUONG_KIN[l].x - vt.x, V.LUONG_KIN[l].z + V.VK_Z - vt.z);
                          bao(no ? `${hoaHiem[l].ten}, nở từ kỷ niệm ${THU_TU[l]}` : `Mầm này đợi kỷ niệm ${THU_TU[l]} rồi mới nở`, 4200);
                        },
                      },
                    ]
                  : []),
                ...(Math.hypot(vt.x - g.x, vt.z - V.VK_Z - g.z) < 1.6 && ngoiDuoc()
                  ? [
                      {
                        hinh: 'tim',
                        ten: 'Ngồi ghế đôi',
                        viec: () => {
                          ngoiVao(-4, g.x + (vt.x < g.x ? -0.3 : 0.3), cao(g.x, g.z + V.VK_Z) + g.y, g.z + V.VK_Z, g.a, 3);
                          amThanh.phat('dat');
                        },
                      },
                    ]
                  : []),
                { hinh: 'nha', ten: 'Về vườn nhà', viec: () => void sangVK(false) },
              ],
      );
    }
    s.nang.shadow.needsUpdate = true;
    ve.render(s.canh, may);
  };
  const sangVK = async (len: boolean) => {
    if (dangNoc || leo || sk || nb || !!vk === len) return;
    dungDay();
    raNgam();
    dangNoc = true;
    muonDi.set(0, 0);
    can.style.opacity = '0';
    amThanh.phat('dat');
    if (len) cuaKin.mo();
    const m = h('div', { class: 'man-noc rem-cuoi' }, h('span', {}, len ? 'Đang mở cửa vườn' : ''));
    goc.append(m);
    await new Promise((r) => requestAnimationFrame(r));
    await cho(len ? 260 : 0);
    m.style.opacity = '1';
    await cho(430);
    const dat = (x: number, z: number, g: number, p: number) => {
      vt.set(x, cao(x, z), z);
      v.set(0, 0, 0);
      gocNguoi = g;
      yaw = g + Math.PI;
      pitch = p;
      yawCho = troiYaw = yenLau = 0;
      xoayToi = quayYaw = null;
      dich = null;
      loTrinh = [];
      ngam = false;
      ngamKK = 0;
      ngoiO = null;
      xaThat = 4;
      nutDang = '-';
      [vt.x, vt.y, vt.z].forEach((q, i) => camLx[i].dat(q));
    };
    const ve2 = () => {
      const s = vk;
      vk = null;
      canh.add(nguoi.goc);
      goc.classList.remove('o-vuon-kin');
      dat(CUA_KIN.x + 0.95, CUA_KIN.z, Math.PI / 2, 0.3);
      coCanh();
      veTren();
      s?.huy();
    };
    try {
      if (len) {
        maVK ??= await import('./vuon-kin');
        const s = await maVK.VuonKin.mo(
          canh.environment,
          MUC[muc][2],
          hoaHiem.map((_, i) => tt.kyNiem.includes(100 + i)),
        );
        s.canh.add(nguoi.goc);
        vk = s;
        dat(maVK.VAO_KIN.x, maVK.VK_Z + maVK.VAO_KIN.z, Math.PI, 0.2);
        goc.classList.add('o-vuon-kin');
        veTren();
        s.cap(0, dongHo.value, vt, yaw, ve.domElement.height);
        await Promise.race([ve.compileAsync(s.canh, may).catch(() => {}), cho(2500)]);
        await cho(260);
        dich = timDuong(0, maVK.VK_Z + maVK.VAO_KIN.toi);
        const n = hoaHiem.filter((_, i) => tt.kyNiem.includes(100 + i)).length;
        if (!thamSo.has('thu')) bao(n ? 'Mỗi kỷ niệm đã mở nở thành một luống hoa ở đây' : 'Sáu luống mầm đang đợi sáu kỷ niệm', 5200);
      } else {
        ve2();
        await cho(120);
      }
    } catch {
      if (len) {
        ve2();
        bao('Chưa mở được cánh cửa, bạn thử lại sau nhé');
      }
    }
    cuaKin.khep();
    m.style.opacity = '0';
    dangNoc = false;
    setTimeout(() => m.remove(), 700);
  };
  /** Ra góc sông núi và trở về chỗ cũ; quần áo đang mặc được giữ lại để trả khi về. */
  let nbCu: { mac: typeof tt.mac3; x: number; y: number; z: number; g: number; yaw: number; pitch: number } | null = null;
  const sangNB = async (len: boolean) => {
    if (dangNoc || leo || sk || vk || !!nb === len) return;
    dungDay();
    raNgam();
    dangNoc = true;
    muonDi.set(0, 0);
    can.style.opacity = '0';
    const m = h('div', { class: 'man-noc rem-cuoi' }, h('span', {}, len ? 'Đang ra bến thuyền' : ''));
    goc.append(m);
    await new Promise((r) => requestAnimationFrame(r));
    m.style.opacity = '1';
    await cho(430);
    const tra = () => {
      if (!nbCu) return;
      tt.mac3 = nbCu.mac;
      nguoi.thay(tt.mac3, false);
      vt.set(nbCu.x, nbCu.y, nbCu.z);
      gocNguoi = nbCu.g;
      yaw = nbCu.yaw;
      pitch = nbCu.pitch;
      [vt.x, vt.y, vt.z].forEach((q, i) => camLx[i].dat(q));
      nguoi.thoi();
      canh.add(nguoi.goc);
      goc.classList.remove('o-song');
      nbCu = null;
      veTren();
    };
    try {
      if (len) {
        nbCu = { mac: structuredClone(tt.mac3), x: vt.x, y: vt.y, z: vt.z, g: gocNguoi, yaw, pitch };
        const [ma, coDo] = await Promise.all([import('./chuyen-thuyen'), nguoi.themTep('tu-do-them')]);
        if (!coDo) throw new Error('do');
        nguoi.thay({ ...tt.mac3, vay: { id: 'dam-den-dai', mau: '#ffffff' }, khoac: { id: 'khoac-voan', mau: '#ffffff' } } as typeof tt.mac3, false);
        nguoi.dien('ngoi', 0);
        const s = await ma.ChuyenThuyen.mo(canh.environment, MUC[muc][2], nguoi, Math.max(0.45, 1 - muc * 0.12));
        nb = s;
        v.set(0, 0, 0);
        nbYaw = yaw = s.noi.thuyen.rotation.y + Math.PI + 0.5;
        pitch = 0.3;
        yawCho = troiYaw = 0;
        xoayToi = quayYaw = null;
        dich = null;
        loTrinh = [];
        goc.classList.add('o-song');
        veTren();
        await Promise.race([ve.compileAsync(s.canh, may).catch(() => {}), cho(2500)]);
        await cho(200);
        if (!thamSo.has('thu')) setTimeout(() => nb === s && bao('Bấm Chèo đi, hoặc đẩy cần để tự tay chèo nhé', 5200), 900);
      } else {
        const s = nb!;
        nb = null;
        amThanh.noiChoi((nbNoi = 'nha'));
        tra();
        s.huy();
        await cho(120);
      }
    } catch {
      if (len) {
        nb = null;
        tra();
        bao('Chưa ra được bến thuyền, bạn thử lại sau nhé');
      }
    }
    m.style.opacity = '0';
    dangNoc = false;
    setTimeout(() => m.remove(), 700);
  };
  if (thamSo.has('ninh-binh')) void sangNB(true);
  if (thamSo.has('vuon-kin')) void sangVK(true);
  if (thamSo.has('san-khau')) void sangSK(true);
  // vật dùng lại mỗi khung, để khỏi sinh rác bộ nhớ: rác nhiều thì lâu lâu máy dừng lại dọn, thành một cú khựng
  interface DenGan {
    p: T.Vector3;
    mau: string;
    luc: number;
    xa: number;
    deu?: boolean;
  }
  const huongDi = new T.Vector2(),
    che: Record<string, boolean> = {};
  let dsDen: DenGan[] = [],
    dsDenO = '';
  let tinhTruoc = 0;
  const khung = (nay: number) => {
    const that = nay - truoc,
      dt = nhipDo.buoc(that, tinhTruoc),
      batTinh = performance.now();
    truoc = nay;
    if (canCo) {
      canCo = false;
      coCanh();
    }
    // có màn che thì làm nhanh; lúc mở đầu máy đứng yên ngắm mặt, hay sắp bước vào nhà mà đồ chưa xong, thì làm đều mỗi khung
    nen.lam(
      ng.size > 0 || !!dich,
      dangNoc || lopPhu.childElementCount
        ? 24
        : (ngam && !ng.size && !dich) || (doNha.hang.size && (boTruoc === 1 || Math.hypot(vt.x - CUA.x, vt.z - RZ) < 6.5))
          ? 8
          : 0,
    );
    mocLen.cap(dt);
    dongHo.value += dt;
    const t = dongHo.value;
    gio.value = 0.8 + 0.35 * Math.sin(t * 0.23) + 0.2 * Math.sin(t * 0.61);
    troiDan(Math.min(1, dt * 1.6));
    luong.cap(dt, true);
    uHiem.value = 0.22 + 0.63 * T.MathUtils.clamp(troi.den, 0, 1);
    uXuyen.value = 0.2 * (1 - T.MathUtils.clamp(troi.den, 0, 1)) + 0.02;
    if (binh) {
      binh.visible = tuoiCon > 0;
      if (tuoiCon > 0) {
        tuoiCon -= dt;
        const p = nguoi.tay('hand_R');
        if (p) {
          binh.position.set(p.x, p.y - 0.17, p.z);
          binh.rotation.set(0, gocNguoi - Math.PI / 2, -0.45 * Math.min(1, tuoiCon * 3));
        }
      }
    }
    if (doVuon && !sk && !vk && !nb) doVuon.cap(dt, nguoi.tay('hand_R'), gocNguoi);
    const ban = !!(soi || bay || phoi || lopMan.childElementCount);
    // bỏ ngang đường đi (mở khay, ngắm gần) thì bỏ luôn việc hẹn ở cuối đường, không thì nút thang bị treo
    if (!dich && (henLeo || henNoc || henNgoi || henMon)) {
      if (henNoc) dangNoc = false;
      henLeo = henNoc = henNgoi = null;
      henMon = 0;
    }
    if (!!soi !== diemSoi) {
      diemSoi = !!soi;
      coCanh();
    }
    {
      const q = yawCho * dan(26, dt),
        r = pitchCho * dan(26, dt);
      yaw += q;
      yawCho -= q;
      tocYaw += (q / Math.max(dt, 0.001) - tocYaw) * 0.4;
      pitch = kep(pitch + r, 0.08, 1.05);
      pitchCho -= r;
      if (troiYaw) {
        yaw += troiYaw * dt;
        troiYaw *= Math.exp(-dt * 5.2);
        if (Math.abs(troiYaw) < 0.02) troiYaw = 0;
      }
    }
    // muốn đi hướng nào
    let mx = muonDi.x,
      my = muonDi.y;
    if (phim.size) {
      const k = (a: string, b: string) => (phim.has(a) || phim.has(b) ? 1 : 0);
      mx += k('d', 'arrowright') - k('a', 'arrowleft');
      my += k('s', 'arrowdown') - k('w', 'arrowup');
      if (mx || my) {
        dich = null;
        loTrinh = [];
      }
    }
    let ml = Math.hypot(mx, my);
    if (ml > 1) {
      mx /= ml;
      my /= ml;
      ml = 1;
    }
    if (nb) {
      nbHuong.set(mx, -my);
      ml = mx = my = 0;
      dich = null;
    }
    if (ban || leo) ml = mx = my = 0;
    if (ml) {
      dungDay();
      henLeo = null;
      if (henNoc) {
        henNoc = null;
        dangNoc = false;
      }
    }
    if (ml || dich || ban) raNgam();
    if (chao && (!ngam || hetNgam < 2.9)) {
      chao = false;
      if (ngam) {
        nguoi.cuoi(1.5);
        nguoi.dien('vay_tay', 2);
      }
    }
    if (ngam && hetNgam > 0 && !ng.size && (hetNgam -= dt) <= 0) raNgam();
    if (quayYaw !== null) {
      const l = gocGon(quayYaw - yaw);
      yaw += l * dan(3.4, dt);
      yawDich = yaw;
      if (Math.abs(l) < 0.004) quayYaw = null;
    }
    // đứng yên một lúc thì quay lại phía người chơi, hơi chếch cho tự nhiên
    if (ml || dich || ban || ngoiO || nguoi.dong.dangDien() || ng.size) yenLau = 0;
    else {
      yenLau += dt;
      if (
        yenLau > (sk || vk ? 1.3 : 3.2) &&
        Math.abs(gocGon(yaw + 0.22 - gocNguoi)) > 0.5 &&
        !thamSo.has('huong') &&
        !(ket2?.pha === 'doi' && ket2.xa(vt.x, vt.z) < 8)
      ) {
        xoayToi = yaw + 0.22;
        yenLau = 0;
      }
    }
    const w = huongDi.set(mx * Math.cos(yaw) + my * Math.sin(yaw), -mx * Math.sin(yaw) + my * Math.cos(yaw));
    let tocMuon = ml < 0.75 ? (ml / 0.75) * 1.45 : T.MathUtils.lerp(1.45, 2.9, T.MathUtils.smoothstep(ml, 0.75, 1));
    if (ml) w.normalize();
    if (!ml && dich && !(ngoiO && ngoiO.pha === 'ngoi')) {
      while (loTrinh.length > 1 && Math.hypot(loTrinh[0].x - vt.x, loTrinh[0].y - vt.z) < 0.3) loTrinh.shift();
      const q = loTrinh[0] ?? { x: dich.x, y: dich.z },
        dx = q.x - vt.x,
        dz = q.y - vt.z,
        d = Math.hypot(dx, dz),
        het = Math.hypot(dich.x - vt.x, dich.z - vt.z);
      if (het < 0.07 || ket > 0.7) {
        dich = null;
        loTrinh = [];
        const m = henMon ? doNha.tim(henMon) : null,
          hn = henNgoi;
        henMon = 0;
        henNgoi = null;
        if (henNoc) {
          const f = henNoc;
          henNoc = null;
          if (Math.hypot(vt.x + 3.77, vt.z + 1.05) < 0.7) f();
          else dangNoc = false;
        } else if (henLeo) {
          const f = henLeo;
          henLeo = null;
          if (Math.hypot(dich === null ? vt.x - (tang ? xDau : xChan) : 0, vt.z - zT) < 0.6) f();
        } else if (hn) hn();
        else if (m && Math.hypot(m.x - vt.x, m.z - vt.z) < 2.4) viecMon(m)?.viec();
      } else {
        w.set(dx / (d || 1), dz / (d || 1));
        ml = 1;
        tocMuon = Math.min(het > 3.2 || loTrinh.length > 3 ? 2.4 : 1.45, 0.16 + het * 2.4);
      }
    }
    // đi tới trước ghế, xoay lại, rồi ngồi xuống; đứng lên thì ngược lại
    if (ngoiO) {
      const g = ngoiO,
        dx = g.px - vt.x,
        dz = g.pz - vt.z,
        d = Math.hypot(dx, dz);
      ml = 0;
      if (g.pha === 'toi') {
        g.cho += dt;
        if (d > 0.03 && g.cho < 1.6) {
          w.set(dx / d, dz / d);
          ml = 1;
          tocMuon = Math.min(1.1, 0.12 + d * 3);
        }
        if (d < 0.22 || g.cho > 1.2) xoayToi = g.a;
        if ((d < 0.05 && Math.abs(gocGon(g.a - gocNguoi)) < 0.2) || g.cho > 2.4) {
          g.pha = 'ngoi';
          g.py = vt.y;
          g.px = vt.x;
          g.pz = vt.z;
          nguoi.dong.neo.copy(vt);
        }
      } else {
        xoayToi = g.a;
        g.k = kep(g.k + (g.huong * dt) / (g.huong > 0 ? nguoi.dong.dai('ngoi_xuong') || 0.95 : nguoi.dong.dai('dung_len') || 0.8), 0, 1);
        if (g.k <= 0 && g.huong < 0) {
          ngoiO = null;
          if (soi) xoayToi = yaw;
        }
      }
    }
    // tăng giảm tốc từ từ; giới hạn gia tốc nên không khựng
    if (nguoi.diNhe) tocMuon = Math.min(tocMuon, 1.3);
    {
      const mx2 = ml ? w.x * tocMuon : 0,
        mz2 = ml ? w.y * tocMuon : 0;
      let ax = (mx2 - v.x) * 9,
        az = (mz2 - v.z) * 9;
      const a = Math.hypot(ax, az),
        tr = ml ? 9 : 12;
      if (a > tr) {
        ax *= tr / a;
        az *= tr / a;
      }
      const f = dan(9, dt) / 9;
      v.x += ax * f;
      v.z += az * f;
    }
    if (leo) {
      leo.t += dt / 3.1;
      const t2 = kep(leo.t, 0, 1),
        e = t2 < 0.1 ? (t2 * t2) / 0.18 : t2 > 0.9 ? 1 - ((1 - t2) * (1 - t2)) / 0.18 : (t2 - 0.05) / 0.9,
        k = kep(e, 0, 1),
        x = leo.len ? T.MathUtils.lerp(xChan, xDau, k) : T.MathUtils.lerp(xDau, xChan, k);
      ml = 0;
      v.x = (x - vt.x) / Math.max(dt, 0.001);
      v.z = (zT - vt.z) * 6;
      xoayToi = leo.len ? -N : N;
      const doi: 0 | 1 = (leo.len ? k > 0.6 : k < 0.4) ? 1 : 0;
      if (doi !== tang) {
        tang = doi;
        xepLai();
      }
      if (leo.t >= 1) {
        const l = leo.len;
        leo = null;
        v.set(0, 0, 0);
        dich = l ? timDuong(-6.7, -1.0) : timDuong(-4.35, -0.85);
        ket = 0;
      }
    }
    const cx = vt.x,
      cz = vt.z;
    vt.x += v.x * dt;
    vt.z += v.z * dt;
    if (!ngoiO && !leo) {
      const ux = vt.x,
        uz = vt.z;
      day(vt);
      const e = Math.hypot(vt.x - ux, vt.z - uz),
        tr = (ml ? 3 : 1.1) * dt + 0.003;
      if (e > tr && dem > 3) {
        vt.x = ux + ((vt.x - ux) * tr) / e;
        vt.z = uz + ((vt.z - uz) * tr) / e;
      }
    }
    const dvx = (vt.x - cx) / Math.max(dt, 0.001),
      dvz = (vt.z - cz) / Math.max(dt, 0.001),
      di = Math.hypot(dvx, dvz);
    if (ml && di < 0.22 && tocMuon > 0.5) ket += dt;
    else ket = 0;
    const yS = cao(vt.x, vt.z);
    if (dem < 3) vt.y = yS;
    vt.y += (yS - vt.y) * dan(13, dt);
    if (ml && (di > 0.05 || !ngoiO) && !(ngoiO && Math.hypot(ngoiO.px - vt.x, ngoiO.pz - vt.z) < 0.22)) xoayToi = Math.atan2(w.x, w.y);
    if (xoayToi !== null) {
      const lech = gocGon(xoayToi - gocNguoi);
      xoayLx.x = -lech;
      const cu = xoayLx.x;
      xoayLx.v = kep(xoayLx.v, -9, 9);
      gocNguoi += kep(xoayLx.toi(0, dt) - cu, -9 * dt, 9 * dt);
      if (!ml && Math.abs(lech) < 0.004 && Math.abs(xoayLx.v) < 0.02) {
        xoayToi = null;
        xoayLx.dat(0);
      }
    } else xoayLx.v = 0;
    nguoi.goc.position.copy(vt);
    thay.gia.visible = !(phoi && dangCuoi()) && (ph0() === 'thay' || loc.lot(5.94, SAN2 + 1.1, -0.4, 1.6));
    if (phoi && dangCuoi()) nguoi.goc.position.set(TAM.x, SAN2 + caoBuc(TAM.x, TAM.z), TAM.z);
    let dungCho = 0;
    if (ngoiO && ngoiO.pha === 'ngoi') {
      const g = ngoiO;
      let sx = g.x,
        sy = g.y,
        sz = g.z;
      if (g.i === -1) {
        const a = Math.sin(t * 1.55) * 0.17 * xichK;
        sy = cao(XICH.x, XICH.z) + 2.02 - Math.cos(a) * 1.5;
        sz = XICH.z - Math.sin(a) * 1.5 + 0.02;
      }
      const e = nguoi.dong.nua(g.k);
      nguoi.goc.position.set(T.MathUtils.lerp(vt.x, sx, e), T.MathUtils.lerp(vt.y, sy - nguoi.hong, e), T.MathUtils.lerp(vt.z, sz, e));
      dungCho = Math.max(g.k, 0.0001);
      nguoi.dong.chanNgoiY = sy - nguoi.hong + 0.037;
      nguoi.ghe({ x: sx, y: sy + 0.012, z: sz, a: g.a, mep: g.i === -1 ? 0.22 : 0.13 });
    } else nguoi.ghe(null);
    {
      const tren = ngoiO?.i === -1 && ngoiO.pha === 'ngoi' && ngoiO.k >= 1 && ngoiO.huong > 0;
      xichK += ((tren ? 1 : 0) - xichK) * dan(tren ? 0.8 : 5, dt);
      if (XICH.ghe) XICH.ghe.rotation.x = Math.sin(t * 1.55) * 0.17 * xichK;
    }
    if (dem % 20 === 0) {
      vatNhin = null;
      let gn = 2.6;
      if (ph0() === 'thay') {
        if (!phoi && Math.hypot(TAM.x - vt.x, TAM.z - vt.z) < 2.6) vatNhin = thay.tam;
      } else if (trongNha(vt.x, vt.z)) {
        for (const m of tt.nha3.mon) {
          if ((m.tang ?? 0) !== tang) continue;
          const d = Math.hypot(m.x - vt.x, m.z - vt.z);
          if (d > 0.5 && d < gn && m.id !== 'day-den') {
            gn = d;
            vatNhin = new T.Vector3(m.x, vt.y + m.y + 0.5, m.z);
          }
        }
      } else
        for (const [x, z, y] of [
          [CAY_HOA[0], CAY_HOA[1], 2.2],
          [XICH.x, XICH.z, 0.7],
          [-6, 6.5, 0.2],
          [12.5, 21.4, 1.1],
        ]) {
          const d = Math.hypot(x - vt.x, z - vt.z);
          if (d > 0.6 && d < gn + 2) {
            gn = d - 2;
            vatNhin = new T.Vector3(x, vt.y + y, z);
          }
        }
    }
    nguoi.goc.rotation.y = gocNguoi;
    nguoi.cap(dt, {
      vx: dvx,
      vz: dvz,
      quay: vongSK > 0 ? 2.6 : xoayToi !== null ? xoayLx.v : 0,
      cao,
      may: may.position,
      gan: ket2 && ket2.pha !== 'chup' && ket2.xa(vt.x, vt.z) < 5 && !trongNha(vt.x, vt.z) ? ket2.dau : vatNhin,
      soi: !!soi || !!gocAnh?.mo || ket2?.pha === 'chup',
      ngoi: dungCho,
      ngoiHuong: ngoiO?.huong,
    });
    if (nb) khungNB(nb, dt, t, ban, by);
    else if (sk) khungSK(sk, dt, t, ban, ml, by);
    else if (vk) khungVK(vk, dt, t, ban, by);
    else {
      // đang ở trong nhà mà chỉnh mặt ngoài: cả khung này vẽ như thể đứng ngoài sân, cuối khung trả lại chỗ đứng
      const ngoNgoai = bay instanceof BayDo && bay.ngoNgoai,
        tangThat = tang;
      choThat.copy(vt);
      if (ngoNgoai) {
        vt.set(0.4, 0, 8);
        tang = 0;
      }
      if (ngoNgoai !== daNgo) {
        daNgo = ngoNgoai;
        if (!ngoNgoai) [vt.x, vt.y, vt.z].forEach((q, i) => camLx[i].dat(q));
      }
      // trong hay ngoài
      nangNguoi.huong.value.copy(huongNang);
      nangNguoi.mau.value.copy(nang.color).lerp(mTam.set('#fff1e2'), 0.4 + 0.4 * trong);
      nangNguoi.sang.value = T.MathUtils.lerp(1, 0.42, uTroi.sao.value);
      const o = trongNha(vt.x, vt.z) ? 1 : 0,
        t2 = trongTiem(vt.x, vt.z);
      trong += ((o || t2 ? 1 : 0) - trong) * Math.min(1, dt * 4.5);
      if (o !== boTruoc) {
        boTruoc = o;
        veTren();
        for (const g of [doNha.goc, phongBo.nhom])
          g.traverse((q) => {
            if (q instanceof T.Mesh) {
              q.userData.cs ??= q.castShadow;
              q.castShadow = !!o && q.userData.cs;
            }
          });
        vuon.traverse((q) => {
          if (q instanceof T.Mesh) {
            q.userData.cs ??= q.castShadow;
            q.castShadow = !o && q.userData.cs;
          }
        });
      }
      // đi sát vách tiệm mà máy quay lọt vào trong thì tạm ẩn tiệm để vẫn thấy người
      tiem.nhom.visible =
        noc ||
        (!o &&
          vt.z > 5 &&
          !(Math.abs(may.position.x - TIEM.x) < 3.1 && may.position.z > 18.1 && may.position.z < 23.7 && may.position.y < 4.6 && !trongTiem(vt.x, vt.z))) ||
        ph0() === 'bancong';
      tiem.cap(t2, Math.sin(yaw), Math.cos(yaw), vt, dt);
      sangTheoCho();
      trangTri.khung(o || leo ? ph0() : '', tang, uTroi.sao.value);
      trangTri.sang(tren, hat, canh, trong);
      tuongAn += ((o ? 0 : 1) - tuongAn) * Math.min(1, dt * 7);
      nha.mai.visible = tuongAn > 0.5;
      nha.hien.visible = tuongAn > 0.5 || vt.z < 1;
      if (o) nha.hien.visible = !!tang;
      const hx = Math.sin(yaw),
        hz = Math.cos(yaw),
        ph = o ? phongTai(vt.x, vt.z, tang)! : null;
      for (const p of moiPhong) che[p.id] = false;
      for (const p of tang ? phongTren : phong3) {
        che[p.id] = false;
        if (ph && p !== ph) {
          const dx = (p.x0 + p.x1 - ph.x0 - ph.x1) / 2,
            dz = (p.z0 + p.z1 - ph.z0 - ph.z1) / 2,
            d = Math.hypot(dx, dz);
          che[p.id] = (dx * hx + dz * hz) / d > 0.45;
        }
      }
      const ngoaiTroi = !o && tuongAn > 0.5;
      nha.tren.visible = !!tang || ngoaiTroi;
      for (const u of nha.tuongTren)
        u.nhom.visible =
          (ngoaiTroi && !u.trong) ||
          (!!tang && !(ph?.id === 'bancong' && u.phong === 'ngu' && u.ra[2] > 0.5 ? hz < -0.12 : u.ra[0] * hx + u.ra[2] * hz > 0.12 || che[u.phong]));
      nha.bep.visible = !tang && (o ? !che.bep : Math.hypot(vt.x + 5.7, vt.z - 1) < 7);
      nha.thang.visible = nha.bep.visible || (!!tang && !che.doc);
      doNha.chan[0].visible = !tang;
      doNha.chan[1].visible = !!tang;
      thay.nhom.visible = !!tang && !che.thay;
      if (thangNoc) thangNoc.visible = !!tang && !che.doc;
      tam7?.hien(!o);
      if (tang) {
        thay.soi(ph?.id === 'thay' && (phoi || muc < 3));
        thay.cap(dt);
      }
      doSong.cap(dt, hatNhac);
      bienNha.nhom.visible = !o && !noc;
      bienNha.cap(tt.nha3.bien);
      cacRem.cap(dt, ph0(), (1 - uTroi.sao.value) * (buoi() === 'mua' ? 0.45 : 1));
      meo.cap(dt, { x: vt.x, z: vt.z, tang, trongNha: !!o && !leo, hien: !!o, nem: nemMeo(meo.tang) });
      for (const u of nha.tuong)
        // ở tầng trên chỉ thấy khung cửa của mặt quay về máy quay; riêng góc đọc còn nhìn xuống bếp qua lòng cầu thang
        u.nhom.visible = !!tang
          ? !u.trong && (!MOI || !!leo || ph?.id === 'doc' || u.ra[0] * hx + u.ra[2] * hz > -0.1)
          : !(!o && u.trong && tuongAn > 0.9) && !(o && (u.ra[0] * hx + u.ra[2] * hz > 0.12 || che[u.phong]));
      cayTo.visible = ph?.id !== 'hoa';
      phongBo.nhom.visible = tang ? false : o ? !che.hoa : Math.hypot(vt.x - 6, vt.z) < 8;
      phongBo.cap(dt, t, false);
      uMua.k.value += ((buoi() === 'mua' && !o ? 1 : 0) - uMua.k.value) * Math.min(1, dt * 2);
      mua.visible = uMua.k.value > 0.02;
      uMua.tam.value.copy(may.position).setY(Math.max(1, may.position.y));
      // bó hoa trong hốc và trên kệ ẩn cùng mảng tường của nó
      for (const g of phongBo.nhom.children) if (g.userData.treo && g.userData.treo !== 'san') g.visible = tuongHoa[g.userData.treo as 'bac' | 'dong'].visible;
      if (ph?.id === 'hoa' && dem % 30 === 0) void napPhongHoa(true).catch(() => {});
      if (canhTu.length && Math.abs(moTuDich - moTu) > 0.002) {
        moTu += (moTuDich - moTu) * Math.min(1, dt * 4);
        for (const c of canhTu) c.rotation.y = -1.2 * moTu;
      }
      doNha.nhom.forEach((g) => {
        g.visible =
          (o ? g.userData.tang === tang : !g.userData.tang) &&
          !(o && che[g.userData.phong]) &&
          // đang phối váy: ghế, đôn đứng giữa máy quay và bục thì cất tạm
          !(phoi && g.userData.phong === 'thay' && (g.position.x - TAM.x) * hx + (g.position.z - TAM.z) * hz > 0.75) &&
          (!g.userData.tuong || g.userData.tuong.nhom.visible) &&
          !(!o && Math.hypot(g.position.x - vt.x, g.position.z - vt.z) > (g.userData.nho ? 4.5 : 8.5));
      });
      nha.canhCua.visible = !!tang || nha.tuong[1].nhom.visible;
      capAm(troi.den);
      thuAm?.cap();
      VoKhach.dangO = phongTai(vt.x, vt.z, tang)?.id ?? '';
      if (MOI && dem % 6 === 2) voKhach.cap(laKhachKem(tt.nha3));
      if (MOI && dem % 6 === 5) {
        voNgu.cap(laNguKem(tt.nha3));
        voNgu.hien('giuong', conCho(tt.nha3, 'giuong'));
        voNgu.hien('ban-trang-diem', conCho(tt.nha3, 'ban-trang-diem'));
      }
      if (MOI && dem % 6 === 1) voBep.cap(laKem(tt.nha3, 'bep'));
      if (MOI && dem % 6 === 3) {
        voDoc.cap(laKem(tt.nha3, 'doc'));
        voDoc.hien('ban-so', conCho(tt.nha3, 'ban-so', 'doc'));
        // lan can của cầu thang bếp nhô lên tầng trên đúng chỗ lan can góc đọc: mỗi tầng chỉ hiện một
        voBep.hien('lan-can', !voDoc.bat || !tang || !!leo);
        if (lanCanCu.visible === voDoc.bat) {
          lanCanCu.visible = !voDoc.bat;
          canCo = true;
        }
      }
      if (MOI && dem % 6 === 4) {
        voTam.cap(laKem(tt.nha3, 'tam'));
        voTam.nhuom(mauTam(tt.nha3));
        for (const q of ['tu-rua', 'guong-tron']) voTam.hien(q, conCho(tt.nha3, q, 'tam'));
      }
      if (MOI && dem % 6 === 2) {
        const kem = laKem(tt.nha3, 'hoa');
        voHoa.cap(kem && phongBo.xong);
        voHoa.hien('cay-la', conCho(tt.nha3, 'cay-la', 'hoa'));
        if (phongBo.datKem(kem && voHoa.bat)) {
          ham.xep(phongBo.nhom);
          xepLai();
          canCo = true;
        }
      }
      if (MOI && dem % 6 === 0) {
        const kem = laKem(tt.nha3, 'thay');
        voThay.cap(kem);
        voThay.hien('ban-trang-diem', conCho(tt.nha3, 'ban-trang-diem', 'thay'));
        if (thay.datKem(kem && voThay.bat)) {
          bongThay();
          raiThay();
          xepLai();
          canCo = true;
        }
        // gương soi được cả đồ và vỏ phòng: đánh dấu những gì vừa thêm
        if (ph?.id === 'thay' && dem % 30 === 0) {
          const dau = (g: T.Object3D) => {
            if (!g.layers.isEnabled(LOP_GUONG)) vaoGuong(g);
          };
          thay.nhom.children.forEach(dau);
          doNha.nhom.forEach((g) => g.userData.phong === 'thay' && dau(g));
          for (const u of [...nha.tuongTren.filter((q) => q.phong === 'thay').map((q) => q.nhom), nha.san.thay])
            for (const c of u.children) if (c.name === 'vo-khach') dau(c);
        }
      }
      const gc = !noc && Math.hypot(vt.x - CUA.x, vt.z - RZ) < 1.9 ? 1 : 0;
      moCua += (gc - moCua) * Math.min(1, dt * 5);
      nha.canhCua.rotation.y = moCua * 1.75;
      if (nhaMoi) {
        const gan = !o && !noc && (moCua > 0.02 || Math.hypot(vt.x - CUA.x, vt.z - RZ) < (kinhMo ? 3 : 2.6));
        kinhMo = gan;
        const hien = !!o || gan || nhaMoi.hong;
        nha.goc.visible = hien;
        doNha.goc.visible = hien;
        if (!hien) {
          nha.tren.visible = false;
          phongBo.nhom.visible = false;
          thay.nhom.visible = false;
        }
        nha.canhCua.visible = false;
        nhaMoi.cap({
          ngoai: !o,
          kinh: !gan,
          tang,
          tuong: (ma) => theoMa.get(ma)?.visible ?? true,
          truoc: nha.tuong[1].nhom.visible,
          mo: moCua,
          toi: T.MathUtils.clamp((troi.den - 0.1) / 0.9, 0, 1),
          dem,
        });
        mepNoc = !noc || may.position.z < (mepNoc ? 3.1 : 2.8);
        nhaMoi.mepNam(mepNoc);
      }
      kinhTiem.emissiveIntensity = T.MathUtils.clamp((troi.den - 0.3) * 0.9, 0, 0.8);
      if (dem % 15 === 0 || dem < 4)
        quang.dat(
          noc
            ? DEN_NOC.map(([x, y, z]) => ({ x, y, z, r: 0.3, mau: '#ffc277', k: 0.7 }))
            : tang
              ? [...(ph?.id === 'thay' || !che.thay ? thay.quang() : []), ...doNha.quang(), ...trangTri.quang()].slice(0, 90)
              : [
                  ...(o || Math.hypot(vt.x, vt.z) < 11 ? doNha.quang() : []),
                  ...trangTri.quang(),
                  ...(o
                    ? []
                    : [
                        ...kn.quang(troi.den),
                        ...luong.quang(),
                        ...[...denVuon3, ...tiem.den].map(([x, z, y]) => ({ x, y, z, r: 0.95, mau: trangTri.quangVuon, k: 0.62 })),
                      ]),
                  ...(o || MOI
                    ? []
                    : [
                        [CUA.x - 0.82, 1.7, RZ + DAY + 0.15],
                        [CUA.x + 0.82, 1.7, RZ + DAY + 0.15],
                      ].map(([x, y, z]) => ({ x, y: SAN + y, z, r: 0.6, mau: '#ffbe70', k: 0.6 }))),
                ],
        );
      quang.luc.value += (T.MathUtils.clamp(troi.den * 0.62 - 0.1, ph?.id === 'thay' ? 0.5 : 0.06, 1) - quang.luc.value) * Math.min(1, dt * 2);
      kinhVang.visible = !o && !MOI;
      (kinhVang.material as T.MeshBasicMaterial).opacity = T.MathUtils.clamp((troi.den - 0.6) * 0.42, 0, 0.46);
      {
        // đèn nào gần nhất thì xét lại bốn khung một lần, hoặc ngay khi đổi chỗ
        const oDen = noc ? 'noc' : (ph?.id ?? (t2 ? 'tiem' : 'vuon'));
        if (dem % 4 === 0 || oDen !== dsDenO)
          dsDen = noc
            ? [
                { p: new T.Vector3(0.3, 7.75, 1.7), mau: '#ffc070', luc: 6 * Math.max(0, troi.den - 0.3), xa: 7 },
                { p: new T.Vector3(-5.05, 7.6, 1.5), mau: '#ffc070', luc: 3 * Math.max(0, troi.den - 0.3), xa: 4 },
              ]
            : tang
              ? [...(ph?.id === 'thay' ? thay.den() : []), ...(tam7 && ph?.id === 'tam' ? tam7.den : []), ...trangTri.den(ph?.id ?? ''), ...doNha.den(1)].sort(
                  (a, b) => a.p.distanceToSquared(vt) - b.p.distanceToSquared(vt),
                )
              : [
                  ...(o || Math.hypot(vt.x, vt.z) < 9 ? doNha.den() : []),
                  ...trangTri.den(ph?.id ?? ''),
                  ...(ph?.id === 'bep' ? [{ p: new T.Vector3(-4.86, 1.95, 0.52), mau: '#ffd9a4', luc: 3.4, xa: 5 }] : []),
                  ...(ph?.id === 'hoa' ? [{ p: new T.Vector3(5.94, 2.2, 0.75), mau: '#ffe0b4', luc: 3, xa: 6 }] : []),
                  ...(o
                    ? []
                    : [...denSan, ...tiem.den].map(([x, z, y]) => ({
                        p: new T.Vector3(x, y, z),
                        mau: '#ffc070',
                        luc: (y < 1 ? 1.1 : 5.5) * Math.max(0, troi.den - 0.5) + (t2 ? 2.2 : 0),
                        xa: 7,
                      }))),
                ].sort((a, b) => a.p.distanceToSquared(vt) - b.p.distanceToSquared(vt));
        dsDenO = oDen;
        den.forEach((l, i) => {
          const q = dsDen[i];
          const m = q
            ? q.luc *
              (o ? trangTri.heSo : 1) *
              (q.mau === '#ff9d55'
                ? (0.85 + 0.15 * Math.sin(t * 9) * Math.sin(t * 5.3)) * (0.5 + troi.den)
                : q.deu
                  ? 1 + 1.3 * uTroi.sao.value
                  : q.mau === '#ffc070'
                    ? 1
                    : troi.den)
            : 0;
          if (q && l.position.distanceToSquared(q.p) > 0.01 && l.intensity > 0.05) l.intensity += (0 - l.intensity) * Math.min(1, dt * 12);
          else if (q) {
            l.position.copy(q.p);
            l.color.set(trangTri.mau(q.mau));
            l.distance = q.xa;
            l.intensity += (m - l.intensity) * Math.min(1, dt * 8);
          } else l.intensity *= 0.9;
        });
      }
      // camera
      tuXoay += ((!o && ml > 0.1 && !dangXoay() ? -mx * T.MathUtils.smoothstep(Math.abs(mx), 0.15, 0.6) * 0.34 : 0) - tuXoay) * dan(3, dt);
      yaw += tuXoay * dt;
      yawDich = yaw;
      void yawDich;
      const bd = bay instanceof BayDo ? bay : null,
        pb = bd && !bd.ngoai && !bd.ngoNgoai ? (phongTai(vt.x, vt.z, tang) ?? phong3[0]) : null;
      trangTri.anDen = !!bd && bd.nhin !== 'tran';
      if (bd) for (let i = 0; i < 4; i++) nhinBay[i] += (bd.gocNhin()[i] - nhinBay[i]) * Math.min(1, dt * 5);
      else nhinBay.splice(0, 4, 0.92, 1.14, 0, 1.5);
      if (bd && !pb) dichBay.set(...(noc ? ([vt.x, vt.y, vt.z] as const) : bd.nhin === 'nha' ? ([0, 1.9, 1] as const) : ([0.3, 0.2, 9.6] as const)));
      if (bay instanceof ChamVuon) tamBay.set(...bay.khu);
      bayK += ((bay ? 1 : 0) - bayK) * Math.min(1, dt * 5);
      soiK += ((soi ? 1 : 0) - soiK) * Math.min(1, dt * 5);
      if (pb) dichBay.set((pb.x0 + pb.x1) / 2, tang ? SAN2 : SAN, (pb.z0 + pb.z1) / 2 + 0.2);
      if (bd) {
        if (bayK < 0.1) tamBay.copy(dichBay);
        else tamBay.lerp(dichBay, Math.min(1, dt * 6));
      }
      if (dem < 2) {
        camLx[0].dat(vt.x);
        camLx[1].dat(vt.y);
        camLx[2].dat(vt.z);
      }
      tam.set(camLx[0].toi(vt.x, dt), camLx[1].toi(vt.y, dt), camLx[2].toi(vt.z, dt));
      nocK += ((noc ? 1 : 0) - nocK) * dan(2.4, dt);
      const D = (T.MathUtils.lerp(5.6, 6.3, trong) - 1.1 * nocK) * xa,
        P = kep(pitch + (phuP += ((ph?.id === 'bancong' ? -0.24 : 0.2) - phuP) * dan(2.4, dt)) * trong - 0.22 * nocK, 0.06, noc ? 0.3 : 1.2),
        cy = tam.y + T.MathUtils.lerp(0.92, 0.76, trong);
      let gan = D;
      if (!o) {
        const cham2 = (q: number) => chanMay(tam.x + Math.sin(yaw) * Math.cos(P) * q, cy + Math.sin(P) * q, tam.z + Math.cos(yaw) * Math.cos(P) * q);
        for (let i = 4; i <= 24; i++) {
          const q = (D * i) / 24;
          if (cham2(q)) {
            let a = (D * (i - 1)) / 24,
              b = q;
            for (let j = 0; j < 5; j++) {
              const g = (a + b) / 2;
              if (cham2(g)) b = g;
              else a = g;
            }
            gan = Math.max(1.5, b - 0.3);
            break;
          }
        }
      }
      xaThat += (gan - xaThat) * Math.min(1, dt * (gan < xaThat ? 6 : 1.8));
      const DD = xaThat;
      may.position.set(tam.x + Math.sin(yaw) * Math.cos(P) * DD, cy + Math.sin(P) * DD, tam.z + Math.cos(yaw) * Math.cos(P) * DD);
      const dat2 = caoDat(may.position.x, may.position.z) + 0.25;
      if (may.position.y < dat2) may.position.y = dat2;
      nhin.set(tam.x, cy, tam.z);
      canKN.k += ((canKN.mo ? 1 : 0) - canKN.k) * dan(2.6, dt);
      if (canKN.k > 0.002) {
        const e = T.MathUtils.smootherstep(canKN.k, 0, 1),
          q2 = canKN,
          q = canKN.vat,
          r = 3.1,
          y = Math.max(vt.y + 0.72, (vt.y + 1 + q.y) / 2);
        p3.set((vt.x + q.x) / 2 + hx * r, y + q2.cao, (vt.z + q.z) / 2 + hz * r);
        may.position.lerp(p3, e);
        nhin.lerp(p3.set((vt.x + q.x) / 2, y, (vt.z + q.z) / 2), e);
      }
      if (bayK > 0.002) {
        const [q, eK, dY, lui] = nhinBay,
          e = xaBay * xa * eK;
        p3.set(tamBay.x + hx * Math.cos(q) * e, tamBay.y + Math.sin(q) * e, tamBay.z + hz * Math.cos(q) * e);
        may.position.lerp(p3, bayK);
        nhin.lerp(p3.set(tamBay.x + hx * lui, tamBay.y + dY, tamBay.z + hz * lui), bayK);
      }
      ngamKK += ((ngam ? 1 : 0) - ngamKK) * dan(ngam ? 4 : 2.6, dt);
      if (ngamKK > 0.001) {
        const e = T.MathUtils.smootherstep(ngamKK, 0, 1),
          c = nguoi.goc.position,
          day2 = kep(pitch - 0.3, -0.05, 0.5),
          r = GAN[0] * kep(xa, 0.7, 1.3);
        p3.set(c.x + hx * Math.cos(day2) * r, c.y + GAN[1] + Math.sin(day2) * r, c.z + hz * Math.cos(day2) * r);
        may.position.lerp(p3, e);
        nhin.lerp(p3.set(c.x, c.y + GAN[1] - GAN[2], c.z), e);
      }
      ngamK += ((phongBo.ngam >= 0 ? 1 : 0) - ngamK) * Math.min(1, dt * 4.5);
      if (phongBo.ngam >= 0) ngamTam.lerp(phongBo.tam, ngamK < 0.05 ? 1 : Math.min(1, dt * 5));
      nguoi.goc.visible = ngamK < 0.4;
      phoiK += ((phoi ? 1 : 0) - phoiK) * dan(3.2, dt);
      if (phoiK > 0.002) {
        const e = T.MathUtils.smootherstep(phoiK, 0, 1),
          r = 3.45 * kep(xa, 0.7, 1.2);
        may.position.lerp(p3.set(thay.tam.x + hx * r, thay.tam.y + 0.3, thay.tam.z + hz * r), e);
        nhin.lerp(p3.set(thay.tam.x, thay.tam.y - 0.56, thay.tam.z), e);
      }
      datBoTay();
      if (ngamK <= 0.002) coMayNgam = false;
      else {
        const q = phongBo.mayNgam();
        if (q) {
          mayNgam.lerp(p3.set(...q.may), coMayNgam ? Math.min(1, dt * 5) : 1);
          nhinNgam.lerp(p3.set(q.nhin[0], q.nhin[1] - 0.07, q.nhin[2]), coMayNgam ? Math.min(1, dt * 5) : 1);
          coMayNgam = true;
        }
        if (coMayNgam) {
          may.position.lerp(mayNgam, ngamK);
          nhin.lerp(nhinNgam, ngamK);
        } else {
          may.position.lerp(p3.set(ngamTam.x + hx * 0.1, ngamTam.y + 0.26, ngamTam.z + 1.62), ngamK);
          nhin.lerp(p3.set(ngamTam.x, ngamTam.y - 0.12, ngamTam.z), ngamK);
        }
      }
      if (soiK > 0.002) {
        const g = SOI[soi ?? 'than'],
          c = nguoi.goc.position;
        for (let i = 0; i < 3; i++) soiHien[i] += (g[i] - soiHien[i]) * Math.min(1, dt * 5);
        const e = soiHien[0];
        p3.set(c.x + hx * e, c.y + soiHien[1] + 0.08, c.z + hz * e);
        may.position.lerp(p3, soiK);
        nhin.lerp(p3.set(c.x, c.y + soiHien[1] - soiHien[2] * 0.62, c.z), soiK);
      }
      may.lookAt(nhin);
      man2.visible = soiK > 0.02;
      if (man2.visible) {
        const c = nguoi.goc.position;
        man2.material.uniforms.k.value = soiK;
        man2.material.uniforms.san.value = soiHien[1];
        man2.position.set(c.x - hx * 0.62, c.y + soiHien[1], c.z - hz * 0.62);
        man2.rotation.y = yaw;
        denNguoi.position.set(c.x + hx * 2.4 - hz * 1.5, c.y + 2.6, c.z + hz * 2.4 + hx * -1.5 * -1);
        denNguoi.target.position.set(c.x, c.y + 0.8, c.z);
        denNguoi.intensity = soiK * 1.15;
      } else {
        const c = nguoi.goc.position;
        denNguoi.position.set(c.x + hx, c.y + 2.2, c.z + hz);
        denNguoi.target.position.copy(c);
        denNguoi.intensity = 0;
      }
      if (gocAnh) {
        gocAnh.cap(dt, may, nhin);
        may.lookAt(nhin);
        if (gocAnh.het) gocAnh = null;
      }
      if (ket2?.pha === 'chup') ket2.datMay(may, nhin);
      if (xem && xem.length >= 6) {
        may.position.set(xem[0], xem[1], xem[2]);
        may.lookAt(xem[3], xem[4], xem[5]);
        if (xem[6]) {
          may.fov = xem[6];
          may.updateProjectionMatrix();
        }
      }
      // bóng nắng bám theo
      const R = T.MathUtils.lerp(9.5, 5.2, trong);
      sc.left = sc.bottom = -R;
      sc.right = sc.top = R;
      sc.updateProjectionMatrix();
      const tx = tam.x - hx * 2.2 * (1 - trong),
        tz = tam.z - hz * 2.2 * (1 - trong);
      {
        const e = (R * 2) / nang.shadow.mapSize.x;
        bz.copy(huongNang);
        bx.set(0, 1, 0).cross(bz).normalize();
        by.copy(bz).cross(bx);
        p3.set(tx, noc ? SAN3 : tang ? SAN2 : 0, tz);
        const a = p3.dot(bx),
          b = p3.dot(by);
        nang.target.position
          .copy(p3)
          .addScaledVector(bx, Math.round(a / e) * e - a)
          .addScaledVector(by, Math.round(b / e) * e - b);
      }
      nang.position.copy(huongNang).multiplyScalar(24).add(nang.target.position);
      hat.target.position.copy(nang.target.position);
      hat.position.set(tx + hx * 6 + 3, 7 + (noc ? SAN3 : tang ? SAN2 : 0), tz + hz * 6);
      vom.position.copy(may.position);
      roi.forEach((c, i) => {
        c.y -= dt * 0.32;
        c.x += dt * (0.18 + 0.22 * Math.sin(t * 0.9 + c.p));
        c.z += dt * 0.15 * Math.cos(t * 0.7 + c.p);
        if (c.y < 0.02) {
          if (c.y > -1.2) {
            c.y = Math.max(c.y, -1.2);
          } else {
            c.x = CAY_HOA[0] + (Math.random() - 0.5) * 3.6;
            c.z = CAY_HOA[1] + (Math.random() - 0.5) * 3.6;
            c.y = 2.2 + Math.random() * 1.6;
          }
        }
        const ye = Math.max(0.02, c.y);
        eu.set(c.y > 0.02 ? t * 1.6 + c.p : -N, c.p, c.y > 0.02 ? t * 1.1 : 0);
        canhHoa.setMatrixAt(i, m4.compose(p3.set(c.x, ye, c.z), qt.setFromEuler(eu), mot));
      });
      canhHoa.instanceMatrix.needsUpdate = true;
      vt.copy(choThat);
      tang = tangThat;
      // nút gần món đồ
      if (dem % 20 === 7) {
        bayBoTD();
        if (!ban) kn.dat();
        veChip();
        const co = kn.xong >= 2;
        if (co !== !!vatKN.length) {
          vatKN.splice(0, 9, ...(co ? [{ x: CAY_THONG.x, z: CAY_THONG.z, w: 0, d: 0, a: 0, r: 0.34 }] : []));
          xepLai();
        }
      }
      domDom.cap(dt, t, { toi: troi.den, ngoai: !o || noc, mua: buoi() === 'mua', cao: ve.domElement.height });
      capKet(dt, !!o);
      kn.cap(dt, t, { x: vt.x, z: vt.z, tang: noc ? 2 : tang, trong: !!o, toi: T.MathUtils.clamp(troi.den, 0, 1), may: may.position });
      if (dem % 6 === 0) {
        const pn = ph0(),
          ganMeo =
            !ban && !ngoiO && !leo && meo.goc.visible && Math.hypot(meo.p.x - vt.x, meo.p.z - vt.z) < 0.95
              ? [{ hinh: 'tim', ten: 'Vuốt ve mèo', viec: vuotMeo }]
              : [],
          phu =
            ban || ngoiO || leo
              ? []
              : noc
                ? [{ hinh: 'nha', ten: 'Xuống nhà', viec: () => sangNoc(false) }]
                : pn === 'thay'
                  ? viecThay()
                  : pn === 'bancong'
                    ? [
                        {
                          hinh: 'nha',
                          ten: Math.cos(yaw) > 0 ? 'Ngắm núi' : 'Quay vào',
                          viec: () => {
                            const ra = Math.cos(yaw) > 0;
                            dich = null;
                            loTrinh = [];
                            quayYaw = Math.round((yaw - (ra ? 2.66 : 0)) / 6.2832) * 6.2832 + (ra ? 2.66 : 0);
                            xoayToi = ra ? 0 : Math.PI;
                            if (ra) {
                              xoayToi = 0;
                              pitch = 0.16;
                            }
                            nutDang = '';
                          },
                        },
                      ]
                    : pn === 'bep' && Math.hypot(vt.x - xChan, vt.z - zT) < 1.7
                      ? [{ hinh: 'nha', ten: 'Lên tầng trên', viec: () => sangTang(1) }]
                      : pn === 'doc' && Math.hypot(vt.x - xDau, vt.z - zT) < 1.7
                        ? [
                            { hinh: 'nha', ten: 'Xuống tầng dưới', viec: () => sangTang(0) },
                            ...(MOI ? [{ hinh: 'nha', ten: 'Lên sân thượng', viec: () => sangNoc(true) }] : []),
                          ]
                        : pn === 'doc' && MOI
                          ? [{ hinh: 'nha', ten: 'Lên sân thượng', viec: () => sangNoc(true) }]
                          : [],
          g =
            ban || leo || pn === 'thay'
              ? null
              : ngoiO
                ? {
                    hinh: 'nha',
                    ten: 'Đứng dậy',
                    viec: () => {
                      dungDay();
                    },
                  }
                : ((!noc && phongTai(vt.x, vt.z, tang)?.id === 'hoa' && phongBo.gan(vt.x, vt.z) >= 0
                    ? { hinh: 'hoa', ten: 'Ngắm bó hoa', viec: () => xemBo(phongBo.gan(vt.x, vt.z)) }
                    : null) ??
                  viecMonGan() ??
                  (noc && Math.hypot(vt.x - 0.3, vt.z - 1) < 1.9 && ngoiDuoc()
                    ? {
                        hinh: 'tim',
                        ten: 'Ngồi ngắm trời',
                        viec: () => {
                          const x = kep(vt.x, -0.65, 1.25);
                          tia.set(new T.Vector3(x, 7, 0.72), new T.Vector3(0, -1, 0));
                          const q = nhaMoi && tia.intersectObject(nhaMoi.nha, true)[0];
                          ngoiVao(-2, x, q ? q.point.y : SAN3 + 0.42, 0.72, 0, 3);
                          amThanh.phat('dat');
                        },
                      }
                    : null) ??
                  (!o && !noc && Math.hypot(vt.x - XICH.x, vt.z - XICH.z) < 1.7 && XICH.ghe && ngoiDuoc()
                    ? {
                        hinh: 'tim',
                        ten: 'Ngồi xích đu',
                        viec: () => {
                          ngoiVao(-1, XICH.x + (vt.x < XICH.x ? -0.3 : 0.3), cao(XICH.x, XICH.z) + 0.52, XICH.z + 0.02, 0, 3);
                          amThanh.phat('dat');
                        },
                      }
                    : null) ??
                  (!o && !noc && !tang && gheGan() && ngoiDuoc()
                    ? {
                        hinh: 'sofa',
                        ten: 'Ngồi nghỉ',
                        viec: () => {
                          const q = gheGan();
                          if (!q) return;
                          ngoiVao(-3, q[0], cao(q[0], q[1]) + q[3], q[1], q[2], 3);
                          amThanh.phat('dat');
                        },
                      }
                    : null) ??
                  (!o && !noc && !tang && Math.hypot(vt.x - BIEN_BEN.x, vt.z - BIEN_BEN.z) < 1.8
                    ? { hinh: 'thuyen', ten: 'Ra bến thuyền', viec: () => void sangNB(true) }
                    : null) ??
                  (!o && !noc && !tang && Math.hypot(vt.x - CUA_KIN.x - 0.6, vt.z - CUA_KIN.z) < 1.5
                    ? { hinh: 'hoa', ten: 'Mở cửa nhỏ', viec: () => void sangVK(true) }
                    : null) ??
                  (!o && !noc && tiem.ganXo(vt.x, vt.z)
                    ? {
                        hinh: 'hoa',
                        ten: 'Ngửi hoa',
                        viec: () => {
                          const b = tiem.ganXo(vt.x, vt.z);
                          if (!b) return;
                          nguoi.cuoi(2.8);
                          amThanh.phat('no');
                          bao(`Xô ${b.ten} thơm dịu`);
                        },
                      }
                    : null) ??
                  (!noc && !trongNha(vt.x, vt.z) && canhLuong(vt.x, vt.z, 1.1) ? { hinh: 'gieo', ten: 'Chăm luống hoa', viec: moVuon } : null));
        const dsN = [...(ban || leo ? [] : viecKN()), ...(g ? [g] : []), ...ganMeo, ...phu, ...(ban || leo ? [] : viecRem())].slice(0, 3);
        hienNut(dsN);
      }
      ganXa.cap(vt.x, vt.z, !!o, dem < 2);
      gop.cap(dem, vt.x, vt.y, vt.z, !!bay || !!phoi || phongBo.ngam >= 0);
      bongNguoi.cap(dem, !!soi || ngamKK > 0.05 || !!gocAnh?.mo);
      gocAnh?.chup((m) => loc.theoMay(m, vt.x, vt.z, !!o));
      ket2?.chup(dt, (m) => loc.theoMay(m, vt.x, vt.z, !!o));
      loc.cap(may, vt.x, vt.z, !!o);
      for (const l of laNoc) l.m.geometry = noc ? l.gan : l.xa;
      nang.shadow.needsUpdate = true;
      ve.render(canh, may);
    }
    if (tang && !maGocAnh && dem > 90) void napGocAnh().catch(() => {});
    if (dem % 3 === 0 && hangKhay.length && !nen.con) mayChup.am(hangKhay.shift()!);
    mayChup.lam();
    ranh = ng.size || ml || dich || ban || leo ? 0 : ranh + dt;
    if (ranh > 0.8) doiBong();
    dem++;
    // máy vẽ không kịp thì hạ nét từng nấc; hạ hai nấc mà nhịp vẫn đứng yên thì máy đang tự giữ nhịp thấp, trả lại nét
    if (dem % 45 === 0 && dem > 120 && !dong2 && !xem && CAM && !document.hidden && !thamSo.has('muc')) {
      if (nen.con) bacNet.cho(1.6);
      const m = bacNet.xet(nhipDo.so(), muc, 0.75, ranh > 0.8 && !sk && !vk && !nb);
      if (m !== null) datMuc(m);
    }
    if (oSo && dem % 30 === 0) {
      const q = nhipDo.so();
      const k = nhipDo.khung10();
      oSo.textContent = `Trung bình ${q.fps} hình/giây, màn ${q.ky} Hz\n${k.lan ? `10 giây qua khựng ${k.lan} lần\nlâu nhất ${Math.round(k.ms)} ms, game tính ${Math.round(k.tinh)} ms` : '10 giây qua không khựng'}\nGame tính ${Math.round(tinhTruoc)} ms mỗi khung, nét ${diem.toFixed(2)}, mức ${muc}\n${ve.info.render.calls} lượt, ${Math.round(ve.info.render.triangles / 1000)} nghìn\nchỗ ${vt.x.toFixed(1)}, ${vt.z.toFixed(1)}${tang ? ' trên' : ''}`;
    }
    tinhTruoc = performance.now() - batTinh;
    if (!dong2 || dem < 4) requestAnimationFrame(khung);
    // đã đọc thư mà chưa gặp nhau ở cổng (đóng game giữa chừng): người ấy vẫn đợi
    if (dem === 40 && kn.docThu && !tt.kyNiem.includes(201) && !xem && !sk && !vk && !nb) void raKet(false);
    if (dem === 3) {
      man.style.transition = 'opacity .9s, visibility 0s .9s';
      man.style.opacity = '0';
      man.style.visibility = 'hidden';
      man.style.pointerEvents = 'none';
      Object.assign(goc.dataset, { luotVe: ve.info.render.calls, tamGiac: ve.info.render.triangles });
      if (!tt.cai.goiY.includes('di3d') && !xem && !choBi) {
        tt.cai.goiY.push('di3d');
        ghi();
        if (!nguoi.loiMat) bao('Rê ngón ở nửa dưới màn hình để đi, rê ở nửa trên để ngắm quanh', 6000);
      }
    }
  };
  requestAnimationFrame(khung);
  addEventListener('pagehide', () => luu(tt));
  addEventListener('contextmenu', (e) => e.preventDefault());
  if (thamSo.has('dem-luoi')) {
    const d: Record<string, number> = {};
    canh.traverse((o) => {
      if (o instanceof T.Mesh) {
        let p: T.Object3D | null = o;
        const ten: string[] = [];
        while (p && p !== canh) {
          if (p.name) ten.unshift(p.name);
          p = p.parent;
        }
        const g = o.geometry as T.BufferGeometry,
          n = ((g.index ? g.index.count : g.getAttribute('position').count) / 3) * (o instanceof T.InstancedMesh ? o.count : 1);
        const k = ten.join('/') || 'khac';
        d[k] = (d[k] ?? 0) + n;
      }
    });
    console.warn(
      JSON.stringify(
        Object.entries(d)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 34)
          .map(([a, b]) => a + ':' + Math.round(b / 1000) + 'k'),
      ),
    );
  }
  // Lần đầu mở game: câu mật khẩu (nếu đã có gói riêng), rồi phong bì.
  if (choBi)
    void (async () => {
      const vo = await napVo();
      if (vo) await moLai();
      const bi = () => {
        const p = phongBiVe(() => {
          tt.daMoThu = true;
          ghi();
          choBi = false;
          if (!tt.cai.goiY.includes('di3d')) {
            tt.cai.goiY.push('di3d');
            ghi();
            setTimeout(() => bao('Rê ngón ở nửa dưới màn hình để đi, rê ở nửa trên để ngắm quanh', 6000), 900);
            setTimeout(() => bao(kn.goiY(kn.xong), 6000), 8200);
          }
        }, goiRieng()?.nguoiNhan);
        lopPhu.replaceChildren(p);
      };
      if (vo && !goiRieng()) lopPhu.replaceChildren(hoiCau(vo.goiY, bi));
      else bi();
    })();
  else void napVo().then((g) => (g ? moLai() : null));
  void LUONG;
  void CAO;
  void tron;
}
void batDau().catch((e) => {
  console.error(e);
  const m = document.querySelector('.man-che');
  if (m) m.textContent = 'Có lỗi khi mở cảnh: ' + String(e?.message ?? e).slice(0, 140);
});
