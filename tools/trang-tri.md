# Thêm lựa chọn trang trí

Mọi phần của căn nhà đổi được kiểu, màu, chất liệu, đèn đều kê ở một nơi: `src/du-lieu/trang-tri.ts`. Khay "Bày đồ" tự vẽ các thẻ từ danh mục này. Muốn thêm một lựa chọn thì thêm một dòng dữ liệu (và một tệp ảnh hoặc `.glb` trong `public/mo-hinh/`), không cần viết mã.

## Danh mục được xếp thế nào

```
thẻ lớn        Phòng | Nội thất | Đồ nhỏ | Mặt ngoài và vườn | Bộ phối
  phần         Tường, Ốp chân tường, Sàn, Đèn trần, Rèm, Khung cửa...
    khe        Kiểu, Màu, Vải, Độ sáng...       (loai: 'kieu' | 'mau' | 'chat' | 'den')
      lựa chọn { id, ten, ... }
```

- `phanPhong`: các phần của phòng, mỗi phòng nhớ riêng.
- `phanNgoai`: mặt ngoài và vườn, nhớ chung một chỗ.
- `boPhoi`: bộ phối sẵn, đặt một lúc nhiều khe.
- Đồ đạc (sofa, thảm, tranh, đèn cây...) **không** kê lại ở đây. Chúng vẫn nằm trong `do3` của `src/du-lieu/nha-3d.ts`, khay lấy thẳng từ đó.

Một lựa chọn có các trường:

| Trường | Bắt buộc | Nghĩa |
| --- | --- | --- |
| `id` | có | mã ngắn, chữ thường không dấu, gạch nối (`voi-cat`). Được ghi vào bản lưu nên đã phát hành thì đừng đổi |
| `ten` | có | tên hiện trong khay, tiếng Việt, tối đa chừng 14 chữ |
| `mau` | tuỳ | màu tô `#rrggbb`, cũng là màu của ô chọn |
| `nen` | tuỳ | nền CSS của ô chọn, khi một màu trơn chưa đủ tả |
| `anh` | tuỳ | ảnh vân lặp lại được, tính từ `public/mo-hinh/`, có cả đuôi: `'tuong/voi-cat.webp'` |
| `met` | với `anh` | một lần lặp của ảnh rộng bao nhiêu mét |
| `glb` | tuỳ | tệp hình tính từ `public/mo-hinh/`, bỏ đuôi `.glb` |
| `nut` | tuỳ | tên các nút lấy trong tệp; bỏ trống là lấy cả tệp |
| `rong` | với tấm ốp | bề ngang một tấm, mét |

Tệp chỉ được tải khi người chơi chọn (hoặc bản lưu đang dùng). Trong lúc chờ, ô chọn sáng nhẹ và căn phòng giữ dáng đang có.

Quy ước chung cho hình: đơn vị mét, +Y lên trên, mặt trước hướng +Z, màu nằm ở đỉnh hoặc ở vật liệu. Vật liệu có tên chứa `mau` (thí dụ `vai_mau`, `go_mau`) được nhuộm theo màu người chơi chọn, nên để màu gốc của nó gần trắng. Vật liệu tên `den_hat` là chỗ phát sáng. Ít lưới, ít vật liệu: mỗi vật liệu là một lượt vẽ.

## 1. Tường bằng ảnh vân

Ảnh vuông 512 hoặc 1024, lặp liền mép bốn phía, `.webp` chừng 40 đến 120 KB, để ở `public/mo-hinh/tuong/`.

```ts
// trong phần 'tuong', khe 'tuong'
{ id: 'voi-cat', ten: 'Vữa cát', anh: 'tuong/voi-cat.webp', met: 1.6, nen: '#e8d6bb' },
```

Muốn nhuộm được theo khe "Màu" thì vẽ ảnh gần trắng rồi thêm mã đó vào `khi.la` của khe `mau-tuong`.
Sàn cũng ghi y như vậy trong khe `san` (ảnh sàn nên để ở `mo-hinh/san/`).

## 2. Ốp gỗ bằng hình

Hình là **một tấm**: gốc toạ độ ở giữa mép dưới, lưng áp mặt phẳng z = 0, dày không quá 0,055 m, cao 0,8 m (bậu cửa sổ bắt đầu ở 0,82 m). Game tự lặp tấm dọc các đoạn tường, chừa cửa, và co giãn nhẹ bề ngang cho vừa.

