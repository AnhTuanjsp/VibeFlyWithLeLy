"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { 
  Search, 
  Filter, 
  Eye, 
  Loader2, 
  AlertCircle, 
  Check, 
  X,
  Calendar,
  User,
  ArrowRight
} from "lucide-react";

export default function AdminBookings() {
  const searchParams = useSearchParams();
  const initialSearch = searchParams.get("q") || "";

  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  
  // Search & Filter state
  const [search, setSearch] = useState(initialSearch);
  const [statusFilter, setStatusFilter] = useState("ALL");
  
  // Modal detail state
  const [selectedBooking, setSelectedBooking] = useState<any>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchBookings = async () => {
    const token = localStorage.getItem("token");
    setLoading(true);
    try {
      const url = new URL("http://localhost:3001/api/v1/admin/bookings");
      if (search) url.searchParams.append("q", search);
      if (statusFilter !== "ALL") url.searchParams.append("status", statusFilter);

      const res = await fetch(url.toString(), {
        headers: { "Authorization": `Bearer ${token}` }
      });

      if (!res.ok) throw new Error("Không thể tải danh sách đặt vé");
      const data = await res.json();
      setBookings(data);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [statusFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchBookings();
  };

  const handleUpdateStatus = async (bookingId: string, newStatus: string) => {
    const token = localStorage.getItem("token");
    setActionLoading(true);
    setError("");

    try {
      const res = await fetch(`http://localhost:3001/api/v1/admin/bookings/${bookingId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Không thể cập nhật trạng thái");
      }

      // Re-fetch list
      await fetchBookings();
      // Close modal
      setSelectedBooking(null);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "CONFIRMED":
        return { bg: "#ECFDF5", color: "#059669", text: "Đã xuất vé" };
      case "PENDING":
        return { bg: "#FFF7ED", color: "#D97706", text: "Chờ thanh toán" };
      default:
        return { bg: "#FEF2F2", color: "#DC2626", text: "Đã hủy" };
    }
  };

  return (
    <div>
      {/* Title */}
      <div style={{ marginBottom: "var(--space-lg)" }}>
        <h1 style={{
          fontSize: "36px",
          fontWeight: "900",
          color: "#0F172A",
          letterSpacing: "-0.04em",
          marginBottom: "var(--space-xs)"
        }}>
          Quản Lý Đặt Vé
        </h1>
        <p style={{ color: "#64748B", margin: 0 }}>Xem danh sách, kiểm tra đối soát QR thanh toán và xuất/hủy vé máy bay</p>
      </div>

      {/* Filter panel */}
      <div style={{
        background: "white",
        borderRadius: "12px",
        border: "1px solid #E2E8F0",
        padding: "16px",
        marginBottom: "var(--space-lg)",
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "space-between",
        alignItems: "center",
        gap: "12px"
      }}>
        {/* Search */}
        <form onSubmit={handleSearchSubmit} style={{ display: "flex", gap: "8px", flex: 1, minWidth: "300px" }}>
          <div style={{ position: "relative", flex: 1 }}>
            <Search size={18} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "#94A3B8" }} />
            <input
              type="text"
              placeholder="Tìm theo PNR, Tên khách, Email, SĐT..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input"
              style={{ width: "100%", paddingLeft: "40px", boxSizing: "border-box" }}
            />
          </div>
          <button type="submit" className="btn btn-primary cursor-pointer" style={{ border: "none" }}>
            Tìm kiếm
          </button>
        </form>

        {/* Status selector filter */}
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <Filter size={18} style={{ color: "#64748B" }} />
          <span style={{ fontSize: "14px", fontWeight: 600, color: "#475569" }}>Trạng thái:</span>
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input"
            style={{ padding: "8px 12px", minWidth: "160px" }}
          >
            <option value="ALL">Tất cả trạng thái</option>
            <option value="PENDING">Chờ thanh toán</option>
            <option value="CONFIRMED">Đã xuất vé</option>
            <option value="CANCELLED">Đã hủy</option>
          </select>
        </div>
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
          marginBottom: "var(--space-md)"
        }}>
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* Bookings Table */}
      <div style={{
        background: "white",
        borderRadius: "16px",
        border: "1px solid #E2E8F0",
        boxShadow: "var(--shadow-sm)",
        overflow: "hidden"
      }}>
        {loading ? (
          <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "300px" }}>
            <Loader2 size={36} className="animate-spin" style={{ color: "var(--color-primary)" }} />
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
              <thead>
                <tr style={{ borderBottom: "2px solid #F1F5F9", color: "#475569", fontSize: "13px", fontWeight: 700, background: "#F8FAFC" }}>
                  <th style={{ padding: "16px" }}>PNR</th>
                  <th style={{ padding: "16px" }}>Khách hàng đặt</th>
                  <th style={{ padding: "16px" }}>Chặng bay</th>
                  <th style={{ padding: "16px" }}>Ngày đi</th>
                  <th style={{ padding: "16px" }}>Tổng tiền</th>
                  <th style={{ padding: "16px" }}>Trạng thái</th>
                  <th style={{ padding: "16px", textAlign: "center" }}>Hành động</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((b: any) => {
                  const badge = getStatusBadge(b.status);
                  const outbound = b.bookingFlights.find((bf: any) => bf.legType === "OUTBOUND");
                  const inbound = b.bookingFlights.find((bf: any) => bf.legType === "INBOUND");

                  return (
                    <tr key={b.id} style={{ borderBottom: "1px solid #F1F5F9", fontSize: "14px", color: "#334155" }} className="table-row">
                      <td style={{ padding: "16px", fontWeight: "800", color: "var(--color-primary)" }}>
                        {b.pnrCode}
                      </td>
                      <td style={{ padding: "16px" }}>
                        <div style={{ fontWeight: 600 }}>{b.customerName}</div>
                        <div style={{ fontSize: "12px", color: "#64748B" }}>{b.customerPhone}</div>
                      </td>
                      <td style={{ padding: "16px" }}>
                        {outbound && (
                          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                            <span>{outbound.flight.departureAirportCode}</span>
                            <ArrowRight size={12} style={{ color: "#64748B" }} />
                            <span>{outbound.flight.arrivalAirportCode}</span>
                          </div>
                        )}
                        {inbound && (
                          <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12px", color: "#64748B", marginTop: "2px" }}>
                            <span>{inbound.flight.departureAirportCode}</span>
                            <ArrowRight size={10} />
                            <span>{inbound.flight.arrivalAirportCode}</span>
                            <span>(Khứ hồi)</span>
                          </div>
                        )}
                      </td>
                      <td style={{ padding: "16px", color: "#64748B" }}>
                        {outbound && new Date(outbound.flight.departureTime).toLocaleDateString("vi-VN")}
                      </td>
                      <td style={{ padding: "16px", fontWeight: 700, color: "var(--color-cta)" }}>
                        {b.totalAmount.toLocaleString("vi-VN")} VND
                      </td>
                      <td style={{ padding: "16px" }}>
                        <span style={{
                          background: badge.bg,
                          color: badge.color,
                          padding: "4px 10px",
                          borderRadius: "20px",
                          fontSize: "12px",
                          fontWeight: "700"
                        }}>
                          {badge.text}
                        </span>
                      </td>
                      <td style={{ padding: "16px", textAlign: "center" }}>
                        <button
                          onClick={() => setSelectedBooking(b)}
                          className="cursor-pointer"
                          style={{
                            background: "none",
                            border: "1px solid #E2E8F0",
                            borderRadius: "6px",
                            padding: "6px 12px",
                            fontSize: "13px",
                            fontWeight: 600,
                            color: "var(--color-primary)",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "4px",
                            transition: "background 0.2s"
                          }}
                          onMouseEnter={(e) => e.currentTarget.style.background = "#F1F5F9"}
                          onMouseLeave={(e) => e.currentTarget.style.background = "none"}
                        >
                          <Eye size={14} /> Chi tiết
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {bookings.length === 0 && (
                  <tr>
                    <td colSpan={7} style={{ textAlign: "center", padding: "32px", color: "#94A3B8" }}>
                      Không tìm thấy đặt vé nào khớp với bộ lọc.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Booking Detail Modal Drawer */}
      {selectedBooking && (
        <div style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: "rgba(15, 23, 42, 0.6)",
          backdropFilter: "blur(4px)",
          display: "flex",
          justifyContent: "flex-end",
          zIndex: 1000,
        }}>
          <div style={{
            background: "white",
            width: "100%",
            maxWidth: "550px",
            height: "100%",
            padding: "var(--space-xl)",
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "column",
            boxShadow: "var(--shadow-xl)",
            animation: "slideInRight 0.25s ease-out"
          }}>
            {/* Header Modal */}
            <div style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              borderBottom: "1px solid #E2E8F0",
              paddingBottom: "16px",
              marginBottom: "20px"
            }}>
              <div>
                <h3 style={{ margin: 0, fontSize: "20px", fontWeight: "800", color: "var(--color-primary)" }}>
                  Chi Tiết Đơn Đặt Vé
                </h3>
                <p style={{ margin: "4px 0 0 0", fontSize: "13px", color: "#64748B" }}>
                  Mã đặt vé PNR: <strong style={{ color: "var(--color-cta)" }}>{selectedBooking.pnrCode}</strong>
                </p>
              </div>
              <button
                onClick={() => setSelectedBooking(null)}
                className="cursor-pointer"
                style={{ background: "none", border: "none", fontSize: "24px", color: "#94A3B8", padding: 0 }}
              >
                &times;
              </button>
            </div>

            {/* Content Body */}
            <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: "20px", paddingRight: "4px" }}>
              
              {/* Contact info */}
              <div>
                <h4 style={{ margin: "0 0 8px 0", fontSize: "14px", fontWeight: 700, color: "#475569", textTransform: "uppercase" }}>Thông tin liên hệ đặt vé</h4>
                <div style={{ background: "#F8FAFC", border: "1px solid #E2E8F0", borderRadius: "8px", padding: "12px" }}>
                  <div style={{ fontSize: "14px", fontWeight: "600", marginBottom: "4px" }}>{selectedBooking.customerName}</div>
                  <div style={{ fontSize: "13px", color: "#475569" }}>Điện thoại: {selectedBooking.customerPhone}</div>
                  <div style={{ fontSize: "13px", color: "#475569" }}>Email: {selectedBooking.customerEmail}</div>
                </div>
              </div>

              {/* Passenger list */}
              <div>
                <h4 style={{ margin: "0 0 8px 0", fontSize: "14px", fontWeight: 700, color: "#475569", textTransform: "uppercase" }}>Danh sách hành khách</h4>
                <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                  {selectedBooking.passengers.map((p: any, idx: number) => (
                    <div key={idx} style={{ border: "1px solid #E2E8F0", borderRadius: "8px", padding: "10px", display: "flex", alignItems: "center", gap: "10px" }}>
                      <User size={18} style={{ color: "#94A3B8" }} />
                      <div>
                        <div style={{ fontSize: "14px", fontWeight: "600", textTransform: "uppercase" }}>{p.title} {p.fullName}</div>
                        <div style={{ fontSize: "12px", color: "#64748B" }}>
                          Loại khách: {p.passengerType === "ADULT" ? "Người lớn" : (p.passengerType === "CHILD" ? "Trẻ em" : "Em bé")} 
                          {p.identityNumber && ` • Số Hộ chiếu/CCCD: ${p.identityNumber}`}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Flights paths */}
              <div>
                <h4 style={{ margin: "0 0 8px 0", fontSize: "14px", fontWeight: 700, color: "#475569", textTransform: "uppercase" }}>Chi tiết các chặng bay</h4>
                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  {selectedBooking.bookingFlights.map((bf: any, idx: number) => (
                    <div key={idx} style={{ background: "#EFF6FF", border: "1px solid #BFDBFE", borderRadius: "8px", padding: "12px" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                        <span style={{ fontWeight: 700, color: "var(--color-primary)", fontSize: "14px" }}>
                          {bf.legType === "OUTBOUND" ? "LƯỢT ĐI" : "LƯỢT VỀ"} - {bf.flight.flightNumber}
                        </span>
                        <span style={{ fontSize: "12px", color: "#64748B" }}>{bf.flight.aircraftType}</span>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                        <div>
                          <div style={{ fontSize: "18px", fontWeight: "800", color: "var(--color-primary)" }}>{bf.flight.departureAirportCode}</div>
                          <div style={{ fontSize: "12px", color: "#64748B" }}>{new Date(bf.flight.departureTime).toLocaleTimeString("vi-VN")}</div>
                        </div>
                        <ArrowRight size={20} style={{ color: "#94A3B8" }} />
                        <div>
                          <div style={{ fontSize: "18px", fontWeight: "800", color: "var(--color-primary)" }}>{bf.flight.arrivalAirportCode}</div>
                          <div style={{ fontSize: "12px", color: "#64748B" }}>{new Date(bf.flight.arrivalTime).toLocaleTimeString("vi-VN")}</div>
                        </div>
                      </div>
                      <div style={{ fontSize: "12px", color: "#475569", marginTop: "8px" }}>
                        Khởi hành ngày: {new Date(bf.flight.departureTime).toLocaleDateString("vi-VN")}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Total money */}
              <div style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                background: "#FFF7ED",
                border: "1px solid #FFEDD5",
                borderRadius: "8px",
                padding: "16px"
              }}>
                <span style={{ fontWeight: 600, color: "#7C2D12" }}>Tổng tiền thanh toán:</span>
                <span style={{ fontSize: "20px", fontWeight: "800", color: "var(--color-cta)" }}>
                  {selectedBooking.totalAmount.toLocaleString("vi-VN")} VND
                </span>
              </div>
            </div>

            {/* Footer Modal Actions */}
            <div style={{ borderTop: "1px solid #E2E8F0", paddingTop: "20px", marginTop: "20px" }}>
              {selectedBooking.status === "PENDING" ? (
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                  <button
                    disabled={actionLoading}
                    onClick={() => handleUpdateStatus(selectedBooking.id, "CONFIRMED")}
                    className="cursor-pointer"
                    style={{
                      background: "#10B981",
                      color: "white",
                      border: "none",
                      padding: "12px",
                      borderRadius: "8px",
                      fontWeight: "700",
                      fontSize: "14px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "6px"
                    }}
                  >
                    {actionLoading ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
                    Duyệt Thanh Toán
                  </button>
                  
                  <button
                    disabled={actionLoading}
                    onClick={() => handleUpdateStatus(selectedBooking.id, "CANCELLED")}
                    className="cursor-pointer"
                    style={{
                      background: "#EF4444",
                      color: "white",
                      border: "none",
                      padding: "12px",
                      borderRadius: "8px",
                      fontWeight: "700",
                      fontSize: "14px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "6px"
                    }}
                  >
                    {actionLoading ? <Loader2 size={16} className="animate-spin" /> : <X size={16} />}
                    Hủy Đặt Vé
                  </button>
                </div>
              ) : (
                <div style={{
                  textAlign: "center",
                  fontSize: "14px",
                  fontWeight: "600",
                  color: selectedBooking.status === "CONFIRMED" ? "#059669" : "#DC2626",
                  padding: "12px",
                  background: selectedBooking.status === "CONFIRMED" ? "#ECFDF5" : "#FEF2F2",
                  borderRadius: "8px"
                }}>
                  Đơn vé này đã ở trạng thái: {selectedBooking.status === "CONFIRMED" ? "ĐÃ XUẤT VÉ" : "ĐÃ HỦY"}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <style jsx global>{`
        .table-row:hover {
          background-color: #F8FAFC;
        }
        @keyframes slideInRight {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
      `}</style>
    </div>
  );
}
