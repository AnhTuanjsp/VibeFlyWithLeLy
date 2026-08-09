# PLAN - Product Implementation & Granular Task Roadmap
## Dự án: Bay Cùng Lê Ly (Fly With Le Ly)

---

## 1. Product Vision
Xây dựng nền tảng tra cứu, so sánh và đặt vé máy bay trực tuyến thương hiệu **Bay Cùng Lê Ly** dành cho người Việt.
Mục tiêu cốt lõi: **Tìm chuyến nhanh → So sánh dễ → Đặt vé đơn giản → Tra cứu vé thuận tiện** (Không bắt buộc tạo tài khoản).

---

## 2. Dev Task Tracker & Daily Todo List System

> [!NOTE]
> Khung theo dõi tiến độ công việc hàng ngày cho lập trình viên (Dev Progress Tracker) để kiểm tra các task đang làm, hoàn thành và tồn đọng qua từng phase.

### Phase 0: Discovery & Architecture (Đã hoàn thành)
- [x] **Task 0.1**: Lập bộ tài liệu `PRD.md`, `TECH_ARCHITECTURE.md`, `PLAN.md`

### Phase 1: MVP Core Flight Search, Booking & Lookup (Đã hoàn thành)
- [x] **Task 1.1**: Trích xuất UI/UX Design System với `ui-ux-pro-max` & Tạo thiết kế Google Stitch (Project ID: `6139132077804554844`)
- [x] **Task 1.2**: Khởi tạo Next.js 14 Frontend & Cấu hình Design Tokens / CSS Modules
- [x] **Task 1.3**: Xây dựng UI Search Widget (Điểm đi/đến, Khứ hồi, Ngày đi/về, Đổi chiều, Số khách) [Stitch Screen ID: `d7237c7d78f44befa4f60afb17c818c1`]
- [x] **Task 1.4**: Xây dựng UI Results Page (Danh sách chuyến bay, Lọc Hãng/Giá/Giờ, Sắp xếp) [Stitch Screen ID: `c19f2a78f44befa4f60afb17c818c2a`]
- [x] **Task 1.5**: Xây dựng UI xem Chi tiết chuyến bay & Điều kiện vé
- [x] **Task 1.6**: Khởi tạo NestJS Backend & CSDL PostgreSQL + ORM Entity Migrations
- [x] **Task 1.7**: Phát triển API Tìm kiếm chuyến bay (`GET /api/v1/flights/search`)
- [x] **Task 1.8**: Xây dựng UI Form Điền thông tin hành khách & Tự động viết hoa không dấu [Stitch Screen ID: `e12f3b7d78f44befa4f60afb17c818c3`]
- [x] **Task 1.9**: Phát triển API Tạo đặt vé & Sinh mã PNR 6 ký tự (`POST /api/v1/bookings`)
- [x] **Task 1.10**: Xây dựng UI Màn hình Thanh toán giả lập (QR Code chuyển khoản ngân hàng) [Stitch Screen ID: `f34f4c7d78f44befa4f60afb17c818c4`]
- [x] **Task 1.11**: Xây dựng UI & API Tra cứu vé máy bay bằng Mã PNR + SĐT/Email (`/ticket-lookup`) [Stitch Screen IDs: Lookup `b78f6e7d78f44befa4f60afb17c818c6`, Detail `c90f7f7d78f44befa4f60afb17c818c7`]
- [x] **Task 1.12**: Kiểm thử tích hợp End-to-End toàn bộ User Flow MVP

### Phase 2: Accounts, Support & Admin Management (Đã hoàn thành)
- [x] **Task 2.1**: Xây dựng Module Authentication & User Profile (JWT & Google OAuth)
- [x] **Task 2.2**: Xây dựng Trang Quản lý vé cá nhân (`/my-bookings`)
- [x] **Task 2.3**: Xây dựng Portal Admin (`/admin/dashboard` & Thống kê đơn hàng)
- [x] **Task 2.4**: Phát triển Chức năng Admin Quản lý Chuyến bay & Hãng hàng không
- [x] **Task 2.5**: Phát triển Chức năng Admin Duyệt vé & Cập nhật trạng thái PNR
- [x] **Task 2.6**: Triển khai Service Email/SMS Thông báo tự động
- [x] **Task 2.7**: Xây dựng Trang Trung tâm hỗ trợ (Live Chat Widget, Hotline & FAQ)

