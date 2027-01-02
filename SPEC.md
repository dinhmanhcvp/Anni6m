# Spec: game nhà và vườn 3D

Bản 2, 26/12/2026. File này là nguồn chung để biết phải làm gì và đã tới đâu. Repo đang công khai, nên ở đây không ghi tên thật, ngày riêng, ảnh hay lời thư.

## 1. Tiến độ

| Phần | Số mục | Xong | Đang làm hoặc đã vào game | Chưa làm |
| --- | --- | --- | --- | --- |
| Nhân vật (NV) | 16 | 0 | 16 | 0 |
| Nhà và phòng (NH) | 18 | 0 | 18 | 0 |
| Đồ trong nhà (DO) | 35 | 0 | 32 | 3 |
| Phòng hoa (PHH) | 4 | 0 | 4 | 0 |
| Vườn (VU) | 20 | 0 | 20 | 0 |
| Phố và tiệm hoa (PH) | 18 | 0 | 9 | 9 |
| Tính năng (TN) | 25 | 0 | 23 | 2 |
| Nơi tham quan (TG) | 1 | 0 | 1 | 0 |

**Trạng thái của một mục:** `chưa` → `đang` → `dựng xong` (có file mô hình, đã xem ở cỡ điện thoại) → `vào game` → `xong` (qua hết phần kiểm tra của mục đó). Chỉ tính là Xong khi tới bước cuối.

**Ưu tiên:** `P1` không có thì không tặng được. `P2` có thì đẹp hơn hẳn. `P3` làm nếu còn thời gian.

**(đề xuất)** nghĩa là người đặt game chưa duyệt.

## 2. Game là gì

Một thế giới 3D nhỏ, ấm và thong thả, chơi trên điện thoại cầm dọc. Nhân vật chính sống trong căn nhà một tầng có vườn rộng, đi bộ ra con phố có tiệm hoa. Người chơi trang trí nhà, trồng hoa, thay đồ, trang điểm và gặp lại kỷ niệm trong những việc nhỏ. Không đếm giờ, không thua.

Ba điều quan trọng nhất, theo thứ tự:
1. Mọi thứ nhìn gần đều đẹp, kể cả món nhỏ nhất.
2. Đi lại mượt và dễ bằng một ngón tay.
3. Không mất dữ liệu đã bày.

## 3. Phong cách 3D

- **Hình khối:** mềm, tròn, hơi dày như đồ chơi gỗ và vải nỉ. Cạnh nào cũng bo. Không viền đen.
- **Tỉ lệ:** nhân vật cao 1,40 m, khoảng 4 đầu. Cửa cao 2,1 m, bàn cao 0,42 đến 0,62 m, theo cỡ nhân vật.
- **Bề mặt:** ít bóng (roughness 0,6 đến 0,95). Chỉ men sứ, kim loại, giày, nước được bóng.
- **Màu:** đậm vừa và ấm. Hồng đất, đỏ rượu, kem, gỗ mật ong, xanh lá, xanh lam nhạt.
- **Chi tiết:** hoa văn vải, đan mây, vân gỗ nằm trong ảnh bề mặt. Nơ, cúc, ren, tay nắm, gân lá là hình khối thật.
- **Bóng tối góc khe:** nướng sẵn vào màu đỉnh, để máy yếu vẫn thấy khối.
- **Ánh sáng:** một đèn nắng vàng có bóng đổ mềm, một đèn trời hồng kem. Chiều tối thêm đèn vàng ở cửa sổ và đèn đường.

## 4. Bản đồ của bản tặng

```
[Vườn bí mật]
      | cửa nhỏ ở rào phía tây
 [Vườn hoa] - [CĂN NHÀ] - [Góc xích đu]
                 |
              [Cổng]
                 |  lối đá qua đồng cỏ, khoảng 35 m
                 |
 [Quán nhỏ] - [PHỐ LÁT ĐÁ] - [TIỆM HOA]
                 |
          [Buồng chụp ảnh]
```

| Mã | Nơi | Cỡ | Vào được | Ưu tiên |
| --- | --- | --- | --- | --- |
| N1 | Căn nhà: phòng khách, phòng ngủ, hiên | 10 × 7 m | có | P1 |
| N2 | Phòng hoa, cuối nhà | 4 × 4 m | có | P1 |
| N3 | Vườn quanh nhà: vườn hoa, góc xích đu, cổng, vườn bí mật | 34 × 30 m | có | P1 |
| N4 | Lối đá qua đồng cỏ | dài 35 m | có | P1 |
| N5 | Phố lát đá | dài 32 m | có | P1 |
| N6 | Tiệm hoa trên phố | 6 × 5 m | có | P1 |
| N7 | Buồng chụp ảnh trên phố (đề xuất) | 2 × 2 m | có | P3 |
| N8 | Quán nhỏ trên phố (đề xuất) | 5 × 5 m | có | P3 |
| N9 | Hai mặt tiền phụ: tiệm sách, tiệm bánh (đề xuất) | | không | P3 |
| N10 | Sân khấu cưới: nạp riêng, đi vào từ phòng váy cưới; thảm lụa, hoa voan khổng lồ, đèn chùm, chim giấy, đồi hoa; tối lúc vào, bừng sáng khi tới giữa | 19 × 24 m | có | P1, có trong game từ 30/12; còn thiếu nhân vật thứ hai (NV-13) |

Tên tiệm và biển hiệu đều tự đặt, không dùng thương hiệu thật. Tiệm hoa làm trước. N7, N8, N9 chỉ làm khi còn giờ; hai cảnh kỷ niệm gắn với chúng đã có chỗ thay trong nhà.

## 5. Quy ước file mô hình

