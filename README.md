# Ngôi nhà của hai đứa

Game web chơi trên điện thoại: trang trí nhà, trồng vườn hoa, thay đồ và trang điểm cho nhân vật. Bản này là bản chơi thử đầu tiên, dùng hình tạm.

## Đang chơi được

- Phòng khách: 22 món đồ, kéo từ khay lên phòng, tự đứng đúng sàn, tường, trần hoặc mặt bàn. Lật, to nhỏ, đổi màu, ra trước ra sau, nhân đôi, cất, hoàn tác.
- 6 kiểu tường, 4 kiểu sàn, đổi màu.
- Ngày, chiều, đêm, mưa. Đèn bật tắt được và soi sáng đồ xung quanh.
- Thay đồ (19 món, 5 kiểu tóc, lưu 4 bộ), trang điểm bằng cách xoa ngón tay lên mặt.
- Vườn: gieo, tưới, hoa lớn bốn chặng, dời chỗ. Hoa tự lớn cả khi đã tắt game.
- Tự lưu sau mỗi thao tác, và mã lưu nhà để mang sang máy khác.

- Scrapbook dán ảnh, viết, sticker, băng giấy, bút màu; phòng lưu chín bó hoa.

Bản 3D đang làm ở `the-gioi.html`. Tiến độ xem `HANDOFF.md` và `SPEC.md`.

## Chạy trên máy

Cần Node 20.19 trở lên (bản 20) hoặc 22.12 trở lên.

```
npm install
npm run dev
```

Mở địa chỉ `Network` hiện ra bằng điện thoại chung wifi để thử cảm ứng.

## Đưa lên Vercel

1. Vào vercel.com, đăng nhập bằng GitHub, chọn **Add New > Project** rồi chọn repo này.
2. Để nguyên mọi thiết lập (file `vercel.json` đã khai báo sẵn), bấm **Deploy**.
3. Vào **Settings > Domains** đổi sang tên khó đoán. Mỗi lần đẩy mã lên nhánh `main`, trang tự cập nhật.

## Thay hình tạm bằng hình thật

Bỏ file `.webp` hoặc `.png` **cùng tên** vào đúng thư mục trong `public/hinh`. Game tự ưu tiên file đó thay cho `.svg`, không cần sửa mã.

| Nhóm | Tên file | Khung |
| --- | --- | --- |
| Đồ trong nhà | `do/do_sofa-nhung_mau.png`, `do/do_sofa-nhung_net.png` | cắt sát món đồ |
| Cơ thể | `nguoi/nguoi_co-the_mau.png`, `..._net.png` | 1200 x 2400 |
| Mắt, miệng | `mat/mat_thuong_net.png`, `mieng/mieng_cuoi_mau.png` | 1200 x 2400 |
| Tóc | `toc/toc_xoan-loi_sau_mau.png`, `toc_xoan-loi_truoc_mau.png` | 1200 x 2400 |
| Quần áo | `vay/vay_hoa-nhi_mau.png`, `..._net.png` | 1200 x 2400 |
| Hoa | `hoa/hoa_tulip_no_duoi.png`, `..._mau.png`, `..._net.png` | 400 x 600 |
| Tường, sàn | `tuong/tuong_hoa-nhi_mau.png` | 512 x 512, lặp được |

- `_mau` là phần đổi màu được, vẽ bằng trắng và xám nhạt. `_net` là phần giữ nguyên màu, nằm trên.
- Món không cần đổi màu thì chỉ gửi `_net` và xoá hai file `.svg` cũ của món đó.
- Mọi lớp của nhân vật dùng chung một khung và một vị trí thì mới khớp nhau.

Thêm món mới: thêm một dòng trong `src/du-lieu/do-dac.ts` hoặc `trang-phuc.ts`. Thêm phòng mới: thêm một mục trong `src/du-lieu/phong.ts`.

## Đổi phong cách, đổi chữ

- Màu, phông, ánh sáng của cả game: `src/phong-cach.ts`
- Lời nhắn, câu nói: `src/du-lieu/loi.ts`
- Tên riêng không nằm trong mã. Đặt ba biến `VITE_NHAN_VAT`, `VITE_NGUOI_NHAN`, `VITE_NGUOI_GUI` trong file `.env.local` khi chạy trên máy, và trong **Settings > Environment Variables** của Vercel khi đưa lên mạng.

## Lưu game

- Tiến trình nằm trong `localStorage`, có bản sao trong IndexedDB. Tải lại trang hay tắt máy không mất.
- Sẽ mất nếu xoá dữ liệu trình duyệt, chơi ở tab ẩn danh, hoặc đổi máy mà không mang theo mã lưu.
- Ảnh cho scrapbook sau này nằm trong kho riêng của IndexedDB (`khoAnh` trong `src/luu.ts`), không nằm trong mã lưu. Ảnh người chơi tự thêm sẽ cần file sao lưu riêng.

## Riêng tư

Đừng đưa ảnh thật, lá thư, kỷ niệm hay câu mật khẩu lên repo ở dạng đọc được, nhất là khi repo đang công khai. Ai có link trang cũng tải được mọi file trong đó, nên ảnh và lời nhắn cần mã hoá trước khi đưa vào bản build.

## Bên trong

Vite, TypeScript và Canvas 2D, không cần máy chủ.

- `src/san-khau.ts` khung vẽ, máy quay, ngón tay
- `src/phong.ts`, `src/vuon.ts` hai cảnh
- `src/nhan-vat.ts` ghép lớp nhân vật
- `src/luu.ts` lưu và mã lưu
- `src/giao-dien/` khay đồ, tủ đồ, bàn trang điểm, cài đặt
- `tools/` mã vẽ hình tạm, chạy `npm run ve-hinh`

Hình tạm và âm thanh trong bản này đều tự làm. Phông Lora, Quicksand và Mali dùng giấy phép SIL OFL.
