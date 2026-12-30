import '@fontsource/quicksand/500.css';
import '@fontsource/quicksand/600.css';
import '@fontsource/quicksand/700.css';
import '@fontsource/lora/500.css';
import '@fontsource/mali/400.css';
import '@fontsource/mali/500.css';
import './giao-dien/kieu.css';
import { ganPhongCach, tenBuoi, type Buoi } from './phong-cach';
import { chaoTheoGio, loi } from './du-lieu/loi';
import type { LoaiDo } from './du-lieu/do-dac';
import { loaiHoa } from './du-lieu/vuon';
import { giayVe } from './hinh';
import { luu, moBanLuu, moi, ngheTabKhac, phongDang, xinLuuLau, type Mon, type TienTrinh } from './luu';
import { SanKhau, type Diem } from './san-khau';
import { Phong } from './phong';
import { timPhong } from './du-lieu/phong';
import { hinhHoa, Vuon, type DungCu } from './vuon';
import { NguoiTrongCanh } from './nhan-vat';
import { amThanh } from './am-thanh';
import { h, hangMau, nut, oHinh } from './giao-dien/chung';
import { KhayDo, thuNho } from './giao-dien/khay-do';
import { moTrangDiem, moTuDo } from './giao-dien/tu-do';
import { moPhongHoa } from './giao-dien/phong-hoa';
import { moSo } from './giao-dien/so';
import { caiDat, moTam, phongBi, theKyNiem } from './giao-dien/tam';

ganPhongCach();
type CheDo = 'nha' | 'bay' | 'vuon';