- File `.glb`, đơn vị mét, gốc toạ độ ở giữa chân món đồ, mặt trước quay về +Z (trong three.js), trục Y hướng lên.
- Vật liệu chuẩn PBR, có màu đỉnh. Ảnh bề mặt WebP, cạnh tối đa 512 px, riêng khuôn mặt 1024 px.
- Phần đổi màu được có vật liệu riêng, tên kết thúc bằng `_mau`.
- Phần chuyển động được là node riêng, ví dụ `canh_cua`, `mai_nha`, `dia_nhac`. Trục xoay nằm đúng gốc node.
- Mỗi file kèm một dòng trong `danh-muc.json`: mã, file, số tam giác, kích thước, bề mặt đặt được (sàn, tường, bàn).

**Mức nặng cho phép**

| Loại | Tam giác tối đa |
| --- | --- |
| Nhân vật với một bộ đồ | 52.000 (mô hình mới đo khoảng 70.500, chưa kể nét viền; máy chậm thì tự bỏ nét viền) |
| Món lớn (giường, ghế, tủ) | 6.000 |
| Món vừa và nhỏ | 2.500 |
| Cây lớn, bó hoa | 5.000 |
| Bông hoa trong vườn (nhân bản nhiều) | 250 |
| Cả khung nhìn, lúc nặng nhất | 250.000 |

Lần tải đầu dưới 10 MB. Nơi nào tới gần mới tải nơi đó.

**Một mô hình được tính là dựng xong khi:** đúng cỡ và đúng gốc, không có mặt lật ngược hay kẽ hở nhìn thấy được, đẹp khi chụp gần lẫn khi thu về cỡ điện thoại, trong mức nặng, có trong `danh-muc.json`.

## 6. Nhân vật (NV)

Một bộ xương 24 khớp cho tất cả. Mỗi món đồ là một lưới riêng trong cùng file, bật tắt theo tên.

| Mã | Mục | Yêu cầu | Ưu tiên | Trạng thái | Buổi |
| --- | --- | --- | --- | --- | --- |
| NV-01 | Thân, tay, chân | Có đủ ngón tay, khớp gập không gãy | P1 | vào game 28/12: bản C6, cổ theo mức người đặt game chọn, lưng thẳng, khớp và động tác làm lại | B1 |
| NV-02 | Khuôn mặt nhiều lớp | Mắt mở, nhắm, cười; miệng cười, há, chữ o; lông mày; má; mỗi lớp là ảnh trong suốt 1024 px | P1 | vào game (mô hình `.glb`), dáng mặt bản A (27/12); góc nghiêng và tóc cạnh tai chờ người đặt game xem | B1 |
| NV-03 | Trang điểm | Phấn mắt, má, son đổi màu và độ đậm được, 3 điểm nhấn | P1 | vào game (mô hình `.glb`) | B1 |
| NV-04 | Tóc: dài gợn sóng, buộc cao, tết hai bên | Đổi màu được, đuôi tóc đung đưa | P1 | vào game: tóc dài; buộc cao và tết lệch vai từ 1/1 | B1 |
| NV-05 | Váy hoa nhí | Cổ trắng, nơ, ren gấu, nơ lưng | P1 | vào game (mô hình `.glb`) | B1 |
| NV-06 | Váy trắng tay phồng | Vải thêu chìm, ren | P1 | vào game (mô hình `.glb`); váy may lại theo ảnh đã vào game, đối chiếu lại với ảnh 2/1: khớp | B1 |
| NV-07 | Váy đen chấm bi | | P1 | vào game (mô hình `.glb`); váy may lại theo ảnh đã vào game, đối chiếu lại với ảnh 2/1: khớp | B1 |
| NV-08 | Áo dài trắng | Tà trước sau tách rời, quần lụa, thêu cành hoa | P1 | vào game (mô hình `.glb`); 28/12 ngồi được, tà bay khi chạy | B1 |
| NV-09 | Áo khoác lông be, áo len trắng | Mặc ngoài váy, tay váy tự ẩn | P2 | vào game (mô hình `.glb`) | B1 |
| NV-10 | Giày búp bê, sneaker | Kèm tất | P1 | vào game (mô hình `.glb`) | B1 |
| NV-11 | Phụ kiện: kẹp hoa, dây chuyền, vòng tay | | P1 | vào game (mô hình `.glb`) | B1 |
| NV-12 | Động tác | Đứng yên, đi, chạy, ngồi, vẫy tay, tưới hoa, ôm hoa. Vòng lặp không giật | P1 | vào game: đi, đứng, ngồi, vẫy tay, tưới hoa; ôm hoa dùng khi phối váy cưới | B1 |
| NV-13 | Nhân vật thứ hai (người tặng) | Tóc ngắn đen, áo thun trắng, quần tối màu; đứng, đi, vẫy, ôm hoa. Xuất hiện ở đoạn kết | P1 | vào game 30/12 ở sân khấu cưới: mặc vest, đứng đợi, vẫy tay, chớp mắt, cười, đứng cạnh nhau; đoạn kết từ 1/1 | B8 |
| NV-14 | Mèo | Ngủ, ngồi, đi, vuốt được; dẫn tới kỷ niệm | P1 | vào game 28/12: mèo con vằn xám tự đi lại, ngồi, về nệm ngủ, lên xuống tầng theo, vuốt được; tên trên vòng cổ đang chờ; 2/1 có nhà vải, mèo chui vào ngủ qua cửa; 29/12 vuốt xong thì dẫn tới món kỷ niệm đang chờ và ngồi đợi | B8 |
| NV-15 | Bộ trang điểm nhiều kiểu | Phấn mắt, má, son, cọ, gương; hộp chạm hoa nổi, hoa văn và tên tự nghĩ, không sao mẫu hãng nào | P2 | xong mô hình 29/12: ba bộ (hồng, sương, đêm); vào game 29/12: mục Bộ trang điểm, bộ đang chọn bày trên bàn trang điểm | từ 29/12 |
| NV-16 | Trang sức hoa pha lê | Hoa tai, vòng cổ, vòng tay, nhẫn, cài tóc; lấp lánh nhẹ khi xoay | P2 | xong mô hình 29/12: năm món, ba màu, đã thử đeo; vào game 29/12: mục Trang sức trong tủ đồ, năm món, ba màu; vòng cổ tự ẩn khi áo kín cổ | từ 29/12 |

