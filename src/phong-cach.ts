// MỌI THỨ VỀ PHONG CÁCH NẰM Ở ĐÂY.
// Đổi màu, phông, ánh sáng của cả game thì chỉ sửa file này (hình vẽ thì thay trong public/hinh).

// Bảng màu, phông theo bộ phong cách "Màu nước trên giấy".
export const phong = {
  tieuDe: "'Lora', serif",
  chu: "'Quicksand', system-ui, sans-serif",
  tay: "'Mali', 'Quicksand', cursive",
};

// Biến màu cho giao diện (nút, khay, thẻ). Được gắn vào CSS lúc mở game.
export const mauGiaoDien: Record<string, string> = {
  '--giay': '#fbf5ea',
  '--giay-sang': '#fffdf8',
  '--giay-dam': '#f4e9d8',
  '--cat': '#e6d3b8',
  '--muc': '#5a4640',
  '--muc-nhat': '#7a6259',
  '--hong': '#cf8f86',
  '--hong-dam': '#a4594f',
  '--hong-nhat': '#f3d8d2',
  '--reu': '#8fa383',
  '--vien': 'rgba(122, 82, 71, .14)',
  '--bong': '0 14px 28px rgba(122, 82, 71, .2)',
  '--bong-nho': '0 6px 16px rgba(122, 82, 71, .16), 0 1px 2px rgba(122, 82, 71, .1)',
};

// Bảng màu dùng chung cho đồ trong nhà
export const bang = {
  hongDat: '#dba39b',
  xanhLa: '#a5bb9f',
  kemVang: '#ecd0a8',
  xanhMay: '#b1c3d1',
  go: '#c9a27c',
  kem: '#f8ecdc',
  tim: '#c2afcd',
  goDam: '#94715a',
};
export const mauTuong = ['#f6e6d8', '#f3d5cb', '#dfe6d3', '#d5e2e6', '#e5dbea', '#f7e6bd', '#e7d3c0', '#c3d0c2'];
export const mauSan = ['#e6c49c', '#d2a67c', '#b98a66', '#f0dfc8', '#d6b9a8', '#c9c2b4'];

// Ánh sáng theo buổi: nen là màu phủ lên cả phòng, đèn sẽ khoét sáng lại
export type Buoi = 'ngay' | 'chieu' | 'dem' | 'mua';
export const anhSang: Record<Buoi, { trong: string; ngoai: string; troi: string[]; den: number; nang: number }> = {
  ngay: { trong: '#fffdf8', ngoai: '#ffffff', troi: ['#bfe0ea', '#e6f3ee', '#fdf4df'], den: 0.1, nang: 0.3 },
  chieu: { trong: '#ffe6cc', ngoai: '#ffdfc0', troi: ['#e9b7a8', '#f6d3ab', '#fdebc6'], den: 0.3, nang: 0.38 },
  dem: { trong: '#8d8bb8', ngoai: '#7f86bd', troi: ['#2f3a5f', '#4b5684', '#7c7ba3'], den: 0.85, nang: 0 },
  mua: { trong: '#d9dfe2', ngoai: '#ccd7da', troi: ['#9db0b8', '#bccacb', '#d9dfd8'], den: 0.5, nang: 0 },
};
export const tenBuoi: Record<Buoi, string> = { ngay: 'Ban ngày', chieu: 'Chiều vàng', dem: 'Đêm sao', mua: 'Trời mưa' };
export const mauDen = '255, 214, 150';

// Vỏ phòng
export const voPhong = {
  len: '#fdf6ea',
  lenBong: '#ecdcc6',
  tran: '#f3e7d6',
  xaGo: '#c9a27c',
  xaGoDam: '#b18b66',
  mepSan: '#a98360',
  dat: '#b7cf9f',
  datDam: '#a3bf8b',
};
export const mauDat = { xa: '#c5dcae', gan: '#a5c48a' };

export function ganPhongCach() {
  const s = document.documentElement.style;
  for (const [k, v] of Object.entries(mauGiaoDien)) s.setProperty(k, v);
  s.setProperty('--tieu-de', phong.tieuDe);
  s.setProperty('--chu', phong.chu);
  s.setProperty('--tay', phong.tay);
}
