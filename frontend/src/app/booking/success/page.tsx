"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { 
  CheckCircle2, 
  Copy, 
  Printer, 
  Home, 
  Plane,
  User,
  Info,
  QrCode
} from "lucide-react";

/* Stitch Screen ID: a56f5d7d78f44befa4f60afb17c818c5 */

interface Passenger {
  title: string;
  fullName: string;
}

interface BookingInfo {
  pnrCode: string;
  from: string;
  to: string;
  date: string;
  returnDate?: string;
  outboundNum: string;
  inboundNum?: string;
  contactName: string;
  contactPhone: string;
  contactEmail: string;
  cabinClass: string;
  passengers: Passenger[];
  totalAmount: number;
}

function SuccessContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pnr = searchParams.get("pnr") || "";

  const [booking, setBooking] = useState<BookingInfo | null>(null);
  const [copySuccess, setCopySuccess] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Attempt to load full details from sessionStorage (if booking was just completed)
    const savedDetails = sessionStorage.getItem("vibefly_booking_details");
    if (savedDetails && pnr) {
      try {
        const details = JSON.parse(savedDetails);
        const totalFlightPricePerPax = details.outboundPrice + details.inboundPrice;
        const paxCount = details.adultsCount + details.childrenCount + details.infantsCount;
        const totalAmount = (totalFlightPricePerPax * paxCount) + 50000;

        setBooking({
          pnrCode: pnr,
          from: details.from,
          to: details.to,
          date: details.date,
          returnDate: details.returnDate,
          outboundNum: details.outboundNum,
          inboundNum: details.inboundNum,
          contactName: details.contactName,
          contactPhone: details.contactPhone,
          contactEmail: details.contactEmail,
          cabinClass: details.cabinClass,
          passengers: [
            ...details.adults.map((p: any) => ({ title: p.title, fullName: p.fullName })),
            ...details.children.map((p: any) => ({ title: p.title, fullName: p.fullName })),
            ...details.infants.map((p: any) => ({ title: p.title, fullName: p.fullName }))
          ],
          totalAmount
        });
        setLoading(false);
        return;
      } catch (e) {
        console.error("Failed to load details from cache", e);
      }
    }

    // Fallback: Fetch details from API lookup (e.g. backend api lookup)
    const fetchBookingFromAPI = async () => {
      try {
        const email = sessionStorage.getItem("vibefly_success_email") || "";
        const phone = sessionStorage.getItem("vibefly_success_phone") || "";
        const contact = email || phone;
        
        const response = await fetch(`http://localhost:3001/api/v1/bookings/lookup?pnr=${pnr}&contact=${contact}`);
        if (response.ok) {
          const result = await response.json();
          setBooking({
            pnrCode: result.pnrCode,
            from: result.outboundFlight.departureAirport.code,
            to: result.outboundFlight.arrivalAirport.code,
            date: result.outboundFlight.departureTime.split("T")[0],
            outboundNum: result.outboundFlight.flightNumber,
            ...(result.inboundFlight ? {
              inboundNum: result.inboundFlight.flightNumber,
              returnDate: result.inboundFlight.departureTime.split("T")[0]
            } : {}),
            contactName: result.customerName,
            contactPhone: result.customerPhone,
            contactEmail: result.customerEmail,
            cabinClass: result.passengers[0]?.passengerType === "BUSINESS" ? "business" : "economy",
            passengers: result.passengers.map((p: any) => ({ title: p.title, fullName: p.fullName })),
            totalAmount: parseFloat(result.totalAmount)
          });
        }
      } catch (e) {
        console.warn("Could not load details from API", e);
      } finally {
        setLoading(false);
      }
    };

    if (pnr) {
      fetchBookingFromAPI();
    } else {
      setLoading(false);
    }
  }, [pnr]);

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
        <p>Đang tải thông tin vé...</p>
      </div>
    );
  }

  // If no booking found, show generic success or error
  const displayPnr = pnr || booking?.pnrCode || "LY8899";

  return (
    <div className="container print-container" style={{ maxWidth: "800px", paddingBottom: "var(--space-3xl)" }}>
      {/* Success Badge Banner */}
      <div className="card" style={{
        background: "var(--color-white)",
        textAlign: "center",
        padding: "var(--space-2xl)",
        marginBottom: "var(--space-lg)",
        border: "1px solid var(--color-border-light)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "var(--space-md)",
        borderRadius: "var(--radius-lg)"
      }}>
        <CheckCircle2 size={64} color="var(--color-success)" style={{ strokeWidth: "2.5px" }} />
        <div>
          <h1 style={{ fontSize: "28px", fontWeight: "900", color: "var(--color-primary)" }}>Xác nhận đặt vé thành công!</h1>
          <p style={{ fontSize: "14px", color: "var(--color-text-muted)", marginTop: "4px" }}>
            Cảm ơn bạn đã lựa chọn dịch vụ của **Bay Cùng Lê Ly**. Vé điện tử đã được gửi tới email của bạn.
          </p>
        </div>

        {/* PNR Box */}
        <div style={{
          background: "var(--color-background)",
          padding: "16px 32px",
          borderRadius: "var(--radius-lg)",
          border: "2px dashed var(--color-primary)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "4px",
          marginTop: "var(--space-sm)"
        }}>
          <span style={{ fontSize: "12px", fontWeight: "700", color: "var(--color-primary)", letterSpacing: "0.1em" }}>MÃ ĐẶT VÉ (PNR)</span>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <span style={{ fontSize: "32px", fontWeight: "900", color: "var(--color-cta)", letterSpacing: "2px" }}>
              {displayPnr}
            </span>
            <button
              onClick={() => handleCopyText(displayPnr)}
              className="cursor-pointer no-print"
              style={{ background: "transparent", border: "none", display: "flex" }}
              title="Sao chép PNR"
            >
              <Copy size={18} color="var(--color-primary)" />
            </button>
          </div>
          {copySuccess && <span style={{ fontSize: "11px", color: "var(--color-success)", fontWeight: 600 }}>Đã sao chép!</span>}
        </div>

        {/* Status indicator */}
        <div className="badge badge-confirmed" style={{ fontSize: "13px", padding: "6px 16px" }}>
          ĐÃ XUẤT VÉ (E-TICKET ISSUED)
        </div>
      </div>

      {booking ? (
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-md)" }}>
          {/* Flight Details */}
          <div className="card" style={{ background: "var(--color-white)" }}>
            <h2 style={{ fontSize: "16px", fontWeight: "800", color: "var(--color-primary)", borderBottom: "1px solid var(--color-border-light)", paddingBottom: "8px", marginBottom: "12px" }}>
              ✈️ Thông tin hành trình bay
            </h2>
            
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-md)" }}>
              {/* Outbound */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <span style={{ fontSize: "11px", background: "var(--color-background)", color: "var(--color-primary)", padding: "2px 6px", borderRadius: "4px", fontWeight: "bold" }}>CHIỀU ĐI</span>
                  <strong style={{ display: "block", marginTop: "4px" }}>Chuyến bay {booking.outboundNum} ({booking.cabinClass === "economy" ? "Phổ thông" : "Thương gia"})</strong>
                  <span style={{ fontSize: "13px", color: "var(--color-text-muted)" }}>Ngày bay: {booking.date}</span>
                </div>
                <div style={{ textAlign: "right" }}>
                  <span style={{ fontWeight: 800, fontSize: "16px" }}>{booking.from} ➔ {booking.to}</span>
                </div>
              </div>

              {/* Inbound */}
              {booking.inboundNum && (
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid var(--color-border-light)", paddingTop: "var(--space-md)" }}>
                  <div>
                    <span style={{ fontSize: "11px", background: "var(--color-background)", color: "var(--color-primary)", padding: "2px 6px", borderRadius: "4px", fontWeight: "bold" }}>CHIỀU VỀ</span>
                    <strong style={{ display: "block", marginTop: "4px" }}>Chuyến bay {booking.inboundNum} ({booking.cabinClass === "economy" ? "Phổ thông" : "Thương gia"})</strong>
                    <span style={{ fontSize: "13px", color: "var(--color-text-muted)" }}>Ngày bay: {booking.returnDate}</span>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <span style={{ fontWeight: 800, fontSize: "16px" }}>{booking.to} ➔ {booking.from}</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Passenger Info & Boarding QR Code */}
          <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: "var(--space-md)" }}>
            <div className="card" style={{ background: "var(--color-white)" }}>
              <h2 style={{ fontSize: "16px", fontWeight: "800", color: "var(--color-primary)", borderBottom: "1px solid var(--color-border-light)", paddingBottom: "8px", marginBottom: "12px" }}>
                👥 Danh sách hành khách
              </h2>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {booking.passengers.map((p, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "14px" }}>
                    <User size={14} color="var(--color-text-muted)" />
                    <span><strong>{p.fullName}</strong> ({p.title})</span>
                  </div>
                ))}
              </div>
              
              <div style={{ borderTop: "1px solid var(--color-border-light)", paddingTop: "var(--space-sm)", marginTop: "var(--space-md)", fontSize: "13px", color: "var(--color-text-muted)" }}>
                <div>Người liên hệ: <strong>{booking.contactName}</strong></div>
                <div>SĐT: {booking.contactPhone} | Email: {booking.contactEmail}</div>
              </div>
            </div>

            <div className="card" style={{ background: "var(--color-white)", textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "8px" }}>
              <h2 style={{ fontSize: "15px", fontWeight: "800", color: "var(--color-primary)" }}>Mã QR Lên Tàu Bay</h2>
              <div style={{
                padding: "8px",
                border: "1px solid var(--color-border-light)",
                borderRadius: "var(--radius-md)",
                background: "white"
              }}>
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=boarding%3A${displayPnr}`}
                  alt="Boarding Pass QR Code"
                  style={{ width: "130px", height: "130px", display: "block" }}
                />
              </div>
              <span style={{ fontSize: "11px", color: "var(--color-text-muted)" }}>Quét mã này tại quầy thủ tục sân bay để in thẻ lên tàu.</span>
            </div>
          </div>
        </div>
      ) : (
        /* If session was cleared/reloaded, show simplified information */
        <div className="card" style={{ background: "var(--color-white)", textAlign: "center", padding: "var(--space-lg)" }}>
          <p style={{ color: "var(--color-text-muted)" }}>Không thể khôi phục toàn bộ chi tiết đơn hàng do bạn đã tải lại trang. Tuy nhiên, mã đặt vé (PNR) của bạn là **{displayPnr}**.</p>
          <p style={{ color: "var(--color-text-muted)", marginTop: "4px" }}>Bạn có thể dùng mã này tại mục **Tra cứu vé** ở menu đầu trang để xem lại hành trình chi tiết bất kỳ lúc nào.</p>
        </div>
      )}

      {/* Action Buttons */}
      <div className="no-print" style={{
        display: "flex",
        justifyContent: "center",
        gap: "var(--space-md)",
        marginTop: "var(--space-xl)"
      }}>
        <button
          onClick={() => router.push("/")}
          className="btn btn-secondary cursor-pointer"
          style={{ display: "flex", alignItems: "center", gap: "6px" }}
        >
          <Home size={18} /> Quay về Trang chủ
        </button>
        <button
          onClick={handlePrint}
          className="btn btn-primary cursor-pointer"
          style={{ display: "flex", alignItems: "center", gap: "6px" }}
        >
          <Printer size={18} /> In vé máy bay / Tải PDF
        </button>
      </div>

      {/* Global CSS Print overrides (makes print layouts look neat) */}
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
            border-bottom: 1px solid #ccc !important;
          }
        }
      `}</style>
    </div>
  );
}

export default function SuccessPage() {
  return (
    <Suspense fallback={
      <div className="container" style={{ textAlign: "center", padding: "100px 0" }}>
        <p>Đang tải thông tin xác nhận đặt vé...</p>
      </div>
    }>
      <SuccessContent />
    </Suspense>
  );
}
