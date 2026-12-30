// Sáu cảnh kỷ niệm của bản 3D, mở lần lượt. Ngày, lời và ảnh thật nằm trong gói đã mã hoá (src/rieng.ts), ở đây chỉ có chữ tạm.
// ĐỪNG viết kỷ niệm thật vào file này khi repo còn công khai.
export interface CanhKN {
  id: string;
  ten: string;
  viec: string;
  goiY: string;
  loi: string;
}
const CHO = '[một câu của bạn về ngày này]';
export const canhKyNiem: CanhKN[] = [
  { id: 'hoa', ten: 'Bó hoa trước cửa', viec: 'Nhặt bó hoa', goiY: 'Ai để gì đó ở hiên, ngay cạnh cửa chính.', loi: CHO },
  { id: 'ly', ten: 'Ly nước dưa hấu', viec: 'Nhấp một ngụm', goiY: 'Trên bàn trà phòng khách có ly nước vừa rót.', loi: CHO },
  { id: 'thong', ten: 'Đêm treo đèn', viec: 'Thắp đèn lên cây', goiY: 'Ngoài vườn có một cây thông chưa thắp đèn, gần cổng.', loi: CHO },
  { id: 'anh', ten: 'Dải ảnh bốn ô', viec: 'Nhặt dải ảnh', goiY: 'Trong phòng ngủ trên lầu, bên chiếc tủ đầu giường.', loi: CHO },
  { id: 'dia', ten: 'Chiếc đĩa không nhãn', viec: 'Bật đĩa lên nghe', goiY: 'Cạnh máy hát dưới phòng khách có chiếc đĩa lạ.', loi: CHO },
  { id: 'cau', ten: 'Quả cầu kính', viec: 'Lắc quả cầu', goiY: 'Trên sân thượng, ở chiếc bàn tròn trước ghế dài.', loi: CHO },
];
export const thuTam = [
  '[Lá thư của bạn viết ở đây.]',
  '[Mỗi đoạn sẽ hiện lên lần lượt, chậm rãi như đang đọc.]',
  '[Viết xong thì gửi, thư được khoá bằng câu mật khẩu của hai đứa.]',
];
