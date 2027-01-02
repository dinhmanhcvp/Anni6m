# Bàn giao

Cập nhật: 3/1/2027. Đọc file này trước, rồi `README.md` (cách chạy bản 2D) và `SPEC.md` (nội dung game, khi có).

## Đang ở đâu

Game có hai bản trong cùng repo:

- **Bản 2D** (`index.html`, `src/main.ts`): chạy trọn vẹn, giữ làm dự phòng. Phòng khách, bày đồ, thay đồ, trang điểm, vườn, scrapbook, phòng hoa, tự lưu, mã lưu, file sao lưu.
- **Bản 3D** (`the-gioi.html`, `src/ba-chieu/`): bản chính. Nhà hai tầng: phòng khách, phòng hoa, bếp ở dưới; phòng ngủ to, phòng thay đồ váy cưới, góc đọc sách, ban công ở trên; ngoài nhà là vườn và tiệm hoa cuối lối đá. Có thay đồ, trang điểm, bày đồ, trồng hoa, xem 14 bó hoa, xích đu, bốn kiểu trời, mưa, cài đặt, mã lưu.

Tiến độ từng mục nằm ở cột Trạng thái trong `SPEC.md`.

## Bản 3D: từng file trong `src/ba-chieu/`

| File | Việc | Còn dở |
| --- | --- | --- |
| `khoi.ts` | Bộ nặn hình: hộp bo, tiện tròn, ống, gối, lá, khối bồng; gom thành ít lưới | |
| `chat-lieu.ts` | Chất liệu, hoa văn tự vẽ (`giay:`, `san:`, `tham:`), gió, viền sáng mềm | |
| `kho-glb.ts` | Nạp `.glb` một lần, nhân bản, nhuộm màu theo tên vật liệu, gộp lưới chỉ có màu đỉnh | |
| `do.ts`, `do-ngu.ts` | Đồ nặn bằng mã: `dungDo(id, mau)` | |
| `do-dat.ts` | Đồ trong nhà theo bản lưu (`tt.nha3`), món dùng `.glb` ở `MON_GLB`, đèn, lửa, bóng chân tường, chụp hình nhỏ cho khay | |
| `kieu-do.ts`, `do-kieu.ts` | Các dáng thêm: `DANG_GLB` trỏ tới nút trong `do/phong_ngu_them.glb`, `do/phong_thay_do.glb`; `nan3` là dáng nặn bằng mã, khoá `mã món#số dáng`. `nhuomDang` nhuộm vải, `thayChat` đổi chất liệu theo bộ (`chat3`) | |
| `meo-con.ts` | Mèo con: tự chọn đi, ngồi, về nệm ngủ (món `meo` nay là nệm), tìm đường trên lưới `chan`, theo người chơi lên xuống tầng sau 7 giây, `vuot()`. Ba tệp ở `mo-hinh/meo/`, mỗi tệp có động tác riêng (`di`, `dung`, `ngoi`, `vuot`, `ngu`) và một bộ chạy; đầu quay theo nhân vật | tên trên bảng cổ |
| `canh-xa.ts` | Sông, thuyền nan, sen nhìn từ ban công | |
| `ninh-binh.ts`, `song-nuoc.ts`, `thuyen.ts`, `chuyen-thuyen.ts`, `bien-ben.ts` | Chuyến thuyền sông núi, một nơi riêng tải khi bấm "Ra bến thuyền" ở biển gỗ ngoài cổng (-0.3, 16.7). Trong `the-gioi.ts`: `nb`, `sangNB`, `khungNB`. Bốn khoảnh khắc hai người tự diễn khai báo ở `KHOANH`. Không dùng phim thật. Vào thẳng: `?ninh-binh` | chưa thử trên iPhone, chưa ai nghe nhạc |
| `cua-kin.ts`, `vuon-kin.ts` | Vườn bí mật. Cánh cửa nhỏ đứng ở rào phía tây (`CUA_KIN`, -10.18, 9.35), vòm đá trong vườn nhà là bản thưa (`rut`). Vườn là một `Scene` riêng, tải khi bấm "Mở cửa nhỏ", bỏ hết (`huy()`) khi về. Trong `the-gioi.ts`: `vk`, `sangVK`, `khungVK`, `duongKin`. Luống thứ i nở hoa hiếm thứ i khi `tt.kyNiem` có 100 + i, chưa mở thì là mầm. Vào thẳng: `?vuon-kin` | chưa thử trên iPhone; nặng thì hạ 15 và 6.5 trong `giau()`, 2200 trong `co()` |
| `nui-xa.ts` | Núi xa (ảnh `mo-hinh/nha/nui_xa.webp`, hai dải cong bán kính 130 m, 1 lượt vẽ) và chín đám mây trôi (`may_troi.webp`, 1 lượt vẽ); màu theo `uTroi`; ảnh lỗi thì bỏ qua, game vẫn mở | |
| `nhe.ts` | Làm nhẹ cảnh: `rut` gộp đỉnh theo ô, `gomBong` lưới bóng thô, `chiaO` và `chiaCum` chia ô để bỏ phần ngoài khung hình, `GanXa` gần đẹp xa thưa, `Nhip` đo nhịp và làm đều bước thời gian | |
| `nha-moi.ts` | Hai nhà cùng khung: `kem` (kem và gỗ sồi, mặc định từ 30/12, `nha_kem_go.glb` cùng sân `san_kem_go*.glb`, `napSanKem`, đổi màu bằng `mauKem`) và `moi` (hiện đại ấm cúng, bản 29/12): vỏ nhà, kính vẽ sẵn, cây sân từ `mo-hinh/nha/`; `LO_MOI` là lỗ cửa cho tường trong; `dungThangNoc` là thang nhỏ ở góc đọc sách | |
| `trang-suc.ts` | Trang sức hoa pha lê gắn vào xương (`TrangSuc`), lấp lánh trong shader, thử nghiệm chỗ đeo theo từng áo; `kinCo` là áo kín cổ thì ẩn vòng cổ; `napBoTrangDiem` cho bộ bày trên bàn (`TD_CHO` trong `the-gioi.ts`) | |
| `san-khau.ts` | Sân khấu cưới, một `Scene` riêng chỉ nạp khi bấm "Ra sân khấu" ở phòng váy cưới và bỏ hết (`huy()`) khi về. Rèm, dải lụa, bục, hoa voan nặn bằng mã; thảm lụa, đèn chùm, chim giấy, đồi hoa lấy từ `mo-hinh/san-khau/`, chỗ đặt ở `du-lieu/san-khau.ts`. Tối hay sáng là sóng sáng trong shader (`uSang`, `phuToi`), bật khi z < 4. Trong `the-gioi.ts`: `sangSK(len)` để vào ra, `khungSK` vẽ mỗi khung thay cho nhà, biến `sk`. Toạ độ đặt xa nhà (`SK_Z` = 400). Số loại đèn giữ bằng cảnh nhà để nhân vật không phải dịch lại shader | nhân vật thứ hai đứng ở `CHO_DUNG.man`, chờ duyệt mặt |
| `doan-ket.ts` | Đoạn kết: người đợi ở cổng sau lá thư, gặp nhau ghi 201 vào `tt.kyNiem`, chụp chung, dán sổ hoặc tải về |
| `ky-niem.ts` | Sáu cảnh kỷ niệm: đặt vật theo chỗ đồ đang đứng (`tim`), ánh sao dẫn chỗ, thẻ ảnh, hộp kỷ niệm, lá thư, câu mật khẩu. Chữ tạm ở `du-lieu/ky-niem-3d.ts`; tiến trình là `tt.kyNiem` = 100 đến 105, 200 là đã đọc thư | chữ và ảnh thật |
| `dom-dom.ts` | Đom đóm, một lượt vẽ, chỉ hiện khi trời tối ở ngoài | |
| `bay.ts` | Màn bày đồ: chọn, kéo, xoay, cỡ, màu, hoàn tác, tường, sàn | kéo nhiều món cùng lúc chưa có |
| `guong.ts` | Tủ đồ và trang điểm trên nhân vật 3D | thêm món: `src/du-lieu/tu-do-3d.ts` |
| `nguoi-glb.ts` | Nhân vật từ `public/mo-hinh/nhan-vat.glb` và lớp mặt trong `src/anh-mat/` (nằm thẳng trong mã, không tải riêng); tự lật mảnh ngược mặt; nét viền (`VIEN`, `netVien`), `nhe()` bỏ nét viền và bóng tóc khi máy chậm | động tác ôm hoa chưa dùng; tóc buộc cao, tóc tết đang ẩn; áo dài chưa ngồi được (`ngoiDuoc` trong `the-gioi.ts`) |
| `man.ts` | Người đợi ở cuối thảm sân khấu cưới (`NguoiDoi`, `mo-hinh/nhan-vat-2.glb`, ba ảnh mặt trong `src/anh-man/`): vẫy tay khi sân khấu sáng, chớp mắt, cười và quay đầu theo; nút "Đứng cạnh nhau" ở `khungSK` | chưa xem trên iPhone |
| `du-lieu/trang-tri.ts` | Một danh mục cho mọi thứ trang trí được (phần, khe, lựa chọn) và các bộ phối sẵn. Cách thêm: `tools/trang-tri.md` | cửa trong nhà, trần, dáng rào |
| `trang-tri.ts` | `TrangTri`: áp lựa chọn. `ap()` chỉ làm lại phần đã đổi; `sanSang()` sau khi gom lưới; `khung/sang/den/quang` chỉ là đèn; `chuanBi()` chuẩn bị vân. Đổi màu đỉnh thì gọi `ganXa.tatCa(false)` trước, `toMau()` sau | |
| `goi-them.ts` | Gối thêm trên sofa và giường (`mon.goi`, `mon.mauGoi`) | |
| `gop-tinh.ts` | `GopTinh` gộp đồ đứng yên theo phòng và tường trong; lưới gốc nghỉ ở `LOP_NGHI` (lớp 6), tia chạm mới phải bật lớp này. Phần cử động trong một món thì thêm tên vào `DONG`. `BongNguoi` là bóng thô của nhân vật | các lô gộp dần, chừng 1.500 khung mới xong |
| `loc-nhin.ts` | `LocNhin` chỉ vẽ cây và khúc lưới lọt khung hình. Vẽ `canh` bằng máy quay khác thì gọi `loc.theoMay(máy, ...)` trước. Thêm cây sau khi mở game thì gọi `loc.themCay` | |
| `cho-trong.ts` | Chỗ đứng trống: đẩy người ra khỏi đồ vừa thả, chỗ sàn trống cho vật kỷ niệm | |
| `viec-nen.ts` | `ViecNen` chia việc nền mỗi khung một ít (`nen.viec(f)`, `nen.luc(f)` chỉ khi đứng yên), `HamDan` (`ham.xep(nhóm)`) đưa ảnh, cách tô, lưới lên máy vẽ dần, `MocLen` cho món về trễ lớn dần lên | |
| `bac-net.ts`, `man-cho.ts` | Bậc nét tự hạ, tự thử lên lại; màn mở cửa và vạch đợi (`toiCho(0..1)`) | |
| `do-song.ts`, `rem-cua.ts`, `khung-tranh.ts`, `do-nho.ts`, `bien-nha.ts` | Phần cử động của đồ (đĩa hát, nến bánh), rèm kéo được, khung tranh vẽ sẵn hoặc ảnh (IndexedDB `anh`), đồ nhỏ, biển số nhà | rèm cho kính lớn mặt nam; chưa dọn ảnh đã thay |
| `goc-anh.ts`, `do-vuon.ts` | Góc chụp ảnh (tệp tải riêng, năm phông, dải bốn ảnh); túi hạt và kéo ngoài vườn | bảng chia sẻ trên iPhone |
| `anh-am.ts` | Ánh ấm không thêm đèn thật: đuôi tên chất liệu `_nuong`, `_hattren`, `_hatduoi`, `_hatNNN`, `_vantuong`, `_vango`, `_vanvai`, `_led`; nút `vet_sang`; `ChanDo`. Chất liệu sao chép phải gọi lại `lenAm` (`saoGlb` đã làm) | `ChanDo` và `vet_sang` mới chạy ở bản thử `?thu-anh-am` (`thu-anh-am.ts`) |
| `phong-tam.ts` | Phòng tắm sau phòng ngủ: cột đỡ và va chạm; khối phòng nặn bằng mã chỉ còn dùng cho nhà `moi`, nhà `kem` lấy `phong_tam_ngoai.glb` (`napPhongTam` trong `nha-moi.ts`) | |
| `vo-khach.ts` | `VoKhach`: vỏ phòng kem gỗ sồi cho cả bảy phòng. Mỗi phòng một `CauVo` (`CAU_KHACH`, `CAU_NGU`, `CAU_BEP`, `CAU_TAM`, `CAU_DOC`, `CAU_THAY`, `CAU_HOA`): tệp, nút nào vào tường nào, cửa sổ phải bít (`tuongBit`), phần cũ bị thay (`thay`), phần đi theo một món (`ten`, gọi `hien`). Gọi `cap()` trong `the-gioi.ts`, mỗi phòng một nhịp trong 6 khung. Dựng lần lượt: phòng đang đứng (`VoKhach.dangO`) trước, rồi khách, bếp, hoa, tầng trên | nút trần (`*_tran`) chưa dùng |
| `du-lieu/bo-khach-kem.ts`, `bo-ngu-kem.ts`, `bo-bep-tam-kem.ts` | Đồ và chỗ đặt của bộ từng phòng, vật cản của vỏ, sổ `BO_KEM`. Bày hay đổi cả phòng trong một bước (`apKhachKem`, `doiDoCat`, `datVoKhach`); ô Cả nhà kem gỗ sồi ở `bay.ts`. Phòng đã cất: `nha3.cat` (khách), `nha3.catPhong[mã phòng]`. Bản lưu mới mở ra đã bày sẵn (`bayKem`); bản lưu cũ chỉ được thêm đồ phòng tắm một lần (`themDoTam`). Tệp đồ trong `TEP_SAU` (`kieu-do.ts`) chỉ tải khi cần: `napKhach(...món)`, `coKhach(...món)` | |
| `quang.ts` | Quầng sáng quanh bóng đèn, một lượt vẽ cho mọi đèn; độ sáng theo giờ | |
| `chuyen-dong.ts` | Chuyển động: hoà động tác (tổng trọng số bằng 1), nhịp bước theo tốc độ đo từ động tác, ghim bàn chân xuống đất bằng hai khớp, lò xo tóc và váy (tự tìm chuỗi xương theo tên), thở, chớp mắt, ngoái nhìn, đổi chân trụ, ngồi xuống và đứng lên. Mọi phép mượt tính theo thời gian | mắt chưa đưa theo hướng nhìn vì vẽ liền trên ảnh mặt |
| `sac-nguoi.ts` | Cách nhân vật bắt sáng: da ấm ở ranh giới sáng tối, quầng sáng mềm trên tóc, tính lại pháp tuyến (file `.glb` chỉ có 8 bit nên bị gãy bậc), màn sáng sau lưng lúc thay đồ | mô hình mới vẫn dùng được nếu giữ tên vật liệu `da`, `mat_mat`, `toc` |
| `gieo.ts` | Luống hoa: `LuongHoa` vẽ và cho lớn, `ChamVuon` là màn chăm vườn; dùng chung `tt.vuon` với bản 2D. Hái khóm đã nở vào `tt.gio`, cắm vào lọ thành `mon.hoa` (`hoaCat`, `loCam` trong `do-dat.ts`) | |
| `phong-bo-hoa.ts` | Phòng hoa: 14 bó, lọ chờ, màn ngắm từng bó. Kiểu cũ hai kệ và bệ; kiểu kem (`datKem`) đặt bó vào hốc vòm và kệ treo theo `du-lieu/cho-hoa-kem.ts` (chỗ, góc xoay, máy ngắm, hộp bấm), bó ẩn cùng tường ở `userData.treo`. Danh sách ở `boHoa3` | ngày và lời là chữ tạm |
| `tiem-hoa.ts` | Tiệm hoa từ `mo-hinh/pho/`; lưng tiệm nặn bằng mã (`lungTiem`), kính sáng đèn buổi tối; tự tách mặt tiền, trần, vách để ẩn khi vào trong | mua hoa, tự bó, người bán |
| `phong-thay-do.ts`, `phan-cuoi.ts` | Phòng thay đồ (`datKem` đổi bục, vòng đèn, khung gương sang kiểu kem; gỡ hẳn khỏi nhóm chứ không ẩn, vì `GopTinh` nhận lô theo gốc): bục, đèn, gương (`Reflector`, chỉ soi khi đứng trong phòng, máy chậm thì tắt), giá treo, màn phối váy cưới (`moPhoiVay`). Phần váy ở `public/mo-hinh/vay-cuoi.glb`, danh sách ở `du-lieu/vay-cuoi.ts`, bộ đang phối ở `mac3.cuoi` | mép khăn voan |
| `bep.ts` | Cầu thang, lan can, ban công, bếp cố định của kiểu cũ; `vatBep(kem)` | |
| `kieu-nha.ts` | Đổi màu mặt ngoài căn nhà (`sonNha`), lưu ở `nha3.kieu` | dáng mái khác |
| `nha.ts` | Vỏ nhà hai tầng (`SAN`, `SAN2`; `goc` là tầng dưới, `tren` là tầng trên), mái, hiên, cửa, rèm; `du-lieu/nha-3d.ts` là cỡ phòng, danh mục đồ, cách xếp ban đầu | |
| `dat.ts` | Mặt đất, lối đá, rào, cây, cỏ, hoa; `caoDat(x,z)`, `LUONG`, `TIEM` | |
| `kiem-mat.ts` | Mở `the-gioi.html?kiem-mat`: vẽ thử mặt không cần WebGL, ghi lớp nào hỏng | |
| `the-gioi.ts` | Ánh sáng (`TROI`), camera, điều khiển, va chạm, tìm đường, nút theo chỗ đứng, mưa, xích đu | |