Nhân vật là hình minh hoạ gốc, không mô phỏng khuôn mặt người thật.

## 7. Nhà (NH)

| Mã | Mục | Yêu cầu | Ưu tiên | Trạng thái | Buổi |
| --- | --- | --- | --- | --- | --- |
| NH-01 | Vỏ nhà một tầng | Tường kem, chân tường đá, góc bo; đi vào được | P1 | vào game: nay là nhà hai tầng (nặn bằng mã, `src/ba-chieu`) | B1 |
| NH-02 | Mái ngói đỏ cam | Từng hàng ngói có khối; node riêng, ẩn khi vào nhà | P1 | vào game (nặn bằng mã, `src/ba-chieu`) | B1 |
| NH-03 | Cửa chính vòm, cửa phòng | Cánh mở được, tay nắm, kính ô nhỏ | P1 | vào game (nặn bằng mã, `src/ba-chieu`); cửa thông phòng là ô vòm trống | B1 |
| NH-04 | Cửa sổ vòm có bồn hoa | Khung, rèm, bồn hoa đầy hoa | P1 | vào game (nặn bằng mã, `src/ba-chieu`) | B1 |
| NH-05 | Hiên gỗ | Bậc thềm, lan can, cột, đèn hiên | P1 | vào game (nặn bằng mã, `src/ba-chieu`) | B1 |
| NH-06 | Ống khói, máng, biển số nhà | Biển để trống chỗ số | P2 | vào game 30/12: ống khói, máng, biển số tự viết | B2 |
| NH-07 | Phòng khách: tường, ốp gỗ, sàn | Giấy hoa, đổi 5 kiểu tường, 3 kiểu sàn | P1 | vào game: 5 giấy tường, 3 kiểu sàn, đổi được; 28/12 giấy hoa dày hoa hơn, góc tường và chân đồ có bóng mềm | B2 |
| NH-08 | Phòng ngủ: tường, sàn | Như trên | P1 | vào game: phòng ngủ bên trái, đủ đồ; 28/12 thêm kệ treo, pouf, sách | B2 |
| NH-09 | Cánh cửa buộc nơ vào phòng hoa | Nơ tuột ra được | P1 | dựng xong, chưa vào game: mô hình là cửa chữ nhật gỗ hồng, không khớp lỗ cửa vòm của nhà kem gỗ sồi; cần vẽ lại cửa vòm và cho xem mẫu trước | B2 |
| NH-10 | Phòng thay đồ váy cưới | Bục tròn ở giữa, váy trên giá, vòng đèn, ba gương viền bóng; xem HANDOFF-3d | P1 | vào game 28/12: bục, vòng đèn, ba gương soi được, giá treo, bàn trang điểm; chưa thử trên máy thật | 28/12 |
| NH-11 | Tầng hai và cầu thang | Cùng khung với tầng dưới; chạm thang thì tự bước lên | P1 | vào game 28/12: 14 bậc, tự bước lên xuống, tủ nhỏ dưới gầm thang | sau NH-10 |
| NH-12 | Phòng ngủ to | 6,4 × 5,2 m, trên phòng khách | P1 | vào game 28/12: giường giữa hai cửa sổ, sofa, bàn trang điểm; giường màn rủ chưa | sau NH-11 |
| NH-13 | Bếp và bàn ăn | Chỗ phòng ngủ cũ, tầng dưới | P2 | vào game 31/12: bếp kem gỗ sồi có góc ăn, bàn ghế đèn dời và đổi màu được; bếp cũ đổi lại được | |
| NH-14 | Góc đọc sách, dán scrapbook | Tầng trên, cạnh cầu thang | P2 | vào game 28/12 | |
| NH-15 | Ban công | Trên hiên, trước phòng ngủ | P3 | vào game 28/12: bước ra được từ phòng ngủ | |
| NH-16 | Ba kiểu nhà trên cùng khung | Ngói đỏ, gỗ trắng mái xanh, gạch hồng mái dốc | P1 | vào game 28/12: bốn kiểu màu mái, tường, cửa, đổi ngoài vườn; thêm kiểu nhà hiện đại 29/12 | sau NH-12 |
| NH-17 | Cảnh núi nhìn từ ban công | Núi mây kiểu Tam Đảo, núi đá vôi kiểu Ninh Bình; lớp phẳng nhẹ, mây trôi chậm | P2 | vào game 29/12: tranh núi vẽ sẵn, một lượt vẽ, tô màu theo buổi; mây trôi mới; giữ sông có thuyền và nút Ngắm núi; chưa đi tới được | từ 29/12 |
| NH-18 | Nhà hiện đại ấm cúng | Tường kem, gỗ ấm, kính lớn, sân thượng có giàn hoa, sân nhiều cây hoa và xích đu; giữ mặt bằng 6 phòng | P1 | vào game 29/12: vỏ nhà, ban công, sân nhiều cây hoa, đèn cọc, đủ 6 phòng, là kiểu mặc định; 29/12 lên được sân thượng từ góc đọc sách, ngồi ghế dài ngắm trời | sau NH-12 |
| NH-19 | Mặt trước kem và gỗ sồi sáng | Tường kem bo góc, nan gỗ, đèn giấu, hàng rào và cổng cùng kiểu; nhà cũ giữ làm một kiểu | P1 | vào game 30/12, là kiểu mặc định; cả sân, rào, cổng, lối đá; đổi màu được; chờ thử trên iPhone | từ 30/12 |
| NH-20 | Phòng khách kem và gỗ sồi sáng | Trần giật cấp, đèn giấu, bục gỗ, sofa kem lớn, 15 món dời và đổi màu được | P1 | vào game 30/12: bày cả phòng một chạm ở tab Bộ phối, 15 món dời và đổi màu được; trần chưa dùng | từ 30/12 |
| NH-21 | Bếp và phòng ngủ cùng kiểu | Xem hình mẫu trong HANDOFF-3d | P1 | phòng ngủ vào game 30/12, bếp vào game 31/12 | từ 30/12 |
| NH-22 | Phòng tắm sau phòng ngủ | Bồn hình trứng, góc sen kính, gương viền sáng | P2 | vào game 31/12, có cửa vòm từ phòng ngủ | từ 30/12 |
| NH-23 | Góc đọc sách, phòng thay đồ, sảnh cùng kiểu | Giữ bục, vòng đèn, gương của phòng thay đồ | P2 | vào game 31/12 cả góc đọc, phòng thay đồ và phòng hoa: 14 bó trong hốc vòm và kệ treo, phối váy cưới như cũ | từ 31/12 |
| NH-24 | Bảng trang trí chia tab | Phòng, Nội thất, Đồ nhỏ, Mặt ngoài, Bộ phối; chạm vào đâu mở đúng tab đó, hoàn tác | P1 | vào game 30/12: tường, ốp, sàn, đèn, rèm, khung cửa, mặt ngoài, sáu bộ phối; thêm lựa chọn bằng dữ liệu | |

