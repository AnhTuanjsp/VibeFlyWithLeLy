"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Calendar, MapPin, Users, Ticket, AlertCircle, Loader2, ArrowRight, ExternalLink } from "lucide-react";

export default function MyBookings() {
  const router = useRouter();
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState<"upcoming" | "completed" | "cancelled">("upcoming");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }

    const fetchMyBookings = async () => {
      try {
        const res = await fetch("http://localhost:3001/api/v1/bookings/my-bookings", {
          headers: {
            "Authorization": `Bearer ${token}`
          }
        });

        if (res.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          router.push("/login");
          return;
        }

        if (!res.ok) {
          throw new Error("Không thể tải lịch sử đặt vé");
        }

        const data = await res.json();
        setBookings(data);
      } catch (e: any) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    };

    fetchMyBookings();
  }, [router]);

  const filterBookings = () => {
    const now = new Date();
    return bookings.filter(b => {
      const departureDate = b.outboundFlight ? new Date(b.outboundFlight.departureTime) : null;
      
      if (activeTab === "upcoming") {
        return b.status !== "CANCELLED" && departureDate && departureDate >= now;
      } else if (activeTab === "completed") {
        return b.status === "CONFIRMED" && departureDate && departureDate < now;
      } else {
        return b.status === "CANCELLED";
      }
    });
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "CONFIRMED":
        return { bg: "#ECFDF5", color: "#059669", text: "Đã xác nhận" };
      case "PENDING":
        return { bg: "#FFF7ED", color: "#D97706", text: "Chờ thanh toán" };
      default:
        return { bg: "#FEF2F2", color: "#DC2626", text: "Đã hủy" };
    }
  };

  const filtered = filterBookings();

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "400px" }}>
        <Loader2 size={36} className="animate-spin" style={{ color: "var(--color-primary)" }} />
      </div>
    );
  }

  return (
    <div className="container" style={{ maxWidth: "900px", margin: "20px auto" }}>
      <div style={{ marginBottom: "var(--space-xl)" }}>
        <h1 style={{
          fontSize: "36px",
          fontWeight: "900",
          color: "var(--color-primary)",
          letterSpacing: "-0.04em",
          marginBottom: "var(--space-xs)"
        }}>
          Vé Máy Bay Của Tôi
        </h1>
        <p style={{ color: "#64748B", margin: 0 }}>Quản lý và tra cứu các hành trình bay đã đặt của bạn</p>
      </div>

      {error && (
        <div style={{
          background: "#FEF2F2",
          border: "1px solid #FEE2E2",
          color: "#EF4444",
          padding: "var(--space-md)",
          borderRadius: "8px",
          display: "flex",
          alignItems: "center",
          gap: "var(--space-sm)",
          marginBottom: "var(--space-lg)"
        }}>
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* Tabs */}
      <div style={{
        display: "flex",
        borderBottom: "2px solid #E2E8F0",
        marginBottom: "var(--space-lg)",
        gap: "var(--space-lg)"
      }}>
        {[
          { id: "upcoming", label: "Chuyến sắp đi" },
          { id: "completed", label: "Lịch sử bay" },
          { id: "cancelled", label: "Đã hủy" }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className="cursor-pointer"
            style={{
              padding: "12px 4px",
              background: "none",
              border: "none",
              fontWeight: activeTab === tab.id ? "700" : "500",
              color: activeTab === tab.id ? "var(--color-primary)" : "#64748B",
              borderBottom: activeTab === tab.id ? "3px solid var(--color-primary)" : "3px solid transparent",
              fontSize: "16px",
              marginBottom: "-2px",
              transition: "all 0.15s ease"
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Bookings List */}
      {filtered.length === 0 ? (
        <div style={{
          background: "white",
          borderRadius: "16px",
          border: "1px solid #E2E8F0",
          padding: "48px 24px",
          textAlign: "center",
          boxShadow: "var(--shadow-sm)"
        }}>
          <Ticket size={48} style={{ color: "#94A3B8", marginBottom: "var(--space-md)" }} />
          <h3 style={{ fontSize: "18px", color: "var(--color-primary)", fontWeight: 700, margin: "0 0 8px 0" }}>
            Không tìm thấy đặt vé nào
          </h3>
          <p style={{ color: "#64748B", margin: "0 0 24px 0", fontSize: "14px" }}>
            Bạn chưa có hành trình nào thuộc trạng thái này.
          </p>
          <a href="/" className="btn btn-primary cursor-pointer" style={{ display: "inline-block", textDecoration: "none" }}>
            Tìm kiếm chuyến bay ngay
          </a>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-md)" }}>
          {filtered.map(b => {
            const status = getStatusStyle(b.status);
            return (
              <div 
                key={b.id} 
                className="card"
                style={{
                  background: "white",
                  border: "1px solid #E2E8F0",
                  borderRadius: "16px",
                  padding: "var(--space-lg)",
                  boxShadow: "var(--shadow-md)",
                  display: "flex",
                  flexDirection: "column",
                  gap: "var(--space-md)",
                  cursor: "default"
                }}
              >
                {/* Header card */}
                <div style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  borderBottom: "1px solid #F1F5F9",
                  paddingBottom: "12px"
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <span style={{
                      background: "var(--color-primary)",
                      color: "white",
                      padding: "4px 10px",
                      borderRadius: "6px",
                      fontWeight: "800",
                      fontSize: "14px",
                      letterSpacing: "0.05em"
                    }}>
                      {b.pnrCode}
                    </span>
                    <span style={{ fontSize: "12px", color: "#64748B" }}>
                      Đặt ngày {new Date(b.createdAt).toLocaleDateString("vi-VN")}
                    </span>
                  </div>
                  
                  <span style={{
                    background: status.bg,
                    color: status.color,
                    padding: "4px 12px",
                    borderRadius: "9999px",
                    fontSize: "13px",
                    fontWeight: "700"
                  }}>
                    {status.text}
                  </span>
                </div>

                {/* Flight details */}
                <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-sm)" }}>
                  {b.outboundFlight && (
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                        <span style={{ fontSize: "20px" }}>✈️</span>
                        <div>
                          <div style={{ fontWeight: 700, color: "var(--color-primary)" }}>
                            {b.outboundFlight.departureAirportCode} &rarr; {b.outboundFlight.arrivalAirportCode}
                          </div>
                          <div style={{ fontSize: "12px", color: "#64748B" }}>
                            {b.outboundFlight.flightNumber} • {new Date(b.outboundFlight.departureTime).toLocaleString("vi-VN")}
                          </div>
                        </div>
                      </div>
                      <span style={{ fontSize: "12px", color: "#64748B", fontStyle: "italic" }}>Lượt đi</span>
                    </div>
                  )}

                  {b.inboundFlight && (
                    <div style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      borderTop: "1px dashed #F1F5F9",
                      paddingTop: "var(--space-sm)"
                    }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                        <span style={{ fontSize: "20px" }}>🔁</span>
                        <div>
                          <div style={{ fontWeight: 700, color: "var(--color-primary)" }}>
                            {b.inboundFlight.departureAirportCode} &rarr; {b.inboundFlight.arrivalAirportCode}
                          </div>
                          <div style={{ fontSize: "12px", color: "#64748B" }}>
                            {b.inboundFlight.flightNumber} • {new Date(b.inboundFlight.departureTime).toLocaleString("vi-VN")}
                          </div>
                        </div>
                      </div>
                      <span style={{ fontSize: "12px", color: "#64748B", fontStyle: "italic" }}>Lượt về</span>
                    </div>
                  )}
                </div>

                {/* Footer card */}
                <div style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  borderTop: "1px solid #F1F5F9",
                  paddingTop: "12px",
                  marginTop: "4px"
                }}>
                  <div>
                    <div style={{ fontSize: "12px", color: "#64748B" }}>Hành khách:</div>
                    <div style={{ fontWeight: "600", fontSize: "14px", color: "var(--color-primary)" }}>
                      {b.passengers.map((p: any) => p.fullName).join(", ")}
                    </div>
                  </div>
                  
                  <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <div style={{ textAlign: "right" }}>
                      <div style={{ fontSize: "12px", color: "#64748B" }}>Tổng tiền:</div>
                      <div style={{ fontWeight: "800", color: "var(--color-cta)", fontSize: "16px" }}>
                        {b.totalAmount.toLocaleString("vi-VN")} VND
                      </div>
                    </div>

                    <a 
                      href={`/ticket-detail/${b.pnrCode}`}
                      className="cursor-pointer"
                      style={{
                        background: "none",
                        border: "1px solid var(--color-primary)",
                        color: "var(--color-primary)",
                        padding: "8px 14px",
                        borderRadius: "8px",
                        fontWeight: "600",
                        fontSize: "13px",
                        display: "flex",
                        alignItems: "center",
                        gap: "6px",
                        textDecoration: "none",
                        transition: "all 0.2s"
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = "#EFF6FF";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = "none";
                      }}
                    >
                      <span>Xem vé</span>
                      <ExternalLink size={14} />
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
