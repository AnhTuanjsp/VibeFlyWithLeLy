"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { 
  TrendingUp, 
  Ticket, 
  DollarSign, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  Loader2,
  AlertCircle
} from "lucide-react";

export default function AdminDashboard() {
  const router = useRouter();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/admin/login");
      return;
    }

    const fetchStats = async () => {
      try {
        const res = await fetch("http://localhost:3001/api/v1/admin/dashboard/stats", {
          headers: { "Authorization": `Bearer ${token}` }
        });

        if (!res.ok) {
          throw new Error("Không thể tải số liệu thống kê dashboard");
        }

        const data = await res.json();
        setStats(data);
      } catch (e: any) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [router]);

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "400px" }}>
        <Loader2 size={36} className="animate-spin" style={{ color: "var(--color-primary)" }} />
      </div>
    );
  }

  if (error) {
    return (
      <div style={{
        background: "#FEF2F2",
        border: "1px solid #FEE2E2",
        color: "#EF4444",
        padding: "var(--space-md)",
        borderRadius: "8px",
        display: "flex",
        alignItems: "center",
        gap: "var(--space-sm)"
      }}>
        <AlertCircle size={18} />
        <span>{error}</span>
      </div>
    );
  }

  const { totalBookings, totalRevenue, statusCounts, airlineRevenue, recentBookings } = stats;

  // Format money helper
  const formatVND = (val: number) => val.toLocaleString("vi-VN") + " VND";

  // Data for charts
  const airlineNames = Object.keys(airlineRevenue || {});
  const airlineValues = Object.values(airlineRevenue || {}) as number[];
  const maxAirlineVal = Math.max(...airlineValues, 1);

  return (
    <div>
      {/* Title */}
      <div style={{ marginBottom: "var(--space-xl)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h1 style={{
            fontSize: "36px",
            fontWeight: "900",
            color: "#0F172A",
            letterSpacing: "-0.04em",
            marginBottom: "var(--space-xs)"
          }}>
            Dashboard
          </h1>
          <p style={{ color: "#64748B", margin: 0 }}>Thống kê tổng quan đơn hàng, doanh thu và vận hành của Bay Cùng Lê Ly</p>
        </div>
        <div style={{
          background: "white",
          border: "1px solid #E2E8F0",
          padding: "8px 16px",
          borderRadius: "8px",
          fontSize: "14px",
          fontWeight: 600,
          color: "#475569"
        }}>
          Hôm nay: {new Date().toLocaleDateString("vi-VN")}
        </div>
      </div>

      {/* Grid widgets */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
        gap: "var(--space-md)",
        marginBottom: "var(--space-xl)"
      }}>
        {/* Widget 1: Revenue */}
        <div style={{ background: "white", padding: "20px", borderRadius: "12px", border: "1px solid #E2E8F0", boxShadow: "var(--shadow-sm)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", color: "#64748B", fontSize: "14px", marginBottom: "8px" }}>
            <span>TỔNG DOANH THU</span>
            <DollarSign size={20} style={{ color: "#10B981" }} />
          </div>
          <div style={{ fontSize: "22px", fontWeight: "800", color: "#0F172A", letterSpacing: "-0.02em" }}>
            {formatVND(totalRevenue)}
          </div>
          <div style={{ fontSize: "12px", color: "#10B981", marginTop: "4px", display: "flex", alignItems: "center", gap: "2px" }}>
            <TrendingUp size={12} /> Doanh thu xuất vé thực tế
          </div>
        </div>

        {/* Widget 2: Bookings */}
        <div style={{ background: "white", padding: "20px", borderRadius: "12px", border: "1px solid #E2E8F0", boxShadow: "var(--shadow-sm)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", color: "#64748B", fontSize: "14px", marginBottom: "8px" }}>
            <span>ĐƠN ĐẶT CHỖ</span>
            <Ticket size={20} style={{ color: "var(--color-primary)" }} />
          </div>
          <div style={{ fontSize: "24px", fontWeight: "800", color: "#0F172A" }}>
            {totalBookings}
          </div>
          <div style={{ fontSize: "12px", color: "#64748B", marginTop: "4px" }}>
            Tổng số PNR được tạo
          </div>
        </div>

        {/* Widget 3: Pending */}
        <div style={{ background: "white", padding: "20px", borderRadius: "12px", border: "1px solid #E2E8F0", boxShadow: "var(--shadow-sm)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", color: "#64748B", fontSize: "14px", marginBottom: "8px" }}>
            <span>CHỜ THANH TOÁN</span>
            <Clock size={20} style={{ color: "#D97706" }} />
          </div>
          <div style={{ fontSize: "24px", fontWeight: "800", color: "#D97706" }}>
            {statusCounts.PENDING}
          </div>
          <div style={{ fontSize: "12px", color: "#64748B", marginTop: "4px" }}>
            Cần đối soát thanh toán QR
          </div>
        </div>

        {/* Widget 4: Confirmed */}
        <div style={{ background: "white", padding: "20px", borderRadius: "12px", border: "1px solid #E2E8F0", boxShadow: "var(--shadow-sm)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", color: "#64748B", fontSize: "14px", marginBottom: "8px" }}>
            <span>ĐÃ XUẤT VÉ</span>
            <CheckCircle2 size={20} style={{ color: "#059669" }} />
          </div>
          <div style={{ fontSize: "24px", fontWeight: "800", color: "#059669" }}>
            {statusCounts.CONFIRMED}
          </div>
          <div style={{ fontSize: "12px", color: "#64748B", marginTop: "4px" }}>
            Vé máy bay thành công
          </div>
        </div>
      </div>

      {/* Analytics Charts Grid */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))",
        gap: "var(--space-xl)",
        marginBottom: "var(--space-xl)"
      }}>
        {/* SVG Chart 1: Revenue by Airline */}
        <div style={{ background: "white", padding: "24px", borderRadius: "16px", border: "1px solid #E2E8F0", boxShadow: "var(--shadow-sm)" }}>
          <h3 style={{ fontSize: "18px", fontWeight: 700, color: "#0F172A", margin: "0 0 20px 0" }}>Doanh Thu Theo Hãng</h3>
          
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {airlineNames.map((name, i) => {
              const val = airlineValues[i];
              const pct = (val / maxAirlineVal) * 100;
              const barColor = name.includes("Vietnam") ? "var(--color-primary)" : (name.includes("Vietjet") ? "#EF4444" : "#10B981");
              return (
                <div key={name}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "14px", fontWeight: "600", color: "#334155", marginBottom: "4px" }}>
                    <span>{name}</span>
                    <span>{formatVND(val)}</span>
                  </div>
                  <div style={{ width: "100%", height: "16px", background: "#F1F5F9", borderRadius: "8px", overflow: "hidden" }}>
                    <div style={{
                      width: `${Math.max(pct, 2)}%`,
                      height: "100%",
                      background: barColor,
                      borderRadius: "8px",
                      transition: "width 1s ease-out"
                    }}></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* SVG Chart 2: Booking Status Split */}
        <div style={{ background: "white", padding: "24px", borderRadius: "16px", border: "1px solid #E2E8F0", boxShadow: "var(--shadow-sm)", display: "flex", flexDirection: "column" }}>
          <h3 style={{ fontSize: "18px", fontWeight: 700, color: "#0F172A", margin: "0 0 20px 0" }}>Phân Bổ Trạng Thái Vé</h3>
          
          <div style={{ display: "flex", alignItems: "center", justifyItems: "center", gap: "32px", flex: 1 }}>
            {/* Visual SVG Donut */}
            <div style={{ position: "relative", width: "160px", height: "160px" }}>
              <svg width="100%" height="100%" viewBox="0 0 42 42" style={{ transform: "rotate(-90deg)" }}>
                {/* Background ring */}
                <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="#f1f5f9" strokeWidth="4.2"></circle>
                
                {/* Confirmed Segment */}
                <circle 
                  cx="21" 
                  cy="21" 
                  r="15.915" 
                  fill="transparent" 
                  stroke="#10B981" 
                  strokeWidth="4.2"
                  strokeDasharray={`${(statusCounts.CONFIRMED / (totalBookings || 1)) * 100} ${100 - ((statusCounts.CONFIRMED / (totalBookings || 1)) * 100)}`}
                  strokeDashoffset="0"
                ></circle>

                {/* Pending Segment */}
                <circle 
                  cx="21" 
                  cy="21" 
                  r="15.915" 
                  fill="transparent" 
                  stroke="#F59E0B" 
                  strokeWidth="4.2"
                  strokeDasharray={`${(statusCounts.PENDING / (totalBookings || 1)) * 100} ${100 - ((statusCounts.PENDING / (totalBookings || 1)) * 100)}`}
                  strokeDashoffset={`${100 - ((statusCounts.CONFIRMED / (totalBookings || 1)) * 100)}`}
                ></circle>
              </svg>
              <div style={{
                position: "absolute",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",
                textAlign: "center"
              }}>
                <div style={{ fontSize: "20px", fontWeight: "800", color: "#0F172A" }}>{totalBookings}</div>
                <div style={{ fontSize: "10px", color: "#64748B", fontWeight: 700 }}>TỔNG VÉ</div>
              </div>
            </div>

            {/* Labels */}
            <div style={{ display: "flex", flexDirection: "column", gap: "10px", flex: 1 }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "14px" }}>
                <div style={{ width: "12px", height: "12px", borderRadius: "50%", background: "#10B981" }}></div>
                <span style={{ color: "#334155" }}>Đã xuất vé ({statusCounts.CONFIRMED})</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "14px" }}>
                <div style={{ width: "12px", height: "12px", borderRadius: "50%", background: "#F59E0B" }}></div>
                <span style={{ color: "#334155" }}>Chờ thanh toán ({statusCounts.PENDING})</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "14px" }}>
                <div style={{ width: "12px", height: "12px", borderRadius: "50%", background: "#EF4444" }}></div>
                <span style={{ color: "#334155" }}>Đã hủy ({statusCounts.CANCELLED})</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Bookings Table */}
      <div style={{
        background: "white",
        borderRadius: "16px",
        border: "1px solid #E2E8F0",
        padding: "24px",
        boxShadow: "var(--shadow-sm)"
      }}>
        <h3 style={{ fontSize: "18px", fontWeight: 700, color: "#0F172A", margin: "0 0 16px 0" }}>Đặt Vé Gần Đây</h3>
        
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
            <thead>
              <tr style={{ borderBottom: "2px solid #F1F5F9", color: "#475569", fontSize: "13px", fontWeight: 700 }}>
                <th style={{ padding: "12px 16px" }}>MÃ PNR</th>
                <th style={{ padding: "12px 16px" }}>NGÀY ĐẶT</th>
                <th style={{ padding: "12px 16px" }}>HÀNH KHÁCH</th>
                <th style={{ padding: "12px 16px" }}>LIÊN HỆ</th>
                <th style={{ padding: "12px 16px" }}>TỔNG TIỀN</th>
                <th style={{ padding: "12px 16px" }}>TRẠNG THÁI</th>
              </tr>
            </thead>
            <tbody>
              {recentBookings.map((b: any) => {
                const badge = b.status === "CONFIRMED" 
                  ? { bg: "#ECFDF5", color: "#059669", text: "Đã xác nhận" }
                  : b.status === "PENDING"
                  ? { bg: "#FFF7ED", color: "#D97706", text: "Chờ thanh toán" }
                  : { bg: "#FEF2F2", color: "#DC2626", text: "Đã hủy" };

                return (
                  <tr key={b.id} style={{ borderBottom: "1px solid #F1F5F9", fontSize: "14px", color: "#334155" }} className="table-row">
                    <td style={{ padding: "16px" }}>
                      <a href={`/admin/bookings?q=${b.pnrCode}`} style={{
                        color: "var(--color-primary)",
                        fontWeight: "800",
                        textDecoration: "none"
                      }}>
                        {b.pnrCode}
                      </a>
                    </td>
                    <td style={{ padding: "16px", color: "#64748B" }}>
                      {new Date(b.createdAt).toLocaleDateString("vi-VN")}
                    </td>
                    <td style={{ padding: "16px", fontWeight: 600 }}>{b.customerName}</td>
                    <td style={{ padding: "16px", fontSize: "13px", color: "#64748B" }}>
                      <div>{b.customerPhone}</div>
                      <div>{b.customerEmail}</div>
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
                  </tr>
                );
              })}
              {recentBookings.length === 0 && (
                <tr>
                  <td colSpan={6} style={{ textAlign: "center", padding: "24px", color: "#94A3B8" }}>
                    Chưa có giao dịch đặt chỗ nào được ghi nhận.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <style jsx>{`
        .table-row:hover {
          background-color: #F8FAFC;
        }
      `}</style>
    </div>
  );
}