## 8. Đồ trong nhà (DO)

Thứ tự dựng từ trên xuống, món người chơi thấy trước và gần nhất làm trước.

| Mã | Món | Điểm phải có | Ưu tiên | Trạng thái | Buổi |
| --- | --- | --- | --- | --- | --- |
| DO-01 | Ghế mây trứng | Đan mây, nệm, gối thêu | P1 | vào game (mô hình `.glb`) | B2 |
| DO-02 | Tách trà và đĩa lót | Men bóng, hoa vẽ, mặt trà | P1 | vào game (mô hình `.glb`) | B2 |
| DO-03 | Bàn trà tròn | Vân gỗ, khăn ren | P1 | vào game (nặn bằng mã, `src/ba-chieu`) | B2 |
| DO-04 | Sofa nhung | Nút bấm, gối | P1 | vào game (nặn bằng mã, `src/ba-chieu`) | B2 |
| DO-05 | Thảm tròn tua rua | Hoa văn viền | P1 | vào game (nặn bằng mã, `src/ba-chieu`) | B2 |
| DO-06 | Kệ sách | Sách nhiều cỡ, đồ nhỏ | P1 | vào game (nặn bằng mã, `src/ba-chieu`) | B2 |
| DO-07 | Máy hát đĩa | Đĩa quay, kim hạ được | P1 | vào game 30/12: đĩa quay, kim hạ | B2 |
| DO-08 | Đèn cây | Sáng tắt | P1 | vào game (nặn bằng mã, `src/ba-chieu`), bật tắt được, đêm có quầng sáng | B2 |
| DO-09 | Cuốn scrapbook trên bàn | Mở ra màn hình scrapbook | P1 | vào game (nặn bằng mã, `src/ba-chieu`) | B2 |
| DO-10 | Giường gỗ, chăn chần, gối | | P1 | vào game (mô hình `.glb`) | B3 |
| DO-11 | Tủ quần áo | Cánh mở, mở màn hình thay đồ | P1 | vào game (mô hình `.glb`), mở cánh khi thay đồ | B3 |
| DO-12 | Bàn trang điểm có gương | Son, cọ, lọ; mở màn hình trang điểm | P1 | vào game (mô hình `.glb`) | B3 |
| DO-13 | Gương đứng | | P2 | vào game: ba dáng trong phòng thay đồ | B10 |
| DO-14 | Tủ đầu giường, đèn nấm | Đèn sáng tắt | P1 | vào game (nặn bằng mã, `src/ba-chieu`); bản .glb chưa dùng vì liền đèn | B3 |
| DO-15 | Gấu bông | | P2 | vào game (nặn bằng mã, `src/ba-chieu`) | B10 |
| DO-16 | Chậu cây lá to | | P1 | vào game (nặn bằng mã, `src/ba-chieu`) | B3 |
| DO-17 | Chậu dây leo treo | | P2 | vào game 30/12, hai dáng; thêm ba kiểu treo trần 31/12 | B10 |
| DO-18 | Khung tranh, khung ảnh | Thay ảnh được | P1 | vào game 30/12: bốn tranh vẽ sẵn hoặc ảnh từ máy | B3 |
| DO-19 | Kệ treo tường | | P2 | vào game (nặn bằng mã, `src/ba-chieu`) | B10 |
| DO-20 | Dây đèn | Sáng tắt | P1 | vào game (nặn bằng mã, `src/ba-chieu`), bật tắt được | B3 |
| DO-21 | Giỏ len | Cuộn len, que đan | P2 | vào game (nặn bằng mã, `src/ba-chieu`) | B10 |
| DO-22 | Chồng sách, kính | | P2 | vào game 30/12 | B10 |
| DO-23 | Lọ hoa | Cắm được hoa hái từ vườn | P1 | vào game (nặn bằng mã, `src/ba-chieu`); cắm được hoa vườn, cả hoa hiếm | B3 |
| DO-24 | Quả cầu kính có thuyền (đề xuất) | Lắc thì tuyết bay, dùng cho cảnh K6 | P1 | vào game 29/12, trên sân thượng | B3 |
| DO-25 | Bếp nhỏ: ấm nước, tủ, cốc treo | | P2 | vào game 31/12, liền tủ bếp kem | B10 |
| DO-26 | Bàn ăn, hai ghế | | P2 | vào game 31/12: bàn tròn, ba ghế, đèn thả | B10 |
| DO-27 | Lò sưởi | Lửa bập bùng | P2 | vào game (nặn bằng mã, `src/ba-chieu`), có lửa, bật tắt được | B10 |
| DO-28 | Rèm vải | Kéo được | P1 | vào game 30/12: kéo được, đổi vải và màu; kính mặt nam có rèm ở mọi phòng từ 2/1 | B3 |
| DO-29 | Bánh kem hoa lan | Nến thổi tắt được, dùng cho cảnh mở đầu | P1 | vào game 30/12: thổi nến được | B3 |
| DO-30 | Ghế băng hiên, chuông gió | | P2 | vào game 31/12, bày trong nhà; ngoài hiên chưa | B10 |
| DO-31 | Ly nước dưa hấu, gương tay có nơ | Pha được, lau gương được, dùng cho cảnh K2 | P1 | ly nước vào game 29/12; gương tay mới dựng xong | B9 |
| DO-32 | Góc chụp ảnh: rèm đổi 5 phông, máy in dải ảnh | Dùng cho cảnh K4 | P1 | vào game 30/12: phòng ngủ góc đông bắc, năm phông, dải bốn ảnh | B9 |
| DO-33 | Ba kiểu mỗi món cho phòng ngủ, phòng thay đồ | Giường, tủ quần áo, bàn trang điểm, tủ đầu giường, ghế đôn, đèn, gương đứng, bục; đổi kiểu, màu, chất liệu | P1 | vào game 28/12: đủ tám loại, mỗi loại ba dáng, đổi màu và chất liệu | |
| DO-34 | Hai kiểu mỗi món cho phòng khách | Sofa, bàn trà, kệ sách, thảm, ghế; kiểu thứ ba sau bản tặng | P1 | vào game 28/12: sofa, bàn trà, thảm ba dáng; kệ sách, ghế bành hai dáng; thêm tủ thấp, đèn ngủ, tranh, gương, lọ hoa, cây, chậu nhỏ, thú bông, kệ treo | |
| DO-35 | Váy cưới phối năm phần | Thân, chân váy, tay, khăn voan, hoa cầm tay | P1 | vào game 28/12: đủ kiểu của năm phần, khăn voan mới, ba dáng bục; mặc thử hoặc đặt lên giá | |