Đơn vị là mét, +Y lên trên, mặt trước hướng +Z. Nhà ở gốc toạ độ, cửa hướng +Z, cổng vườn ở z = 13, lối đá kéo tiếp về phía đông nam cho con phố. Nhân vật đi được trong vòng 21 m quanh vườn và 8 m quanh tiệm (cuối hàm `day`).

Điều khiển: rê ở nửa dưới màn hình để đi, rê ở nửa trên để xoay, hai ngón ở nửa trên để thu phóng, chạm để đi tới.

## Việc tiếp theo, theo thứ tự

Xong tối 2/1 (người đặt game báo vườn đã mượt trên iPhone, đừng bỏ đèn, cỏ hay hoa vì tốc độ nữa):

- Giơ tay cao không còn răng cưa ở nách: `cheNach` (`khan-voan.ts`) tính cho mỗi đỉnh da dưới vải một mức lùi, `LUI_DA` (`sac-nguoi.ts`) đẩy da lùi theo tia nhìn để vải luôn thắng; `cheDa` trong `nguoi-glb.ts` nhớ theo từng bộ. Không cắt da, nên không có lỗ.
- Sáu hoa hiếm: `hoa-hiem.ts` (hình, nụ, độ tự sáng `uHiem`), danh sách `hoaHiem` ở `du-lieu/vuon.ts` theo đúng thứ tự sáu kỷ niệm. Hạt có sẵn khi `tt.kyNiem` chứa 100 + i, không lưu gì thêm; mỗi loài một khóm. `sanHiem` dựng và dịch cách tô trước lúc thẻ kỷ niệm đang mở. Hình 2D và sticker: `public/hinh/hoa/hoa_<loài>_{nu,no}_duoi.webp`, chụp từ mô hình 3D. Đủ sáu khóm thêm khoảng 15 nghìn tam giác, không gửi thêm dữ liệu mỗi khung.
- Xem bố cục không cần WebGL: `?kiem-khay=vuon` (khay vườn), `?kiem-khay=kn-the` (thẻ kỷ niệm có hạt).
- Áo khoác: `keoToi` (`sac-nguoi.ts`) để áo khoác luôn vẽ trước váy bên trong; `nanNep` (`khan-voan.ts`) nối lại ống nẹp bị thắt của hai cardigan; `giauTay` bỏ hẳn bèo và ren của hai bộ trễ vai khi khoác áo, riêng áo voan giữ kín thân áo bên trong.
- Tulip trong luống: cánh uốn theo chén tròn (`canh` trong `TAN.tulip`, `gieo.ts`), trước đó trông như quả bóng sọc; păng xê tươi màu hơn. Lá hồng leo (`leoHong`) đúng dáng lá.
- Phong bì mở đầu, tờ thư, hộp kỷ niệm vẽ sẵn: `giay-hoa.ts` (`phongBiVe`, `veThu`, `veHop`), ảnh ở `public/giay/` (520 KB, mặt phong bì 100 KB tải sẵn lúc vạch đợi chạy bằng `napBi`, còn lại tải khi gần dùng). Ảnh hỏng thì về dáng cũ. Đã xem bằng trình duyệt thật ở 390x844 và 390x664 qua `?kiem-khay=kn-bi`, `kn-hop&n=3`, `kn-hop&n=6`, `kn-thu`; chưa thử trên iPhone. Xem lại phong bì trên máy đã chơi: thêm `?phong-bi`.
- Đã soi 17 bộ lúc ngồi sofa: tà váy phủ gối, không lòi chân.

