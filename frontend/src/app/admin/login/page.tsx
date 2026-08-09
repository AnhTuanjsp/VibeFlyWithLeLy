"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Shield, Lock, Mail, AlertCircle, Loader2 } from "lucide-react";

export default function AdminLogin() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const userStr = localStorage.getItem("user");
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        if (user.role === "ADMIN") {
          router.push("/admin/dashboard");
        }
      } catch (e) {
        localStorage.removeItem("user");
        localStorage.removeItem("token");
      }
    }
  }, [router]);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("http://localhost:3001/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Tên đăng nhập hoặc mật khẩu quản trị không đúng");
      }

      if (data.user.role !== "ADMIN") {
        throw new Error("Tài khoản của bạn không có quyền truy cập trang quản trị!");
      }

      // Save credentials
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      // Dispatch auth change
      window.dispatchEvent(new Event("auth-state-change"));

      router.push("/admin/dashboard");
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      maxWidth: "450px",
      margin: "60px auto",
      padding: "var(--space-xl)",
      background: "#1E293B", // Dark theme for Admin login
      color: "white",
      borderRadius: "16px",
      boxShadow: "var(--shadow-xl)",
      border: "1px solid #334155"
    }}>
      <div style={{ textAlign: "center", marginBottom: "var(--space-xl)" }}>
        <div style={{
          width: "60px",
          height: "60px",
          borderRadius: "50%",
          background: "var(--color-cta)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          margin: "0 auto var(--space-xs) auto"
        }}>
          <Shield size={32} style={{ color: "white" }} />
        </div>
        <h1 style={{
          fontSize: "24px",
          fontWeight: "800",
          letterSpacing: "-0.02em",
          margin: "8px 0 4px 0",
          color: "white"
        }}>
          HỆ THỐNG QUẢN TRỊ
        </h1>
        <p style={{ color: "#94A3B8", margin: 0, fontSize: "14px" }}>Đăng nhập tài khoản điều hành Bay Cùng Lê Ly</p>
      </div>

      {error && (
        <div style={{
          background: "#450A0A",
          border: "1px solid #7F1D1D",
          color: "#FCA5A5",
          padding: "var(--space-md)",
          borderRadius: "8px",
          display: "flex",
          alignItems: "center",
          gap: "var(--space-sm)",
          marginBottom: "var(--space-md)",
          fontSize: "14px"
        }}>
          <AlertCircle size={18} style={{ flexShrink: 0 }} />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleAdminLogin} style={{ display: "flex", flexDirection: "column", gap: "var(--space-md)" }}>
        <div>
          <label htmlFor="admin-email" style={{ display: "block", fontSize: "13px", fontWeight: "600", marginBottom: "6px", color: "#94A3B8" }}>Email quản trị</label>
          <div style={{ position: "relative" }}>
            <Mail size={18} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "#64748B" }} />
            <input
              id="admin-email"
              type="email"
              placeholder="admin@baycunglely.vn"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input"
              style={{
                width: "100%",
                paddingLeft: "40px",
                boxSizing: "border-box",
                background: "#0F172A",
                border: "1px solid #334155",
                color: "white"
              }}
            />
          </div>
        </div>

        <div>
          <label htmlFor="admin-password" style={{ display: "block", fontSize: "13px", fontWeight: "600", marginBottom: "6px", color: "#94A3B8" }}>Mật khẩu</label>
          <div style={{ position: "relative" }}>
            <Lock size={18} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "#64748B" }} />
            <input
              id="admin-password"
              type="password"
              placeholder="••••••••"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input"
              style={{
                width: "100%",
                paddingLeft: "40px",
                boxSizing: "border-box",
                background: "#0F172A",
                border: "1px solid #334155",
                color: "white"
              }}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn btn-primary cursor-pointer"
          style={{
            width: "100%",
            marginTop: "var(--space-sm)",
            border: "none",
            background: "var(--color-cta)"
          }}
        >
          {loading ? <Loader2 size={18} className="animate-spin" /> : "Vào Hệ Thống"}
        </button>
      </form>
    </div>
  );
}
