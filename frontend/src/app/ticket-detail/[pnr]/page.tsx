"use client";

import { useState, useEffect, Suspense } from "react";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import { 
  Plane, 
  User, 
  Calendar, 
  Printer, 
  ChevronLeft, 
  AlertCircle, 
  CheckCircle,
  Copy,
  Info,
  Clock,
  QrCode
} from "lucide-react";

/* Stitch Screen ID: c90f7f7d78f44befa4f60afb17c818c7 */

interface Passenger {
  title: string;
  fullName: string;
  idNumber?: string;
  passengerType: string;
}

interface BookingDetails {
  pnrCode: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  status: string; // PENDING, CONFIRMED, CANCELLED
  totalAmount: number;
  createdAt: string;
  date?: string;
  returnDate?: string;
  outboundFlight: {
    flightNumber: string;
    airlineName: string;
    airlineCode: string;
    departureAirportCode: string;
    departureAirportCity: string;
    arrivalAirportCode: string;
    arrivalAirportCity: string;
    departureTime: string;
    arrivalTime: string;
  };
  inboundFlight?: {
    flightNumber: string;
    airlineName: string;
    airlineCode: string;
    departureAirportCode: string;
    departureAirportCity: string;
    arrivalAirportCode: string;
    arrivalAirportCity: string;
    departureTime: string;
    arrivalTime: string;
  };
  passengers: Passenger[];
}

// Generate Mock Booking Details for fallback
const getMockBookingDetails = (pnr: string, contact: string): BookingDetails | null => {
  // If contact is empty, return null
  if (!contact) return null;

  // Mocking behavior: If PNR starts with "ERR" or "FAIL", return null to simulate non-existing ticket
  if (pnr.startsWith("ERR") || pnr.startsWith("FAIL") || pnr === "123456") {
    return null;
  }

  const isRoundTrip = pnr.charCodeAt(3) % 2 === 0; // Deterministic based on PNR chars
  const status = pnr.charCodeAt(4) % 3 === 0 
    ? "CANCELLED" 
    : pnr.charCodeAt(4) % 2 === 0 
      ? "PENDING" 
      : "CONFIRMED";

  const email = contact.includes("@") ? contact : "customer@gmail.com";
  const phone = contact.includes("@") ? "0912345678" : contact;

  return {
    pnrCode: pnr,
    customerName: "NGUYEN VAN ANH",
    customerPhone: phone,
    customerEmail: email,
    status,
    totalAmount: isRoundTrip ? 2450000 : 1250000,
    createdAt: "2026-08-09T00:10:00.000Z",
    outboundFlight: {
      flightNumber: "VN216",
      airlineName: "Vietnam Airlines",
      airlineCode: "VN",
      departureAirportCode: "HAN",
      departureAirportCity: "Hà Nội",
      arrivalAirportCode: "SGN",
      arrivalAirportCity: "TP. Hồ Chí Minh",
      departureTime: "06:15",
      arrivalTime: "08:25"
    },
    ...(isRoundTrip ? {
      inboundFlight: {
        flightNumber: "VN253",
        airlineName: "Vietnam Airlines",
        airlineCode: "VN",
        departureAirportCode: "SGN",
        departureAirportCity: "TP. Hồ Chí Minh",
        arrivalAirportCode: "HAN",
        arrivalAirportCity: "Hà Nội",
        departureTime: "18:00",
        arrivalTime: "20:10"
      }
    } : {}),
    passengers: [
      { title: "MR", fullName: "NGUYEN VAN ANH", passengerType: "ADULT" },
      { title: "MRS", fullName: "TRAN THI BINH", passengerType: "ADULT" }
    ]
  };
};

function TicketDetailContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();

  const pnr = (params.pnr as string) || "";
  const contact = searchParams.get("contact") || "";

  const [booking, setBooking] = useState<BookingDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copySuccess, setCopySuccess] = useState(false);

  useEffect(() => {
    const fetchTicket = async () => {
      setLoading(true);
      setErrorMsg(null);

      try {
        // Try calling NestJS Backend API
        const response = await fetch(`http://localhost:3001/api/v1/bookings/lookup?pnr=${pnr}&contact=${contact}`);
        if (response.ok) {
          const result = await response.json();
          // Map backend response format to UI format
          setBooking({
            pnrCode: result.pnrCode,
            customerName: result.customerName,
            customerPhone: result.customerPhone,
            customerEmail: result.customerEmail,
            status: result.status,
            totalAmount: parseFloat(result.totalAmount),
            createdAt: result.createdAt,
            outboundFlight: {
              flightNumber: result.outboundFlight.flightNumber,
              airlineName: result.outboundFlight.airline?.name || "Vietnam Airlines",
              airlineCode: result.outboundFlight.airlineCode,
              departureAirportCode: result.outboundFlight.departureAirport.code,
              departureAirportCity: result.outboundFlight.departureAirport.city,
              arrivalAirportCode: result.outboundFlight.arrivalAirport.code,
              arrivalAirportCity: result.outboundFlight.arrivalAirport.city,
              departureTime: result.outboundFlight.departureTime,
              arrivalTime: result.outboundFlight.arrivalTime
            },
            ...(result.inboundFlight ? {
              inboundFlight: {
                flightNumber: result.inboundFlight.flightNumber,
                airlineName: result.inboundFlight.airline?.name || "Vietnam Airlines",
                airlineCode: result.inboundFlight.airlineCode,
                departureAirportCode: result.inboundFlight.departureAirport.code,
                departureAirportCity: result.inboundFlight.departureAirport.city,
                arrivalAirportCode: result.inboundFlight.arrivalAirport.code,
                arrivalAirportCity: result.inboundFlight.arrivalAirport.city,
                departureTime: result.inboundFlight.departureTime,
                arrivalTime: result.inboundFlight.arrivalTime
              }
            } : {}),
            passengers: result.passengers.map((p: any) => ({
              title: p.title,
              fullName: p.fullName,
              passengerType: p.passengerType
            }))
          });
          setLoading(false);
          return;
        }
      } catch (e) {
        console.warn("Backend not running or error, resolving mock fallback details...", e);
      }

      // Fallback: Mock resolving
      const mockResult = getMockBookingDetails(pnr, contact);
      if (mockResult) {
        setBooking(mockResult);
      } else {
        setErrorMsg("Không tìm thấy thông tin vé trùng khớp với Mã PNR và SĐT/Email này. Vui lòng kiểm tra lại hoặc liên hệ Hotline.");
      }
      setLoading(false);
    };

    if (pnr) {
      fetchTicket();
    }
  }, [pnr, contact]);

  const handleCopyText = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="container" style={{ textAlign: "center", padding: "100px 0" }}>
        <p>Đang tra cứu thông tin vé...</p>
      </div>
    );
  }

  if (errorMsg || !booking) {
    return (
      <div className="container" style={{ maxWidth: "600px", padding: "40px 0" }}>
        <div className="card" style={{ background: "var(--color-white)", textAlign: "center", padding: "var(--space-xl)", display: "flex", flexDirection: "column", alignSelf: "center", alignItems: "center", gap: "var(--space-md)" }}>
          <AlertCircle size={48} color="var(--color-error)" />
          <h2 style={{ fontSize: "20px", fontWeight: "800", color: "var(--color-primary)" }}>Tra cứu vé thất bại</h2>
          <p style={{ fontSize: "14px", color: "var(--color-text-muted)" }}>
            {errorMsg || "Mã đặt vé không tồn tại hoặc thông tin liên hệ không khớp."}
          </p>

          <div style={{ display: "flex", gap: "var(--space-md)", marginTop: "var(--space-sm)", width: "100%" }}>
            <button
              onClick={() => router.push("/ticket-lookup")}
              className="btn btn-secondary cursor-pointer"
              style={{ flex: 1 }}
            >
              Quay lại Tìm kiếm
            </button>
            <a
              href="tel:19001234"
              className="btn btn-primary cursor-pointer"
              style={{ flex: 1, textDecoration: "none" }}
            >
              Gọi Hotline
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container print-container" style={{ maxWidth: "850px", paddingBottom: "var(--space-3xl)" }}>
      {/* Navigation header */}
      <div className="no-print" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "var(--space-md)" }}>
        <button 
          onClick={() => router.push("/ticket-lookup")} 
          className="btn btn-text cursor-pointer"
          style={{ display: "flex", alignItems: "center", gap: "4px", padding: "8px 0" }}
        >
          <ChevronLeft size={16} /> Quay lại Tra cứu
        </button>

        <button 
          onClick={handlePrint} 
          className="btn btn-secondary cursor-pointer"
          style={{ display: "flex", alignItems: "center", gap: "6px" }}
        >
          <Printer size={16} /> In vé máy bay / Tải PDF
        </button>
      </div>

      {/* Ticket Details Main Card */}
      <div className="card" style={{ background: "var(--color-white)", padding: "var(--space-xl)", marginBottom: "var(--space-lg)" }}>
        
        {/* Ticket Header status */}
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "var(--space-md)",
          borderBottom: "1px solid var(--color-border-light)",
          paddingBottom: "var(--space-md)",
          marginBottom: "var(--space-lg)"
        }}>
          <div>
            <span style={{ fontSize: "12px", color: "var(--color-text-muted)", fontWeight: "600", letterSpacing: "0.05em" }}>MÃ ĐẶT VÉ (PNR)</span>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <h2 style={{ fontSize: "28px", fontWeight: "900", color: "var(--color-cta)", letterSpacing: "1px" }}>
                {booking.pnrCode}
              </h2>
              <button onClick={() => handleCopyText(booking.pnrCode)} className="cursor-pointer no-print" style={{ background: "transparent", border: "none" }} title="Sao chép">
                <Copy size={16} color="var(--color-primary)" />
              </button>
            </div>
            {copySuccess && <span style={{ fontSize: "11px", color: "var(--color-success)" }}>Đã copy!</span>}
          </div>

          <div style={{ textAlign: "right" }}>
            <span style={{ fontSize: "12px", color: "var(--color-text-muted)", fontWeight: "600", display: "block" }}>TRẠNG THÁI VÉ</span>
            <span className={`badge ${
              booking.status === "CONFIRMED" 
                ? "badge-confirmed" 
                : booking.status === "PENDING" 
                  ? "badge-pending" 
                  : "badge-cancelled"
            }`} style={{ fontSize: "14px", padding: "6px 16px", marginTop: "4px" }}>
              {booking.status === "CONFIRMED" ? "Đã xuất vé" : booking.status === "PENDING" ? "Chờ thanh toán" : "Đã hủy"}
            </span>
          </div>
        </div>

        {/* Dynamic Pending Alert Box */}
        {booking.status === "PENDING" && (
          <div style={{
            background: "rgba(234, 179, 8, 0.08)",
            border: "1px solid rgba(234, 179, 8, 0.2)",
            color: "var(--color-text-dark)",
            borderRadius: "var(--radius-md)",
            padding: "16px",
            marginBottom: "var(--space-lg)",
            fontSize: "14px",
            display: "flex",
            flexDirection: "column",
            gap: "8px"
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: "700" }}>
              <Clock size={16} color="var(--color-pending)" />
              <span>Chuyến bay đang chờ thanh toán</span>
            </div>
            <p style={{ color: "var(--color-text-muted)", fontSize: "13px" }}>
              Vui lòng chuyển khoản đúng số tiền **{booking.totalAmount.toLocaleString()} VNĐ** tới số tài khoản **VietinBank: 113002789123** với nội dung chuyển khoản **"THANH TOAN VE {booking.pnrCode}"** để nhận vé chính thức.
            </p>
          </div>
        )}

        {/* Flight Schedule Details */}
        <h3 style={{ fontSize: "16px", fontWeight: "800", color: "var(--color-primary)", marginBottom: "var(--space-md)" }}>
          ✈️ Thông tin chặng bay
        </h3>

        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-md)", marginBottom: "var(--space-xl)" }}>
          {/* Outbound */}
          <div style={{
            border: "1px solid var(--color-border-light)",
            borderRadius: "var(--radius-md)",
            padding: "var(--space-md)",
            background: "var(--color-background)"
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
              <span style={{ fontSize: "11px", background: "var(--color-primary)", color: "white", padding: "2px 6px", borderRadius: "4px", fontWeight: "bold" }}>CHIỀU ĐI</span>
              <strong style={{ fontSize: "14px" }}>{booking.outboundFlight.airlineName} | Chặng {booking.outboundFlight.flightNumber}</strong>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", alignItems: "center", textAlign: "center", marginTop: "12px" }}>
              <div style={{ textAlign: "left" }}>
                <span style={{ fontSize: "20px", fontWeight: "900", color: "var(--color-primary)" }}>{booking.outboundFlight.departureTime}</span>
                <strong style={{ display: "block", fontSize: "14px", marginTop: "2px" }}>Sân bay {booking.outboundFlight.departureAirportCode}</strong>
                <span style={{ fontSize: "12px", color: "var(--color-text-muted)" }}>{booking.outboundFlight.departureAirportCity}</span>
              </div>
              
              <div>
                <span style={{ fontSize: "12px", color: "var(--color-text-muted)" }}>Bay thẳng</span>
                <div style={{ width: "80px", height: "2px", background: "var(--color-border)", margin: "4px auto", position: "relative" }}>
                  <div style={{ position: "absolute", right: "-4px", top: "-5px", fontSize: "10px" }}>✈️</div>
                </div>
                <span style={{ fontSize: "12px", color: "var(--color-text-muted)" }}>Ngày bay: {booking.date}</span>
              </div>

              <div style={{ textAlign: "right" }}>
                <span style={{ fontSize: "20px", fontWeight: "900", color: "var(--color-primary)" }}>{booking.outboundFlight.arrivalTime}</span>
                <strong style={{ display: "block", fontSize: "14px", marginTop: "2px" }}>Sân bay {booking.outboundFlight.arrivalAirportCode}</strong>
                <span style={{ fontSize: "12px", color: "var(--color-text-muted)" }}>{booking.outboundFlight.arrivalAirportCity}</span>
              </div>
            </div>
          </div>

          {/* Inbound (If round trip) */}
          {booking.inboundFlight && (
            <div style={{
              border: "1px solid var(--color-border-light)",
              borderRadius: "var(--radius-md)",
              padding: "var(--space-md)",
              background: "var(--color-background)"
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                <span style={{ fontSize: "11px", background: "var(--color-primary)", color: "white", padding: "2px 6px", borderRadius: "4px", fontWeight: "bold" }}>CHIỀU VỀ</span>
                <strong style={{ fontSize: "14px" }}>{booking.inboundFlight.airlineName} | Chặng {booking.inboundFlight.flightNumber}</strong>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", alignItems: "center", textAlign: "center", marginTop: "12px" }}>
                <div style={{ textAlign: "left" }}>
                  <span style={{ fontSize: "20px", fontWeight: "900", color: "var(--color-primary)" }}>{booking.inboundFlight.departureTime}</span>
                  <strong style={{ display: "block", fontSize: "14px", marginTop: "2px" }}>Sân bay {booking.inboundFlight.departureAirportCode}</strong>
                  <span style={{ fontSize: "12px", color: "var(--color-text-muted)" }}>{booking.inboundFlight.departureAirportCity}</span>
                </div>
                
                <div>
                  <span style={{ fontSize: "12px", color: "var(--color-text-muted)" }}>Bay thẳng</span>
                  <div style={{ width: "80px", height: "2px", background: "var(--color-border)", margin: "4px auto", position: "relative" }}>
                    <div style={{ position: "absolute", right: "-4px", top: "-5px", fontSize: "10px" }}>✈️</div>
                  </div>
                  <span style={{ fontSize: "12px", color: "var(--color-text-muted)" }}>Ngày bay: {booking.returnDate}</span>
                </div>

                <div style={{ textAlign: "right" }}>
                  <span style={{ fontSize: "20px", fontWeight: "900", color: "var(--color-primary)" }}>{booking.inboundFlight.arrivalTime}</span>
                  <strong style={{ display: "block", fontSize: "14px", marginTop: "2px" }}>Sân bay {booking.inboundFlight.arrivalAirportCode}</strong>
                  <span style={{ fontSize: "12px", color: "var(--color-text-muted)" }}>{booking.inboundFlight.arrivalAirportCity}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Passenger Table */}
        <h3 style={{ fontSize: "16px", fontWeight: "800", color: "var(--color-primary)", marginBottom: "var(--space-sm)" }}>
          👥 Danh sách hành khách
        </h3>
        
        <table style={{
          width: "100%",
          borderCollapse: "collapse",
          fontSize: "14px",
          marginBottom: "var(--space-xl)",
          border: "1px solid var(--color-border-light)"
        }}>
          <thead>
            <tr style={{ background: "var(--color-background)", borderBottom: "1px solid var(--color-border)" }}>
              <th style={{ padding: "10px", textAlign: "left", fontWeight: "700" }}>STT</th>
              <th style={{ padding: "10px", textAlign: "left", fontWeight: "700" }}>Họ và Tên</th>
              <th style={{ padding: "10px", textAlign: "left", fontWeight: "700" }}>Danh xưng</th>
              <th style={{ padding: "10px", textAlign: "left", fontWeight: "700" }}>Loại khách</th>
            </tr>
          </thead>
          <tbody>
            {booking.passengers.map((p, i) => (
              <tr key={i} style={{ borderBottom: "1px solid var(--color-border-light)" }}>
                <td style={{ padding: "10px" }}>{i + 1}</td>
                <td style={{ padding: "10px" }}><strong>{p.fullName}</strong></td>
                <td style={{ padding: "10px" }}>{p.title}</td>
                <td style={{ padding: "10px" }}>{p.passengerType === "ADULT" ? "Người lớn" : p.passengerType === "CHILD" ? "Trẻ em" : "Em bé"}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Customer Contact Footer */}
        <div style={{
          borderTop: "1px solid var(--color-border-light)",
          paddingTop: "var(--space-md)",
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "var(--space-md)",
          fontSize: "13px",
          color: "var(--color-text-muted)"
        }}>
          <div>
            <strong>Thông tin liên hệ nhận vé:</strong>
            <div>Họ tên: {booking.customerName}</div>
            <div>SĐT: {booking.customerPhone}</div>
            <div>Email: {booking.customerEmail}</div>
          </div>
          
          <div style={{ textAlign: "right" }}>
            <strong>Chi tiết giao dịch:</strong>
            <div>Tổng tiền vé đã thanh toán:</div>
            <strong style={{ fontSize: "16px", color: "var(--color-cta)" }}>{booking.totalAmount.toLocaleString()} VNĐ</strong>
          </div>
        </div>
      </div>

      {/* Boarding QR Section (only shown if CONFIRMED) */}
      {booking.status === "CONFIRMED" && (
        <div className="card" style={{
          background: "var(--color-white)",
          padding: "var(--space-lg)",
          display: "flex",
          alignItems: "center",
          gap: "var(--space-lg)",
          borderRadius: "var(--radius-lg)"
        }}>
          <QrCode size={48} color="var(--color-primary)" />
          <div>
            <h4 style={{ fontSize: "15px", fontWeight: "800", color: "var(--color-primary)" }}>Mã QR Lên Tàu Bay điện tử</h4>
            <p style={{ fontSize: "13px", color: "var(--color-text-muted)", marginTop: "2px" }}>
              Bạn có thể sử dụng mã QR này trực tiếp tại quầy check-in tự động của sân bay để làm thủ tục nhanh chóng mà không cần vé giấy.
            </p>
          </div>
          <div style={{ marginLeft: "auto" }}>
            <img
              src={`https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=boarding%3A${booking.pnrCode}`}
              alt="Boarding QR"
              style={{ width: "90px", height: "90px", display: "block" }}
            />
          </div>
        </div>
      )}

      {/* Global CSS Print overrides (reused for ticket detail) */}
      <style jsx global>{`
        @media print {
          body {
            background: white !important;
            color: black !important;
            font-size: 12px !important;
          }
          header, footer, .no-print, button {
            display: none !important;
          }
          main {
            padding: 0 !important;
          }
          .print-container {
            max-width: 100% !important;
            padding: 0 !important;
          }
          .card {
            border: none !important;
            box-shadow: none !important;
            padding: 10px 0 !important;
          }
        }
      `}</style>
    </div>
  );
}

export default function TicketDetailPage() {
  return (
    <Suspense fallback={
      <div className="container" style={{ textAlign: "center", padding: "100px 0" }}>
        <p>Đang tải thông tin hành trình chi tiết...</p>
      </div>
    }>
      <TicketDetailContent />
    </Suspense>
  );
}
