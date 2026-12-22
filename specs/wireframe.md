# Wireframe — Trang tính HP

Mô tả bố cục và tương tác của giao diện hiện tại. Yêu cầu nghiệp vụ và công thức nằm trong [hp-calculator.md](./hp-calculator.md).

## Cách đọc

- `[ ... ]`: ô nhập; `[ ... v ]`: dropdown; `[x]`: checkbox đang chọn.
- `—`: kết quả chưa có dữ liệu, không phải số 0.
- `▸`: accordion đóng; `▾`: accordion mở; `[i]`: tooltip giải thích hoặc công thức.
- Các số trong ô nhập chỉ minh họa bố cục. Bộ mặc định nằm trong tài liệu nghiệp vụ.

## Desktop

Thanh đầu trang nằm trên cả hai cột. Cột trái chứa tham số, mặc định mở và có thể thu gọn. Cột phải chứa dữ liệu account và các vùng kết quả xếp dọc.

```text
TÍNH HP SỰ KIỆN CHUNG CUỘC
Phát triển bởi bang Hunter[517]
Cấu hình: [Đổi tên] [Lưu] | [1 •] [2] [+]    [VN] [EN] [TH] [ID] [中文]
Trạng thái lưu: Đã lưu trên trình duyệt / Chưa lưu thay đổi / Không thể lưu

CỘT TRÁI                          CỘT PHẢI
THAM SỐ [Thu gọn]                 DỮ LIỆU ACCOUNT                                  01
Kết thúc [DD/MM/YYYY] · 20:00      Chiến công [939136]  Max HP reset/ngày [234910]  Máu hiện tại [0]
Còn — giờ (— ngày)                HP dự trữ [374620]   Số bình [3499] [i]
Lv hiện tại [27]
Lv tối đa [27 v]                  DỰ KIẾN ĐẾN CUỐI EVENT                           02
Hồi HP/phút [320 v]                 ▸ CHI TIẾT TÍNH TOÁN
Bình thêm khi bang max —
                                  Level hiện tại — HP      Bang max level — HP [i]
1 bình = 500 HP
[x] Nạp gói 249
[x] Mua đủ 5 lượt Daily bằng KC
Daily: 60 + 90 × 5 bình/ngày      MỐC MỤC TIÊU                 03   XẢ HP DỰ TRỮ (tùy chọn)      04
Gói 249: 200 + 10 bình/ngày      MỐC 3.5M hoặc 5M (theo vòng)      Giới hạn dự trữ [912584]
                                  Level hiện tại | Bang max         Hồi đầy dự trữ     — giờ
                                  HP thiếu —     | —                Thời gian cần xả   — giờ
                                  Bình thiếu —   | —                HP cần xả          — HP
```

Khi thu gọn tham số, nút `[Mở tham số]` nằm trước dữ liệu account; vùng chính dùng toàn bộ chiều rộng. Thứ tự các vùng kết quả giữ nguyên.

Năm ô account xếp hàng ba ô và hàng hai ô rộng hơn trên màn hình rộng, hai cột ở kích thước trung gian và một cột trên mobile. Khi vùng kết quả hẹp, hai tổng dự kiến chuyển thành các khối xếp dọc. Mốc mục tiêu và section xả HP nằm cạnh nhau khi đủ rộng, xếp dọc khi hẹp (mốc mục tiêu trước).

## Mobile

Bố cục một cột: thanh đầu trang → tham số → dữ liệu account → dự kiến (chứa chi tiết) → mốc mục tiêu → xả HP dự trữ.

```text
TÍNH HP SỰ KIỆN CHUNG CUỘC
Phát triển bởi bang Hunter[517]
[Đổi tên] [Lưu] | [1 •] [2] [+]
[VN] [EN] [TH] [ID] [中文]
Trạng thái lưu

THAM SỐ [Thu gọn]
Ngày kết thúc [DD/MM/YYYY] · 20:00
Còn — giờ (— ngày)
Lv hiện tại [27] · Lv tối đa [27 v]
Hồi HP/phút [320 v]
Bình thêm khi bang max —
1 bình = 500 HP
[x] Nạp gói 249
[x] Mua đủ 5 lượt Daily bằng KC
Ghi chú nguồn bình

DỮ LIỆU ACCOUNT
Chiến công [939136]
Max HP reset/ngày [234910]
Máu hiện tại [0]
HP dự trữ [374620]
Số bình [3499] [i]

DỰ KIẾN ĐẾN CUỐI EVENT
  ▸ CHI TIẾT TÍNH TOÁN

Level hiện tại — HP
Bang max level — HP [i]

MỐC MỤC TIÊU
MỐC 3.5M (Vòng Loại) / 5M (Vòng Chính Thức)
Level hiện tại        Bang max level
HP thiếu —           HP thiếu —
Bình thiếu —         Bình thiếu —

XẢ HP DỰ TRỮ (tùy chọn)
Giới hạn dự trữ [912584]
Hồi đầy dự trữ — giờ
Thời gian cần xả — giờ
HP cần xả — HP
```

