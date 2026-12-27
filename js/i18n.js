/**
 * VSS LABEL — Full-Site Vietnamese <-> English Auto-Translator (v3.2)
 * Translates every page, dropdown, PDP detail, Cart, Checkout, Order Tracking,
 * Policies, Auth/Member modals, Zalo OA, Care & Chatbot while keeping VND prices.
 */
window.VSSI18n = (() => {
  const LANG_KEY = "vss_lang_v1";

  const EXACT = {
    // Header & Navigation
    "TRANG CHỦ": "HOME",
    "CỬA HÀNG": "SHOP",
    "GIỚI THIỆU": "ABOUT",
    "Tất cả sản phẩm": "All Products",
    "Sản phẩm mới": "New Arrivals",
    "Sản phẩm bán chạy": "Best Sellers",
    "Áo": "Tops",
    "Áo tay lửng": "Half-Sleeve Tops",
    "Áo tay dài": "Long-Sleeve Tops",
    "Áo ba lỗ / cổ lọ": "Tank & Turtleneck Tops",
    "Áo cổ lọ / ba lỗ": "Tank & Turtleneck Tops",
    "Áo tay ngắn": "Short-Sleeve Tops",
    "Áo yếm": "Halter Tops",
    "Quần": "Bottoms",
    "Đầm": "Dresses",

    // Home & Shop
    "SẢN PHẨM MỚI": "NEW ARRIVALS",
    "SẢN PHẨM BÁN CHẠY": "BEST SELLERS",
    "XEM TẤT CẢ": "VIEW ALL",
    "Trang chủ": "Home",
    "Sắp xếp: Nổi bật": "Sort: Featured",
    "Mới đến cũ": "Newest first",
    "Cũ đến mới": "Oldest first",
    "Giá: Thấp đến cao": "Price: Low to High",
    "Giá: Cao đến thấp": "Price: High to Low",
    "Tất cả màu sắc": "All Colors",
    "Tất cả size": "All Sizes",
    "Tất cả mức giá": "All Prices",
    "Dưới 150.000đ": "Under 150,000đ",
    "150.000đ – 250.000đ": "150,000đ – 250,000đ",
    "Trên 250.000đ": "Over 250,000đ",
    "2 cột": "2 cols",
    "4 cột": "4 cols",
    "Danh mục này đang cập nhật thêm mẫu mới. Bạn xem tất cả sản phẩm nhé!": "New styles are coming soon to this category. Explore all products!",
    "Không có sản phẩm phù hợp bộ lọc hiện tại.": "No products match your current filters.",

    // Colors
    "Đen": "Black",
    "Trắng": "White",
    "Trắng Gạo": "Off-White",
    "Đỏ mận": "Burgundy",
    "Đỏ Mận": "Burgundy",
    "Đỏ đô": "Crimson Red",
    "Đỏ Đô": "Crimson Red",
    "Tím": "Purple",
    "Tím Nhạt": "Light Purple",
    "Tím Mận": "Plum",
    "Hồng": "Pink",
    "Hồng nhạt": "Light Pink",
    "Hồng Nhạt": "Light Pink",
    "Hồng sọc nâu": "Pink Brown Stripe",
    "Hồng Sọc Nâu": "Pink Brown Stripe",
    "Nâu sọc trắng": "Brown White Stripe",
    "Nâu Sọc Trắng": "Brown White Stripe",
    "Xám sọc trắng": "Grey White Stripe",
    "Xám Sọc Trắng": "Grey White Stripe",
    "Xám tiêu": "Heather Grey",
    "Xám Tiêu": "Heather Grey",
    "Xám Trắng": "Grey White",
    "Xám Nhạt": "Light Grey",
    "Vàng bơ": "Butter Yellow",
    "Vàng Nhạt": "Light Yellow",
    "Vàng nhạt": "Light Yellow",
    "Xanh Tiffany": "Tiffany Blue",
    "Xanh nhạt": "Light Blue",
    "Xanh Oliu": "Olive Green",
    "Nâu Be": "Brown Beige",
    "Trắng Wash Đen": "White Black Wash",

    // Product Card & PDP
    "Bảng size": "Size guide",
    "BẢNG SIZE": "SIZE GUIDE",
    "Màu sắc": "Color",
    "Kích thước": "Size",
    "Số lượng": "Quantity",
    "THÊM VÀO GIỎ": "ADD TO CART",
    "MUA NGAY": "BUY NOW",
    "MÀU NÀY TẠM HẾT HÀNG": "COLOR OUT OF STOCK",
    "TẠM HẾT HÀNG": "OUT OF STOCK",
    "HẾT HÀNG": "SOLD OUT",
    "Thông tin sản phẩm": "Product Details",
    "Chất liệu:": "Material:",
    "Form dáng:": "Fit & Silhouette:",
    "Chi tiết sản phẩm:": "Details:",
    "Model mặc size S:": "Model wears Size S:",
    "Chính sách vận chuyển": "Shipping Policy",
    "Chính sách đổi trả": "Return Policy",
    "CÓ THỂ BẠN SẼ THÍCH": "YOU MAY ALSO LIKE",
    "ĐÃ XEM GẦN ĐÂY": "RECENTLY VIEWED",
    "THƯỜNG ĐƯỢC MUA VỚI": "FREQUENTLY BOUGHT TOGETHER",
    "Nhập số đo cơ thể trong Hồ sơ thành viên": "Enter your body measurements in Member Profile",
    "để hệ thống tự gợi ý size chuẩn theo từng mẫu & độ co giãn vải.": "for automatic per-style size recommendations.",
    "Thông số tham khảo chuẩn body-fit VSS LABEL (sai số cho phép ±1–2cm).": "VSS LABEL body-fit reference chart (tolerance ±1–2cm).",
    "Vòng ngực (cm)": "Bust (cm)",
    "Vòng eo (cm)": "Waist (cm)",
    "Vòng mông (cm)": "Hips (cm)",
    "Đã thêm vào giỏ hàng": "Added to Cart",
    "Xem giỏ hàng ›": "View Cart ›",

    // Wishlist & Cart
    "Sản phẩm yêu thích": "Wishlist",
    "SẢN PHẨM YÊU THÍCH": "WISHLIST",
    "SẢN PHẨM ƯA THÍCH": "WISHLIST",
    "Tiêu chuẩn": "Standard",
    "VOUCHER CỦA TÔI": "MY VOUCHERS",
    "Xem mã ưu đãi & sao chép nhanh": "View promo codes & quick copy",
    "SỐ ĐO CƠ THỂ & GỢI Ý SIZE": "BODY MEASUREMENTS & SIZE FIT",
    "Cập nhật số đo để AI tự gợi ý size chuẩn": "Update measurements for AI size fit",
    "LƯU THÔNG TIN": "SAVE INFO",
    "THÔNG TIN": "INFO",
    "Chỉnh sửa": "Edit",
    "Đang sửa": "Editing",
    "Thành viên từ": "Member Since",
    "Hủy": "Cancel",
    "LƯU THAY ĐỔI": "SAVE CHANGES",
    "Đã lưu thông tin thành viên!": "Member info updated!",
    "← Quay lại · VOUCHER": "← Back · VOUCHERS",
    "← Quay lại · SỐ ĐO CƠ THỂ": "← Back · BODY MEASUREMENTS",
    "← Quay lại · CỬA HÀNG": "← Back · SHOP",
    "← Quay lại · GIỚI THIỆU": "← Back · ABOUT",
    "Lưu thông tin & số đo": "Save Info & Measurements",
    "1. NGỰC": "1. BUST",
    "2. BẮP TAY": "2. ARM",
    "3. EO": "3. WAIST",
    "4. HÔNG": "4. HIGH HIP",
    "5. MÔNG": "5. HIPS",
    "6. ĐÙI": "6. THIGH",
    "Chưa có sản phẩm yêu thích nào. Hãy bấm icon trái tim ở sản phẩm bạn thích nhé!": "Your wishlist is empty. Tap the heart icon on any item you love!",
    "Giỏ hàng": "Cart",
    "GIỎ HÀNG": "CART",
    "GIỎ HÀNG CỦA BẠN": "YOUR CART",
    "GIỎ HÀNG TRỐNG": "YOUR CART IS EMPTY",
    "Giỏ hàng của bạn đang trống.": "Your cart is currently empty.",
    "Xem chi tiết giỏ hàng": "View full cart",
    "TIẾN HÀNH THANH TOÁN": "PROCEED TO CHECKOUT",
    "TIẾP TỤC MUA SẮM": "CONTINUE SHOPPING",
    "XEM SẢN PHẨM": "BROWSE PRODUCTS",
    "MIỄN PHÍ GIAO HÀNG TOÀN QUỐC": "FREE NATIONWIDE SHIPPING",
    "MIỄN PHÍ GIAO HÀNG": "FREE SHIPPING",
    "Bạn đã đủ điều kiện": "You qualify for",
    "Mua thêm": "Add",
    "để được": "more for",
    "Tạm tính": "Subtotal",

    // Checkout
    "Đăng nhập để mua hàng tiện lợi và nhận nhiều ưu đãi hơn nữa": "Sign in for faster checkout and exclusive member perks",
    "Đăng nhập": "Sign In",
    "Đang đặt hàng với tài khoản": "Checking out as",
    "THÔNG TIN GIAO HÀNG": "SHIPPING INFORMATION",
    "Quốc gia: Việt Nam (+84)": "Country: Vietnam (+84)",
    "*Vui lòng chọn Tỉnh/TP & Phường/Xã theo đơn vị hành chính mới sau sáp nhập.": "*Please select Province/City & Ward/Commune under the updated administrative units.",
    "Vui lòng chọn đầy đủ Tỉnh/TP và Phường/Xã trước khi nhập địa chỉ.": "Please select Province/City and Ward/Commune before entering street address.",
    "Vui lòng nhập số nhà và tên đường chính xác thuộc Tỉnh/TP & Phường/Xã đã chọn.": "Please enter a valid street address within the selected area.",
    "Tỉnh / TP": "Province / City",
    "Phường / Xã": "Ward / Commune",
    "HÌNH THỨC VẬN CHUYỂN": "SHIPPING METHOD",
    "Giao hàng tận nơi": "Standard Home Delivery",
    "PHƯƠNG THỨC THANH TOÁN": "PAYMENT METHOD",
    "Thanh toán khi giao hàng (COD)": "Cash on Delivery (COD)",
    "Chuyển khoản qua ngân hàng": "Bank Transfer",
    "Chuyển khoản qua QR - Techcombank": "QR Transfer - Techcombank",
    "Quý khách vui lòng kiểm tra sản phẩm cùng nhân viên giao hàng trước khi nhận.": "Please inspect your items with the courier upon delivery.",
    "HOÁ ĐƠN ĐIỆN TỬ": "E-INVOICE (VAT)",
    "Yêu cầu xuất ›": "Request ›",
    "Tôi muốn yêu cầu xuất Hóa đơn điện tử (VAT)": "I would like to request an E-Invoice (VAT)",
    "Cá nhân": "Personal",
    "Công ty": "Company",
    "Sử dụng địa chỉ giao hàng": "Use shipping address",
    "Lưu ý:": "Note:",
    "VSS LABEL chỉ hỗ trợ xuất hóa đơn 1 lần duy nhất và không thể thay đổi sau khi xác nhận đặt hàng.": "VSS LABEL issues e-invoices once only and details cannot be changed after order confirmation.",
    "MST/CCCD hợp lệ gồm 10 hoặc 12 chữ số (hoặc MST 14 ký tự dạng xxxxxxxxxx-xxx).": "Valid Tax ID/National ID consists of 10 or 12 digits (or 14-char Tax ID xxxxxxxxxx-xxx).",
    "HOÀN TẤT ĐƠN HÀNG": "COMPLETE ORDER",
    "🎉 Bạn đã đạt điều kiện Miễn phí vận chuyển!": "🎉 You've unlocked Free Shipping!",
    "Tổng tiền hàng": "Subtotal",
    "Phí vận chuyển": "Shipping",
    "Tổng thanh toán": "Total",
    "Tổng cộng": "Total",
    "Giảm giá": "Discount",
    "Miễn phí": "Free",
    "Áp dụng": "Apply",
    "🔒 Thành viên": "🔒 Member Only",
    "Đồng ý nhận cuộc gọi xác thực đơn hàng": "Agree to receive order confirmation call",
    "Sao chép": "Copy",
    "SAO CHÉP": "COPY",

    // Auth, Member Profile, Welcome Promo, Zalo OA
    "ĐĂNG NHẬP": "SIGN IN",
    "ĐĂNG KÝ": "SIGN UP",
    "Quên mật khẩu?": "Forgot password?",
    "Nhập ngày sinh (dd/mm/yyyy) để nhận ưu đãi vào ngày sinh nhật — không thể thay đổi sau khi lưu.": "Enter your birthday (dd/mm/yyyy) for birthday gifts — cannot be changed once saved.",
    "Nhập email đã đăng ký tài khoản VSS LABEL. Chúng tôi sẽ gửi liên kết đặt lại mật khẩu vào hộp thư của bạn.": "Enter your registered VSS LABEL email. We will send a password reset link to your inbox.",
    "GỬI EMAIL KHÔI PHỤC": "SEND RESET EMAIL",
    "← Quay lại đăng nhập": "← Back to Sign In",
    "Nữ": "Female",
    "Nam": "Male",
    "Thành viên chính thức VSS LABEL": "Official VSS LABEL Member",
    "Email": "Email",
    "Số điện thoại": "Phone",
    "Giới tính": "Gender",
    "Ngày sinh": "Birthday",
    "Ngày đăng ký thành viên": "Member Since",
    "Voucher đang có": "Available Vouchers",
    "ĐĂNG XUẤT": "SIGN OUT",
    "Số đo cơ thể (Tự động gợi ý size chuẩn)": "Body Measurements (Auto Size Guide)",
    "Chiều cao (cm)": "Height (cm)",
    "Cân nặng (kg)": "Weight (kg)",
    "1. Vòng ngực (cm)": "1. Bust (cm)",
    "2. Bắp tay (cm)": "2. Arm (cm)",
    "3. Vòng eo (cm)": "3. Waist (cm)",
    "4. Vòng hông (cm)": "4. Low Waist (cm)",
    "4. Eo dưới rốn (cm)": "4. Low Waist (cm)",
    "5. Vòng mông (cm)": "5. Hips (cm)",
    "6. Vòng đùi (cm)": "6. Thigh (cm)",
    "Lưu số đo cơ thể": "Save Measurements",
    "1. Ngực:": "1. Bust:",
    "Vòng ngực đầy nhất": "Fullest part of bust",
    "2. Bắp tay:": "2. Arm:",
    "Dưới nách 5cm": "5cm below armpit",
    "3. Eo:": "3. Waist:",
    "Thắt eo nhỏ nhất": "Narrowest waistline",
    "4. Hông:": "4. Hip:",
    "Dưới rốn 5cm": "5cm below navel",
    "5. Mông:": "5. Butt:",
    "Vòng mông đầy nhất": "Fullest part of seat",
    "6. Đùi:": "6. Thigh:",
    "Dưới đáy 3cm": "3cm below crotch",
    "MỞ KHÓA ĐẶC QUYỀN — GIẢM NGAY 30K": "UNLOCK VIP PERKS — 30K OFF",
    "NHẬN ƯU ĐÃI NGAY": "CLAIM OFFER NOW",
    "AI gợi ý size chuẩn theo số đo riêng của bạn": "AI size recommendations from your measurements",
    "Ưu đãi sớm BST mới chỉ dành cho thành viên": "Early access to new drops for members only",
    "Thời trang & May mặc": "Fashion & Apparel",
    "Nhắn tin Zalo ngay": "Chat on Zalo Now",
    "Thông tin chi tiết": "About",
    "VSS LABEL mang đến những thiết kế thời trang nữ tối giản, tinh tế và dễ ứng dụng. Nhắn tin qua Zalo OA để được tư vấn chọn size theo số đo, kiểm tra tình trạng đơn hàng và nhận thông báo ưu đãi mới nhất.": "VSS LABEL crafts minimalist, refined women's body-fit essentials. Message our Zalo OA for personalized sizing, order tracking, and exclusive offers.",
    "Mở Zalo, bấm quét QR để nhắn tin với VSS LABEL trên điện thoại": "Open Zalo and scan the QR code to chat with VSS LABEL",

    // Care, Chatbot, Quick Policy, Order Tracking
    "08:00 - 22:00 (Thứ 2 - Thứ 7)": "08:00 - 22:00 (Mon - Sat)",
    "Xin chào! VSS LABEL có thể hỗ trợ gì cho bạn?": "Hello! How can VSS LABEL help you?",
    "💬 Chatbot hỗ trợ trực tuyến": "💬 Online Support Chatbot",
    "Chính sách giao hàng & đổi trả": "Shipping & Return Policy",
    "Theo dõi đơn hàng": "Track Your Order",
    "Gọi Hotline 0703 030 331": "Call Hotline 0703 030 331",
    "GỌI HOTLINE 0703 030 331": "CALL HOTLINE 0703 030 331",
    "← Quay lại": "← Back",
    "Nhắn Zalo OA ›": "Chat Zalo OA ›",
    "Phí giao hàng": "Shipping Fee",
    "Đổi trả 7 ngày": "7-Day Returns",
    "Mã giảm giá": "Promo Codes",
    "Gửi": "Send",
    "CHÍNH SÁCH GIAO HÀNG & ĐỔI TRẢ": "SHIPPING & RETURN POLICY",
    "← Quay lại VSS LABEL CARE": "← Back to VSS LABEL CARE",
    "1. Chính sách vận chuyển": "1. Shipping Policy",
    "2. Chính sách đổi trả": "2. Return & Exchange Policy",
    "THEO DÕI ĐƠN HÀNG": "ORDER TRACKING",
    "← Quay lại danh sách đơn hàng": "← Back to Order List",
    "Thông tin nhận hàng": "Shipping Details",
    "Người nhận:": "Recipient:",
    "Số điện thoại:": "Phone:",
    "Email:": "Email:",
    "Địa chỉ:": "Address:",
    "Ghi chú:": "Notes:",
    "Thanh toán:": "Payment:",
    "Thời gian đặt:": "Order Time:",
    "Giao thành công:": "Delivered At:",
    "ĐẶT LẠI ĐƠN NÀY": "REORDER",
    "Đặt lại đơn": "Reorder",
    "Xem chi tiết đơn": "View Details",
    "Đã nhận hàng": "Mark as Delivered",
    "Giao hàng thành công": "Delivered",
    "Đang vận chuyển": "In Transit",
    "1. Xác nhận đơn": "1. Order Confirmed",
    "2. Đang vận chuyển": "2. In Transit",
    "3. Dự kiến giao hàng": "3. Est. Delivery",
    "3. Giao hàng thành công": "3. Delivered",
    "Đã tiếp nhận đơn hàng": "Order received",
    "Đơn vị vận chuyển đang giao": "Carrier is on the way",
    "Đã giao thành công": "Successfully delivered",
    "Bạn chưa có đơn hàng nào đang giao.": "You have no active orders.",
    "Chưa có đơn hàng nào trong lịch sử đã nhận.": "No delivered orders in your history yet.",

    // About, Contact, Careers, Footer
    "Về VSS LABEL": "About VSS LABEL",
    "VSS LABEL là thương hiệu thời trang nữ được thành lập tại Việt Nam 2026, hướng đến hình ảnh người phụ nữ tự tin, nữ tính và hiện đại.": "Founded in Vietnam in 2026, VSS LABEL is a womenswear brand celebrating confident, feminine, and modern women.",
    "VSS tập trung vào những thiết kế tối giản, tinh tế và dễ ứng dụng, nhưng vẫn có điểm nhấn riêng. Mỗi sản phẩm được chăm chút từ chất liệu đến form dáng, giúp tôn lên vẻ đẹp cá nhân và mang lại sự tự tin khi mặc.": "We focus on minimalist, refined, and versatile silhouettes with distinctive details — thoughtfully crafted from fabric to fit to highlight your natural confidence.",
    "Tại VSS LABEL, chúng tôi tạo ra những thiết kế dành cho người phụ nữ bạn đang trở thành — rõ nét hơn, tinh gọn hơn và có sức hút hơn.": "At VSS LABEL, we design for the woman you are becoming — sharper, cleaner, and effortlessly magnetic.",
    "GỬI TIN NHẮN CHO VSS": "SEND US A MESSAGE",
    "THÔNG TIN LIÊN HỆ": "CONTACT INFORMATION",
    "Hotline & dịch vụ khách hàng": "Hotline & Customer Care",
    "Hợp tác & kinh doanh": "Partnerships & Business",
    "Thời gian hỗ trợ": "Support Hours",
    "GỬI": "SEND",
    "TUYỂN DỤNG — VSS LABEL": "CAREERS — VSS LABEL",
    "Gia nhập đội ngũ trẻ trung, sáng tạo của VSS LABEL. Bấm vào từng vị trí để xem chi tiết.": "Join the young, creative team at VSS LABEL. Click any role to view details.",
    "Xem chi tiết ›": "View details ›",
    "1. Mô tả công việc": "1. Job Description",
    "2. Yêu cầu ứng viên": "2. Requirements",
    "3. Quyền lợi & Phúc lợi": "3. Benefits & Perks",
    "4. Cách thức ứng tuyển": "4. How to Apply",
    "ỨNG TUYỂN QUA EMAIL": "APPLY VIA EMAIL",
    "LIÊN HỆ": "CONTACT",
    "HỖ TRỢ": "SUPPORT",
    "ĐĂNG KÝ ĐỂ NHẬN THÔNG TIN": "NEWSLETTER SIGN UP",
    "CÔNG TY TNHH VSS LABEL": "VSS LABEL CO., LTD",
    "Chính sách thành viên": "Membership Policy",
    "Chính sách bảo mật": "Privacy Policy",
    "Về chúng tôi": "About Us",
    "Tuyển dụng": "Careers",
    "Liên hệ": "Contact",
    "Miễn phí giao hàng toàn quốc": "Free nationwide shipping",
    "TP. Hồ Chí Minh:": "Ho Chi Minh City:",
    "Tỉnh / Thành phố khác:": "Other Provinces / Cities:",
    "1–2 ngày làm việc.": "1–2 business days.",
    "2–4 ngày làm việc.": "2–4 business days.",
    "Hỗ trợ kiểm tra thông tin vận đơn và xác nhận cuộc gọi trước khi giao hàng.": "Order tracking and pre-delivery confirmation call included.",
    "Thời hạn hỗ trợ:": "Exchange Window:",
    "Điều kiện áp dụng:": "Eligibility:",
    "07 ngày": "07 days",
    "kể từ ngày nhận hàng.": "from delivery date.",
    "Sản phẩm chưa qua sử dụng/giặt ủi, còn nguyên tem mác, nhãn size, thẻ bài và túi zip VSS LABEL.": "Unworn and unwashed items with original tags, size label, hangtag, and VSS LABEL zip bag.",
    "Vui lòng quay video unbox để được xử lý đổi trả nhanh nhất trong vòng 24 giờ.": "Please record an unboxing video for fastest 24-hour exchange support.",
    // Membership & Privacy Policies (remaining 2 policies)
    "Thành viên đăng ký tại VSS LABEL nhận được quyền lợi ưu đãi theo từng hạng mua sắm:": "Registered VSS LABEL members enjoy exclusive perks across membership tiers:",
    "Ưu đãi chào mừng:": "Welcome Offer:",
    "giảm 30.000đ cho đơn hàng thử nghiệm đầu tiên.": "30,000đ off your first order.",
    "Tích điểm & Thông báo Drop sớm:": "Points & Early Drop Access:",
    "Nhận email sớm nhất trước khi mở bán các bộ sưu tập SS26 / AW26.": "Get early email access before SS26 / AW26 collection launches.",
    "Hỗ trợ ưu tiên:": "Priority Support:",
    "Tư vấn chọn size trực tiếp theo số đo cá nhân qua Hotline 0703 030 331.": "Personalized sizing advice via Hotline 0703 030 331.",
    "Công ty TNHH VSS LABEL (MST 0319638774) cam kết bảo mật tuyệt đối thông tin cá nhân khách hàng.": "VSS LABEL Co., Ltd (Tax ID: 0319638774) is committed to protecting your personal information.",
    "Thông tin thu thập (Họ tên, SĐT, Email, Địa chỉ, Ngày sinh) chỉ phục vụ xử lý đơn hàng, CSKH và thông báo ưu đãi khi khách đồng ý.": "Collected information (Name, Phone, Email, Address, Birthday) is used solely for order fulfillment, customer care, and opt-in offers.",
    "VSS LABEL cam kết không chia sẻ hay chuyển nhượng thông tin cá nhân của khách hàng cho bên thứ ba ngoài mục đích giao nhận đơn hàng.": "VSS LABEL never sells or shares your personal data with third parties outside of order delivery.",
    // Product Materials, Fits & Details (all 17 SKUs)
    "Jeans không co giãn, đứng phom, đường wash sắc nét": "Structured non-stretch denim with crisp wash finish",
    "Quần short jeans cạp thấp hiện đại, tôn dáng chân dài": "Modern low-rise denim shorts designed to elongate the legs",
    "Chất liệu Jeans đứng phom chuẩn, xử lý wash tự nhiên giữ màu tốt. Chi tiết dây kéo biên trắng tinh gọn mang đậm tinh thần urban hiện đại. Phom quần short ngắn ôm gọn hông giúp cân đối tỷ lệ cơ thể rõ rệt.": "Structured denim with natural wash treatment for lasting color. Clean white-trimmed zip detail with a modern urban edge. Tailored hip-hugging cut balances body proportions effortlessly.",
    "Rib Cotton cao cấp co giãn 4 chiều, mềm thoáng": "Premium 4-way stretch Rib Cotton, soft and breathable",
    "Áo ba lỗ body-fit ôm gọn vai, dễ phối": "Body-fit tank top with clean shoulder framing, effortless to style",
    "Thun gân dày dặn, giữ phom tôn dáng": "Heavyweight ribbed jersey that holds shape and sculpts the silhouette",
    "Áo tay dài cổ tròn/khóa ôm gọn vòng eo": "Sculpted long-sleeve top with waist-defining fit",
    "Rib Cotton mềm mịn, co giãn thoải mái": "Soft, smooth Rib Cotton with comfortable stretch",
    "Áo tay ngắn đính nút hoa tinh tế, ôm vừa vặn": "Fitted short-sleeve top with delicate floral button accents",
    "Rib Cotton co giãn tốt, thoáng mát": "Breathable, high-stretch Rib Cotton",
    "Áo tay lửng đính nút hoa trẻ trung, tôn dáng": "Flattering half-sleeve top with playful floral button detailing",
    "Rib Cotton dày dặn chống lộ, co giãn êm": "Opaque heavyweight Rib Cotton with smooth stretch",
    "Áo yếm ôm dáng tôn xương quai xanh": "Body-fit halter top highlighting the collarbones",
    "Rib Cotton phối màu tinh tế, giữ form tốt": "Color-blocked Rib Cotton with reliable shape retention",
    "Áo hai dây body-fit ôm gọn vòng eo": "Waist-sculpting body-fit camisole",
    "Rib Cotton cao cấp, gân mịn đàn hồi cao": "Fine-ribbed premium Cotton with high elasticity",
    "Áo tay lửng ôm dáng dễ mặc hằng ngày": "Everyday body-fit half-sleeve essential",
    "Thun gân mềm mịn, co giãn thoáng khí": "Soft, breathable ribbed jersey",
    "Áo tay lửng dáng ôm hiện đại": "Modern fitted half-sleeve silhouette",
    "Rib cotton cao cấp, mềm mịn, độ hồi tốt": "Premium Rib Cotton, soft touch with strong recovery",
    "Thân trước đắp chéo 3 lớp dày dặn, tay dài ôm dáng croptop": "3-layer wrapped front long-sleeve cropped body-fit top",
    "Rib cotton 2 chiều dày dặn, giữ phom tốt, hạn chế lộ": "Structured 2-way Rib Cotton, opaque and shape-retaining",
    "Áo tay dài dây kéo 2 chiều ôm body tôn eo": "Two-way zip long-sleeve top with sculpted waist fit",
    "Áo cổ lọ không tay cut-out eo tinh tế": "Sleeveless turtleneck top with subtle waist cut-out",
    "Thun gân sọc dệt sắc nét, mềm mát": "Crisp yarn-dyed striped ribbed knit, soft and cool",
    "Đầm ôm body cổ lọ sát nách tôn dáng": "Sleeveless turtleneck bodycon dress with flattering contour",
    // Complete Product Details (ACL02, ATD04, ATD02, ATD03, ATN02, AY02, ACL01, DN01, extra SKUs)
    "Umi cao cấp dày dặn, co giãn êm, đứng phom": "Premium heavyweight Umi fabric, smooth stretch, structured fit",
    "Cổ lọ không tay, đường cut-out eo tinh tế, ôm sát tôn đường cong": "Sleeveless turtleneck with subtle waist cut-out, sculpted body-fit",
    "Chất liệu Umi mịn mướt, độ dày vừa phải giữ phom chuẩn và không lộ nội y. Thiết kế cổ lọ không tay kết hợp đường cut-out ngang eo tôn vòng hai gọn gàng. Phom body-fit ôm đúng điểm, dễ ứng dụng từ dạo phố đến hẹn hò buổi tối.": "Smooth, opaque Umi fabric that holds its shape cleanly. Sleeveless mock neck with a sleek waist cut-out to accentuate your silhouette. Effortless day-to-night body-fit.",
    "Umi vừa 250gsm (AT17375), bề mặt phẳng mịn, đứng phom": "Medium-weight 250gsm Umi, sleek matte finish, structured fit",
    "Áo tay dài khóa kéo kim loại trước ngực, ôm sát body-fit": "Long-sleeve body-fit top with front metallic two-way zip",
    "Chất liệu Umi 250gsm dày dặn, hạn chế nhăn nhàu và giữ phom ổn định sau khi giặt. Khóa kéo kim loại 2 chiều tinh gọn cho phép tùy chỉnh độ mở cổ linh hoạt. Phom tay dài ôm gọn vai và eo, tạo tỷ lệ thanh thoát khi lên hình.": "Wrinkle-resistant 250gsm Umi that retains shape wash after wash. Sleek two-way metal zipper lets you customize the neckline. Tailored sleeves frame the shoulders and waist cleanly.",
    "Umi vừa 250gsm (AT17375), co giãn nhẹ, mịn mát": "Medium-weight 250gsm Umi, gentle stretch, smooth cool touch",
    "Cổ cao dây kéo trước, tay dài ôm sát tôn dáng": "High-neck front-zip long-sleeve sculpted body-fit top",
    "Chất liệu Umi 250gsm giữ phom gọn gàng, bề mặt mịn sắc nét trên camera. Chi tiết dây kéo kim loại răng 5 chạy dọc thân trước tạo điểm nhấn thành thị. Phom áo dài tay vừa vặn, ôm sát cơ thể mà không gây bí hay siết nách.": "Structured 250gsm Umi with a clean, camera-ready finish. Front #5 metal zipper adds a sharp urban accent. Snug yet breathable long-sleeve fit with comfortable armhole ease.",
    "Chất liệu Rib cotton mềm thoáng, gân mịn rõ nét, co giãn thoải mái theo chuyển động. Thân trước đắp chéo 3 lớp dày dặn, có thể mặc biến tấu được nhiều kiểu. Phom áo croptop tay dài gọn vai, tôn xương quai xanh và vòng eo tự nhiên.": "Soft, breathable fine-rib cotton with comfortable stretch. Triple-layered wrap front allows versatile styling. Cropped long-sleeve fit highlights the collarbones and waist.",
    "Rib cotton co giãn 4 chiều, bề mặt gân nhỏ mịn": "4-way stretch fine-rib cotton, soft and breathable",
    "Áo tay ngắn đính 2 nút hoa nhỏ tạo điểm nhấn trước ngực, phom ôm gọn": "Fitted short-sleeve top with delicate dual floral button accents",
    "Chất liệu Rib cotton thoáng mát, độ co giãn đàn hồi tốt và hạn chế xù lông. Chi tiết 2 nút hoa nhỏ thanh lịch giúp item basic vẫn có dấu ấn riêng. Phom ngắn vừa chạm cạp, ôm gọn vòng eo khi vận động.": "Breathable, pill-resistant Rib Cotton with high recovery. Delicate dual floral buttons elevate an everyday essential. Waist-skimming cropped cut stays cleanly in place.",
    "Nylon cao cấp mướt lạnh, đàn hồi 4 chiều": "Premium cool-touch Nylon, 4-way second-skin stretch",
    "Áo yếm cổ V khoét giọt nước tinh tế, ôm sát second-skin": "V-neck keyhole halter top with sculpted second-skin fit",
    "Chất liệu Nylon mướt lạnh, độ đàn hồi cao ôm trọn đường nét cơ thể. Thiết kế yếm cổ V khoét giọt nước trước ngực tạo hiệu ứng thanh thoát, quyến rũ tinh tế. Đường may sắc nét, phẳng mịn, giữ phom ổn định khi di chuyển.": "Silky, cool-touch Nylon with smooth 4-way stretch. Keyhole V-neck halter silhouette offers refined, effortless allure. Flat-locked seams maintain clean structure all day.",
    "Thun kẻ sọc mềm nhẹ, thoáng khí, giữ dáng tốt": "Lightweight striped jersey, breathable and shape-retaining",
    "Cổ lọ không tay dáng ôm vừa, họa tiết sọc mảnh hiện đại": "Fitted sleeveless turtleneck with modern fine pinstripe pattern",
    "Chất liệu thun kẻ sọc mềm mại, co giãn dễ chịu, không bai dão. Cổ lọ gọn gàng kết hợp họa tiết sọc mảnh tạo hiệu ứng thị giác thon dài. Dễ ứng dụng trong nhiều bối cảnh từ đi làm sáng tạo đến đi chơi cuối tuần.": "Soft, stretch-recovery striped knit that resists sagging. Clean mock neck paired with fine stripes creates an elongating effect. Versatile from creative workdays to weekend plans.",
    "Nylon cao cấp dày dặn, co giãn 4 chiều, ôm sát tôn đường cong": "Heavyweight 4-way stretch Nylon, sculpted body-hugging fit",
    "Đầm body cổ lọ không tay, cut-out lưng tinh tế, dài trên gối": "Sleeveless mock-neck mini bodycon dress with refined back cut-out",
    "Chất liệu Nylon co giãn 4 chiều mịn mướt, dày dặn tạo hiệu ứng tôn dáng tức thì. Thiết kế cổ lọ tối giản kết hợp khoảng hở lưng tinh tế chuẩn Smart Sexy. Phom đầm body ôm chuẩn 3 vòng, phù hợp tiệc tối, hẹn hò và chụp hình editorial.": "Thick, silky 4-way stretch Nylon for instant silhouette sculpting. Minimalist mock neck balanced by a refined back cut-out. Tailored mini bodycon ideal for evenings and dates.",
    "Cotton 2 chiều dày dặn, mềm mịn": "Heavyweight 2-way Cotton, soft smooth finish",
    "Áo babytee ôm gọn trẻ trung": "Fitted cropped baby tee silhouette",
    "Cotton 100% thoáng mát, đứng form": "100% breathable Cotton with structured drape",
    "Áo thun form rộng hiện đại": "Modern relaxed-fit graphic tee",
    "Cotton 100% mềm mịn, thấm hút tốt": "Soft, absorbent 100% Cotton",
    "Áo thun unisex thoải mái": "Comfortable relaxed unisex tee",
    "Vải Interlock dày dặn, giữ ấm tốt": "Heavyweight Interlock knit for cozy warmth",
    "Áo sweater tay dài form rộng": "Relaxed-fit long-sleeve sweater",
    "Nỉ cotton dày dặn, đứng dáng": "Structured heavyweight cotton fleece",
    "Áo sweater tay dài năng động": "Everyday relaxed-fit long-sleeve sweater",
    "Nỉ cotton mềm mịn, bền màu": "Soft, colorfast cotton fleece",
    "Áo sweater tay dài cơ bản": "Classic relaxed-fit crewneck sweater",
    "Nỉ cotton dày dặn, giữ phom": "Heavyweight shape-retaining cotton fleece",
    "Áo sweater tay dài unisex": "Unisex relaxed-fit long-sleeve sweater",
    "Rib Cotton cao cấp co giãn 4 chiều, mềm thoáng. Áo ba lỗ body-fit ôm gọn vai, dễ phối.": "Premium 4-way stretch Rib Cotton. Body-fit tank top with clean shoulder framing.",
    "Thun gân dày dặn, giữ phom tôn dáng. Áo tay dài cổ tròn/khóa ôm gọn vòng eo.": "Heavyweight shape-retaining ribbed jersey. Sculpted long-sleeve top with waist-defining fit.",
    "Rib Cotton mềm mịn, co giãn thoải mái. Áo tay ngắn đính nút hoa tinh tế, ôm vừa vặn.": "Soft, stretch Rib Cotton. Fitted short-sleeve top with delicate floral button accents.",
    "Rib Cotton co giãn tốt, thoáng mát. Áo tay lửng đính nút hoa trẻ trung, tôn dáng.": "Breathable high-stretch Rib Cotton. Flattering half-sleeve top with floral button details.",
    "Rib Cotton dày dặn chống lộ, co giãn êm. Áo yếm ôm dáng tôn xương quai xanh.": "Opaque heavyweight Rib Cotton with smooth stretch. Body-fit halter framing the collarbones.",
    "Rib Cotton phối màu tinh tế, giữ form tốt. Áo hai dây body-fit ôm gọn vòng eo.": "Color-blocked Rib Cotton with reliable shape retention. Waist-sculpting body-fit camisole.",
    "Rib Cotton cao cấp, gân mịn đàn hồi cao. Áo tay lửng ôm dáng dễ mặc hằng ngày.": "Fine-ribbed premium Cotton with high elasticity. Everyday body-fit half-sleeve essential.",
    "Thun gân mềm mịn, co giãn thoáng khí. Áo tay lửng dáng ôm hiện đại.": "Soft breathable ribbed jersey. Modern fitted half-sleeve silhouette.",
    "Cotton 2 chiều dày dặn, mềm mịn. Áo babytee ôm gọn trẻ trung.": "Heavyweight 2-way Cotton. Youthful fitted baby tee.",
    "Cotton 100% thoáng mát, đứng form. Áo thun form rộng hiện đại.": "Structured 100% breathable Cotton. Modern relaxed-fit tee.",
    "Cotton 100% mềm mịn, thấm hút tốt. Áo thun unisex thoải mái.": "Soft absorbent 100% Cotton. Comfortable unisex relaxed tee.",
    "Vải Interlock dày dặn, giữ ấm tốt. Áo sweater tay dài form rộng.": "Heavyweight Interlock knit. Cozy relaxed-fit sweater.",
    "Nỉ cotton dày dặn, đứng dáng. Áo sweater tay dài năng động.": "Structured cotton fleece. Everyday relaxed sweater.",
    "Nỉ cotton mềm mịn, bền màu. Áo sweater tay dài cơ bản.": "Soft colorfast cotton fleece. Classic crewneck sweater.",
    "Nỉ cotton dày dặn, giữ phom. Áo sweater tay dài unisex.": "Heavyweight cotton fleece. Unisex relaxed-fit sweater.",
    "Nỉ 2 da bề mặt vải mềm mịn, ít xù, co giãn nhẹ": "300gsm double-faced fleece, smooth low-pill finish, light stretch",
    "Quần loe cạp trễ tôn dáng, có dây rút điều chỉnh linh hoạt": "Low-rise flared pants with adjustable tonal drawstring",
    "Chất liệu Nỉ 2 da 300gsm bề mặt mềm mịn, ít xù, độ dày vừa phải mặc quanh năm.": "300gsm double-faced fleece with a soft, low-pill surface and all-season midweight drape.",
    "Form quần suông ôm nhẹ, ống loe vừa phải giúp kéo dài tỷ lệ đôi chân thanh thoát.": "Gently sculpted leg with a balanced flare cut to elongate your proportions.",
    "Thiết kế cạp trễ tôn dáng kèm dây rút bản tròn cùng màu dễ điều chỉnh thành cạp cao.": "Flattering low-rise waist with a soft tonal drawstring that easily adjusts to high-rise."
  };

  const PARTIAL_RULES = [
    [/^THỨ HAI - THỨ BẢY/, "MON - SAT"],
    [/\bMST:/, "Tax ID:"],
    [/© 2026 Bản quyền thuộc về VSSLABEL/, "© 2026 Copyright by VSSLABEL"],
    [/SẢN PHẨM YÊU THÍCH/, "WISHLIST"],
    [/SẢN PHẨM ƯA THÍCH/, "WISHLIST"],
    [/SẢN PHẨM ĐÃ ĐẶT/, "ORDERED ITEMS"],
    [/CHI TIẾT ĐƠN HÀNG/, "ORDER DETAILS"],
    [/^VOUCHER CỦA TÔI\b/, "MY VOUCHERS"],
    [/Khách hàng Google/g, "Google Member"],
    [/^Xin chào,/, "Hello,"],
    [/^Đơn đang giao/, "In Transit"],
    [/^Lịch sử đơn hàng — Đã nhận/, "Order History — Delivered"],
    [/^THANH TOÁN \|/, "CHECKOUT |"],
    [/^Quà tặng sinh nhật & mã/, "Birthday gift & code"],
    [/^Dự kiến ngày (.+) bạn sẽ nhận được hàng$/, "Estimated delivery: $1"],
    [/^Nhận lúc:/, "Delivered at:"],
    [/^Hạn dùng:/, "Expires:"],
    [/^BẢNG SIZE —/, "SIZE GUIDE —"],
    [/Đã dùng: (\d+) lần/, "Used: $1 times"],
    [/Giảm 10% đơn hàng(?: thử nghiệm)?/, "10% off your order"],
    [/Giảm 30\.000đ cho thành viên mới/, "30,000đ off for new members"],
    [/Ưu đãi BST SS26 - 50\.000đ/, "SS26 Collection - 50,000đ off"],
    [/^Tạm tính:/, "Subtotal:"],
    [/^Chuyển khoản ngân hàng —/, "Bank Transfer —"],
    [/^Chủ TK:/, "Account Name:"],
    [/^Nội dung CK:/, "Transfer Note:"],
    [/^Còn thiếu/, "Add"],
    [/để được Miễn phí vận chuyển/, "more for Free Shipping"],
    [/cho đơn hàng từ/, "for orders from"],
    [/\(phí tiêu chuẩn 25\.000đ với đơn dưới 300\.000đ\)\./, "(standard fee 25,000đ under 300,000đ)."],
    [/Đổi size hoặc đổi mẫu lỗi sản xuất trong vòng/, "Exchange size or manufacturing defects within"],
    [/Nếu đơn hàng phát sinh lỗi hoặc thiếu sót, Quý khách vui lòng liên hệ Hotline/, "If there is any issue or missing item, please call Hotline"],
    [/để VSS LABEL hỗ trợ xử lý ngay\./, "for immediate VSS LABEL support."],
    [/^Xin chào! Mình là trợ lý VSS LABEL\./, "Hi! I'm VSS LABEL Assistant."],
    [/^Đã đăng xuất$/, "Signed out"],
    [/^Chào mừng trở lại,/, "Welcome back,"],
    [/^Đã sao chép mã/, "Copied code"],
    [/^Đã lưu số đo cơ thể!/, "Measurements saved!"],
    [/^Đã thêm (.+) vào Giỏ hàng của bạn$/, "Added $1 to your cart"],
    [/^Gợi ý size riêng cho/, "Recommended size for"],
    [/^Chọn$/, "Choose"],
    [/nếu muốn mặc ôm fit tôn dáng/, "for a sculpted body-fit"],
    [/, hoặc$/, ", or"],
    [/up lên Size/, "size up to Size"],
    [/nếu muốn mặc thoải mái hơn/, "for a more relaxed fit"]
  ];

  const PLACEHOLDERS = {
    "Họ và tên": "Full name",
    "Họ và tên*": "Full name*",
    "Số điện thoại*": "Phone number*",
    "Số điện thoại": "Phone number",
    "Số điện thoại (tự bỏ số 0 đầu)": "Phone number (omit leading 0)",
    "Email (để nhận xác nhận đơn hàng)": "Email (for order confirmation)",
    "Nhập Email của bạn": "Enter your email",
    "Nhập mật khẩu": "Enter password",
    "Mật khẩu* (tối thiểu 6 ký tự)": "Password* (min 6 characters)",
    "Ngày sinh*": "Birthday (dd/mm/yyyy)*",
    "Chọn Tỉnh / TP — Phường / Xã (đơn vị hành chính sau sáp nhập)": "Select Province/City — Ward/Commune",
    "Gõ tên Tỉnh/TP hoặc Phường/Xã để tìm nhanh...": "Type Province/City or Ward/Commune to search...",
    "Số nhà, tên đường (chính xác theo khu vực đã chọn)": "Street address, house number",
    "Ghi chú đơn hàng": "Order notes",
    "Đăng nhập thành viên để dùng mã giảm giá": "Sign in as member to use voucher",
    "Nhập mã giảm giá": "Enter promo code",
    "Địa chỉ email...": "Your email address...",
    "Nội dung": "Your message",
    "Tìm theo tên sản phẩm, SKU (VD: ATD04, ACL02, Nova, Sandy)...": "Search by product name or SKU (e.g. ATD04, ACL02, Nova)...",
    "Hỏi mẫu, size, phối đồ, mã đơn...": "Ask about SKU, size, styling, currency, order...",
    "Tên công ty / Họ tên người mua": "Company name / Buyer full name",
    "MST / CCCD (10 hoặc 12 chữ số)": "Tax ID / National ID (10 or 12 digits)",
    "Email nhận hóa đơn điện tử": "Email to receive e-invoice",
    "Địa chỉ xuất hóa đơn": "Billing address"
  };

  function getLang() {
    try {
      const saved = JSON.parse(localStorage.getItem(LANG_KEY));
      if (saved === "vi" || saved === "en") return saved;
    } catch {}
    // Auto-detect Vietnam (IP/timezone/locale) -> default Vietnamese; international -> English
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    const navLang = (navigator.language || "").toLowerCase();
    if (/ho_chi_minh|saigon|hanoi|bangkok/i.test(tz) || navLang.startsWith("vi")) return "vi";
    return "en";
  }
  function setLang(lang) {
    try { localStorage.setItem(LANG_KEY, JSON.stringify(lang)); } catch {}
  }

  function translateText(raw) {
    const trimmed = raw.trim();
    if (!trimmed) return raw;
    if (EXACT[trimmed]) return raw.replace(trimmed, EXACT[trimmed]);
    let out = trimmed;
    for (const [re, rep] of PARTIAL_RULES) {
      if (re.test(out)) {
        out = out.replace(re, rep);
      }
    }
    const slashIdx = out.indexOf(" / Size ");
    if (slashIdx > 0) {
      const cPart = out.slice(0, slashIdx).trim();
      if (EXACT[cPart]) out = EXACT[cPart] + out.slice(slashIdx);
    }
    return out === trimmed ? raw : raw.replace(trimmed, out);
  }

  const ORIG_TEXT = new WeakMap();
  const ORIG_PH = new WeakMap();
  let translating = false;
  function apply(root = document.body) {
    const lang = getLang();
    document.getElementById("btnLangVi")?.classList.toggle("active", lang === "vi");
    document.getElementById("btnLangEn")?.classList.toggle("active", lang === "en");
    document.getElementById("btnLangViMob")?.classList.toggle("active", lang === "vi");
    document.getElementById("btnLangEnMob")?.classList.toggle("active", lang === "en");
    if (translating || !root) return;
    translating = true;
    try {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
      let node;
      while ((node = walker.nextNode())) {
        const p = node.parentElement;
        if (!p || p.tagName === "SCRIPT" || p.tagName === "STYLE" || p.closest(".lang-switch") || p.closest(".mobile-lang-bar")) continue;
        if (lang === "en") {
          const base = ORIG_TEXT.has(node) ? ORIG_TEXT.get(node) : node.nodeValue;
          const next = translateText(base);
          if (next !== base) {
            if (!ORIG_TEXT.has(node)) ORIG_TEXT.set(node, base);
            if (node.nodeValue !== next) node.nodeValue = next;
          }
        } else if (ORIG_TEXT.has(node)) {
          const orig = ORIG_TEXT.get(node);
          if (node.nodeValue !== orig) node.nodeValue = orig;
        }
      }
      root.querySelectorAll?.("input[placeholder], textarea[placeholder]").forEach(el => {
        if (lang === "en") {
          const base = ORIG_PH.has(el) ? ORIG_PH.get(el) : el.getAttribute("placeholder");
          if (PLACEHOLDERS[base]) {
            if (!ORIG_PH.has(el)) ORIG_PH.set(el, base);
            el.setAttribute("placeholder", PLACEHOLDERS[base]);
          }
        } else if (ORIG_PH.has(el)) {
          el.setAttribute("placeholder", ORIG_PH.get(el));
        }
      });
    } finally {
      translating = false;
    }
  }

  // Watch all dynamic DOM updates (popups, tabs, chat, dropdowns) automatically
  let obsTimer = null;
  const observer = new MutationObserver(() => {
    if (getLang() !== "en" || translating) return;
    clearTimeout(obsTimer);
    obsTimer = setTimeout(() => apply(document.body), 16);
  });
  observer.observe(document.body, { childList: true, subtree: true });

  return { getLang, setLang, apply };
})();