Xong chiều 2/1 (vườn còn khựng trên iPhone):

- Nghi nhất, chờ iPhone xác nhận (trên máy tính nhịp này chỉ vài ms; đi một phút từ 18 đến 21 lần gửi trên 200 KB còn 2): `BongNguoi` gom bóng nắng của cả người theo danh sách mảnh đang hiện, mà mỗi lần chớp mắt `mi_mo` và `mi_nham` thay nhau, nên cứ chớp mắt là vứt lưới bóng rồi gom lại và gửi 374 KB mới cho máy vẽ. Nay `mi_*` không đổ bóng. Đo lại khi có lỗi kiểu này: đếm `bufferData` lớn trong lúc đi, đừng chỉ đếm lượt vẽ.
- Hạ nét giữa lúc đi không đổi cỡ ảnh bóng ngay nữa, đợi đứng yên (`doiBong`).
- Bảng số đo tách trung bình với lần khựng lâu nhất trong 10 giây, kèm phần game tự tính (`Nhip.khung10`): khựng lâu mà game tính ít thì lỗi ở máy vẽ.
- Đã thử mà không giữ: ghi độ sâu lá trước khi tô, rẽ nhánh bỏ đèn tắt, lọc khung hình rộng hơn. Trên máy vẽ mềm đều không nhanh hơn. Bỏ hẳn bốn đèn đang tắt ban ngày bớt được khoảng 10% công tô, chưa làm vì lúc trời tối phải dịch lại cách tô.

