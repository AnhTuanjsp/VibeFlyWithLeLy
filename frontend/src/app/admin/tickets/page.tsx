"use client";

import { useEffect, useState } from "react";
import { 
  Search, 
  MessageSquare, 
  Loader2, 
  AlertCircle, 
  Eye, 
  Send,
  User,
  CheckCircle,
  HelpCircle,
  Inbox
} from "lucide-react";

export default function AdminTickets() {
  const [tickets, setTickets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [selectedTicket, setSelectedTicket] = useState<any>(null);
  
  // Reply form state
  const [replyText, setReplyText] = useState("");
  const [resolveChecked, setResolveChecked] = useState(false);
  const [replyLoading, setReplyLoading] = useState(false);

  const fetchTickets = async () => {
    const token = localStorage.getItem("token");
    setLoading(true);
    try {
      const url = new URL("http://localhost:3001/api/v1/admin/support-tickets");
      if (statusFilter !== "ALL") url.searchParams.append("status", statusFilter);

      const res = await fetch(url.toString(), {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (!res.ok) throw new Error("Không thể tải danh sách ticket hỗ trợ");
      const data = await res.json();
      setTickets(data);

      // If a ticket is currently selected, refresh its details
      if (selectedTicket) {
        const updatedSelected = data.find((t: any) => t.id === selectedTicket.id);
        if (updatedSelected) setSelectedTicket(updatedSelected);
      }
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, [statusFilter]);

  const handleReplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || !selectedTicket) return;

    const token = localStorage.getItem("token");
    setReplyLoading(true);
    setError("");

    try {
      const res = await fetch(`http://localhost:3001/api/v1/admin/support-tickets/${selectedTicket.id}/reply`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          message: replyText.trim(),
          resolve: resolveChecked
        }),
      });

      if (!res.ok) throw new Error("Gửi phản hồi thất bại");
      
      setReplyText("");
      setResolveChecked(false);
      
      // Re-fetch all tickets to refresh context
      await fetchTickets();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setReplyLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "RESOLVED":
        return { bg: "#ECFDF5", color: "#059669", text: "Đã xử lý" };
      case "IN_PROGRESS":
        return { bg: "#EFF6FF", color: "#2563EB", text: "Đang xử lý" };
      default:
        return { bg: "#FEF2F2", color: "#DC2626", text: "Chờ tiếp nhận" };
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
          Hộp Thư Hỗ Trợ Khách Hàng
        </h1>
        <p style={{ color: "#64748B", margin: 0 }}>Tiếp nhận câu hỏi, chat trực tuyến và trả lời các ticket kỹ thuật từ hành khách</p>
      </div>

      {/* Filter panel */}
      <div style={{
        background: "white",
        borderRadius: "12px",
        border: "1px solid #E2E8F0",
        padding: "16px",
        marginBottom: "var(--space-lg)",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center"
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <Inbox size={18} style={{ color: "#64748B" }} />
          <span style={{ fontSize: "14px", fontWeight: 600, color: "#475569" }}>Trạng thái ticket:</span>
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input"
            style={{ padding: "8px 12px", minWidth: "160px" }}
          >
            <option value="ALL">Tất cả ticket</option>
            <option value="OPEN">Chờ tiếp nhận (Mở)</option>
            <option value="IN_PROGRESS">Đang xử lý</option>
            <option value="RESOLVED">Đã xử lý xong</option>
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

      {/* Split view: List left, Chat/Details right */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1.2fr", gap: "var(--space-xl)", alignItems: "start" }}>
        
        {/* Left Side: Ticket list */}
        <div style={{
          background: "white",
          borderRadius: "16px",
          border: "1px solid #E2E8F0",
          boxShadow: "var(--shadow-sm)",
          maxHeight: "650px",
          overflowY: "auto"
        }}>
          {loading && tickets.length === 0 ? (
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "200px" }}>
              <Loader2 size={36} className="animate-spin" style={{ color: "var(--color-primary)" }} />
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column" }}>
              {tickets.map((t: any) => {
                const badge = getStatusBadge(t.status);
                const isSelected = selectedTicket && selectedTicket.id === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => setSelectedTicket(t)}
                    className="cursor-pointer"
                    style={{
                      width: "100%",
                      padding: "16px",
                      border: "none",
                      borderBottom: "1px solid #F1F5F9",
                      textAlign: "left",
                      background: isSelected ? "#EFF6FF" : "white",
                      display: "flex",
                      flexDirection: "column",
                      gap: "6px",
                      transition: "background 0.2s"
                    }}
                    onMouseEnter={(e) => {
                      if (!isSelected) e.currentTarget.style.background = "#F8FAFC";
                    }}
                    onMouseLeave={(e) => {
                      if (!isSelected) e.currentTarget.style.background = "white";
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", width: "100%", alignItems: "center" }}>
                      <span style={{ fontWeight: 700, fontSize: "14px", color: isSelected ? "var(--color-primary)" : "#1E293B" }}>
                        {t.subject}
                      </span>
                      <span style={{
                        background: badge.bg,
                        color: badge.color,
                        padding: "2px 8px",
                        borderRadius: "20px",
                        fontSize: "11px",
                        fontWeight: "700"
                      }}>
                        {badge.text}
                      </span>
                    </div>
                    <p style={{ fontSize: "13px", color: "#64748B", margin: 0, overflow: "hidden", textOverflow: "ellipsis", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>
                      {t.message}
                    </p>
                    <div style={{ display: "flex", justifyContent: "space-between", width: "100%", fontSize: "11px", color: "#94A3B8", marginTop: "4px" }}>
                      <span>Từ: {t.name}</span>
                      <span>{new Date(t.createdAt).toLocaleDateString("vi-VN")}</span>
                    </div>
                  </button>
                );
              })}
              {tickets.length === 0 && (
                <div style={{ textAlign: "center", padding: "40px", color: "#94A3B8" }}>
                  Không có ticket nào trong bộ lọc này.
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Side: Conversation drawer */}
        <div style={{
          background: "white",
          borderRadius: "16px",
          border: "1px solid #E2E8F0",
          boxShadow: "var(--shadow-sm)",
          padding: "var(--space-lg)",
          minHeight: "400px",
          display: "flex",
          flexDirection: "column"
        }}>
          {selectedTicket ? (
            <div style={{ display: "flex", flexDirection: "column", height: "100%", flex: 1 }}>
              
              {/* Header metadata */}
              <div style={{ borderBottom: "1px solid #E2E8F0", paddingBottom: "12px", marginBottom: "16px" }}>
                <h3 style={{ margin: "0 0 6px 0", fontSize: "18px", fontWeight: "800", color: "var(--color-primary)" }}>
                  {selectedTicket.subject}
                </h3>
                <div style={{ fontSize: "12px", color: "#64748B", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "4px" }}>
                  <div>Khách hàng: <strong>{selectedTicket.name}</strong></div>
                  <div>SĐT: <strong>{selectedTicket.phone}</strong></div>
                  <div>Email: <strong>{selectedTicket.email}</strong></div>
                  <div>Gửi lúc: <strong>{new Date(selectedTicket.createdAt).toLocaleString("vi-VN")}</strong></div>
                </div>
              </div>

              {/* Chat replies thread */}
              <div style={{
                flex: 1,
                maxHeight: "320px",
                overflowY: "auto",
                background: "#F8FAFC",
                border: "1px solid #E2E8F0",
                borderRadius: "8px",
                padding: "16px",
                display: "flex",
                flexDirection: "column",
                gap: "12px",
                marginBottom: "16px"
              }}>
                {selectedTicket.replies.map((rep: any) => (
                  <div
                    key={rep.id}
                    style={{
                      display: "flex",
                      justifyContent: rep.sender === "ADMIN" ? "flex-end" : "flex-start",
                      alignItems: "start",
                      gap: "8px"
                    }}
                  >
                    {rep.sender === "USER" && (
                      <div style={{
                        width: "28px",
                        height: "28px",
                        borderRadius: "50%",
                        background: "var(--color-secondary)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "white",
                        fontSize: "12px",
                        fontWeight: 700
                      }}>
                        K
                      </div>
                    )}
                    <div style={{
                      maxWidth: "75%",
                      padding: "10px 14px",
                      borderRadius: rep.sender === "ADMIN" ? "12px 12px 0 12px" : "12px 12px 12px 0",
                      background: rep.sender === "ADMIN" ? "var(--color-primary)" : "white",
                      color: rep.sender === "ADMIN" ? "white" : "#1E293B",
                      fontSize: "13px",
                      boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
                      lineHeight: "1.4",
                      border: rep.sender === "ADMIN" ? "none" : "1px solid #E2E8F0"
                    }}>
                      <div style={{ fontSize: "10px", opacity: 0.8, marginBottom: "2px", fontWeight: 700 }}>
                        {rep.sender === "ADMIN" ? "ADMIN" : selectedTicket.name}
                      </div>
                      <div>{rep.message}</div>
                      <div style={{ fontSize: "9px", opacity: 0.7, textAlign: "right", marginTop: "4px" }}>
                        {new Date(rep.createdAt).toLocaleTimeString("vi-VN")}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Reply Form */}
              <form onSubmit={handleReplySubmit} style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                <div>
                  <textarea
                    required
                    rows={3}
                    placeholder="Gõ phản hồi gửi tới hành khách..."
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    className="input"
                    style={{ width: "100%", boxSizing: "border-box", fontFamily: "inherit", fontSize: "14px" }}
                  />
                </div>
                
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "13px", color: "#475569", fontWeight: 600 }} className="cursor-pointer">
                    <input
                      type="checkbox"
                      checked={resolveChecked}
                      onChange={(e) => setResolveChecked(e.target.checked)}
                      className="cursor-pointer"
                    />
                    <span>Đóng ticket hỗ trợ (Đánh dấu Đã xử lý)</span>
                  </label>

                  <button
                    type="submit"
                    disabled={replyLoading}
                    className="btn btn-primary cursor-pointer"
                    style={{
                      border: "none"
                    }}
                  >
                    {replyLoading ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                    <span>Gửi phản hồi</span>
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", flex: 1, color: "#94A3B8", textAlign: "center" }}>
              <HelpCircle size={48} style={{ marginBottom: "12px" }} />
              <h3 style={{ margin: "0 0 6px 0", fontSize: "16px", color: "#475569", fontWeight: 700 }}>Chưa Chọn Yêu Cầu Hỗ Trợ</h3>
              <p style={{ margin: 0, fontSize: "13px", maxWidth: "300px" }}>
                Chọn một ticket hỗ trợ từ danh sách bên trái để xem nội dung và trả lời hành khách.
              </p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
