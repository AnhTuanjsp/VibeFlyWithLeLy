"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Key, Phone, Info } from "lucide-react";

/* Stitch Screen ID: b78f6e7d78f44befa4f60afb17c818c6 */

export default function TicketLookupPage() {
  const router = useRouter();
  const [pnr, setPnr] = useState("");
  const [contact, setContact] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanPnr = pnr.trim().toUpperCase();
    const cleanContact = contact.trim();

    if (!cleanPnr || !cleanContact) {
      setError("Vui lòng điền đầy đủ Mã đặt vé (PNR) và thông tin liên lạc.");
      return;
    }

    if (cleanPnr.length < 5 || cleanPnr.length > 8) {
      setError("Mã đặt vé (PNR) không hợp lệ (thường gồm 6 ký tự).");
      return;
    }

    // Redirect to ticket-detail screen
    router.push(`/ticket-detail/${cleanPnr}?contact=${encodeURIComponent(cleanContact)}`);
  };

  return (
    <div className="container" style={{ maxWidth: "550px", padding: "var(--space-xl) 0 var(--space-3xl) 0" }}>
      <div className="card" style={{ background: "var(--color-white)", padding: "var(--space-xl)" }}>
        <div style={{ textAlign: "center", marginBottom: "var(--space-lg)" }}>
          <span style={{ fontSize: "36px" }}>🔍</span>
          <h1 style={{ fontSize: "24px", fontWeight: "900", color: "var(--color-primary)", marginTop: "var(--space-sm)" }}>
            Tra cứu thông tin vé
          </h1>
          <p style={{ fontSize: "14px", color: "var(--color-text-muted)", marginTop: "4px" }}>
            Nhập Mã đặt vé (PNR) và Số điện thoại/Email để kiểm tra hành trình bay của bạn.
          </p>
        </div>

        {error && (
          <div style={{
            background: "rgba(239, 68, 68, 0.08)",
            color: "var(--color-error)",
            padding: "12px 16px",
            borderRadius: "var(--radius-md)",
            border: "1px solid rgba(239, 68, 68, 0.2)",
            fontSize: "14px",
            fontWeight: 500,
            display: "flex",
            alignItems: "center",
            gap: "8px",
            marginBottom: "var(--space-md)"
          }}>
            <Info size={16} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleLookup} style={{ display: "flex", flexDirection: "column", gap: "var(--space-md)" }}>
          {/* PNR Code */}
          <div className="form-group">
            <label className="form-label">Mã đặt vé (PNR)</label>
            <div style={{ position: "relative" }}>
              <input
                type="text"
                className="input"
                placeholder="Ví dụ: LY8899"
                value={pnr}
                onChange={(e) => setPnr(e.target.value.toUpperCase())}
                style={{ paddingLeft: "42px", letterSpacing: "1px", fontWeight: 700 }}
              />
              <Key size={16} style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", color: "var(--color-text-muted)" }} />
            </div>
          </div>

          {/* Email or Phone */}
          <div className="form-group">
            <label className="form-label">Email hoặc Số điện thoại đặt vé</label>
            <div style={{ position: "relative" }}>
              <input
                type="text"
                className="input"
                placeholder="Ví dụ: hotro@gmail.com hoặc 0987654321"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                style={{ paddingLeft: "42px" }}
              />
              <Phone size={16} style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", color: "var(--color-text-muted)" }} />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary cursor-pointer"
            style={{ width: "100%", padding: "14px 0", fontSize: "16px", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", marginTop: "var(--space-sm)" }}
          >
            <Search size={18} /> Tìm kiếm hành trình
          </button>
        </form>
      </div>

      <div className="card" style={{ marginTop: "var(--space-lg)", background: "rgba(30, 58, 138, 0.05)", border: "1px dashed var(--color-primary)" }}>
        <h4 style={{ fontSize: "14px", fontWeight: "700", color: "var(--color-primary)", marginBottom: "4px" }}>💡 Hướng dẫn nhanh</h4>
        <p style={{ fontSize: "12px", color: "var(--color-text-muted)", lineHeight: "1.5" }}>
          Mã đặt vé (PNR) gồm 6 ký tự chữ và số (ví dụ: `LY8899`), được hiển thị ở màn hình xác nhận đặt vé thành công và gửi vào email đăng ký của bạn ngay khi giao dịch được tạo.
        </p>
      </div>
    </div>
  );
}
