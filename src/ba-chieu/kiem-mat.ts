// Trang kiểm phần vẽ mặt, mở bằng ?kiem-mat. Không cần WebGL: vẽ mặt ra khung thường và ghi rõ lớp nào hỏng.
import { h } from '../giao-dien/chung';
import type { NguoiMoi } from './nguoi-glb';

export async function kiemMat(goc: HTMLElement, nap: Promise<NguoiMoi>) {
  const dong: string[] = [];
  const doc = (c: HTMLCanvasElement) => {
    try {
      c.getContext('2d')!.getImageData(0, 0, 1, 1);
      return 'đọc được';
    } catch (e) {
      return 'bị khoá (' + (e as Error).name + ')';
    }
  };
  for (const [ten, cors] of [
    ['ảnh rời, cách cũ', false],
    ['ảnh rời, có xin phép', true],
  ] as const) {
    const i = new Image();
    if (cors) i.crossOrigin = 'anonymous';
    const ok = await new Promise<boolean>((x) => {
      i.onload = () => x(true);
      i.onerror = () => x(false);
      i.src = import.meta.env.BASE_URL + 'bieu-tuong-180.png?' + (cors ? 'b' : 'a');
    });
    const c = document.createElement('canvas');
    c.width = c.height = 8;
    if (ok) c.getContext('2d')!.drawImage(i, 0, 0, 8, 8);
    dong.push(`${ten}: ${ok ? doc(c) : 'không tải được'}`);
  }
  let c: HTMLCanvasElement | null = null;
  try {
    const n = await nap;
    c = n.khungMat();
    dong.push('mặt trong game: ' + (n.loiMat || 'đủ lớp, ' + doc(c)));
  } catch (e) {
    dong.push('mặt trong game: ' + (e as Error).message);
  }
  if (c) {
    c.style.cssText = 'width:300px;height:300px;border-radius:18px';
  }
  goc.replaceChildren(
    h(
      'div',
      { style: 'padding:24px;display:grid;gap:10px;font-size:15px' },
      h('b', {}, 'Kiểm phần vẽ mặt'),
      ...dong.map((d) => h('span', {}, d)),
      ...(c ? [c] : []),
      h('small', {}, navigator.userAgent),
    ),
  );
}