Xong trưa 2/1:

- Mở game lúc nào cũng mặc đồ thường ngày (`veDoThuong` trong `luu.ts`, gọi ở cuối `doc()`): bản lưu đang mặc váy cưới thì trả về bộ trước đó, kiểu váy đã phối vẫn còn ở `mac3.cuoi`. Ra sân khấu tự mặc váy thì về phòng thay lại (`macSK`).
- Đồ của phòng đang đứng gộp trước, mỗi khung làm nhiều lưới (`dan` trong `gop-tinh.ts`): phòng ngủ sau 400 khung từ 326 xuống 238 lượt vẽ. Ở tầng trên chỉ vẽ tường tầng dưới quay về máy quay, riêng góc đọc vẽ đủ vì nhìn được xuống bếp.
- `rut` nhanh hơn khoảng 40%, `minPhapTuyen` và `latDung` dùng khoá số (`khoaDinh`), bóng tiệm hoa gom từng lưới (`gomBongDan`).
- Rèm mặt nam cho góc đọc và phòng thay đồ (`REM_DOC`, `REM_THAY`); bản lưu cũ được treo thêm một lần (`nha3.remNam`).
- Khăn voan nới ra ngoài gốc bím tóc tết (`khan-voan.ts`). Váy hai dây, váy quây giữ dáng vai gốc (`kieuVai`, `luiSuon`, `luiVai`), trước đó cánh tay bị đứt ở nách.
- Mỗi khung nhẹ hơn khoảng 15% (đo bằng máy thử trên máy tính): quần áo đang cất (`itTinh`) và đồ đạc, tầng nhà đang ẩn (`itTinhDo` trong `nhe.ts`) thôi tính lại chỗ mỗi khung. Chỗ nào đọc thẳng `matrixWorld` của vật đang ẩn thì gọi `updateWorldMatrix(true, false)` trước. Bước chân chỉ tính lại xương (`chan` trong `chuyen-dong.ts`). `timDuong` và `chep` bỏ được các nhịp 10 tới 14 ms.
- Chỗ đứng lúc mở game dời vào giữa lối đá (1, 7) để thấy cả đôi giày.
- Nhà vải cho mèo: món `meo` kiểu 2, mèo chui vào ra qua cửa (`cua` trong `Nem`).