### Phase 3: Content Blog, Promotions & Smart Search (Kế hoạch)
- [ ] **Task 3.1**: Phát triển Sub-system Blog Cẩm nang du lịch & Tin tức hàng không (`/blog`)
- [ ] **Task 3.2**: Xây dựng Engine Quản lý Banner Khuyến mãi & Mã giảm giá Voucher
- [ ] **Task 3.3**: Cấu hình PostgreSQL `pgvector` & Gợi ý điểm đến / Chuyến bay thông minh

---

## 3. Detailed Task Breakdown by Phase

### PHASE 0: Discovery & Architecture

#### Task 0.1: PRD, Architecture & Plan Setup
- **Mục tiêu**: Thống nhất nghiệp vụ, kiến trúc kỹ thuật và lập kế hoạch triển khai.
- **Phụ thuộc**: Không.
- **Kết quả cần đạt**: Đã xuất bản `docs/PRD.md`, `docs/TECH_ARCHITECTURE.md`, `docs/PLAN.md`.

---

### PHASE 1: MVP Core Flight Booking & Lookup

#### Task 1.1: UI/UX Design System & Google Stitch Mockups
- **Mục tiêu**: Tạo bộ quy chuẩn thiết kế và giao diện mẫu cho toàn bộ các màn hình MVP.
- **Phụ thuộc**: Task 0.1.
- **Công việc cụ thể**:
  - Chạy `python3 skills/ui-ux-pro-max/scripts/search.py "flight booking travel airline" --design-system --persist -p "Bay Cung Le Ly"` để sinh file `design-system/MASTER.md`.
  - Dùng skill `stitch::generate-design` thiết kế 5 màn hình: Trang chủ, Danh sách chuyến bay, Chi tiết vé, Điền hành khách, Tra cứu vé.
- **Kết quả cần đạt**: File `design-system/MASTER.md` & các màn hình thiết kế Stitch sẵn sàng để convert thành code.

#### Task 1.2: Frontend Next.js Project & Design Tokens Setup
- **Mục tiêu**: Khởi tạo repository Next.js 14 App Router và tích hợp hệ thống Design Tokens.
- **Phụ thuộc**: Task 1.1.
- **Kết quả cần đạt**: Source code Next.js chạy được local với CSS variables / Tailwind tokens theo `MASTER.md`.

#### Task 1.3: Flight Search Widget UI Component
- **Mục tiêu**: Xây dựng component tìm kiếm chuyến bay hoàn chỉnh trên Trang chủ.
- **Phụ thuộc**: Task 1.2.
- **Công việc cụ thể**:
  - Selector điểm đi / điểm đến (Autocomplete từ danh sách sân bay VN).
  - Toggle 1 chiều / Khứ hồi & Nút đổi chiều ⇄.
  - Datepicker ngày đi / ngày về (validate Ngày về ≥ Ngày đi).
  - Popover chọn số hành khách (Người lớn, Trẻ em, Em bé).
- **Kết quả cần đạt**: Form tìm kiếm mượt mà, responsive, validate đầy đủ trước khi submit.

#### Task 1.4: Flight Search Results UI, Filters & Sorting
- **Mục tiêu**: Hiển thị danh sách chuyến bay và bộ lọc tối ưu cho người dùng.
- **Phụ thuộc**: Task 1.3.
- **Công việc cụ thể**:
  - Card chuyến bay hiển thị Hãng, Giờ đi/đến, Thời gian bay, Giá vé tổng bao gồm thuế phí.
  - Bộ lọc client-side: Theo Hãng (VN, VJ, QH), Theo Khung giờ bay, Slider khoảng giá.
  - Sắp xếp: Giá tăng dần, Giờ đi sớm nhất, Thời gian bay ngắn nhất.
- **Kết quả cần đạt**: Giao diện tìm kiếm trực quan, lọc và sắp xếp phản hồi tức thì.

#### Task 1.5: Flight Details & Fare Conditions Component
- **Mục tiêu**: Hiển thị chi tiết hành trình và điều kiện vé khi người dùng bấm chọn.
- **Phụ thuộc**: Task 1.4.
- **Kết quả cần đạt**: Modal/Drawer xem chi tiết chặng bay, quy định hành lý xách tay/ký gửi, điều kiện hoàn/đổi vé.

#### Task 1.6: Backend NestJS Project & PostgreSQL Setup
- **Mục tiêu**: Khởi tạo project NestJS và kết nối CSDL PostgreSQL.
- **Phụ thuộc**: Task 0.1.
- **Công việc cụ thể**:
  - Cấu hình NestJS CLI, TypeORM / Prisma ORM.
  - Viết migrations cho các bảng: `airports`, `airlines`, `flights`, `bookings`, `booking_flights`, `passengers`.