## 9. Phòng hoa (PHH)

| Mã | Mục | Yêu cầu | Ưu tiên | Trạng thái | Buổi |
| --- | --- | --- | --- | --- | --- |
| PHH-01 | Căn phòng: vòm giữa, ba tầng kệ, ánh sáng từng kệ | Chứa được bao nhiêu bó cũng được, kệ dài thêm | P1 | vào game: hai kệ vòm và bệ giữa phòng | B4 |
| PHH-02 | Mười bốn bó hoa trong lọ | Mỗi bó đúng loại hoa, giấy gói và nơ; từng bông có cánh thật | P1 | vào game: đủ 14 bó, bản nhẹ trên kệ, bản đẹp khi ngắm gần | B4 |
| PHH-03 | Lọ trống và tấm thẻ | | P1 | vào game: lọ trống, thẻ còn chữ tạm | B4 |
| PHH-04 | Bộ hoa dùng chung: hồng, hồng nhiều cánh, ly, cẩm chướng, đồng tiền, hoa xanh nhỏ, nụ, nhành lá | Ghép được bó mới | P1 | vào game (mô hình `.glb`) | B4 |

Mười bốn bó, mã A tới N như trong `danh-muc.json`; bó F (ly, cẩm chướng, nơ kem) đứng trên bệ giữa phòng, các bó khác xếp theo thứ tự đã ghi trong tài liệu riêng.

## 10. Vườn và lối đi (VU)

