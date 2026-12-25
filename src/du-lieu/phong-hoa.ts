// Phòng hoa: mỗi bó là một dòng. Thêm bó mới thì thêm dòng và bỏ hình bo-hoa_<hinh>.webp vào public/hinh/bo-hoa.
// Ngày để trống thì thẻ không hiện ngày. ĐỪNG điền ngày và lời thật khi repo còn công khai.
export interface BoHoa { id: string; hinh: string; ten: string; ngay?: string; loi: string; giua?: true }
export const cacBo: BoHoa[] = [
  { id: 'do-tham', hinh: '1', ten: 'Hồng đỏ thẫm', loi: '[một câu của bạn]' },
  { id: 'do-cam', hinh: '2', ten: 'Hồng đỏ cam, cẩm chướng', loi: '[một câu của bạn]' },
  { id: 'phong-bi', hinh: '3', ten: 'Hồng tròn và phong bì', loi: '[một câu của bạn]' },
  { id: 'cham-bi', hinh: '4', ten: 'Ly hồng, giấy chấm bi', loi: '[một câu của bạn]' },
  { id: 'giua', hinh: '6', ten: 'Ly, cẩm chướng, đồng tiền', loi: '[một câu của bạn]', giua: true },
  { id: 'hoa-xanh', hinh: '5', ten: 'Hồng đậm và hoa xanh nhỏ', loi: '[một câu của bạn]' },
  { id: 'ren-trang', hinh: '7', ten: 'Hồng tròn, giấy ren', loi: '[một câu của bạn]' },
  { id: 'nu-hong', hinh: '8', ten: 'Ly và nụ hồng', loi: '[một câu của bạn]' },
  { id: 'hoa-trang', hinh: '9', ten: 'Hồng đậm xen hoa trắng', loi: '[một câu của bạn]' },
];
