"use client";

import { useEffect, useState } from "react";
import { 
  Mail, 
  Search, 
  Loader2, 
  AlertCircle, 
  Eye, 
  Calendar, 
  User 
} from "lucide-react";

export default function AdminEmails() {
  const [emails, setEmails] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedEmail, setSelectedEmail] = useState<any>(null);

  const fetchEmails = async () => {
    const token = localStorage.getItem("token");
    setLoading(true);
    try {
      const res = await fetch("http://localhost:3001/api/v1/admin/emails", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (!res.ok) throw new Error("Không thể tải nhật ký email gửi đi");
      const data = await res.json();
      setEmails(data);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmails();
  }, []);

  const filteredEmails = emails.filter(email => {
    const query = search.toLowerCase();
    return email.to.toLowerCase().includes(query) || 
           email.subject.toLowerCase().includes(query);
  });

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
          Nhật Ký Email Thông Báo
        </h1>
        <p style={{ color: "#64748B", margin: 0 }}>Nhật ký các email tự động đã được gửi từ hệ thống cho khách hàng</p>
      </div>

      {/* Filter panel */}
      <div style={{
        background: "white",
        borderRadius: "12px",
        border: "1px solid #E2E8F0",
        padding: "16px",
        marginBottom: "var(--space-lg)",
        display: "flex",
        alignItems: "center",
        gap: "12px"
      }}>
        <div style={{ position: "relative", flex: 1 }}>
          <Search size={18} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "#94A3B8" }} />
          <input
            type="text"
            placeholder="Tìm theo email người nhận hoặc tiêu đề email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input"
            style={{ width: "100%", paddingLeft: "40px", boxSizing: "border-box" }}
          />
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

      {/* Emails Table */}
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
                  <th style={{ padding: "16px" }}>NGƯỜI NHẬN</th>
                  <th style={{ padding: "16px" }}>TIÊU ĐỀ EMAIL</th>
                  <th style={{ padding: "16px" }}>THỜI GIAN GỬI</th>
                  <th style={{ padding: "16px", textAlign: "center" }}>XEM CHI TIẾT</th>
                </tr>
              </thead>
              <tbody>
                {filteredEmails.map((email: any) => (
                  <tr key={email.id} style={{ borderBottom: "1px solid #F1F5F9", fontSize: "14px", color: "#334155" }} className="table-row">
                    <td style={{ padding: "16px", fontWeight: 600 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <Mail size={16} style={{ color: "#64748B" }} />
                        <span>{email.to}</span>
                      </div>
                    </td>
                    <td style={{ padding: "16px", fontWeight: 500 }}>{email.subject}</td>
                    <td style={{ padding: "16px", color: "#64748B" }}>
                      {new Date(email.sentAt).toLocaleString("vi-VN")}
                    </td>
                    <td style={{ padding: "16px", textAlign: "center" }}>
                      <button
                        onClick={() => setSelectedEmail(email)}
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
                          gap: "4px"
                        }}
                      >
                        <Eye size={14} /> Preview
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredEmails.length === 0 && (
                  <tr>
                    <td colSpan={4} style={{ textAlign: "center", padding: "32px", color: "#94A3B8" }}>
                      Không có thư thông báo nào được ghi nhận.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* HTML Email Preview Modal */}
      {selectedEmail && (
        <div style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: "rgba(15, 23, 42, 0.6)",
          backdropFilter: "blur(4px)",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          zIndex: 1000,
        }}>
          <div style={{
            background: "white",
            borderRadius: "16px",
            width: "90%",
            maxWidth: "650px",
            maxHeight: "85vh",
            boxShadow: "var(--shadow-xl)",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
            animation: "fadeIn 0.2s ease"
          }}>
            {/* Modal Header */}
            <div style={{
              background: "#F8FAFC",
              padding: "16px 24px",
              borderBottom: "1px solid #E2E8F0",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center"
            }}>
              <div>
                <h3 style={{ margin: 0, fontSize: "16px", fontWeight: 700, color: "#1E293B" }}>
                  Xem thử thư HTML gửi đi
                </h3>
                <p style={{ margin: "4px 0 0 0", fontSize: "12px", color: "#64748B" }}>
                  Gửi đến: <strong>{selectedEmail.to}</strong> lúc {new Date(selectedEmail.sentAt).toLocaleString("vi-VN")}
                </p>
              </div>
              <button
                onClick={() => setSelectedEmail(null)}
                className="cursor-pointer"
                style={{ background: "none", border: "none", fontSize: "24px", color: "#94A3B8", padding: 0 }}
              >
                &times;
              </button>
            </div>

            {/* Modal Content - Render HTML template */}
            <div style={{
              flex: 1,
              overflowY: "auto",
              padding: "24px",
              background: "#F1F5F9"
            }}>
              <div style={{
                background: "white",
                padding: "8px",
                borderRadius: "8px",
                boxShadow: "var(--shadow-sm)",
                border: "1px solid #E2E8F0"
              }}>
                <div style={{
                  borderBottom: "1px solid #F1F5F9",
                  paddingBottom: "8px",
                  marginBottom: "16px",
                  fontSize: "13px",
                  color: "#64748B"
                }}>
                  <strong>Tiêu đề:</strong> {selectedEmail.subject}
                </div>
                
                {/* Embed HTML body dangerously */}
                <div dangerouslySetInnerHTML={{ __html: selectedEmail.body }} />
              </div>
            </div>

            {/* Modal Footer */}
            <div style={{
              padding: "16px 24px",
              background: "#F8FAFC",
              borderTop: "1px solid #E2E8F0",
              textAlign: "right"
            }}>
              <button
                onClick={() => setSelectedEmail(null)}
                className="cursor-pointer"
                style={{
                  padding: "8px 16px",
                  borderRadius: "8px",
                  border: "1px solid #E2E8F0",
                  background: "white",
                  color: "#475569",
                  fontWeight: "600",
                  fontSize: "14px"
                }}
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx global>{`
        .table-row:hover {
          background-color: #F8FAFC;
        }
      `}</style>
    </div>
  );
}