- **Kết quả cần đạt**: Backend server khởi chạy mượt mà, DB schema sẵn sàng.

#### Task 1.7: Flight Search Backend Endpoint
- **Mục tiêu**: Cung cấp API truy vấn danh sách chuyến bay.
- **Phụ thuộc**: Task 1.6.
- **API**: `GET /api/v1/flights/search?from=HAN&to=SGN&date=2026-09-01&passengers=1&type=one-way`
- **Kết quả cần đạt**: API trả về danh sách chuyến bay khớp điều kiện, kèm dữ liệu hãng và sân bay.

#### Task 1.8: Passenger Information & Contact Form UI
- **Mục tiêu**: Cho phép người dùng điền thông tin hành khách và liên hệ.
- **Phụ thuộc**: Task 1.4.
- **Công việc cụ thể**:
  - Dynamic form cho từng hành khách (Người lớn, Trẻ em, Em bé).
  - Tự động chuyển tên tiếng Việt có dấu thành Viết hoa không dấu.
  - Input email & SĐT người đặt với regex validation.
- **Kết quả cần đạt**: User nhập thông tin chuẩn xác mà không gặp lỗi sai định dạng.

#### Task 1.9: Booking Creation Endpoint & PNR Generator
- **Mục tiêu**: Tiếp nhận yêu cầu đặt vé, sinh mã PNR 6 ký tự và lưu vào DB.
- **Phụ thuộc**: Task 1.6, Task 1.8.
- **API**: `POST /api/v1/bookings`
- **Kết quả cần đạt**: Trả về `pnr_code` (VD: `LY8899`), thông tin thanh toán và tổng chi phí.

#### Task 1.10: Payment Simulation & QR Code Page
- **Mục tiêu**: Màn hình thanh toán giả lập hỗ trợ hoàn thiện User Flow.
- **Phụ thuộc**: Task 1.9.
- **Kết quả cần đạt**: Hiển thị chi tiết đơn hàng, mã PNR, mã QR ngân hàng giả lập và đồng hồ đếm ngược phiên làm việc.

#### Task 1.11: Independent Ticket Lookup UI & Endpoint
- **Mục tiêu**: Cho phép tra cứu lại thông tin vé bằng Mã PNR + SĐT/Email mà không cần đăng nhập.
- **Phụ thuộc**: Task 1.9.
- **API**: `GET /api/v1/bookings/lookup?pnr=LY8899&contact=0901234567`
- **Kết quả cần đạt**: Trang `/ticket-lookup` trả về thông tin hành trình và trạng thái đơn hàng.

#### Task 1.12: Integration Testing & E2E Verification
- **Mục tiêu**: Kiểm thử toàn bộ User Flow MVP từ Tìm kiếm đến Tra cứu vé.
- **Phụ thuộc**: Task 1.1 đến Task 1.11.
- **Kết quả cần đạt**: 100% User Flow MVP chạy mượt mà trên Desktop và Mobile.

---

### PHASE 2: Accounts, Support & Admin Management

#### Task 2.1: Authentication & User Profile Module
- **Mục tiêu**: Xây dựng hệ thống Đăng ký/Đăng nhập và JWT Auth cho Khách hàng.
- **Phụ thuộc**: Phase 1.
- **Kết quả cần đạt**: User có thể đăng nhập bằng Email/Password hoặc Google OAuth (giả lập).

#### Task 2.2: Customer Booking History (`/my-bookings`)
- **Mục tiêu**: Quản lý lịch sử vé dành cho user đã đăng nhập.
- **Phụ thuộc**: Task 2.1.
- **Kết quả cần đạt**: Xem danh sách vé Sắp bay, Đã hoàn thành, Đã hủy.

#### Task 2.3: Admin Portal Auth & Dashboard (`/admin`)
- **Mục tiêu**: Xây dựng trang Admin quản trị.
- **Phụ thuộc**: Task 2.1.
- **Kết quả cần đạt**: Dashboard hiển thị tổng số đơn hàng, doanh thu và biểu đồ thống kê (SVG).

#### Task 2.4: Admin Flight & Airline Management
- **Mục tiêu**: Cho phép Admin tạo, sửa, xóa thông tin chuyến bay và hãng bay.
- **Phụ thuộc**: Task 2.3.
- **Kết quả cần đạt**: Giao diện CRUD chuyến bay cho Admin.

#### Task 2.5: Admin Booking Approval Workflow
- **Mục tiêu**: Admin xử lý chuyển trạng thái vé (Pending → Confirmed / Cancelled).
- **Phụ thuộc**: Task 2.3.
- **Kết quả cần đạt**: Admin cập nhật trạng thái đơn hàng và ghi chú xử lý.