Xong tối 1/1:

- Chuyến thuyền sông núi đã nối vào game (bảng file ở trên).
- Mở kỷ niệm thì máy quay lượn sang bên để thấy mặt nhân vật (`canKN`, `lienKN` trong `the-gioi.ts`: thử vài góc bằng tia, không chọn góc bị đồ che hay xuyên tường; đóng thẻ thì trả góc cũ).
- Máy quay không còn chui vào vòm hoa hồng ở cửa (`trongVom`); lan can và hoa mặt nam sân thượng ẩn khi máy quay ở ngoài (`mepNam`, hai nhóm `san_thuong_nam`, `san_thuong_la_nam`); cây, vách tiệm hoa nằm sát máy quay thì ẩn (`loc-nhin.ts`); tường ngoài không có cửa ẩn khi ở trong nhà.
- Bó hoa đầu tiên đặt ở (0.72, 3.84) để thấy từ lối vườn.
- Vỏ kem gỗ sồi của bếp hiện ngay, trước đây có khi phải đợi hơn 300 khung.
- Góc chụp ảnh (`nanSanGoc`) và bồn hoa lưng tiệm (`nanBonHoa`) nặn từng chặng: khung nặng nhất sau khi mở game từ khoảng 98 ms xuống 46 ms trên máy tính. Việc cần thấy ngay thì gọi `nen.viec(f, true)` để chen lên đầu hàng, vì hàng việc nền lúc mới mở có hơn 500 mẩu.

