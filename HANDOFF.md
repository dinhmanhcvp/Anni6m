# Bàn giao

Cập nhật: 25/12/2026. Đọc file này trước, rồi `README.md` (cách chạy bản 2D) và `SPEC.md` (nội dung game, khi có).

## Đang ở đâu

Game có hai bản trong cùng repo:

- **Bản 2D** (`index.html`, `src/main.ts`): chạy được trọn vẹn, giữ làm dự phòng. Có phòng khách, bày đồ, thay đồ, trang điểm, vườn, scrapbook, phòng hoa, tự lưu, mã lưu và file sao lưu.
- **Bản 3D** (`the-gioi.html`, `src/ba-chieu/`): bản chính từ nay. Đi lại tự do, góc nhìn từ phía sau nhân vật. Đang dựng lát đầu tiên: nhà, một phòng khách, một góc vườn.

## Bản 3D: từng file

| File | Việc | Tình trạng |
| --- | --- | --- |
| `khoi.ts` | Bộ nặn hình: hộp bo, tiện tròn, ống, gối, lá, khối bồng; gom thành ít lưới | xong |
| `chat-lieu.ts` | Chất liệu, hoa văn tự vẽ (gỗ, vải, len, mây, giấy hoa, thảm), gió, viền sáng mềm | xong, chưa xem trên máy |
| `do.ts` | Đồ phòng khách: `nan[id]` là hàm nặn từng món | xong, chưa xem trên máy |
| `nha.ts` | Vỏ nhà, mái ngói, hiên, cửa, rèm, bồn hoa | xong, chưa xem trên máy |
| `dat.ts` | Mặt đất, lối đá, hàng rào, cây, cỏ, hoa dại, đồi; `caoDat(x,z)` là cao độ | xong, chưa xem trên máy |
| `nguoi.ts` | Nhân vật 3D | đang làm |
| `the-gioi.ts` | Ánh sáng, camera, điều khiển, va chạm, vào cảnh | đang làm |

Đơn vị là mét, +Y lên trên, mặt trước hướng +Z. Nhà ở gốc toạ độ, cửa hướng +Z, cổng vườn ở z = 13, lối đi ra phố kéo tiếp về phía đông nam.

## Việc tiếp theo, theo thứ tự

1. Nhân vật, điều khiển chạm, camera, va chạm; đẩy bản đi thử đầu tiên.
2. Xem ở cỡ điện thoại, chỉnh chỗ yếu nhất, đo tốc độ.
3. Nối bảng thay đồ, trang điểm, scrapbook vào thế giới 3D; bày đồ trong phòng 3D.
4. Gieo và tưới hoa 3D (dùng lại `tt.vuon`), phòng hoa, phòng ngủ.
5. Phố có tiệm hoa. Hồ để sau.
6. Kỷ niệm, lá thư, chữ và ảnh thật khi repo đã riêng tư.

Mốc: mọi nơi xong trước 6/1, 6 đến 8/1 chỉ thử và sửa, tặng 9/1/2027.

## Chạy, dựng, thử

```
npm install
npm run dev        # mở /index.html (2D) hoặc /the-gioi.html (3D)
npm run build
```

- Nhánh `ban-chay-thu` chứa bản đã dựng sẵn, mở bằng `https://raw.githack.com/dinhmanhcvp/Anni6m/ban-chay-thu/index.html`. Link theo nhánh bị nhớ đệm vài phút, link theo mã commit thì không.
- Bản 3D cần WebGL 2 nên không thử được trong Node, phải mở bằng trình duyệt.

## Quyết định đã chốt

- Three.js, hình nặn bằng mã lúc mở game: không tốn tải, dễ đổi màu, thay từng món bằng file `.glb` sau này được.
- Canvas 2D cho bản 2D: nhẹ, thử được trong Node.
- Lưu trong máy (localStorage và IndexedDB), không máy chủ. Hai bản dùng chung một bản lưu.
- Tên thật, ngày riêng, ảnh, thư không nằm trong repo khi repo còn công khai. Tên đi qua biến môi trường, xem README.

## Lỗi và chỗ chưa chắc

- Chưa thử trên điện thoại thật: cảm ứng, độ mượt, âm thanh.
- Bản 2D: thêm ảnh vào scrapbook chưa thử với file thật.

## Đang chờ chủ repo

- Chuyển repo sang riêng tư, tạo project Vercel.
- Ngày và một câu cho từng nhóm ảnh, ngày của các bó hoa, bài hát, lá thư.