Trên màn hình rất hẹp, hai nhóm level trong mốc mục tiêu cũng xếp dọc. Thanh cấu hình cho phép cuộn ngang khi có nhiều cấu hình.

## Accordion chi tiết

Chi tiết tính toán nằm **ngay dưới tiêu đề Dự kiến đến cuối event**, trước hai tổng dự kiến. Khi mở, nội dung vẫn nằm trong cùng thẻ dự kiến:

```text
DỰ KIẾN ĐẾN CUỐI EVENT
  ▾ CHI TIẾT TÍNH TOÁN
    Tổng bình dự kiến [i]                 —
    Tổng HP từ bình [i]                   —
    HP reset [i]                          —
    Tổng HP hồi tới ngày kết thúc [i]     —

Level hiện tại — HP       Bang max level — HP [i]
```

Accordion mặc định **thu gọn khi tải trang**, mở/đóng bằng chuột, cảm ứng, Enter hoặc Space. Mũi tên thể hiện trạng thái, viền focus giúp nhận biết vị trí bàn phím. Thay đổi input, checkbox, cấu hình, ngôn ngữ hoặc thời gian không tự đổi trạng thái accordion. Hai tổng dự kiến luôn hiển thị dù chi tiết đóng.

## Hiển thị và tương tác chung

- Thanh đầu trang có nút đổi tên và lưu cấu hình, các tab cấu hình, nút nhân bản `[+]`, trạng thái lưu và năm lựa chọn ngôn ngữ. Tab dùng tên cấu hình hoặc số thứ tự khi chưa có tên; cấu hình đang chọn có màu nhấn.
- `[+]` sao chép cấu hình đang chọn và chuyển sang bản mới. `[Lưu]` lưu cấu hình hiện tại vào localStorage; trạng thái phản ánh dữ liệu đã lưu, thay đổi chưa lưu hoặc lỗi lưu. Đổi tên dùng hộp thoại có ô tên và nút hủy/xác nhận.
- Chuyển tab giữ bản nháp của từng cấu hình trong state, không ghi localStorage. Reload hoặc đóng trang được phép mất thay đổi chưa lưu; khi mở lại dùng dữ liệu đã lưu và cấu hình tại lần bấm `[Lưu]` gần nhất.
- Ngôn ngữ mặc định là tiếng Việt, được lưu riêng và áp dụng cho toàn bộ giao diện.
- Tham số mặc định mở mỗi lần tải trang trên cả desktop và mobile; thu gọn tham số không ẩn dữ liệu account hoặc kết quả.
- Kết quả tính lại ngay khi thay đổi input. Thời gian cập nhật mỗi 5 giây và khi trở lại tab/cửa sổ.
- Tổng dự kiến dùng nền màu nhấn và số lớn; HP cần xả được tô đậm trong section xả HP. Ô nhập có nền riêng để phân biệt với kết quả chỉ đọc.
- Số kết quả có phân tách hàng nghìn theo ngôn ngữ; số trong ô nhập không có dấu phân tách. Đơn vị HP, bình và giờ thể hiện rõ.
- Tooltip hiển thị khi trỏ chuột hoặc focus vào `[i]`. Tooltip số bình hiện tại giải thích snapshot đã gồm mọi nguồn đã nhận; dự báo chỉ cộng phần tương lai. Tooltip bang max giải thích phần chênh lệch thưởng, tránh cộng lại phần đã nhận.
- Hai checkbox nạp gói 249 và mua Daily bằng kim cương độc lập, tác động đến tổng dự kiến và mốc mục tiêu. Các nguồn bình và công thức tuân theo tài liệu nghiệp vụ.
- Khi nhập, giữ nguyên chuỗi đang sửa; kết quả phụ thuộc hiện `—` nếu chưa parse được. Khi blur, chuẩn hóa số theo quy tắc nghiệp vụ. HP dự trữ vượt giới hạn không bị tự sửa mà có cảnh báo trong section xả HP.
- Thiếu dữ liệu thì hiển thị `—`; không dùng số minh họa làm kết quả.