Xong 1/1, trước 21:00: đoạn kết ở cổng vườn (`doan-ket.ts`, tải riêng; `napKet`, `raKet`, `chupKet`, `capKet`, `boKet` trong `the-gioi.ts`), đọc lại thư lúc nào cũng diễn lại, không khoá và không xoá gì; tóc buộc cao và tóc tết lệch vai trong tủ đồ.

Xong tối 31/12: bếp, phòng tắm, góc đọc, phòng thay đồ, phòng hoa kem gỗ sồi; một chạm bày cả nhà; lá hoa quanh nhà vẽ lại; trong nhà buổi tối ấm; 16 kiểu đồ hồng và đồ treo. Khuya 31/12: đi thử lại ba phòng cuối (`canhBuc` tìm chỗ đứng trống cạnh bục váy cưới, ghế đôn ẩn tạm khi phối váy), vỏ phòng dựng lần lượt từng phòng qua `nen.viec`, tiệm hoa chia nhỏ việc dựng, túi xám liền dây. Từ 1/1, làm trước các việc cũ bên dưới:

1. Đo trên iPhone: còn khựng thì nhìn "Hiện số đo khung hình". Góc đọc nặng nhất trong nhà (khoảng 230 lượt vẽ khi đã gộp).
2. Thử đoạn kết (`doan-ket.ts`), hai kiểu tóc (`toc-them.glb`), chuyến thuyền và vườn bí mật trên iPhone. Đo ngày 3/1 trên máy giả: trong chuyến thuyền và đoạn kết không có lần dịch cách tô hay nạp lưới lớn nào giữa cảnh, việc nặng đều nằm lúc màn đang che. Nếu chuyến thuyền khựng: hạ `GAN` (400) trong `nuiNon` và 1500 ở `boSong`.
3. Trần giật cấp (`*_tran`) chưa dùng vì máy quay ở trên.
4. Lúc mới vào, việc nền nặng nhất còn lại là lưới gần xa của tiệm hoa (`tiem.khiXong`) và soạn tủ đồ tải sau (`soan` trong `nguoi-glb.ts`), khoảng 30 đến 40 ms một mẩu trên máy tính.

Các việc cũ:

1. Nhận xét của người đặt game, nhất là còn khựng trên iPhone không (Cài đặt, Hiện số đo khung hình). Sửa trước.
2. Nội dung thật cho kỷ niệm và lá thư, đóng gói như mục dưới.
3. Bậc thềm và dáng mái cho các kiểu nhà.
4. Cửa vòm buộc nơ vào phòng hoa (NH-09): vẽ mẫu mới hợp nhà kem gỗ sồi, cho xem trước rồi mới đưa vào.
5. Vercel.

Mốc: mọi nơi xong trước 6/1, 6 đến 8/1 chỉ thử và sửa, tặng 9/1/2027.

## Nội dung riêng (thư, lời, ảnh)

Không bao giờ để bản gốc trong repo. Đặt nội dung ở thư mục `rieng-tu/` (đã có trong `.gitignore`), theo mẫu `tools/rieng/noi-dung.mau.json`, rồi chạy:

```
node tools/rieng/ma-hoa.mjs      # hỏi câu mật khẩu, ghi public/rieng/goi.json đã mã hoá
```

Lần đầu mở game sẽ hỏi câu mật khẩu, đúng thì nhớ trên máy đó; bấm Để sau thì chơi với chữ tạm. Repo công khai thì ai cũng tải được file mã hoá, nên câu mật khẩu cần dài và khó đoán (không dùng ngày kỷ niệm hay tên). Câu gợi ý hiện công khai.

## Tránh khựng

Số đo 30/12 (lượt vẽ / nghìn tam giác, cả bóng, ban ngày, 390x844), trước rồi sau khi gộp: vườn 180/570 → 143/333 (nhà kem); nhìn vào nhà 293/674 → 225/501; khách 258/557 → 143/415; ngủ 318/642 → 159/457; ban công 340/660 → 167/478; đọc sách 297/598 → 155/395; phòng hoa 275/614 → 156/456; sân thượng 116/395 → 74/232. Đo: `node tools/thu/ke-ve.mjs <bản dựng> "buoi=ngay&o=0,1.5" 1500 60`. Đừng gọi `coCanh()` sau khi vẽ: đặt `canCo = true`; đừng dùng chung một chất liệu cho lưới thường và lưới lặp; trong `khung` không cấp phát mỗi khung.

- Đồ tải sau thì gọi `raiAnh(nhóm)`: ảnh và cách tô được đưa lên máy vẽ rải ra, ba khung một món.
- Hình trong khay (`MayChup.chup`) trả khung trống ngay, mỗi khung hình vẽ một cái.
- `tinhLuoi` chỉ xét ô quanh từng vật; đừng quay lại cách quét cả lưới.

## Chạy, dựng, thử

Sân khấu cưới: thêm `?san-khau` vào địa chỉ để vào thẳng (30/12: 72 lượt vẽ, 358 nghìn tam giác, bóng 67 nghìn; khu vườn là 121 và 382).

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

  Tham số trên đường link, dùng được cả khi mở bằng trình duyệt: `buoi` (ngay, chieu, dem, mua), `o=x,z` chỗ đứng, `huong` hướng mặt (radian, 0 là quay về phía +Z), `xem=x,y,z,tx,ty,tz,góc` đặt camera, `dung` dừng sau vài khung, `dem-luoi` in số tam giác từng phần, `thu` mở `window.thu` (`di(x,z)`, `vt`) để thử đường đi. Biến môi trường `LUU=file.json` nạp sẵn bản lưu. `xem-glb.mjs` và `co-glb.mjs` in thông số mô hình. Tham số thứ 6 của lệnh là đoạn mã chạy mỗi khung, dùng để giả lập ngón tay.