```ts
// trong phần 'op', khe 'op'
{ id: 'op-may', ten: 'Mây đan', glb: 'op/op-may', rong: 0.62, nen: 'repeating-linear-gradient(45deg,#dcb27c 0 3px,#c79a63 3px 6px)' },
```

Thêm mã `'op-may'` vào `khi.la` của khe `mau-op` nếu tấm có vật liệu tên chứa `mau`. Mỗi tấm nên dưới 400 tam giác (phòng to có chừng 30 tấm).

## 3. Đèn trần bằng hình

Gốc toạ độ ở điểm móc trên trần, đèn thả xuống phía dưới (y âm), cả dây không quá 0,75 m, rộng không quá 0,6 m.

```ts
// trong phần 'den', khe 'den-tran'
{ id: 'hoa-linh-lan', ten: 'Linh lan', glb: 'den/linh-lan', nen: 'radial-gradient(circle at 50% 60%,#fff3d6 0 30%,#cfe0c2 32% 40%,#f8ecdd 42%)' },
```

Đèn tự có quầng sáng và ánh sáng theo khe "Màu ánh đèn", "Độ sáng". Bóng đèn đặt tên vật liệu `den_hat`.

## 4. Gối tựa

Gối đi theo sofa và giường. Thêm **màu**: thêm mã màu vào `goiMau`.

```ts
export const goiMau = ['#fdf1e0', '#efb3ad', /* ... */ '#e8c7a0'];
```

Một kiểu gối riêng để bày như món rời (thú bông, gối ôm) thì là đồ đạc, thêm dáng cho món trong `do3`:

```ts
// src/du-lieu/nha-3d.ts, món 'gau-bong', cuối mảng kieu
{ ten: 'Gối trái tim', mau: ['#efb3ad', '#fbe6cf'] },
// src/ba-chieu/kieu-do.ts, DANG_GLB
'gau-bong#3': { nut: ['goi_tim'], co: 1, nhuom: /vai_mau/ },
```

Số thứ tự dáng được ghi vào bản lưu, nên chỉ thêm vào cuối.

## 5. Hàng rào

Đổi màu thì chỉ cần một dòng:

```ts
// trong phần 'rao', khe 'rao'
m('dao', 'Đào nhạt', '#f3cdb0'),
```

Rào kiểu khác bằng hình: một nan (hoặc một cụm nan) rộng 0,235 m, cao 0,88 m, gốc ở giữa chân, bề dài theo trục X, dưới 120 tam giác vì cả vườn có chừng 260 nan. Để màu ở đỉnh gần trắng: cả nan được nhuộm theo `mau`, cột và cổng cũng theo màu đó.

```ts
{ id: 'rao-tron', ten: 'Nan tròn', mau: '#fffaf2', glb: 'vuon/rao-tron' },
```

## 6. Bộ phối sẵn

```ts
{
  id: 'cam-dat',
  ten: 'Đất và cam',
  dai: ['#d3997e', '#e3bd92', '#cf9a68', '#fff8ec'],           // bốn màu trên ô chọn
  khe: { tuong: 'voi', 'mau-tuong': 'dat', op: 'nan', 'mau-op': 'soi', san: 'xuong-ca', 'rem-mau': 'kem' },
  mon: { 'sofa-nhung': '#fdeedb', 'tham-det': '#c98a4c' },     // tuỳ: màu cho món đang có, lấy màu gần nhất món đó có
}
```

Khe nào không kê thì giữ nguyên. Áp cho phòng đang đứng hoặc cả nhà, hoàn tác một lần là về như cũ.

## Kiểm lại

- `npx tsc --noEmit`, rồi mở `the-gioi.html?kiem-khay=trang-tri` để xem khay (không cần WebGL; thêm `&the=phong`, `noi-that`, `do-nho`, `ngoai`, `bo` để mở thẳng một thẻ).
- Bản lưu giữ mã lựa chọn ở `nha3.trang[phòng][khe]` (tường và sàn ở `nha3.vo`). Mã không còn trong danh mục thì phòng trở về mặc định, không hỏng bản lưu.
