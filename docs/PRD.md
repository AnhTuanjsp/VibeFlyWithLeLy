# PRD - Product Requirement Document
## Dự án: Bay Cùng Lê Ly (Fly With Le Ly)

---

## 1. Product Vision & Scope

**Bay Cùng Lê Ly** là nền tảng tra cứu, so sánh và đặt vé máy bay trực tuyến dành cho thị trường Việt Nam.

### Tầm nhìn sản phẩm
- **Nhanh chóng & Không rào cản**: Cho phép người dùng tra cứu và đặt vé ngay lập tức mà không bắt buộc phải đăng ký hay đăng nhập tài khoản.
- **Trải nghiệm hiện đại & Minh bạch**: Hiển thị rõ ràng giá vé, thuế phí, quy định hành lý và điều kiện vé trước khi xác nhận.
- **Tra cứu thuận tiện**: Dễ dàng tra cứu thông tin chuyến bay và trạng thái vé thông qua Mã đặt vé (PNR) và Họ tên hành khách.

---

## 2. Target Users (Người dùng mục tiêu)

1. **Khách hàng cá nhân (End-Users)**:
   - Người trẻ thành thạo công nghệ, cần đặt vé nhanh chóng, so sánh giá dễ dàng.
   - Người lớn tuổi hoặc người ít kinh nghiệm đặt vé online, cần giao diện tối giản, rõ ràng, hướng dẫn dễ hiểu.
   - Người đặt vé cho bản thân, gia đình hoặc người thân.
2. **Nhân viên / Đại lý hỗ trợ (Support Agents)**:
   - Nhân viên tư vấn tìm chuyến bay, hỗ trợ tạo đơn đặt vé cho khách và kiểm tra trạng thái vé.
3. **Quản trị viên (System Admin)**:
   - Theo dõi dashboard doanh thu, quản lý danh sách đơn hàng/vé, cấu hình lịch bay và quản lý nội dung bài viết.

---

## 3. User Journey (Hành trình người dùng)

```mermaid
flowchart TD
    A[Trang chủ Bay Cùng Lê Ly] --> B[Nhập thông tin Tìm kiếm: Điểm đi/đến, Ngày, Số lượng khách, Hạng vé]
    B --> C[Danh sách chuyến bay Search Results]
    C --> D[Lọc & Sắp xếp chuyến bay: Giá, Giờ bay, Hãng]
    D --> E[Xem Chi tiết chuyến bay & Điều kiện vé]
    E --> F[Nhập Thông tin Hành khách & Liên hệ]
    F --> G[Kiểm tra & Xác nhận Đơn hàng]
    G --> H[Thanh toán / Chờ xác nhận]
    H --> I[Trang Kết quả Đặt vé thành công + Mã PNR]
    I --> J[Tra cứu lại vé bất kỳ lúc nào bằng Mã PNR + Họ Tên]
```

---

## 4. Sitemap

```
Bay Cùng Lê Ly (Customer View)
├── / (Home Page - Thanh tìm kiếm nổi bật + Vé giá tốt + Banner)
├── /flights (Flight Results - Danh sách chuyến bay + Bộ lọc + Sắp xếp)
├── /booking/passenger (Điền thông tin hành khách & Dịch vụ bổ sung)
├── /booking/checkout (Xem tổng tiền, Phí & Xác nhận đặt vé)
├── /booking/success (Đặt vé thành công, Mã PNR & Tải file/In vé)
├── /ticket-lookup (Tra cứu vé bằng Mã đặt vé + Họ tên)
├── /ticket-detail/[pnr] (Chi tiết vé & Hành trình đã đặt)
├── /my-bookings (Quản lý danh sách vé đã đặt - Phase 2)
├── /support (Trung tâm hỗ trợ: FAQ, Hotline, Hướng dẫn)
└── /blog (Cẩm nang du lịch & Tin tức hàng không - Phase 3)

Admin Portal (Admin / Agent View - Phase 2)
├── /admin/login
├── /admin/dashboard (Thống kê đơn hàng & Doanh thu)
├── /admin/bookings (Quản lý danh sách đặt vé & Xử lý trạng thái)
├── /admin/flights (Quản lý thông tin chuyến bay & Hãng bay)
└── /admin/articles (Quản lý bài viết & Khuyến mãi)
```

---

## 5. Feature Breakdown