- `thu-2d.mjs` là bộ thử bản 2D (chạy `node thu-2d.mjs A` tới `G`). Từ khi có hai trang, bộ này cần bản dựng chỉ có `index.html`: tạm bỏ dòng `theGioi` trong `vite.config.ts` rồi dựng lại.

## Quyết định đã chốt

- Three.js, hình nặn bằng mã lúc mở game: không tốn tải, dễ đổi màu, thay từng món bằng file `.glb` sau này được.
- Canvas 2D cho bản 2D: nhẹ, thử được trong Node.
- Lưu trong máy (localStorage và IndexedDB), không máy chủ. Hai bản dùng chung một bản lưu.
- Tên thật, ngày riêng, ảnh, thư không nằm trong repo khi repo còn công khai. Tên đi qua biến môi trường, xem README.

## Lỗi và chỗ chưa chắc

- 28/12 mặt trống trên iPhone: máy chủ xem thử (raw.githack) chuyển ảnh sang tên miền khác, nên khung vẽ mặt bị khoá và không đưa lên WebGL được. Trang `?kiem-mat` trên chính máy chủ đó xác nhận: cách nạp cũ bị khoá (SecurityError), cách mới đọc được. Chưa thử trên iPhone thật. Nay các lớp mặt nằm trong mã; `soatMat()` đọc lại mặt vừa vẽ, hỏng thì dùng ảnh `mat_day_du` trong tệp `.glb` và hiện một dòng tên lớp thiếu. Đổi lớp mặt thì vẽ lại cả ảnh đó.
- 28/12 góc nhìn: mở game thấy gần mặt (`ngam`, `hetNgam`, `GAN`), khoảng 4 giây rồi lùi; đứng yên hơn 3 giây thì quay lại phía máy; nút Ngắm gần hoặc chạm vào nhân vật để lại gần, bước đi là lùi ra.
- 28/12 nhà hai tầng: người chơi có biến `tang` (0 hoặc 1); `phongTai(x, z, tang)`, `cao()`, `vat` và lưới tìm đường đều theo tầng, đổi trong `xepLai()`. Cầu thang là đoạn tự bước (`leo`, `sangTang`), giữa đường thì đổi tầng. Món đồ có `tang: 1` là ở tầng trên. Bản lưu cũ (không có `nha3.hai`): chưa dời món nào thì nhận cách bày mới, dời rồi thì phòng ngủ cũ giãn ra thành phòng ngủ to ở tầng trên (`docNha3`).
- 28/12 khuya, thêm dáng cho một món: thêm phần tử vào `kieu` của món trong `du-lieu/nha-3d.ts` (tên, màu, cỡ, mặt bàn, bộ chất liệu), rồi một dòng ở `DANG_GLB` hoặc một hàm trong `nan3`. Bản lưu giữ `kieu`, `chat` theo số thứ tự nên chỉ thêm vào cuối, đừng đổi chỗ. `theoKieu()` trả về món theo đúng dáng, `DoNha.loai()` đã gọi sẵn. Tệp dáng nạp sau 4 giây, hoặc nạp ngay nếu bản lưu đang dùng.
- 28/12 khuya, ngoài vườn 356 lượt vẽ, 2,03 triệu tam giác (đồ trong nhà ở xa được ẩn). Ba tệp nhân vật, tủ đồ, váy cưới phải cùng bản (đang là C6). Xem khay bày đồ không cần WebGL: `?kiem-khay=bay`.
- 29/12, sửa khựng khi vuốt. Nguyên nhân: (1) bóng nắng vẽ cách một khung nên khung nặng khung nhẹ xen kẽ, ngoài vườn 199 rồi 373 lượt, 1,18 rồi 2,06 triệu tam giác; (2) mỗi lần nhấc ngón là đứng hẳn, vuốt liên tiếp thành đi rồi dừng; (3) góc nhìn nhảy theo từng cú chạm, không trôi; (4) nền mờ sau nút phải tính lại mỗi khung; (5) nạp tủ đồ, dáng mới, phòng hoa giữa lúc chơi. Sau khi sửa: mọi khung đều khoảng 290 lượt, 0,78 triệu tam giác ngoài vườn, 0,6 triệu trong phòng.
- Bóng: chỉ vật nằm ở `LOP_BONG` (lớp 2) mới đổ bóng. Đồ đứng yên thì gọi `gomBong(nhom)`, đồ chuyển động thì `batBong(nhom)`; quên gọi là mất bóng. Gương phòng thay đồ chỉ soi `LOP_GUONG` (lớp 3, `vaoGuong`).
- Mức nét `MUC` 0 tới 5, tự hạ khi khung hình chậm hơn 18,6 ms, nhớ ở `anni6m.net`. Đứng yên ở 33 ms dù đã hạ hai nấc thì hiểu là máy đang khoá 30 hình mỗi giây (chế độ nguồn điện thấp) và trả nét lại. Ép mức: `?muc=3`. Hiện số đo: Cài đặt, hoặc `?so`.
- 29/12, nhà hiện đại: `nha3.kieu` trống hoặc `moi` là nhà mới, `do|xanh|hong|bo` là nhà mái ngói. Đổi qua lại giữa hai loại thì lưu rồi mở lại trang, vì tường và cây dựng khác nhau. Đứng ngoài sân chỉ vẽ vỏ nhà và kính vẽ sẵn; tới gần cửa dưới 2,6 m thì kính ẩn, phòng thật hiện ra. Toạ độ phòng, cửa, đồ đã bày giữ nguyên.
- Số đo nhà mới (lượt vẽ, nghìn tam giác, kể cả bóng): ngoài sân 170 và 555, trước cửa 307 và 690, phòng khách 270 và 600, ban công 353 và 693. Bản mượt nhà ngói: ngoài sân 293 và 779.
- Đo tải không cần điện thoại: `DIST=<thư mục bản dựng>/ node tools/thu/do-3d.mjs ten "thu&cam&buoi=ngay&o=1.3,9" 390 780 200`. Giới hạn cho nhà, sân, núi mới nằm ở HANDOFF-3d.md mục GIỚI HẠN ĐỘ NẶNG.
- 28/12 tủ đồ: món có `them: true` nằm ở `tu-do-them.glb`, nạp sau khi vào game 2,5 giây hoặc lúc mở tủ (`NguoiMoi.themTep`). Chưa nạp kịp thì tạm mặc váy hoa nhí.
- 28/12 ngoài vườn khoảng 2,07 triệu tam giác, 416 lượt vẽ (trước là 1,81 triệu, 381), phòng ngủ 514 lượt; chưa đo trên điện thoại thật. Thử phòng trên lầu bằng `?tang=1&o=x,z`.
- 28/12 nhà: bóng mềm dưới chân đồ nằm trong `do-dat.ts` (`tamBong`), bóng góc tường trong `nha.ts` (`bongTuong`). Cách bày mặc định có thêm sáu món; `docNha3` trong `luu.ts` chỉ thêm chúng cho nhà chưa dời món nào. Trong nhà khoảng 420 đến 460 lượt vẽ, 1,4 triệu tam giác (trước là 1,6: cây vườn thôi đổ bóng khi đứng trong nhà); nếu máy chậm, gom các tấm bóng thành một lượt vẽ là chỗ dễ giảm nhất.
- 28/12: mô hình trong `public/mo-hinh/` lúc đó là bản B; nay là bản C2. Đã soi từng khung ở 30 và 60 hình một giây: đi, chạy, đổi hướng gấp, bậc thềm, sofa, xích đu, vẫy tay. Thử lại: `BUOC=33.3 CHUP=20,24,28 node tools/thu/chup-3d.mjs ra.png "thu&buoi=ngay" 300 420 60 "js"`.
- 28/12 vườn: `la-cay.ts` phủ lá và hoa lên khối tán (`phuTan`, gió `gioTan`), hoa dại ít mặt `hoaDep`, cánh rơi `canhDao`; `nen-dat.ts` vẽ một ảnh nền 832 × 936 cho mặt đất quanh nhà, vật mới đặt trong vườn thì thêm bóng chân bằng `chan()` hoặc `hopToi()` trong `dat.ts`. Đứng ở lối vào: 381 lượt vẽ, 1,81 triệu mặt (trước 377 và 1,82). Chưa đo trên máy thật. Ghép ảnh trước và sau bằng `tools/thu/truoc-sau.mjs`.
- 28/12 nhân vật bản C2 (cằm tròn, lưng thẳng, 58 xương): `suaClip` trong `chuyen-dong.ts` làm mềm tóc và váy, dời khung đầu nếu tệp xuất lệch; `coSan` báo tóc váy đã đung đưa sẵn nên lò xo chỉ thêm phần do tăng tốc; `NguoiMoi.ghe()` cắt phần vải chìm trong mặt ghế; `thuNach` thu da ở nách; `taDai` cho tà áo dài bay thêm khi chạy. Áo dài đã ngồi được. Còn thiếu: tóc buộc và tết, cầm bó hoa trong tay, đo trên máy thật.
- 27/12 thay mô hình nhân vật (dáng mặt bản A, đầu to thân ngắn hơn). File `.glb` và 11 lớp mặt trong `mat/` phải đổi cùng lúc. Nặng khoảng 70.500 tam giác lúc mặc đồ, trên mức định 52.000. Khi khung hình chậm game bỏ nét viền trước, rồi bớt cỏ, rồi mới giảm nét. Khi có tóc buộc và tóc tết mới: mở lại hai dòng trong `tu-do-3d.ts` và bỏ `tocCo` trong `luu.ts`.
- Buổi 26/12 chỉ kiểm bằng ảnh dựng và thao tác giả lập, chưa chạm thử trên điện thoại thật. Ngoài vườn vẽ khoảng 1,8 triệu tam giác và 350 lượt mỗi khung, trong nhà khoảng 1,6 triệu và 420 lượt. Khi thấy chậm, game bớt cỏ trước, rồi hạ độ nét tới 1,4, rồi bóng; dưới 1,4 chỉ khi rất chậm. Màn thay đồ vẽ nét hơn (tới 2,25). Tải lần đầu khoảng 3 MB, cả bộ 11 MB.
- Chăn len ở tay ghế trái chỉ thấy rõ khi nhìn từ bên cạnh.
- Mở link raw.githack có thể hiện trang hỏi, bấm Open the page là vào.
- Thêm ảnh vào scrapbook chưa thử với file thật.

## Đang chờ chủ repo

- Chuyển repo sang riêng tư, tạo project Vercel.
- Ngày và một câu cho từng nhóm ảnh, ngày của các bó hoa, bài hát, lá thư.
