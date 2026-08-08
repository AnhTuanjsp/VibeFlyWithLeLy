"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  Plane, 
  User, 
  CreditCard, 
  Clock, 
  QrCode, 
  CheckCircle,
  AlertCircle,
  Copy,
  Info
} from "lucide-react";
import confetti from "canvas-confetti";

/* Stitch Screen ID: f34f4c7d78f44befa4f60afb17c818c4 */

interface Passenger {
  title: string;
  fullName: string;
  dob?: string;
  idNumber?: string;
}

interface BookingDetails {
  outboundId: string;
  outboundNum: string;
  inboundId?: string;
  inboundNum?: string;
  outboundPrice: number;
  inboundPrice: number;
  from: string;
  to: string;
  date: string;
  returnDate?: string;
  adultsCount: number;
  childrenCount: number;
  infantsCount: number;
  cabinClass: string;
  adults: Passenger[];
  children: Passenger[];
  infants: Passenger[];
  contactName: string;
  contactPhone: string;
  contactEmail: string;
}

export default function CheckoutPage() {
  const router = useRouter();
  const [details, setDetails] = useState<BookingDetails | null>(null);
  
  // Workflow states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pnrCode, setPnrCode] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState(900); // 15 minutes in seconds
  const [copySuccess, setCopySuccess] = useState(false);

  // Load details from sessionStorage
  useEffect(() => {
    const savedDetails = sessionStorage.getItem("vibefly_booking_details");
    if (savedDetails) {
      try {
        setDetails(JSON.parse(savedDetails));
      } catch (e) {
        console.error("Failed to load booking details", e);
      }
    }
  }, []);

  // 15-minute countdown timer once PNR is generated
  useEffect(() => {
    if (!pnrCode) return;
    
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          // Session expired
          alert("Phiên giữ chỗ đã hết hạn do quá 15 phút. Vui lòng tìm kiếm lại.");
          sessionStorage.removeItem("vibefly_booking_details");
          router.push("/");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [pnrCode, router]);

  if (!details) {
    return (
      <div className="container" style={{ textAlign: "center", padding: "100px 0" }}>
        <p>Đang tải thông tin đơn đặt vé...</p>
      </div>
    );
  }

  // Calculate pricing
  const serviceFee = 50000; // Platform fee
  const totalFlightPricePerPax = details.outboundPrice + details.inboundPrice;
  const paxCount = details.adultsCount + details.childrenCount + details.infantsCount;
  const flightsTotal = totalFlightPricePerPax * paxCount;
  const totalAmount = flightsTotal + serviceFee;

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, "0");
    const s = (seconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  const handleCreateBooking = async () => {
    setIsSubmitting(true);

    try {
      // Try to post to NestJS backend API
      const response = await fetch("http://localhost:3001/api/v1/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          outboundFlightId: details.outboundId,
          inboundFlightId: details.inboundId || null,
          contactName: details.contactName,
          contactPhone: details.contactPhone,
          contactEmail: details.contactEmail,
          cabinClass: details.cabinClass,
          totalAmount,
          passengers: [
            ...details.adults.map(p => ({ ...p, passengerType: "ADULT" })),
            ...details.children.map(p => ({ ...p, passengerType: "CHILD" })),
            ...details.infants.map(p => ({ ...p, passengerType: "INFANT" }))
          ]
        })
      });

      if (response.ok) {
        const result = await response.json();
        setPnrCode(result.pnrCode);
      } else {
        throw new Error("Backend response error");
      }
    } catch (e) {
      console.warn("Backend not running or error, generating client fallback PNR...", e);
      // Fallback: Generate random PNR
      const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
      let fallbackPnr = "LY";
      for (let i = 0; i < 4; i++) {
        fallbackPnr += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      setPnrCode(fallbackPnr);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmPayment = () => {
    if (!pnrCode) return;

    // Trigger celebration confetti
    confetti({
      particleCount: 150,
      spread: 70,
      origin: { y: 0.6 }
    });

    // Clear form caches
    sessionStorage.removeItem("vibefly_booking_form");
    
    // Save success detail
    sessionStorage.setItem("vibefly_success_pnr", pnrCode);
    sessionStorage.setItem("vibefly_success_email", details.contactEmail);
    sessionStorage.setItem("vibefly_success_phone", details.contactPhone);

    // Navigate to success
    setTimeout(() => {
      router.push(`/booking/success?pnr=${pnrCode}`);
    }, 1500);
  };

  const handleCopyText = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  // VietQR Code image URL mock generator
  const qrCodeUrl = pnrCode 
    ? `https://api.vietqr.io/image/970415-113002789123-2gHnUen.jpg?accountName=CONG%20TY%20PHAN%20MEM%20VIBEFLY&amount=${totalAmount}&addInfo=THANH%20TOAN%20VE%20${pnrCode}`
    : "";

  return (
    <div className="container" style={{ maxWidth: "900px", paddingBottom: "var(--space-3xl)" }}>
      <h1 style={{ fontSize: "28px", fontWeight: "900", color: "var(--color-primary)", letterSpacing: "-0.02em", marginBottom: "var(--space-lg)" }}>
        {!pnrCode ? "Kiểm tra & Xác nhận đặt vé" : "Thanh toán đơn hàng"}
      </h1>

      <div style={{ display: "grid", gridTemplateColumns: !pnrCode ? "1fr" : "1.2fr 1fr", gap: "var(--space-lg)", alignItems: "start" }}>
        
        {/* Left Column: Itinerary Details & Form Summary (Visible when not yet clicked checkout) */}
        {!pnrCode ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-md)" }}>
            {/* Outbound & Inbound Flights Recap */}
            <div className="card" style={{ background: "var(--color-white)" }}>
              <h2 style={{ fontSize: "16px", fontWeight: "800", color: "var(--color-primary)", borderBottom: "1px solid var(--color-border-light)", paddingBottom: "8px", marginBottom: "12px" }}>
                ✈️ Chi tiết hành trình
              </h2>
              
              <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-md)" }}>
                {/* Outbound */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <span style={{ fontSize: "12px", background: "var(--color-background)", color: "var(--color-primary)", padding: "2px 8px", borderRadius: "4px", fontWeight: "bold" }}>CHIỀU ĐI</span>
                    <strong style={{ display: "block", marginTop: "4px" }}>Chuyến bay {details.outboundNum}</strong>
                    <span style={{ fontSize: "13px", color: "var(--color-text-muted)" }}>Khởi hành: {details.date}</span>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <span style={{ fontWeight: 800 }}>{details.from} ➔ {details.to}</span>
                    <span style={{ display: "block", fontSize: "12px", color: "var(--color-text-muted)" }}>Hạng {details.cabinClass === "economy" ? "Phổ thông" : "Thương gia"}</span>
                  </div>
                </div>

                {/* Inbound */}
                {details.inboundId && (
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid var(--color-border-light)", paddingTop: "var(--space-md)" }}>
                    <div>
                      <span style={{ fontSize: "12px", background: "var(--color-background)", color: "var(--color-primary)", padding: "2px 8px", borderRadius: "4px", fontWeight: "bold" }}>CHIỀU VỀ</span>
                      <strong style={{ display: "block", marginTop: "4px" }}>Chuyến bay {details.inboundNum}</strong>
                      <span style={{ fontSize: "13px", color: "var(--color-text-muted)" }}>Khởi hành: {details.returnDate}</span>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <span style={{ fontWeight: 800 }}>{details.to} ➔ {details.from}</span>
                      <span style={{ display: "block", fontSize: "12px", color: "var(--color-text-muted)" }}>Hạng {details.cabinClass === "economy" ? "Phổ thông" : "Thương gia"}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Passengers Summary */}
            <div className="card" style={{ background: "var(--color-white)" }}>
              <h2 style={{ fontSize: "16px", fontWeight: "800", color: "var(--color-primary)", borderBottom: "1px solid var(--color-border-light)", paddingBottom: "8px", marginBottom: "12px" }}>
                👥 Thông tin hành khách
              </h2>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {details.adults.map((a, i) => (
                  <div key={`a-${i}`} style={{ display: "flex", alignItems: "center", gap: "var(--space-sm)", fontSize: "14px" }}>
                    <User size={16} color="var(--color-text-muted)" />
                    <span>Hành khách {i + 1} (Người lớn): <strong>{a.fullName}</strong> ({a.title})</span>
                  </div>
                ))}
                {details.children.map((c, i) => (
                  <div key={`c-${i}`} style={{ display: "flex", alignItems: "center", gap: "var(--space-sm)", fontSize: "14px" }}>
                    <User size={16} color="var(--color-text-muted)" />
                    <span>Hành khách {details.adults.length + i + 1} (Trẻ em): <strong>{c.fullName}</strong> (Sinh ngày: {c.dob})</span>
                  </div>
                ))}
                {details.infants.map((inf, i) => (
                  <div key={`inf-${i}`} style={{ display: "flex", alignItems: "center", gap: "var(--space-sm)", fontSize: "14px" }}>
                    <User size={16} color="var(--color-text-muted)" />
                    <span>Hành khách {details.adults.length + details.children.length + i + 1} (Em bé): <strong>{inf.fullName}</strong> (Sinh ngày: {inf.dob})</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Pricing Calculation Card */}
            <div className="card" style={{ background: "var(--color-white)" }}>
              <h2 style={{ fontSize: "16px", fontWeight: "800", color: "var(--color-primary)", borderBottom: "1px solid var(--color-border-light)", paddingBottom: "8px", marginBottom: "12px" }}>
                💳 Chi tiết thanh toán
              </h2>
              
              <div style={{ display: "flex", flexDirection: "column", gap: "8px", fontSize: "14px" }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span>Giá vé máy bay ({paxCount} khách x {totalFlightPricePerPax.toLocaleString()}đ):</span>
                  <strong>{flightsTotal.toLocaleString()} VNĐ</strong>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span>Phí dịch vụ xuất vé:</span>
                  <strong>{serviceFee.toLocaleString()} VNĐ</strong>
                </div>
                
                <div style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: "18px",
                  fontWeight: "900",
                  borderTop: "1px solid var(--color-border-light)",
                  paddingTop: "var(--space-sm)",
                  color: "var(--color-cta)",
                  marginTop: "8px"
                }}>
                  <span>Tổng cộng cần trả:</span>
                  <span>{totalAmount.toLocaleString()} VNĐ</span>
                </div>
              </div>

              <button
                onClick={handleCreateBooking}
                disabled={isSubmitting}
                className="btn btn-primary cursor-pointer"
                style={{ width: "100%", marginTop: "var(--space-lg)", padding: "14px 0", fontSize: "16px" }}
              >
                {isSubmitting ? "Đang xử lý đặt vé..." : "Xác nhận đặt vé & Tiến hành thanh toán"}
              </button>
            </div>
          </div>
        ) : (
          /* Payment Screen with QR Code and bank details */
          <>
            {/* Left Column: Bank details & instructions */}
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-md)" }}>
              <div className="card" style={{ background: "var(--color-white)" }}>
                <div style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  background: "rgba(239, 68, 68, 0.08)",
                  padding: "12px 16px",
                  borderRadius: "var(--radius-md)",
                  border: "1px solid rgba(239, 68, 68, 0.2)",
                  color: "var(--color-error)",
                  marginBottom: "var(--space-md)"
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "var(--space-sm)", fontWeight: "700" }}>
                    <Clock size={18} style={{ animation: "pulse 1s infinite" }} />
                    <span>Thời gian giữ chỗ còn lại:</span>
                  </div>
                  <strong style={{ fontSize: "18px" }}>{formatTime(timeLeft)}</strong>
                </div>

                <h2 style={{ fontSize: "18px", fontWeight: "800", color: "var(--color-primary)", marginBottom: "var(--space-sm)" }}>
                  Thông tin chuyển khoản
                </h2>
                <p style={{ fontSize: "14px", color: "var(--color-text-muted)", marginBottom: "var(--space-md)" }}>
                  Vui lòng chuyển đúng số tiền và nội dung chuyển khoản dưới đây để vé được xuất tự động.
                </p>

                <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                  {/* Bank */}
                  <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid var(--color-border-light)", paddingBottom: "8px" }}>
                    <span style={{ color: "var(--color-text-muted)" }}>Ngân hàng:</span>
                    <strong>VietinBank (ICB)</strong>
                  </div>

                  {/* Acc number */}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid var(--color-border-light)", paddingBottom: "8px" }}>
                    <span style={{ color: "var(--color-text-muted)" }}>Số tài khoản:</span>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      <strong>113002789123</strong>
                      <button type="button" onClick={() => handleCopyText("113002789123")} style={{ background: "transparent", border: "none", cursor: "pointer", display: "flex" }} title="Copy">
                        <Copy size={14} color="var(--color-primary)" />
                      </button>
                    </div>
                  </div>

                  {/* Owner */}
                  <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid var(--color-border-light)", paddingBottom: "8px" }}>
                    <span style={{ color: "var(--color-text-muted)" }}>Chủ tài khoản:</span>
                    <strong>CONG TY PHAN MEM VIBEFLY</strong>
                  </div>

                  {/* Amount */}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid var(--color-border-light)", paddingBottom: "8px" }}>
                    <span style={{ color: "var(--color-text-muted)" }}>Số tiền chuyển:</span>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      <strong style={{ color: "var(--color-cta)", fontSize: "16px" }}>{totalAmount.toLocaleString()} VNĐ</strong>
                      <button type="button" onClick={() => handleCopyText(totalAmount.toString())} style={{ background: "transparent", border: "none", cursor: "pointer", display: "flex" }} title="Copy">
                        <Copy size={14} color="var(--color-primary)" />
                      </button>
                    </div>
                  </div>

                  {/* Content */}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid var(--color-border-light)", paddingBottom: "8px" }}>
                    <span style={{ color: "var(--color-text-muted)" }}>Nội dung chuyển khoản:</span>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      <strong style={{ color: "var(--color-primary)", fontSize: "16px" }}>THANH TOAN VE {pnrCode}</strong>
                      <button type="button" onClick={() => handleCopyText(`THANH TOAN VE ${pnrCode}`)} style={{ background: "transparent", border: "none", cursor: "pointer", display: "flex" }} title="Copy">
                        <Copy size={14} color="var(--color-primary)" />
                      </button>
                    </div>
                  </div>
                </div>

                {copySuccess && (
                  <div style={{ color: "var(--color-success)", fontSize: "12px", textAlign: "right", marginTop: "4px", fontWeight: "600" }}>
                    Đã sao chép thành công!
                  </div>
                )}
              </div>

              <div className="card" style={{ background: "var(--color-white)", border: "1px solid var(--color-border)" }}>
                <h3 style={{ fontSize: "14px", fontWeight: "700", marginBottom: "8px", display: "flex", alignItems: "center", gap: "6px" }}>
                  <Info size={16} color="var(--color-secondary)" /> Lưu ý quan trọng
                </h3>
                <ul style={{ fontSize: "12px", color: "var(--color-text-muted)", paddingLeft: "16px", display: "flex", flexDirection: "column", gap: "6px" }}>
                  <li>Phải ghi chính xác **Nội dung chuyển khoản** để hệ thống xác nhận thanh toán tự động và xuất vé.</li>
                  <li>Nếu số tiền hoặc nội dung chuyển khoản sai, giao dịch sẽ không thể xác minh tự động và bạn cần gọi Hotline hỗ trợ.</li>
                  <li>Mã vé PNR sẽ được lưu tạm trong trình duyệt để bạn tiện tra cứu lại.</li>
                </ul>
              </div>
            </div>

            {/* Right Column: QR Code scanning & confirmation button */}
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-md)" }}>
              <div className="card" style={{ background: "var(--color-white)", textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", gap: "var(--space-md)" }}>
                <h3 style={{ fontSize: "16px", fontWeight: "800", color: "var(--color-primary)" }}>Quét mã QR VietQR</h3>
                
                {/* Simulated QR Box */}
                <div style={{
                  padding: "16px",
                  borderRadius: "var(--radius-md)",
                  border: "1px solid var(--color-border-light)",
                  background: "white",
                  display: "inline-block",
                  position: "relative"
                }}>
                  {/* Since VietQR endpoint might be slow, fallback mock QR visual */}
                  <img
                    src={qrCodeUrl}
                    alt="VietQR bank transfer code"
                    style={{ width: "240px", height: "240px", display: "block" }}
                    onError={(e) => {
                      // fallback to standard dummy qr code url
                      e.currentTarget.src = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=vietqr%3A%2F%2Fpayment%3Facc%3D113002789123%26amount%3D${totalAmount}%26msg%3DTHANH%20TOAN%20VE%20${pnrCode}`;
                    }}
                  />
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "4px", fontSize: "12px", color: "var(--color-text-muted)" }}>
                  <QrCode size={14} /> Sử dụng ứng dụng Mobile Banking của mọi ngân hàng để quét mã.
                </div>

                <button
                  onClick={handleConfirmPayment}
                  className="btn btn-primary cursor-pointer"
                  style={{ width: "100%", padding: "12px 0", fontSize: "16px", background: "var(--color-success)", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px" }}
                >
                  <CheckCircle size={18} /> Tôi đã chuyển khoản thành công
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
