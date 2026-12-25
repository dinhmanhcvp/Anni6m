# Bàn giao

Cập nhật: 25/12/2026. Đọc file này trước, rồi `README.md` (cách chạy bản 2D) và `SPEC.md` (nội dung game, khi có).

## Đang ở đâu

Game có hai bản trong cùng repo:

- **Bản 2D** (`index.html`, `src/main.ts`): chạy trọn vẹn, giữ làm dự phòng. Phòng khách, bày đồ, thay đồ, trang điểm, vườn, scrapbook, phòng hoa, tự lưu, mã lưu, file sao lưu.
- **Bản 3D** (`the-gioi.html`, `src/ba-chieu/`): bản chính từ nay. Lát đầu tiên đã chạy: đi từ vườn vào phòng khách liền mạch, 18 món đồ, bốn kiểu trời, mở được sổ, tủ đồ, bàn trang điểm.

Tiến độ từng mục nằm ở cột Trạng thái trong `SPEC.md`.

## Bản 3D: từng file trong `src/ba-chieu/`

| File | Việc | Còn dở |
| --- | --- | --- |
| `khoi.ts` | Bộ nặn hình: hộp bo, tiện tròn, ống, gối, lá, khối bồng; gom thành ít lưới | |
| `chat-lieu.ts` | Chất liệu, hoa văn tự vẽ, gió, viền sáng mềm | giấy tường và sàn mới có một kiểu |
| `do.ts` | Đồ phòng khách: `nan[id]` nặn từng món, `dungDo(id, mau)` | giường, tủ, bàn trang điểm chưa có |
| `nha.ts` | Vỏ nhà, mái, hiên, cửa, rèm, bồn hoa | chưa có phòng ngủ, phòng hoa |
| `dat.ts` | Mặt đất, lối đá, rào, cây, cỏ, hoa; `caoDat(x,z)` là cao độ, `LUONG` là luống trồng | chưa gieo, tưới được |
| `nguoi.ts` | Nhân vật nặn bằng mã: đi, chớp mắt, tóc và váy có quán tính, `veMat` vẽ mặt và trang điểm | chỉ một dáng váy; đổi sang `nhan-vat.glb` ở buổi tới |
| `the-gioi.ts` | Ánh sáng (`TROI`), camera, điều khiển, va chạm (`vat`), tìm đường, nút tương tác (`diemChoi`) | xếp đồ còn viết thẳng trong mã |

Đơn vị là mét, +Y lên trên, mặt trước hướng +Z. Nhà ở gốc toạ độ, cửa hướng +Z, cổng vườn ở z = 13, lối đá kéo tiếp về phía đông nam cho con phố. Hiện nhân vật chỉ đi được trong vòng 21 m quanh vườn (cuối hàm `day`).

Điều khiển: rê ở nửa dưới màn hình để đi, rê ở nửa trên để xoay, hai ngón ở nửa trên để thu phóng, chạm để đi tới.

## Việc tiếp theo, theo thứ tự

1. Nhà: thay nhân vật bằng `nhan-vat.glb` của phần thiết kế (4 bộ váy áo, 3 kiểu tóc, 7 động tác, đọc bằng GLTFLoader và MeshoptDecoder), nối tủ đồ và trang điểm vào đó. Thêm phòng ngủ có tủ và bàn trang điểm. Bày đồ trong phòng 3D: kéo, xoay, đổi màu, cất, hoàn tác.
2. Vườn: gieo, tưới, bốn chặng hoa trên `LUONG`, dùng lại `tt.vuon`.
3. Phòng hoa 3D: chín bó, lọ trống, thẻ lời nhắn.
4. Phố và tiệm hoa.
5. Kỷ niệm, lá thư, chữ và ảnh thật khi repo đã riêng tư.

Mốc: mọi nơi xong trước 6/1, 6 đến 8/1 chỉ thử và sửa, tặng 9/1/2027.

## Chạy, dựng, thử

```
npm install
npm run dev              # mở /index.html (2D) hoặc /the-gioi.html (3D)
npm run build
tools/thu/day-thu.sh     # dựng rồi ghi đè nhánh ban-chay-thu
```

- Bản dựng sẵn: `https://raw.githack.com/dinhmanhcvp/Anni6m/ban-chay-thu/the-gioi.html` (3D) và `.../index.html` (2D). Link theo nhánh bị nhớ đệm vài phút; thay tên nhánh bằng mã commit thì không.
- Chụp thử bản 3D không cần trình duyệt (gói `gl` dựng WebGL 2 bằng phần mềm):

```
cd tools/thu && npm install && cd ../.. && npm run build
node tools/thu/chup-3d.mjs hinh.png "buoi=ngay&o=1.2,7&huong=0" 440 700 6
```

  Tham số trên đường link, dùng được cả khi mở bằng trình duyệt: `buoi` (ngay, chieu, dem, mua), `o=x,z` chỗ đứng, `huong` hướng mặt (radian, 0 là quay về phía +Z), `xem=x,y,z,tx,ty,tz,góc` đặt camera, `dung` dừng sau vài khung, `dem-luoi` in số tam giác từng phần. Tham số thứ 6 của lệnh là đoạn mã chạy mỗi khung, dùng để giả lập ngón tay.
- `thu-2d.mjs` là bộ thử bản 2D (chạy `node thu-2d.mjs A` tới `G`). Từ khi có hai trang, bộ này cần bản dựng chỉ có `index.html`: tạm bỏ dòng `theGioi` trong `vite.config.ts` rồi dựng lại.

## Quyết định đã chốt

- Three.js, hình nặn bằng mã lúc mở game: không tốn tải, dễ đổi màu, thay từng món bằng file `.glb` sau này được.
- Canvas 2D cho bản 2D: nhẹ, thử được trong Node.
- Lưu trong máy (localStorage và IndexedDB), không máy chủ. Hai bản dùng chung một bản lưu.
- Tên thật, ngày riêng, ảnh, thư không nằm trong repo khi repo còn công khai. Tên đi qua biến môi trường, xem README.

## Lỗi và chỗ chưa chắc

- Chưa thử trên điện thoại thật: cảm ứng, độ mượt, âm thanh. Bản 3D vẽ khoảng 1,3 tới 1,8 triệu tam giác mỗi khung (gồm cả lượt bóng), hơi nặng cho máy yếu. Game tự hạ độ nét, bóng, rồi bớt cỏ khi thấy chậm.
- Bản 3D: tóc là một dáng dù chọn kiểu khác; đổi loại quần áo chỉ đổi màu váy. Kẹp hoa trên tóc nằm chưa sát.
- Bản 3D chưa có màn cài đặt, bày đồ, phong bì mở đầu, giọt mưa, lửa lò sưởi.
- Thêm ảnh vào scrapbook chưa thử với file thật.

## Đang chờ chủ repo

- Chuyển repo sang riêng tư, tạo project Vercel.
- Ngày và một câu cho từng nhóm ảnh, ngày của các bó hoa, bài hát, lá thư.