async function batDau() {
  let tt: TienTrinh = await moBanLuu();
  const goc = document.getElementById('khung')!,
    sk = new SanKhau(document.getElementById('canh') as HTMLCanvasElement);
  let cheDo: CheDo = 'nha',
    dungCu: DungCu = 'dao',
    giong = { loai: loaiHoa[0].id, mau: 0 };

  Object.assign(goc, { sanKhau: sk }); // cho phần thử tự động đo toạ độ

  // ---------- Lưu và hoàn tác ----------
  let baoLoiLuu = false;
  const ghi = () => {
    if (!luu(tt) && !baoLoiLuu) {
      baoLoiLuu = true;
      bao('Trình duyệt này không cho lưu. Mở bằng Safari hoặc Chrome thường nhé.', 6000);
    }
  };
  const chup = () => JSON.stringify({ cacPhong: tt.cacPhong, vuon: tt.vuon });
  const lichSu: string[] = [];
  let nhap: string | null = null;
  const truocKhiDoi = () => {
    nhap = chup();
  };
  const daDoi = () => {
    if (nhap && nhap !== chup()) {
      lichSu.push(nhap);
      if (lichSu.length > 120) lichSu.shift();
    }
    nhap = null;
    ghi();
    veNutLui();
  };
  const lui = () => {
    const s = lichSu.pop();
    if (!s) return;
    Object.assign(tt, JSON.parse(s));
    phong.chon = null;
    khay.chon(null);
    void phong.capNhat();
    ghi();
    veNutLui();
    amThanh.phat('cat');
  };
  const maMoi = () => tt.dem++;

  // ---------- Trời ----------
  const gioThat = (): Buoi => {
    const g = new Date().getHours();
    return g >= 18 || g < 5 ? 'dem' : g >= 16 ? 'chieu' : 'ngay';
  };
  const buoi = (): Buoi => (tt.cai.buoi === 'that' ? gioThat() : tt.cai.buoi);
  const doiBuoi = (b: TienTrinh['cai']['buoi']) => {
    tt.cai.buoi = b;
    amThanh.troiMua(buoi() === 'mua');
    ghi();
    veTren();
  };

  // ---------- Hai cảnh ----------
  const trongNha = new NguoiTrongCanh(1010, 1262),
    ngoaiVuon = new NguoiTrongCanh(800, 1080);
  const nghi = h('div', { class: 'nghi', style: 'opacity:0' });
  let nguoiNghi: NguoiTrongCanh | null = null,
    henNghi = 0;
  const nghiGi = (ng: NguoiTrongCanh, c: string) => {
    nghi.textContent = c;
    nguoiNghi = ng;
    nghi.style.opacity = '1';
    clearTimeout(henNghi);
    henNghi = window.setTimeout(() => {
      nghi.style.opacity = '0';
    }, 3200);
  };
  let cauNghi = Math.floor(Math.random() * 5);
  const trenKhay = (m: Diem) => m.y > sk.cao - (cheDo === 'vuon' ? 86 : khay.cao - 14);
  const chungCanh = { sanKhau: sk, tt: () => tt, buoi, truocKhiDoi, daDoi, trenKhay };
  const loaiPhong = timPhong(tt.dangO),
    CUA = loaiPhong.cua.find((c) => c.toi === 'vuon') ?? { x: loaiPhong.rong / 2, w: 0 };
  const phong = new Phong(
    {
      ...chungCanh,
      nguoi: trongNha,
      bayDo: () => cheDo === 'bay',
      baoKeo: (s) => khay.baoKeo(s),
      tiengDat: () => amThanh.phat('dat'),
      chon: (m) => khay.chon(m),
      chamMon: (m, d) => chamMon(m, d),
      chamCua: (c) => {
        amThanh.phat('cham');
        trongNha.diToi(c.x + c.w / 2, 1060, () => (c.toi === 'vuon' ? sang('vuon') : moMan('hoa')));
      },
      chamCuaSo: () => {
        const ds: Buoi[] = ['ngay', 'chieu', 'dem', 'mua'],
          b = ds[(ds.indexOf(buoi()) + 1) % 4];
        doiBuoi(b);
        amThanh.phat('vai');
        bao(tenBuoi[b]);
      },
      chamSan: (p) => trongNha.diToi(p.x, p.y),
      chamNguoi: () => {
        trongNha.thuong(phong.hat);
        amThanh.phat('nhac-len');
        nghiGi(trongNha, loi.nghiTrongNha[cauNghi++ % loi.nghiTrongNha.length]);
      },
    },
    loaiPhong,
  );
  const vuon = new Vuon({
    ...chungCanh,
    nguoi: ngoaiVuon,
    dungCu: () => dungCu,
    hatGiong: () => giong,
    maMoi,
    tieng: (k) => amThanh.phat(k),
    baoKeo: (s) => {
      nav.classList.toggle('dang-keo', s !== 'khong');
      if (s === 'tren-khay') nav.style.background = 'var(--hong-nhat)';
      else nav.style.background = '';
    },
    chamNha: () => ngoaiVuon.diToi(605, 960, () => sang('nha')),
    chamNguoi: () => {
      ngoaiVuon.thuong(vuon.hat, 0.85);
      amThanh.phat('nhac-len');
      nghiGi(ngoaiVuon, loi.nghiNgoaiVuon[cauNghi++ % loi.nghiNgoaiVuon.length]);
    },
    chamHoa: (c) => {
      const l = loaiHoa.find((x) => x.id === c.loai);
      amThanh.phat('cham');
      if (l) bao(c.chang === 3 ? l.ten : `${l.ten} đang lớn, tưới một chút nhé`);
    },
  });
  const chamMon = (m: Mon, d: LoaiDo) => {
    if (d.cham === 'den' || d.cham === 'lua' || d.cham === 'dia') {
      if (m.bat) delete m.bat;
      else m.bat = 1;
      amThanh.phat('den');
      amThanh.mayHat(phongDang(tt).mon.some((x) => x.id === 'may-hat' && x.bat));
      ghi();
      return;
    }
    if (d.cham === 'tu-do') {
      const v = phong.viTri(m.i)!;
      trongNha.diToi(Math.min(loaiPhong.rong - 100, v.x + 60), Math.max(1080, v.chan + 40), () => moMan('tu'));
      amThanh.phat('cham');
      return;
    }
    if (d.cham === 'trang-diem') {
      const v = phong.viTri(m.i)!;
      trongNha.diToi(Math.max(90, v.x - 60), Math.max(1080, v.chan + 40), () => moMan('guong'));
      amThanh.phat('cham');
      return;
    }
    if (d.cham === 'so') {
      amThanh.phat('giay');
      moMan('so');
      return;
    }
    if (d.cham === 'ky-niem') {
      amThanh.phat('no');
      if (!tt.kyNiem.includes(1)) {
        tt.kyNiem.push(1);
        ghi();
      }
      moPhu(theKyNiem(loi.kyNiem[0], dongPhu), true);
      return;
    }
    amThanh.phat('cham');
    if (d.be === 'san') {
      const v = phong.viTri(m.i)!;
      trongNha.diToi(Math.min(loaiPhong.rong - 90, Math.max(90, v.x + (trongNha.x < v.x ? -1 : 1) * v.w * 0.2)), Math.min(1320, v.chan + 60));
    }
  };

  // ---------- Giao diện ----------
  const lopNhac = h('div', {});
  let henNhac = 0;
  const bao = (s: string, ms = 2600) => {
    clearTimeout(henNhac);
    const e = h('div', { class: 'nhac kinh', role: 'status' }, s);
    lopNhac.replaceChildren(e);
    henNhac = window.setTimeout(() => {
      e.style.opacity = '0';
      setTimeout(() => e.remove(), 500);
    }, ms);
  };
  const goiY = (ma: string, s: string) => {
    if (tt.cai.goiY.includes(ma)) return;
    tt.cai.goiY.push(ma);
    ghi();
    bao(s, 4600);
  };

  const khay = new KhayDo({
    tt: () => tt,
    them: (d) => {
      truocKhiDoi();
      const m: Mon = { i: maMoi(), id: d.id, x: 0.5, y: 0.8, mau: 0, co: 1, lop: 0, ...(d.den ? { bat: 1 as const } : {}) };
      phongDang(tt).mon.push(m);
      phong.them(m);
      phong.chon = m.i;
      khay.chon(m);
      amThanh.phat('dat');
      daDoi();
    },
    keo: (d, e) => {
      const m: Mon = { i: maMoi(), id: d.id, x: 0.5, y: 0.8, mau: 0, co: 1, lop: 0, ...(d.den ? { bat: 1 as const } : {}) };
      amThanh.phat('nhac-len');
      phong.keoTuKhay(m, sk.trongKhung(e));
      sk.noiTay(e);
    },
    nen: (k, g) => {
      truocKhiDoi();
      Object.assign(phongDang(tt)[k], g);
      void phong.capNhat();
      daDoi();
    },
    sua: (m, f) => {
      truocKhiDoi();
      f(m);
      phong.giuLai(m.i);
      phong.nay(m.i);
      void phong.capNhat();
      daDoi();
    },
    nhanDoi: (m) => {
      truocKhiDoi();
      const b: Mon = { ...m, i: maMoi(), x: Math.min(0.95, m.x + 0.05) };
      delete b.tren;
      phongDang(tt).mon.push(b);
      phong.them(b);
      b.x = Math.min(0.95, m.x + 0.06);
      if (!m.tren) b.y = m.y;
      phong.giuLai(b.i);
      phong.chon = b.i;
      khay.chon(b);
      amThanh.phat('dat');
      daDoi();
    },
    cat: (m) => {
      truocKhiDoi();
      phong.cat(m.i);
      khay.chon(null);
      amThanh.phat('cat');
      daDoi();
    },
    boChon: () => {
      phong.chon = null;
      khay.chon(null);
    },
  });

  const tren = h('div', { class: 'tren' }),
    nav = h('nav', { class: 'duoi kinh', 'aria-label': 'Chính' }),
    hatGiong = h('section', { class: 'khay kinh hat-giong an', 'aria-label': 'Túi hạt giống' });
  let nutLui: HTMLButtonElement | null = null;
  const veNutLui = () => {
    if (nutLui) nutLui.disabled = !lichSu.length;
  };
  const veTren = () => {
    nutLui = nut('lui', 'Hoàn tác', lui);
    if (cheDo === 'bay')
      tren.replaceChildren(
        h('div', { class: 'cum kinh' }, nutLui),
        nut('xong', 'Xong', () => sang('nha'), 'chinh'),
      );
    else
      tren.replaceChildren(
        cheDo === 'vuon' ? h('div', { class: 'cum kinh' }, nutLui) : h('span', {}),
        h(
          'div',
          { class: 'cum kinh' },
          nut(tt.cai.buoi === 'that' ? 'that' : tt.cai.buoi, tt.cai.buoi === 'that' ? 'Giờ thật' : tenBuoi[tt.cai.buoi], () => {
            const ds = ['that', 'ngay', 'chieu', 'dem', 'mua'] as const;
            doiBuoi(ds[(ds.indexOf(tt.cai.buoi) + 1) % 5]);
          }),
          nut('cai', 'Cài đặt', moCai),
        ),
      );
    veNutLui();
  };
  const veHat = () => {
    const l = loaiHoa.find((x) => x.id === giong.loai)!;
    hatGiong.replaceChildren(
      h(
        'div',
        { class: 'day' },
        ...loaiHoa.map((x) => {
          const o = oHinh(
            x.ten,
            hinhHoa(x.id, x.mau[x.id === giong.loai ? giong.mau : 0], 'no').then((c) => thuNho(c, 150)),
            { 'aria-pressed': String(x.id === giong.loai) },
          );
          o.addEventListener('click', () => {
            giong = { loai: x.id, mau: 0 };
            amThanh.phat('cham');
            const s = hatGiong.querySelector('.day')!.scrollLeft;
            veHat();
            hatGiong.querySelector('.day')!.scrollLeft = s;
          });
          return o;
        }),
      ),
      hangMau(l.mau, giong.mau, (_m, i) => {
        giong.mau = i;
      }),
    );
  };
  const chonDungCu = (d: DungCu) => {
    dungCu = d;
    veNav();
    hatGiong.classList.toggle('an', d !== 'gieo');
    hatGiong.toggleAttribute('inert', d !== 'gieo');
    if (d === 'gieo') veHat();
    canLe();
    if (d === 'gieo') goiY('gieo', 'Chạm hoặc rê ngón tay trên cỏ để gieo');
    if (d === 'tuoi') goiY('tuoi', 'Rê bình tưới qua luống hoa, mỗi lượt hoa lớn một chặng');
    if (d === 'doi') goiY('doi', 'Kéo bông hoa sang chỗ mới, kéo xuống cuối màn hình để cất');
  };
  const veNav = () => {
    const c = (b: HTMLButtonElement, co: boolean) => {
      b.setAttribute('aria-pressed', String(co));
      return b;
    };
    if (cheDo === 'vuon')
      nav.replaceChildren(
        c(
          nut('dao', 'Dạo', () => chonDungCu('dao')),
          dungCu === 'dao',
        ),
        c(
          nut('gieo', 'Gieo', () => chonDungCu('gieo')),
          dungCu === 'gieo',
        ),
        c(
          nut('tuoi', 'Tưới', () => chonDungCu('tuoi')),
          dungCu === 'tuoi',
        ),
        c(
          nut('doiCho', 'Dời', () => chonDungCu('doi')),
          dungCu === 'doi',
        ),
        nut('nha', 'Vào nhà', () => sang('nha')),
      );
    else
      nav.replaceChildren(
        nut('sofa', 'Bày đồ', () => sang('bay')),
        nut('ao', 'Thay đồ', () => moMan('tu')),
        nut('son', 'Trang điểm', () => moMan('guong')),
        nut('so', 'Sổ', () => moMan('so')),
        nut('hoa', 'Ra vườn', () => sang('vuon')),
      );
  };
  const canLe = () => {
    const t = parseFloat(getComputedStyle(goc).getPropertyValue('--sat-tren')) || 0;
    sk.datLe(cheDo === 'bay' ? 40 + t : 62 + t, cheDo === 'bay' ? khay.cao - 18 : dungCu === 'gieo' && cheDo === 'vuon' ? 92 + hatGiong.offsetHeight + 8 : 84);
  };

  const lopMan = h('div', {}),
    lopPhu = h('div', {});
  const dongMan = () => {
    lopMan.replaceChildren();
    void trongNha.thayDo(tt.nhanVat);
    void ngoaiVuon.thayDo(tt.nhanVat);
    trongNha.cuoi(2.5);
  };
  const moMan = (k: 'tu' | 'guong' | 'so' | 'hoa') => {
    if (k === 'hoa') {
      amThanh.phat('no');
      lopMan.replaceChildren(moPhongHoa({ dong: dongMan, moSo: () => moMan('so') }));
      return;
    }
    if (k === 'so') {
      lopMan.replaceChildren(moSo({ tt: () => tt, daDoi: ghi, maMoi, dong: dongMan, bao }));
      return;
    }
    const noi = { tt: () => tt, daDoi: ghi, dong: dongMan, bao };
    lopMan.replaceChildren(k === 'tu' ? moTuDo(noi) : moTrangDiem(noi));
  };
  const dongPhu = () => lopPhu.replaceChildren();
  const moPhu = (e: HTMLElement, giua: boolean) => lopPhu.replaceChildren(moTam(e, giua, dongPhu));
  const thayTienTrinh = (t: TienTrinh) => {
    tt = t;
    lichSu.length = 0;
    nhap = null;
    phong.chon = null;
    khay.chon(null);
    void phong.capNhat();
    void trongNha.thayDo(tt.nhanVat);
    void ngoaiVuon.thayDo(tt.nhanVat);
    amThanh.muc(tt.cai.nhac, tt.cai.tieng);
    amThanh.troiMua(buoi() === 'mua');
    veTren();
  };
  const moCai = () =>
    moPhu(
      caiDat({
        tt: () => tt,
        daDoi: ghi,
        doiBuoi,
        dong: dongPhu,
        bao,
        thay: (t) => {
          thayTienTrinh(t);
          ghi();
          dongPhu();
          sang('nha');
          bao('Nhà của bạn về rồi đây.');
        },
        lamLai: () => {
          const t = moi();
          t.daMoThu = true;
          thayTienTrinh(t);
          ghi();
          dongPhu();
          sang('nha');
        },
      }),
      false,
    );

  const sang = (c: CheDo) => {
    const cu = cheDo;
    cheDo = c;
    if (c !== 'bay') {
      phong.chon = null;
      khay.chon(null);
    }
    if (c === 'vuon' && cu !== 'vuon') {
      chonDungCu('dao');
      ngoaiVuon.x = ngoaiVuon.xDich = 640;
      ngoaiVuon.y = 960;
      ngoaiVuon.diToi(820, 1090);
      sk.doiCanh(vuon, 700);
      mo();
      if (!tt.vuon.length) goiY('vuon', 'Khu vườn còn trống, chạm Gieo để trồng bông đầu tiên');
    }
    if (c !== 'vuon' && (cu === 'vuon' || !sk.canh)) {
      chonDungCu('dao');
      trongNha.x = trongNha.xDich = CUA.x + CUA.w / 2;
      trongNha.y = 1050;
      trongNha.diToi(1150, 1230);
      sk.doiCanh(phong, 1190);
      mo();
    }
    khay.mo(c === 'bay');
    nav.classList.toggle('an', c === 'bay');
    nav.toggleAttribute('inert', c === 'bay');
    veTren();
    veNav();
    canLe();
    if (c === 'bay') goiY('bay', 'Kéo một món từ khay lên phòng, hoặc chạm để đặt');
  };
  const man = h('div', { class: 'man-che' }, 'Đang mở cửa');
  let daNap = false;
  const mo = () => {
    if (!daNap) return;
    man.textContent = '';
    man.style.transition = 'none';
    man.style.opacity = '1';
    void man.offsetWidth;
    man.style.transition = 'opacity .7s';
    man.style.opacity = '0';
  };

  // thớ giấy phủ nhẹ
  const [giay, gg] = giayVe(90, 90);
  {
    const d = gg.createImageData(90, 90);
    for (let i = 0; i < d.data.length; i += 4) {
      const v = 118 + Math.random() * 60;
      d.data[i] = d.data[i + 1] = d.data[i + 2] = v;
      d.data[i + 3] = 120;
    }
    gg.putImageData(d, 0, 0);
  }
  goc.append(
    h('div', { class: 'tho-giay', style: `background-image:url(${giay.toDataURL()})` }),
    nghi,
    tren,
    nav,
    hatGiong,
    khay.goc,
    man,
    lopNhac,
    lopMan,
    lopPhu,
  );
  goc.style.setProperty('--sat-tren', getComputedStyle(goc).paddingTop);
  new ResizeObserver(canLe).observe(khay.goc);
  new ResizeObserver(canLe).observe(hatGiong);
  new ResizeObserver(canLe).observe(goc);
  sk.sauKhung = () => {
    if (!nguoiNghi || nghi.style.opacity === '0') return;
    const d = sk.sangMan(nguoiNghi.dau(nguoiNghi === ngoaiVuon ? 0.85 : 1)),
      w = nghi.offsetWidth;
    nghi.style.transform = `translate(${Math.min(sk.rong - w - 10, Math.max(10, d.x - w / 2))}px, ${Math.max(70, d.y - nghi.offsetHeight - 22)}px)`;
  };

  // ---------- Vào game ----------
  vuon.tuLon();
  setInterval(() => {
    if (vuon.tuLon()) ghi();
  }, 5000);
  addEventListener('pagehide', () => luu(tt));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) luu(tt);
  });
  ngheTabKhac((t) => {
    if (t.luc > tt.luc) thayTienTrinh(t);
  });
  addEventListener('pointerdown', () => amThanh.bat(), { capture: true });
  addEventListener('contextmenu', (e) => {
    if (!(e.target instanceof HTMLTextAreaElement)) e.preventDefault();
  });
  amThanh.muc(tt.cai.nhac, tt.cai.tieng);
  amThanh.troiMua(buoi() === 'mua');
  amThanh.mayHat(phongDang(tt).mon.some((x) => x.id === 'may-hat' && x.bat));
  sang('nha');
  trongNha.x = trongNha.xDich = 1010;
  trongNha.y = trongNha.yDich = 1262;
  sk.doiCanh(phong, 930);
  if (!tt.daMoThu)
    goc.append(
      phongBi(() => {
        tt.daMoThu = true;
        ghi();
        xinLuuLau();
        setTimeout(() => goiY('nha', `Chạm vào sàn, vào ${loi.nhanVat}, vào đèn thử xem`), 900);
      }),
    );
  else setTimeout(() => bao(chaoTheoGio(new Date().getHours()), 3200), 700);
  if (/FBAN|FBAV|Messenger|Zalo|Instagram|Line\//i.test(navigator.userAgent))
    setTimeout(() => bao('Mở bằng Safari hoặc Chrome để căn nhà được lưu lâu nhé.', 7000), 4200);
  // chờ hình về đủ rồi mới mở màn, mạng quá chậm thì vẫn mở sau 8 giây
  await Promise.race([
    Promise.all([phong.capNhat(), phong.sanSang, trongNha.thayDo(tt.nhanVat), document.fonts?.ready]),
    new Promise((x) => setTimeout(x, 8000)),
  ]);
  daNap = true;
  mo();
  void ngoaiVuon.thayDo(tt.nhanVat);
}
void batDau();