| Mã | Mục | Yêu cầu | Ưu tiên | Trạng thái | Buổi |
| --- | --- | --- | --- | --- | --- |
| VU-01 | Mặt đất, đồi thoai thoải | Cỏ hai sắc, mép mềm | P1 | vào game (nặn bằng mã, `src/ba-chieu`); 28/12 thêm ảnh nền: mép lối cát, sỏi, bóng chân mềm | B5 |
| VU-02 | Cỏ khóm | Nhân bản, lay theo gió | P1 | vào game (nặn bằng mã, `src/ba-chieu`) | B5 |
| VU-03 | Lối đá | Từng phiến có khối | P1 | vào game (nặn bằng mã, `src/ba-chieu`); 28/12 thêm sỏi, cỏ ba lá dọc mép, bóng dưới phiến | B5 |
| VU-04 | Cổng vòm hoa hồng | Cánh cổng mở | P1 | vào game (nặn bằng mã, `src/ba-chieu`); cánh cổng luôn mở; có file 3D đẹp hơn ở `mo-hinh/`; 28/12 lá hồng bám sát cành, đưa theo gió | B5 |
| VU-05 | Hàng rào gỗ trắng | Đoạn thẳng, góc | P1 | vào game (nặn bằng mã, `src/ba-chieu`); 28/12 thêm bóng và cỏ chân rào | B5 |
| VU-06 | Hòm thư | Nắp và cờ | P1 | vào game (nặn bằng mã, `src/ba-chieu`); 29/12 làm lại thân và cửa hòm; thư ló ra khi đủ sáu kỷ niệm | B5 |
| VU-07 | Luống đất trồng | Bốn chặng: hạt, mầm, nụ, nở | P1 | vào game: gieo, tưới, dời, nhổ, bốn chặng lớn | B5 |
| VU-08 | Hoa cúc hoạ mi | Mầm, nụ, nở | P1 | vào game (nặn bằng mã, `src/ba-chieu`) | B6 |
| VU-09 | Hoa tulip | như trên | P1 | vào game (nặn bằng mã, `src/ba-chieu`) | B6 |
| VU-10 | Hoa oải hương | như trên | P1 | vào game (nặn bằng mã, `src/ba-chieu`) | B6 |
| VU-11 | Hoa hướng dương | như trên | P1 | vào game (nặn bằng mã, `src/ba-chieu`) | B6 |
| VU-12 | Hoa cẩm tú cầu | như trên | P1 | vào game (nặn bằng mã, `src/ba-chieu`) | B6 |
| VU-13 | Hoa thược dược | như trên | P1 | vào game 30/12: bốn chặng, năm màu | B6 |
| VU-14 | Sáu hoa hiếm | Mỗi bông một dáng, có phát sáng nhẹ | P1 | 29/12 có hình mẫu mới (sao, trăng, đèn lồng, tim, bướm, pha lê), duyệt và vào game tối 2/1: mỗi kỷ niệm tặng một hạt, mỗi loài một khóm, đêm tự sáng, cắm lọ và ép scrapbook được; chờ thử trên iPhone | B6 |
| VU-15 | Cây hoa anh đào | Cánh rơi | P1 | vào game (nặn bằng mã, `src/ba-chieu`); 28/12 hoa năm cánh tròn, tán đưa theo gió | B5 |
| VU-16 | Cây tròn, cây thông, bụi | | P1 | vào game (nặn bằng mã, `src/ba-chieu`) | B5 |; 28/12 tán lá thật, thông mềm hơn
| VU-17 | Xích đu gỗ đôi | Đu được | P1 | vào game (mô hình `.glb`), ngồi đung đưa được | B6 |
| VU-18 | Bình tưới, túi hạt, kéo | | P1 | vào game 30/12: bình tưới, túi hạt, kéo | B6 |
| VU-19 | Đèn đất, đèn lồng, đom đóm | | P2 | vào game: đèn vườn, đèn hiên, sáng ban đêm; 29/12 có đom đóm buổi tối | B10 |
| VU-20 | Vườn bí mật: cửa thấp phủ dây leo, sáu luống, ghế đôi | Mỗi kỷ niệm đã mở thì một luống nở hoa hiếm của kỷ niệm ấy; ngồi ghế đôi được | P1 | vào game 3/1: cửa ở hàng rào phía tây, cạnh luống hoa; vườn là một nơi riêng, lúc nào cũng chạng vạng; chưa thử trên iPhone | B6 |

Hai cây con ở cổng lớn dần theo từng kỷ niệm (đề xuất).

## 11. Phố (PH)

| Mã | Mục | Yêu cầu | Ưu tiên | Trạng thái | Buổi |
| --- | --- | --- | --- | --- | --- |
| PH-01 | Mặt phố lát đá, vỉa hè | Đá có khối, rãnh | P1 | đang: vỉa hè trước tiệm; mặt phố chưa | B7 |
| PH-02 | Tiệm hoa: mặt tiền | Mái hiên kẻ sọc, biển gỗ, cửa kính, xe đạp chở hoa | P1 | vào game (mô hình `.glb`); 29/12 lưng tiệm có mái ngói, cửa sổ sáng đèn, giàn hồng leo | B7 |
| PH-03 | Tiệm hoa: bên trong | Tường, sàn gạch, kệ bậc, tủ mát kính | P1 | vào game (mô hình `.glb`) | B7 |
| PH-04 | Quầy bó hoa | Giấy gói, cuộn ruy băng, kéo, máy tính tiền cổ | P1 | vào game (mô hình `.glb`); chưa bấm được | B7 |
| PH-05 | Xô hoa 8 loại | Dùng bộ hoa PHH-04 | P1 | vào game: trên kệ bậc, ngửi hoa được | B7 |
| PH-06 | Bàn tự bó hoa (đề xuất) | Chọn hoa, giấy, nơ; mang bó về nhà | P2 | chưa | B8 |
| PH-07 | Đèn đường | Sáng khi chiều tối | P1 | vào game (mô hình `.glb`) | B7 |
| PH-08 | Ghế dài, chậu hoa, thùng thư | | P1 | vào game: ghế, chậu hoa; 29/12 ngồi được ghế trước tiệm và ghế dưới gốc cây | B8 |
| PH-09 | Cây phố trong bồn | | P1 | dựng xong | B8 |
| PH-10 | Dây cờ và đèn vắt ngang phố | | P3 | chưa | nếu dư |
| PH-11 | Buồng chụp ảnh (đề xuất) | Rèm đổi 5 phông, máy in dải ảnh | P3 | chưa | nếu dư |
| PH-12 | Quán nhỏ: mặt tiền, 2 bàn ngoài hiên (đề xuất) | | P3 | chưa | nếu dư |
| PH-13 | Quán nhỏ: ghế xanh, ly nước dưa hấu, gương nơ (đề xuất) | Dùng cho cảnh K2 | P3 | chưa | nếu dư |
| PH-14 | Tiệm sách, tiệm bánh, chỉ mặt tiền (đề xuất) | | P3 | chưa | nếu dư |
| PH-15 | Cây thông có đèn và quả bông trắng | Dùng cho cảnh K3 | P1 | vào game 29/12, đứng trong vườn | B9 |
| PH-16 | Người bán hoa | Đứng, vẫy, cười | P2 | chưa | B8 |
| PH-17 | Cổng chào đầu phố | | P3 | chưa | nếu dư |
| PH-18 | Chim sẻ, bướm | | P3 | chưa | nếu dư |

## 12. Kỷ niệm và đoạn kết

Mỗi cảnh: một món đồ, một động tác tay, ảnh thật hiện ra, một hạt hoa hiếm.