### Tính năng 1: Tìm kiếm chuyến bay (Flight Search)
- **Mục tiêu**: Người dùng nhập thông tin và tìm chuyến phù hợp tức thì.
- **Người dùng**: Khách hàng, Nhân viên hỗ trợ.
- **Chức năng**:
  - Chọn Một chiều (One-way) hoặc Khứ hồi (Round-trip).
  - Chọn Sân bay / Thành phố Đi và Đến (Gợi ý sân bay phổ biến: HAN, SGN, DAD, CXR, PQC...).
  - Nút Đổi chiều nhanh (Hà Nội ⇄ TP. Hồ Chí Minh).
  - Chọn Ngày đi, Ngày về (với lịch trực quan).
  - Chọn số lượng hành khách (Người lớn, Trẻ em, Em bé).
  - Chọn Hạng vé (Phổ thông / Thương gia).
- **Trạng thái UI**:
  - *Empty State*: Chưa chọn điểm đi/đến -> Disable nút Tìm kiếm.
  - *Loading State*: Skeleton loader khi truy vấn danh sách chuyến bay.
  - *Error State*: Báo lỗi khi Ngày về < Ngày đi hoặc trùng Điểm đi và Điểm đến.

### Tính năng 2: Danh sách chuyến bay & Lọc/Sắp xếp (Flight Results)
- **Mục tiêu**: Hiển thị danh sách chuyến bay trực quan, dễ so sánh.
- **Thông tin hiển thị**: Hãng hàng không, Mã chuyến bay, Giờ đi/đến, Thời gian bay, Số điểm dừng (Bay thẳng/1 dừng), Giá vé (gồm Thuế/Phí), Hành lý xách tay/ký gửi.
- **Bộ lọc & Sắp xếp**:
  - Lọc theo Hãng (Vietnam Airlines, Vietjet Air, Bamboo Airways, Vietravel Airlines).
  - Lọc theo Khung giờ đi / Khung giờ đến.
  - Lọc theo Mức giá (Slider khoảng giá).
  - Sắp xếp theo: Giá thấp nhất, Giờ khởi hành sớm nhất, Thời gian bay ngắn nhất.

### Tính năng 3: Chi tiết chuyến bay & Điều kiện vé (Flight Detail)
- **Mục tiêu**: Đảm bảo người dùng hiểu rõ dịch vụ trước khi xuống tiền.
- **Thông tin hiển thị**: Chi tiết chặng bay, Thời gian nối chuyến (nếu có), Quy định đổi/hoàn vé, Tiêu chuẩn hành lý xách tay & ký gửi, Phụ thu suất ăn/chỗ ngồi (nếu có).

### Tính năng 4: Nhập thông tin đặt vé (Passenger Booking)
- **Mục tiêu**: Nhập chính xác thông tin hành khách để xuất vé.
- **Thông tin yêu cầu**:
  - Thông tin hành khách: Danh xưng (Ông/Bà/Cô), Họ và Tên (Viết hoa không dấu), Ngày sinh (đối với Trẻ em/Em bé), Số Căn cước/Hộ chiếu (tùy chọn).
  - Thông tin liên hệ: Họ tên người đặt, Số điện thoại (bắt buộc), Email nhận vé (bắt buộc).
- **Validation**: Tự động viết hoa không dấu tên hành khách, kiểm tra định dạng email và số điện thoại Việt Nam.

### Tính năng 5: Thanh toán & Xác nhận vé (Checkout & Payment)
- **Mục tiêu**: Xem đầy đủ bảng kê chi tiết giá vé và hoàn tất đơn hàng.
- **Bảng tính giá**: Giá vé gốc + Thuế phí nhà nước & sân bay + Phí dịch vụ + Tổng tiền thanh toán.
- **Phương thức thanh toán (MVP)**:
  - Giả lập chuyển khoản ngân hàng (Chuyển khoản QR Code với Mã đặt vé trong nội dung).
  - Trạng thái đơn vị ban đầu: **Chờ thanh toán (Pending Payment)** / **Đã xác nhận (Confirmed)**.
- **Kết quả**: Sinh mã PNR duy nhất (Ví dụ: `LY8899`), gửi email xác nhận giả lập / hiển thị màn hình Booking Success.

