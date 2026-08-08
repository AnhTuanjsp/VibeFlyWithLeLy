# TECH_ARCHITECTURE - Kiến Trúc Kỹ Thuật System Architecture
## Dự án: Bay Cùng Lê Ly (Fly With Le Ly)

---

## 1. High-Level System Architecture

Hệ thống được thiết kế theo kiến trúc Decoupled Frontend - Backend (Client-Server Architecture):

```
+-------------------------------------------------------------------+
|                        CLIENT LAYER                               |
|   Next.js 14+ (App Router, React, TypeScript, Tailwind/Vanilla CSS)|
|   - Mobile First Responsive Web App                               |
|   - State Management: TanStack Query (React Query) + Zustand      |
+-------------------------------------------------------------------+
                               |
                               | REST API (JSON) / HTTPS
                               v
+-------------------------------------------------------------------+
|                        BACKEND LAYER                              |
|   NestJS (Node.js framework with TypeScript)                      |
|   - Modular Architecture: Flights, Bookings, Search, Admin        |
|   - Validation Pipeline: Class-Validator & Class-Transformer      |
+-------------------------------------------------------------------+
                               |
                               | TypeORM / Prisma ORM
                               v
+-------------------------------------------------------------------+
|                        DATABASE LAYER                             |
|   PostgreSQL Database + pgvector extension                        |
|   - Relational Data: Flights, Bookings, Passengers, Airports      |
|   - Vector Search: Vector embeddings for AI flight/destination    |
|     recommendation & semantic search (Phase 3)                    |
+-------------------------------------------------------------------+
```

---

## 2. Technology Stack Details

### Frontend Stack
- **Framework**: Next.js 14+ (App Router, Server & Client Components)
- **Language**: TypeScript
- **Styling**: Vanilla CSS / Tailwind CSS (Design tokens derived from Google Stitch)
- **State & Data Fetching**: TanStack Query (React Query) cho server state, Zustand cho UI state (bộ lọc, form hành khách)
- **Icons & UI Utilities**: Lucide Icons, Date-fns (Format ngày giờ), Canvas-confetti (UI hiệu ứng)

### Backend Stack
- **Framework**: NestJS (Modular Architecture)
- **Language**: TypeScript
- **Database ORM**: TypeORM hoặc Prisma ORM
- **API Protocol**: RESTful JSON API
- **API Documentation**: Swagger / OpenAPI `@nestjs/swagger`

### Database & Storage
- **Primary Database**: PostgreSQL 15+
- **Extension**: `pgvector` (đã sẵn sàng lưu trữ vector embeddings cho bài viết cẩm nang du lịch và gợi ý thông minh trong Phase 3)

---

## 3. Core Data Entities & Schema Design

```mermaid
erDiagram
    AIRPORT {
        string code PK "HAN, SGN, DAD..."
        string name "Sân bay Nội Bài"
        string city "Hà Nội"
        string country "Việt Nam"
    }

    AIRLINE {
        string code PK "VN, VJ, QH, VU"
        string name "Vietnam Airlines"
        string logo_url
    }

    FLIGHT {
        uuid id PK
        string flight_number "VN210"
        string airline_code FK
        string departure_airport FK
        string arrival_airport FK
        datetime departure_time
        datetime arrival_time
        decimal price_base
        decimal price_tax
        int seats_available
        string aircraft_type
    }

    BOOKING {
        uuid id PK
        string pnr_code PK "Mã đặt vé 6 ký tự: LY8899"
        string customer_name
        string customer_phone
        string customer_email
        string status "PENDING / CONFIRMED / CANCELLED"
        decimal total_amount
        datetime created_at
    }

    BOOKING_FLIGHT {
        uuid id PK
        uuid booking_id FK
        uuid flight_id FK
        string leg_type "OUTBOUND / INBOUND"
    }

    PASSENGER {
        uuid id PK
        uuid booking_id FK
        string title "MR / MRS / MS"
        string full_name "NGUYEN VAN A"
        string passenger_type "ADULT / CHILD / INFANT"
        string identity_number
    }

    AIRLINE ||--o{ FLIGHT : operates
    AIRPORT ||--o{ FLIGHT : departs
    AIRPORT ||--o{ FLIGHT : arrives
    BOOKING ||--o{ BOOKING_FLIGHT : contains
    FLIGHT ||--o{ BOOKING_FLIGHT : scheduled_in
    BOOKING ||--o{ PASSENGER : includes
```

---

## 4. API Specification (MVP Endpoints)

### Flight Search & Data
- `GET /api/v1/airports`: Lấy danh sách sân bay & tìm kiếm theo từ khóa.
- `GET /api/v1/flights/search`: Tìm kiếm chuyến bay theo điều kiện (from, to, date, passengers, cabinClass).
- `GET /api/v1/flights/:id`: Lấy chi tiết chuyến bay & quy định hành lý.

### Booking Operations
- `POST /api/v1/bookings`: Tạo đơn đặt vé mới (Trả về Mã PNR + Tổng tiền + Thông tin thanh toán).
- `GET /api/v1/bookings/lookup?pnr=LY8899&contact=0901234567`: Tra cứu thông tin vé bằng Mã PNR & Số điện thoại/Email.

---

## 5. UI/UX & Google Stitch Integration Workflow

Quy trình phát triển giao diện theo chuẩn của dự án:

1. **Planning**: Xác định sitemap & user flow trong `PRD.md`.
2. **UI/UX Design Intelligence (UI-UX-PRO-Max)**:
   - Sử dụng skill `ui-ux-pro-max` (`python3 skills/ui-ux-pro-max/scripts/search.py "flight booking travel airline" --design-system --persist -p "Bay Cung Le Ly"`) để truy xuất gợi ý chuẩn về màu sắc, typography (Google Fonts), UI styles (glassmorphism/clean modern), UX best practices và các anti-patterns cần tránh.
   - Tạo và lưu trữ `design-system/MASTER.md` làm Source of Truth cho toàn bộ thiết kế giao diện.
3. **Design Creation (Google Stitch)**:
   - Kết hợp các prompt tối ưu được gợi ý từ `ui-ux-pro-max` và skill `enhance-prompt` để truyền vào Google Stitch (`stitch::generate-design`, `taste-design`) nhằm tạo các screen mockups chuẩn thương hiệu "Bay Cùng Lê Ly".
4. **Design System Extraction**:
   - Dùng `stitch::extract-design-md` / `taste-design` để trích xuất và đồng bộ hệ màu, typography, tokens thành file `DESIGN.md`.
5. **Code Generation**:
   - Dùng skill `react-vite-dashboard` hoặc `stitch::react-components` chuyển đổi thiết kế từ Google Stitch thành React / Next.js Tailwind/CSS Modules components chất lượng cao.

---

## 6. Security, Performance & Scalability

- **Không lưu dữ liệu nhạy cảm**: Không lưu số thẻ ngân hàng; thanh toán qua mã QR giả lập/cổng thanh toán an toàn.
- **Input Sanitization**: NestJS Class-Validator lọc XSS, SQL Injection tự động qua ORM parametrized queries.
- **Performance**: Static Site Generation (SSG) cho trang Chủ & Hỗ trợ, Server-Side Rendering (SSR) cho kết quả tìm kiếm chuyến bay để tối ưu SEO.