| Mã | Cảnh | Ở đâu | Cần mục |
| --- | --- | --- | --- |
| K0 | Mở đầu: thổi nến bánh kem, thấy bó hoa số 6 (đề xuất) | Phòng khách | DO-29, PHH-02 |
| K1 | Bó hoa trước cửa, mở phòng hoa | Hiên, phòng hoa | NH-09, PHH-01 |
| K2 | Ly nước dưa hấu | Phòng khách; dời ra quán nhỏ nếu có quán | DO-31 |
| K3 | Đêm treo đèn | Phố | PH-15 |
| K4 | Buồng chụp ảnh | Góc phòng ngủ; dời ra phố nếu có buồng | DO-32 |
| K5 | Chiếc đĩa không nhãn, cảnh cuối | Phòng khách | DO-07 |
| K6 | Chuyến thuyền, trong quả cầu kính (đề xuất) | Kệ phòng khách | DO-24 |
| KT | Đoạn kết: vườn đêm, nhân vật thứ hai chờ ở cổng, lá thư | Vườn, cổng | NV-13, VU-14 |

Trong game từ 29/12, theo thứ tự này: bó hoa ở hiên, ly dưa hấu trên bàn trà, cây thông treo đèn trong vườn, dải ảnh ở tủ đầu giường, chiếc đĩa cạnh máy hát, quả cầu kính trên sân thượng, rồi lá thư ở hòm thư. Thứ tự là đề xuất. K0 chưa có. Từ 1/1 có đoạn kết ở cổng vườn với nhân vật thứ hai, xong vẫn chơi tiếp được; mở kỷ niệm thì máy quay lượn sang bên để thấy mặt nhân vật.

**Xong khi:** chơi được từ đầu tới cuối không kẹt, bỏ dở giữa chừng mở lại vẫn đúng chỗ, và chưa có ảnh thật thì hiện khung giữ chỗ.

## 13. Tính năng (TN), bên code cập nhật trạng thái

| Mã | Tính năng | Xong khi | Ưu tiên | Trạng thái | Buổi |
| --- | --- | --- | --- | --- | --- |
| TN-01 | Đi lại bằng một ngón, chạy khi kéo xa | Không kẹt tường, không rơi khỏi đất | P1 | vào game: rê để đi, chạm để đi tới, tránh vật cản; chưa thử trên máy thật | B1 |
| TN-02 | Máy quay đi theo | Không xuyên tường; xoay bằng ngón thứ hai | P1 | vào game: tránh cây và nhà; chưa thử trên máy thật | B1 |
| TN-03 | Vào nhà liền mạch, mái tự ẩn | Không màn hình chờ | P1 | vào game | B1 |
| TN-04 | Tải từng nơi khi tới gần | Không khựng quá nửa giây | P1 | xong phần mã 30/12, chờ thử trên iPhone | B2 |
| TN-05 | Chạm để dùng đồ | Ngồi, bật đèn, mở tủ, vuốt mèo | P1 | vào game: sổ, mèo, máy hát, đèn, lò sưởi, ngồi, tủ đồ, bàn trang điểm | B2 |
| TN-06 | Bày đồ trong nhà 3D | Kéo, xoay, đổi màu, cất, hoàn tác | P1 | vào game: kéo, xoay, cỡ, màu, nhân đôi, cất, hoàn tác, tường và sàn; thử bằng bản giả lập, chưa thử trên máy thật | B3 |
| TN-07 | Thay đồ | Mọi món NV, đổi màu, lưu 4 bộ | P1 | vào game: 17 bộ váy áo, 6 áo khoác, giày, phụ kiện, ba kiểu tóc; 2/1 mở game luôn mặc đồ thường ngày, váy cưới chỉ mặc khi phối hoặc ra sân khấu | B3 |
| TN-08 | Trang điểm | Mọi lớp NV-02, NV-03; thấy ngay trên mặt | P1 | vào game: má, mắt, môi, điểm nhấn hiện trên mặt 3D | B3 |
| TN-09 | Trồng, tưới, hoa lớn dần | Hoa lớn cả khi tắt game, không héo | P1 | vào game | B5 |
| TN-10 | Hái hoa, cắm lọ | | P2 | vào game 29/12: hái khóm đã nở, cắm tới ba nhành vào lọ trong nhà | B10 |
| TN-11 | Scrapbook | Dán ảnh, viết, sticker, băng giấy, về trang ban đầu | P1 | vào game: chưa thử với ảnh thật | B7 |
| TN-12 | Phòng hoa | Chạm bó hiện ảnh, ngày, một câu; đổi chỗ được | P1 | vào game: xem từng bó, xoay được; ngày và lời là chữ tạm | B4 |
| TN-13 | Tiệm hoa: mua hoa, tự bó (đề xuất) | | P2 | đang: vào được tiệm, ngửi hoa; mua và tự bó chưa duyệt | B8 |
| TN-14 | Các cảnh kỷ niệm và đoạn kết | Theo mục 12 | P1 | vào game 29/12: sáu cảnh mở lần lượt, hộp kỷ niệm, lá thư ở hòm thư, chữ và ảnh tạm; mỗi thẻ tặng một hạt hoa hiếm từ 2/1; đoạn kết ở cổng vườn từ 1/1 | B9 |
| TN-15 | Tự lưu, mã lưu, file sao lưu | Tải lại trang vẫn nguyên | P1 | vào game: mã lưu có ở cả hai bản | B1 |
| TN-16 | Phong bì mật khẩu, mã hoá ảnh và thư | Không có mật khẩu thì không đọc được gì trong repo | P1 | vào game 29/12: phong bì mở đầu, câu mật khẩu, công cụ mã hoá `tools/rieng/`; đã thử với nội dung bịa, chờ nội dung thật; phong bì, tờ thư và hộp kỷ niệm vẽ sẵn vào game tối 2/1, chờ thử trên iPhone | B9 |
| TN-17 | Buổi sáng, chiều, tối | Đèn và trời đổi mềm | P1 | vào game: chuyển mềm | B6 |
| TN-18 | Mưa | | P2 | vào game | B10 |
| TN-19 | Nhạc nền, tiếng động | Tắt được, bật sau cú chạm đầu | P1 | vào game: có nút chỉnh ở cả hai bản | B9 |
| TN-20 | Mèo dẫn đường | | P2 | vào game 29/12 | B10 |
| TN-21 | Chạy mượt trên điện thoại | Từ 30 khung hình mỗi giây trên máy tầm trung | P1 | đang: 30/12 gộp đồ, số lượt vẽ giảm từ một phần tư tới một nửa; vườn mượt trên iPhone của người đặt game 2/1; các nơi khác chờ thử | B11 |
| TN-22 | Đưa lên Vercel | Mở được bằng link, có noindex | P1 | chưa | B12 |
| TN-23 | Phối váy cưới tại bục | Chọn từng phần, mặc thử hoặc trưng trên giá | P1 | vào game 28/12 |  |
| TN-24 | Đổi kiểu dáng từng món đồ | Hàng Kiểu trong khay bày đồ, giữ chỗ và góc quay | P1 | vào game 28/12: ba thẻ Kiểu, Màu, Chất liệu; giữ chỗ, hướng, màu gần nhất, đồ đặt bên trên |  |
| TN-25 | Đi hai tầng | Chạm thang tự lên xuống, máy quay theo tầng | P1 | vào game 28/12: chạm thang hoặc nút Lên tầng trên |  |
| TG-01 | Góc Ninh Bình | Bến thuyền, sông, núi đá vôi; đi dạo và ngồi thuyền | P2 | vào game 1/1: ra từ biển Bến thuyền ngoài cổng vườn; bến đá, cầu vòm, sông giữa hai vách núi, hang đèn vàng, đầm sen; hai người ngồi thuyền, bốn khoảnh khắc tự diễn, thả hoa đăng; chưa thử trên iPhone |  |