/** Xem riêng tấm phối váy, mở bằng ?kiem-khay: không cần WebGL. */
export async function kiemKhay(goc: HTMLElement) {
  const { moPhoiVay } = await import('./phong-thay-do'),
    { cuoiMacDinh } = await import('../luu');
  const b = cuoiMacDinh();
  let mac = false;
  const hinh = () => {
    const c = document.createElement('canvas');
    c.width = c.height = 176;
    const g = c.getContext('2d')!;
    g.fillStyle = '#f3d6cd';
    g.beginPath();
    g.moveTo(88, 20);
    g.lineTo(150, 160);
    g.lineTo(26, 160);
    g.fill();
    return c;
  };
  const kk = new URLSearchParams(location.search);
  if (/^(bay|trang-tri)$/.test(kk.get('kiem-khay') ?? '')) {
    const T = await import('three'),
      { BayDo } = await import('./bay'),
      { nha3MacDinh, timDo3, theoKieu } = await import('../du-lieu/nha-3d'),
      nha3 = nha3MacDinh(),
      giuong = nha3.mon.find((m) => m.id === 'giuong')!;
    const doNha = {
      nhom: new Map([[giuong.i, new T.Group()]]),
      loai: (m: { id: string; kieu?: number }) => {
        const l = timDo3.get(m.id);
        return l && theoKieu(l, m.kieu);
      },
      tim: (i: number) => nha3.mon.find((m) => m.i === i),
      capNhat() {},
      xep() {},
      vat: [],
      vatTren: [],
    };
    // ?kiem-khay=trang-tri&the=phong|noi-that|do-nho|ngoai|bo&phan=...&san (đứng ngoài sân) &mon=giuong (chọn sẵn một món)
    const { oKieuNha } = await import('./kieu-nha'),
      p = kk.get('phong') ?? 'ngu',
      ngoai = kk.has('san');
    let kieu = 'moi';
    const nen = h(
        'div',
        { style: 'position:absolute;inset:0 0 42% 0;display:grid;place-items:center;background:#f7e6d2;color:#9a7566;font:500 15px Mali' },
        'Phòng hiện ở đây, khay không cao quá nét này',
      ),
      b2 = new BayDo({
        tt: () => ({ nha3 }),
        doNha,
        tuong: [],
        phong: () => (ngoai ? 'ngoai' : p),
        ngoai,
        san: 0,
        tang: /^(ngu|thay|doc)$/.test(p) ? 1 : 0,
        maMoi: () => 9,
        daDoi() {},
        veVo() {},
        dong() {},
        bao() {},
        chup: hinh,
        remCua: (q: string) => (q === 'thay' ? [] : [q + '-bac']),
        kieuNha: ngoai ? (ve: () => void) => oKieuNha({ dang: () => kieu, chon: (id) => (kieu = id) }, ve) : undefined,
      } as unknown as ConstructorParameters<typeof BayDo>[0]);
    goc.replaceChildren(nen, b2.goc);
    if (kk.get('kiem-khay') === 'bay' || kk.has('mon')) b2.chonMon(nha3.mon.find((m) => m.id === kk.get('mon'))?.i ?? giuong.i);
    else if (kk.has('the'))
      b2.moPhan(
        kk.get('the') as Parameters<typeof b2.moPhan>[0],
        kk.get('phan') ?? (kk.get('the') === 'phong' ? 'tuong' : kk.get('the') === 'bo' ? 'phong' : kk.get('the') === 'ngoai' ? 'tuong-ngoai' : 'co'),
      );
    return;
  }
  const k = new URLSearchParams(location.search).get('kiem-khay');
  if (k && /^kn-/.test(k)) {
    const { dongHat, KyNiem, hoiCau } = await import('./ky-niem'),
      { phongBiVe: phongBi } = await import('./giay-hoa'),
      { moi } = await import('../luu'),
      T = await import('three'),
      t = moi(),
      n = Number(new URLSearchParams(location.search).get('n') ?? 3);
    for (let i = 0; i < n; i++) t.kyNiem.push(100 + i);
    const q = new KyNiem({ tt: () => t, canh: new T.Scene(), nhomMon: () => undefined, moi: true, cao: () => 0, hien: 0, sanNoc: 6 }),
      z = () => {},
      { moTam } = await import('../giao-dien/tam');
    goc.replaceChildren(
      k === 'kn-the'
        ? moTam(
            q.the(
              0,
              true,
              z,
              dongHat(
                'Sao đêm',
                hinh(),
              ),
            ),
            true,
            z,
          )
        : k === 'kn-hop'
          ? moTam(q.hop({ dong: z, xem: z, thu: z }), false, z)
          : k === 'kn-thu'
            ? q.thu(z)
            : k === 'kn-cau'
              ? hoiCau('', z)
              : phongBi(z),
    );
    return;
  }
  if (k === 'vuon') {
    const { ChamVuon, LuongHoa } = await import('./gieo'),
      { moi } = await import('../luu'),
      t = moi(),
      n = { tt: () => t, mua: () => false, maMoi: () => 9, daDoi() {}, bao() {} };
    t.kyNiem.push(100, 101, 102);
    goc.replaceChildren(
      new ChamVuon({ ...n, luong: new LuongHoa(n), dong() {}, tuoi() {}, chup: hinh } as unknown as ConstructorParameters<typeof ChamVuon>[0]).goc,
    );
    return;
  }
  if (k === 'tu' || k === 'guong') {
    const { moTuDo3, moTrangDiem3 } = await import('./guong'),
      { moi } = await import('../luu'),
      t = moi();
    const noi = { tt: () => t, daDoi() {}, dong() {}, bao() {}, soi() {}, mac() {}, veMat() {}, chup: hinh, chupBo: hinh, cho: () => null, bayBo() {} };
    goc.replaceChildren(k === 'tu' ? moTuDo3(noi) : moTrangDiem3(noi));
    return;
  }
  goc.replaceChildren(
    moPhoiVay({
      bo: () => b,
      sanKhau: () => {},
      dangMac: () => mac,
      mac: (o) => {
        mac = o;
      },
      doi: () => {},
      dong: () => {},
      co: () => true,
      chup: hinh,
    }),
  );
}
