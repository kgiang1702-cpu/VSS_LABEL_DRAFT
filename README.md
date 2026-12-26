# VSS LABEL — Website Local 2026 (Bản Thử Nghiệm Độc Lập)

Bản thử nghiệm giao diện PC & Mobile được dựng theo đúng **42 trang `CODE WEB PDF.pdf`**, sử dụng **100% font `Neue Einstellung` (9 weights `.otf` tiếng Việt)**, hệ màu thương hiệu **2026 (`#231F20`, `#FFFEF2`, `#7A1121`)**, ảnh sản phẩm thật từ thư mục `WEB/` & swatch tách nền từ `MOCKUP TÁCH NỀN/`.

## Tính năng đã hoàn thiện
- **Header + Marquee**: Announcement bar đỏ rượu `#7A1121`, menu đa cấp (`CỬA HÀNG` → `Áo` → Tay dài/ngắn/cổ lọ/yếm, `Quần`, `Đầm`; `GIỚI THIỆU`), logo `SS` ở giữa hiện ra khi cuộn qua Hero 1.
- **Homepage**: 3 Hero banner tràn viền + chữ `VSS® LABEL` trắng, `SẢN PHẨM MỚI` & `SẢN PHẨM BÁN CHẠY` (4 cột PC / 2 cột Mobile), nút nổi Back-to-top & Chat nhanh gắn logo `SS`.
- **Thẻ sản phẩm & PDP**: Swatch màu **hình dáng áo tách nền thật**, chọn size nhanh (`S/M/L`), nút thêm nhanh giỏ hàng, yêu thích, gallery trượt ngang trên mobile, popup `Bảng size`, `Có thể bạn sẽ thích`, `Sản phẩm đã xem`.
- **Giỏ hàng trượt (Cart Drawer)**: Thanh thông báo miễn phí giao hàng, tăng/giảm số lượng, xóa SP, nút `THANH TOÁN | <tổng>`.
- **Đăng nhập / Đăng ký**: Ô **Ngày sinh** nhập trực tiếp `dd/mm/yyyy` (**không bật datepicker lịch** đúng yêu cầu PDF) → tự tạo **Email chào mừng**.
- **Thanh toán thử nghiệm (không trừ tiền thật)**: Chọn `COD` / `Chuyển khoản` / `QR - Techcombank`, nhập Voucher (`VSS10`, `WELCOME`, `SS26`), **Yêu cầu xuất Hóa đơn điện tử (GTGT)**, xác nhận gọi điện → tự tạo **Email xác nhận đơn hàng**.
- **Hộp thư & Đơn hàng test**: Bấm nút **`Hộp thư & Đơn test`** ở thanh trên cùng để xem lại toàn bộ đơn hàng và email đã tạo (có nút tải file email `.html`).

## Cách mở & chỉnh sửa
- **Cấu hình & Kết nối gửi email thật**: Chỉnh file `js/config.js` (điền URL Cloudflare Worker / Resend vào `emailWebhookUrl` khi triển khai live).
- **Thêm/sửa sản phẩm**: Chỉnh file `js/data.js` và đặt ảnh vào `assets/products/<SKU>/`.
- **Phiên bản Worldwide (Shopify)**: Sang năm chỉ cần tách repo mới, bật lớp i18n tiếng Anh và nối dữ liệu sang Shopify Storefront API.