## 14. Lịch

Mỗi ngày một buổi khoảng 60 phút, bắt đầu 20:05 giờ Việt Nam, cả hai phần cùng làm. Cột Buổi trong các bảng trên theo mã ở đây. Làm theo thứ tự nhà, vườn, phòng hoa, tiệm hoa; nơi khác chỉ làm khi còn giờ (ghi "nếu dư").

| Buổi | Ngày | Mô hình | Code | Cuối buổi phải có |
| --- | --- | --- | --- | --- |
| B1 | 26/12 | Hoàn thiện nhân vật, vỏ nhà, mái, cửa, hiên | Đi lại, máy quay, vào nhà, tự lưu | Đi từ sân vào nhà |
| B2 | 27/12 | Phòng khách, chín món đầu | Tải từng nơi, chạm để dùng đồ | Phòng khách có đồ, ngồi được |
| B3 | 28/12 | Phòng ngủ, tủ, bàn trang điểm, đèn, bánh kem | Bày đồ, thay đồ, trang điểm | Đổi váy và son ngay trong game |
| B4 | 29/12 | Bộ hoa, chín bó, phòng hoa | Phòng hoa | Chạm bó hoa hiện khung ảnh |
| B5 | 30/12 | Đất, cỏ, lối đá, cổng, rào, cây | Trồng và tưới | Đi hết một vòng vườn |
| B6 | 31/12 | Sáu loại hoa, sáu hoa hiếm, xích đu, vườn bí mật | Sáng, chiều, tối | Hoa lớn qua bốn chặng |
| B7 | 1/1 | Mặt phố, tiệm hoa trong ngoài | Scrapbook trong thế giới 3D | Bước vào tiệm hoa |
| B8 | 2/1 | Nhân vật thứ hai, mèo, người bán hoa, đồ phố | Mua hoa, tự bó | Mang bó hoa về nhà |
| B9 | 3/1 | Đồ cho các cảnh kỷ niệm | Kỷ niệm, đoạn kết, mã hoá, âm thanh | Chơi từ đầu tới lá thư |
| B10 | 4/1 | Món P2 trong nhà, đèn vườn | Hái hoa, mèo dẫn đường, mưa | |
| B11 | 5/1 | Dựng lại những món yếu nhất | Giảm nặng, chạy mượt | Không thêm món mới sau buổi này |
| B12 | 6/1 | Sửa hình theo lỗi | Đưa lên Vercel, đưa ảnh thật đã mã hoá | Link thật mở được |
| B13 | 7/1 | Sửa hình theo lỗi | Thử trên máy thật, sửa lỗi | Bản cuối |

Ngày 8/1 để dự phòng.

**Đổi thứ tự từ 28/12 (đã duyệt đủ sáu phòng):** phòng thay đồ váy cưới, tầng hai và cầu thang, phòng ngủ to cùng các kiểu nội thất, hai kiểu nhà thêm, nội thất phòng khách. Phần còn lại của con phố: đề xuất dời sau 9/1, chưa có trả lời.

## 15. Sau bản tặng

- Mọi mục ghi "nếu dư" mà chưa kịp làm: quán nhỏ, buồng chụp ảnh trên phố, tiệm sách, tiệm bánh, cổng chào.
- Hồ có thuyền và đèn hoa sen, bên hồ có chòi.
- Bảy kiểu nhà còn lại, nhà kính.
- Bốn mùa, tuyết, cầu vồng.
- Thêm khách ghé vườn, trò thả đèn trời, trò pha trà, làm bánh.
- Bên trong tiệm sách, tiệm bánh.
- Thêm trang phục theo mùa, bảng chỉnh khuôn mặt.

## 16. Còn chờ người đặt game

Repo chuyển sang riêng tư; ngày và một câu cho từng bó hoa, từng bộ ảnh; bài hát; lá thư; câu mật khẩu (giữ riêng, không đưa vào đây); loại điện thoại sẽ chơi; duyệt các mục ghi (đề xuất).