### Tính năng 6: Tra cứu vé máy bay (Ticket Lookup)
- **Mục tiêu**: Cho phép khách hàng xem lại thông tin vé đã đặt mọi lúc mà không cần tài khoản.
- **Input**: Mã đặt vé (PNR) + Số điện thoại hoặc Email đặt vé.
- **Output**: Hiển thị đầy đủ Hành trình, Trạng thái vé (Chờ thanh toán / Đã xuất vé / Đã hủy), Thông tin hành khách và Mã QR vé.

---

## 6. Scope Matrix (Phân loại tính năng theo Phase)

| Feature / Module | MVP (Phase 1) | Phase 2 | Phase 3 |
| :--- | :---: | :---: | :---: |
| Tìm kiếm chuyến bay (Một chiều / Khứ hồi) | **Có** | - | - |
| Danh sách chuyến bay & Bộ lọc (Hãng, Giá, Giờ) | **Có** | - | - |
| Xem chi tiết chuyến bay & Điều kiện vé | **Có** | - | - |
| Nhập thông tin hành khách & Validation | **Có** | - | - |
| Xác nhận thanh toán (Giả lập QR Code & Chờ xác nhận) | **Có** | - | - |
| Tra cứu vé không cần đăng nhập (Mã PNR + SĐT/Email) | **Có** | - | - |
| Đặt vé nhanh không cần đăng ký tài khoản | **Có** | - | - |
| Quản lý tài khoản Khách hàng (Đăng ký/Đăng nhập/Lịch sử vé) | - | **Có** | - |
| Quản lý đơn hàng & Cập nhật trạng thái vé (Admin/Agent) | - | **Có** | - |
| Thông báo Email/SMS tự động | - | **Có** | - |
| Trung tâm hỗ trợ (Live Chat & FAQ Interactive) | - | **Có** | - |
| Cẩm nang du lịch & Bài viết tin tức (Blog System) | - | - | **Có** |
| Khuyến mãi, Voucher & Chương trình điểm thưởng | - | - | **Có** |
| Tìm kiếm nâng cao bằng AI / Vector Search (pgvector) | - | - | **Có** |

---

## 7. Edge Cases & Giải pháp xử lý

1. **Không tìm thấy chuyến bay phù hợp**:
   - *Xử lý*: Hiển thị Empty state thân thiện, gợi ý người dùng đổi ngày đi (±3 ngày) hoặc chọn sân bay lân cận.
2. **Người dùng nhập tên tiếng Việt có dấu**:
   - *Xử lý*: Hệ thống tự động chuyển đổi sang Tiếng Việt không dấu viết hoa (VD: "Nguyễn Văn Ánh" -> "NGUYEN VAN ANH") và hiển thị cảnh báo nhẹ để người dùng kiểm tra lại theo đúng giấy tờ bay.
3. **Tra cứu vé không tồn tại hoặc sai Mã PNR**:
   - *Xử lý*: Báo lỗi rõ ràng "Không tìm thấy thông tin vé trùng khớp với Mã PNR và SĐT/Email này. Vui lòng kiểm tra lại hoặc liên hệ Hotline".
4. **Người dùng refresh trang ở bước Thanh toán/Điền thông tin**:
   - *Xử lý*: Lưu thông tin form tạm thời vào `sessionStorage` để không mất dữ liệu của khách hàng.
5. **Session đặt vé hết hạn (Sau 15 phút chưa hoàn tất)**:
   - *Xử lý*: Hiển thị thông báo "Phiên giữ chỗ đã hết hạn do quá 15 phút. Vui lòng tìm kiếm lại để cập nhật giá vé mới nhất".

---

## 8. MVP Acceptance Criteria (Tiêu chí nghiệm thu MVP)

- [ ] Người dùng có thể tìm kiếm chuyến bay 1 chiều & khứ hồi từ danh sách các sân bay Việt Nam.
- [ ] Danh sách kết quả hỗ trợ lọc theo Hãng bay, Giá vé, Khung giờ và Sắp xếp mượt mà.
- [ ] Quy trình đặt vé không bắt buộc đăng nhập, nhập chính xác thông tin hành khách & liên hệ.
- [ ] Sinh mã PNR ngẫu nhiên duy nhất sau khi hoàn tất bước Đặt vé.
- [ ] Trang Tra cứu vé hoạt động chính xác với Mã PNR + Số điện thoại/Email.
- [ ] Giao diện đáp ứng tốt trên Mobile và Desktop theo phong cách du lịch hàng không hiện đại.
