// Mọi câu chữ riêng của hai bạn. Phần trong [ngoặc vuông] là chỗ trống chờ điền.
// ĐỪNG viết kỷ niệm, thư hay tên thật vào đây khi repo còn công khai (xem README, mục Riêng tư).
export const loi = {
  tenGame: 'Ngôi nhà của hai đứa',
  // Tên riêng không viết vào mã: đặt trong file .env.local (chạy trên máy) hoặc Environment Variables (trên Vercel)
  nhanVat: import.meta.env.VITE_NHAN_VAT || 'cô chủ nhà',
  nguoiNhan: import.meta.env.VITE_NGUOI_NHAN || '[biệt danh]',
  nguoiGui: import.meta.env.VITE_NGUOI_GUI || '[tên bạn]',
  moThu: 'Chạm để mở',
  kyNiem: [
    { thang: 1, tieuDe: 'Tháng thứ nhất', loi: '[Kỷ niệm tháng 1: ngày, nơi, một câu]' },
    { thang: 2, tieuDe: 'Tháng thứ hai', loi: '[Kỷ niệm tháng 2: ngày, nơi, một câu]' },
    { thang: 3, tieuDe: 'Tháng thứ ba', loi: '[Kỷ niệm tháng 3: ngày, nơi, một câu]' },
    { thang: 4, tieuDe: 'Tháng thứ tư', loi: '[Kỷ niệm tháng 4: ngày, nơi, một câu]' },
    { thang: 5, tieuDe: 'Tháng thứ năm', loi: '[Kỷ niệm tháng 5: ngày, nơi, một câu]' },
    { thang: 6, tieuDe: 'Tháng thứ sáu', loi: '[Kỷ niệm tháng 6: ngày, nơi, một câu]' },
  ],
  // Bong bóng nghĩ của nhân vật khi được chạm vào
  nghiTrongNha: [
    'Chỗ này đặt chậu hoa thì xinh.',
    'Hôm nay nhà mình ấm ghê.',
    'Thử đổi màu tường xem sao nhỉ?',
    'Pha một ấm trà nhé.',
    'Ngồi đây nghe nhạc thích thật.',
  ],
  nghiNgoaiVuon: ['Hoa thơm quá.', 'Gieo thêm một luống nữa nhé.', 'Gió mát ghê.', 'Đợi chút là hoa nở thôi.'],
};
export function chaoTheoGio(gio: number): string {
  if (gio < 5 || gio >= 22) return 'Khuya rồi, vào nhà cho ấm nhé.';
  if (gio < 11) return 'Sáng rồi, hoa đang chờ đấy.';
  if (gio < 17) return 'Nghỉ tay một lát, nhà mình mát lắm.';
  return 'Tối rồi, đèn hiên bật sẵn rồi nhé.';
}