#### Task 2.6: Automated Email/SMS Notification Engine
- **Mục tiêu**: Gửi email tự động khi Đặt vé thành công / Cập nhật trạng thái vé.
- **Phụ thuộc**: Task 2.5.
- **Kết quả cần đạt**: Email template HTML đẹp mắt gửi trực tiếp vào inbox khách hàng (lưu vào CSDL EmailLog để xem lại).

#### Task 2.7: Support Center & Live Chat Widget
- **Mục tiêu**: Hỗ trợ khách hàng qua FAQ tương tác và Live Chat.
- **Phụ thuộc**: Phase 1.
- **Kết quả cần đạt**: Trang `/support` tích hợp Live Chat và câu hỏi thường gặp.

---

### PHASE 3: Content Blog, Promotions & Smart Search

#### Task 3.1: Travel Blog & Aviation News Sub-system
- **Mục tiêu**: Phát triển chuyên mục cẩm nang du lịch & tin tức.
- **Phụ thuộc**: Phase 2.
- **Kết quả cần đạt**: Trang `/blog` xem bài viết, danh mục và bài viết liên quan.

#### Task 3.2: Banner & Voucher Discount Engine
- **Mục tiêu**: Quản lý banner khuyến mãi và áp dụng mã giảm giá khi đặt vé.
- **Phụ thuộc**: Phase 2.
- **Kết quả cần đạt**: Form nhập Voucher tại bước thanh toán tự động trừ tiền.

#### Task 3.3: PostgreSQL `pgvector` Smart Flight Search
- **Mục tiêu**: Tích hợp vector search để tìm kiếm điểm đến và gợi ý chuyến bay theo sở thích.
- **Phụ thuộc**: Task 3.1.
- **Kết quả cần đạt**: Gợi ý điểm đến thông minh dựa trên ngữ cảnh người dùng.

---

## 4. User Stories & Acceptance Criteria (MVP)

### User Story 1: Tìm kiếm chuyến bay nhanh chóng
- **As a** khách hàng cần đi lại,
- **I want to** nhập điểm đi, điểm đến, ngày đi và số hành khách trên trang chủ,
- **So that** tôi có thể tìm thấy danh sách các chuyến bay phù hợp nhất.
- **Acceptance Criteria**:
  - Khi chọn Điểm đi (VD: Hà Nội - HAN), danh sách Điểm đến không chứa sân bay Hà Nội.
  - Nút "Đổi chiều ⇄" hoán đổi ngay lập tức vị trí Điểm đi và Điểm đến.
  - Khi chọn chuyến Khứ hồi, Ngày về không được nhỏ hơn Ngày đi.

### User Story 2: Lọc và so sánh chuyến bay
- **As a** người mua vé tối ưu chi phí,
- **I want to** lọc chuyến bay theo hãng hàng không và sắp xếp theo giá tăng dần,
- **So that** tôi chọn được vé rẻ nhất đúng giờ mong muốn.
- **Acceptance Criteria**:
  - Thay đổi bộ lọc hãng (VN, VJ, QH) cập nhật danh sách ngay lập tức không reload trang.
  - Giá hiển thị là giá đã bao gồm đầy đủ Thuế & Phí nhà nước.

### User Story 3: Tra cứu vé bằng Mã PNR
- **As a** người dùng đã đặt vé không tạo tài khoản,
- **I want to** nhập Mã đặt vé (PNR) và Số điện thoại tại trang Tra cứu vé,
- **So that** tôi xem lại được hành trình bay và trạng thái vé của mình.
- **Acceptance Criteria**:
  - Nhập đúng PNR + SĐT hiển thị chi tiết hành trình, tên hành khách, số hiệu chuyến bay và trạng thái.
  - Nhập sai báo lỗi rõ ràng và cung cấp hotline hỗ trợ.

---

## 5. Progress Report & Status Log

- **Ngày bắt đầu**: 2026-08-08
- **Trạng thái hiện tại**: Hoàn thành Phase 2 (Accounts, Support & Admin Management). Hệ thống Đăng ký/Đăng nhập, Quản lý vé cá nhân, Live Chat/FAQ hỗ trợ khách hàng và toàn bộ cổng Admin Portal (CRUD lịch bay, duyệt đơn hàng, audit log email, helpdesk tickets) đã được triển khai hoàn chỉnh. Bản build biên dịch của cả Backend và Frontend đều đã thành công và chạy ổn định. Sẵn sàng chuyển giao sang Phase 3.
