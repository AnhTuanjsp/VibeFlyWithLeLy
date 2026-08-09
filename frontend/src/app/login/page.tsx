"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Mail, Lock, AlertCircle, Loader2 } from "lucide-react";

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showGoogleModal, setShowGoogleModal] = useState(false);
  const [googleAuthLoading, setGoogleAuthLoading] = useState(false);

  useEffect(() => {
    // If already logged in, redirect to home
    const token = localStorage.getItem("token");
    if (token) {
      router.push("/");
    }
  }, [router]);

  const handleLogin = async (e: React.FormEvent) => {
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
        throw new Error(data.message || "Tên đăng nhập hoặc mật khẩu không đúng");
      }

      // Store in localStorage
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      // Trigger navigation updates
      window.dispatchEvent(new Event("auth-state-change"));
      
      // Redirect based on role
      if (data.user.role === "ADMIN") {
        router.push("/admin/dashboard");
      } else {
        router.push("/");
      }
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async (googleUser: { email: string; name: string }) => {
    setGoogleAuthLoading(true);
    setError("");

    try {
      const res = await fetch("http://localhost:3001/api/v1/auth/google-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(googleUser),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Đăng nhập Google thất bại");
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      window.dispatchEvent(new Event("auth-state-change"));
      
      setShowGoogleModal(false);
      router.push("/");
    } catch (e: any) {
      setError(e.message);
      setShowGoogleModal(false);
    } finally {
      setGoogleAuthLoading(false);
    }
  };

  return (
    <div style={{
      maxWidth: "450px",
      margin: "40px auto",
      padding: "var(--space-xl)",
      background: "white",
      borderRadius: "16px",
      boxShadow: "var(--shadow-xl)",
      border: "1px solid #e2e8f0"
    }}>
      <div style={{ textAlign: "center", marginBottom: "var(--space-xl)" }}>
        <span style={{ fontSize: "40px" }}>✈️</span>
        <h1 style={{
          fontSize: "28px",
          fontWeight: "800",
          color: "var(--color-primary)",
          letterSpacing: "-0.03em",
          marginTop: "var(--space-xs)",
          marginBottom: "var(--space-xs)"
        }}>
          Chào Mừng Trở Lại
        </h1>
        <p style={{ color: "#64748B", margin: 0 }}>Hãy đăng nhập để quản lý các chuyến bay của bạn</p>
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
          marginBottom: "var(--space-md)",
          fontSize: "14px"
        }}>
          <AlertCircle size={18} style={{ flexShrink: 0 }} />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: "var(--space-md)" }}>
        <div>
          <label htmlFor="email" style={{ display: "block", fontSize: "14px", fontWeight: "600", marginBottom: "6px", color: "var(--color-primary)" }}>Email</label>
          <div style={{ position: "relative" }}>
            <Mail size={18} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "#94A3B8" }} />
            <input
              id="email"
              type="email"
              placeholder="nhanvien@baycunglely.vn"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input"
              style={{
                width: "100%",
                paddingLeft: "40px",
                boxSizing: "border-box"
              }}
            />
          </div>
        </div>

        <div>
          <label htmlFor="password" style={{ display: "block", fontSize: "14px", fontWeight: "600", marginBottom: "6px", color: "var(--color-primary)" }}>Mật khẩu</label>
          <div style={{ position: "relative" }}>
            <Lock size={18} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "#94A3B8" }} />
            <input
              id="password"
              type="password"
              placeholder="••••••••"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input"
              style={{
                width: "100%",
                paddingLeft: "40px",
                boxSizing: "border-box"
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
            border: "none"
          }}
        >
          {loading ? <Loader2 size={18} className="animate-spin" /> : "Đăng Nhập"}
        </button>
      </form>

      <div style={{
        margin: "var(--space-lg) 0",
        display: "flex",
        alignItems: "center",
        color: "#94A3B8",
        fontSize: "12px"
      }}>
        <div style={{ flex: 1, height: "1px", background: "#E2E8F0" }}></div>
        <span style={{ padding: "0 10px" }}>HOẶC</span>
        <div style={{ flex: 1, height: "1px", background: "#E2E8F0" }}></div>
      </div>

      <button
        onClick={() => setShowGoogleModal(true)}
        className="cursor-pointer"
        style={{
          width: "100%",
          padding: "12px",
          borderRadius: "8px",
          border: "1px solid #CBD5E1",
          background: "white",
          color: "#334155",
          fontWeight: "600",
          fontSize: "14px",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: "10px",
          transition: "all 0.2s"
        }}
      >
        <svg width="18" height="18" viewBox="0 0 18 18">
          <path d="M17.64 9.2c0-.63-.06-1.25-.16-1.84H9v3.47h4.84c-.21 1.12-.84 2.07-1.79 2.7v2.24h2.9c1.69-1.55 2.69-3.85 2.69-6.57z" fill="#4285F4" />
          <path d="M9 18c2.43 0 4.47-.8 5.96-2.23l-2.91-2.24c-.8.54-1.84.87-3.05.87-2.35 0-4.33-1.59-5.04-3.73H.95v2.3C2.43 15.89 5.5 18 9 18z" fill="#34A853" />
          <path d="M3.96 10.67c-.18-.54-.28-1.12-.28-1.72 0-.6.1-1.18.28-1.72v-2.3H.95C.34 6.16 0 7.54 0 9s.34 2.84.95 4.17l3.01-2.34z" fill="#FBBC05" />
          <path d="M9 3.58c1.32 0 2.5.45 3.44 1.35L15 2.4C13.46.99 11.43 0 9 0 5.5 0 2.43 2.11.95 5.28l3.01 2.3c.71-2.14 2.69-3.73 5.04-3.73z" fill="#EA4335" fillRule="evenodd" />
        </svg>
        Đăng nhập bằng Google
      </button>

      <p style={{
        textAlign: "center",
        marginTop: "var(--space-lg)",
        marginBottom: 0,
        fontSize: "14px",
        color: "#64748B"
      }}>
        Chưa có tài khoản?{" "}
        <a href="/register" style={{ color: "var(--color-secondary)", fontWeight: "600", textDecoration: "none" }}>Đăng ký ngay</a>
      </p>

      {/* Google OAuth Modal Simulation */}
      {showGoogleModal && (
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
            padding: "var(--space-xl)",
            width: "90%",
            maxWidth: "400px",
            boxShadow: "var(--shadow-xl)",
            position: "relative"
          }}>
            <div style={{ textAlign: "center", marginBottom: "var(--space-md)" }}>
              <svg width="24" height="24" viewBox="0 0 18 18" style={{ marginBottom: "8px" }}>
                <path d="M17.64 9.2c0-.63-.06-1.25-.16-1.84H9v3.47h4.84c-.21 1.12-.84 2.07-1.79 2.7v2.24h2.9c1.69-1.55 2.69-3.85 2.69-6.57z" fill="#4285F4" />
                <path d="M9 18c2.43 0 4.47-.8 5.96-2.23l-2.91-2.24c-.8.54-1.84.87-3.05.87-2.35 0-4.33-1.59-5.04-3.73H.95v2.3C2.43 15.89 5.5 18 9 18z" fill="#34A853" />
                <path d="M3.96 10.67c-.18-.54-.28-1.12-.28-1.72 0-.6.1-1.18.28-1.72v-2.3H.95C.34 6.16 0 7.54 0 9s.34 2.84.95 4.17l3.01-2.34z" fill="#FBBC05" />
                <path d="M9 3.58c1.32 0 2.5.45 3.44 1.35L15 2.4C13.46.99 11.43 0 9 0 5.5 0 2.43 2.11.95 5.28l3.01 2.3c.71-2.14 2.69-3.73 5.04-3.73z" fill="#EA4335" fillRule="evenodd" />
              </svg>
              <h3 style={{ margin: 0, fontSize: "18px", fontWeight: "700", color: "#1E293B" }}>Sign in with Google</h3>
              <p style={{ margin: "4px 0 0 0", fontSize: "13px", color: "#64748B" }}>để tiếp tục đến <strong>Bay Cùng Lê Ly</strong></p>
            </div>

            {googleAuthLoading ? (
              <div style={{
                padding: "40px 0",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "16px"
              }}>
                <Loader2 size={36} className="animate-spin" style={{ color: "#4285F4" }} />
                <span style={{ fontSize: "14px", color: "#64748B", fontWeight: 500 }}>Đang xác thực tài khoản Google...</span>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "var(--space-md)" }}>
                <p style={{ margin: "0 0 4px 0", fontSize: "12px", fontWeight: 700, color: "#94A3B8", textTransform: "uppercase" }}>Chọn tài khoản Google giả lập:</p>
                
                {[
                  { name: "Tuấn Nguyễn", email: "tuan.nguyen@gmail.com" },
                  { name: "Lê Ly", email: "lely.flight@gmail.com" },
                  { name: "Đại Lý Hỗ Trợ", email: "support.agent@baycunglely.vn" }
                ].map((gUser, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleGoogleLogin(gUser)}
                    className="cursor-pointer"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "12px",
                      padding: "12px",
                      borderRadius: "8px",
                      border: "1px solid #E2E8F0",
                      background: "white",
                      textAlign: "left",
                      transition: "background 0.2s"
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = "#F8FAFC"}
                    onMouseLeave={(e) => e.currentTarget.style.background = "white"}
                  >
                    <div style={{
                      width: "36px",
                      height: "36px",
                      borderRadius: "50%",
                      background: idx % 2 === 0 ? "#1E3A8A" : "#F97316",
                      color: "white",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontWeight: 700,
                      fontSize: "14px"
                    }}>
                      {gUser.name.charAt(0)}
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: "14px", color: "#1E293B" }}>{gUser.name}</div>
                      <div style={{ fontSize: "12px", color: "#64748B" }}>{gUser.email}</div>
                    </div>
                  </button>
                ))}

                <button
                  onClick={() => setShowGoogleModal(false)}
                  className="cursor-pointer"
                  style={{
                    marginTop: "var(--space-md)",
                    padding: "10px",
                    borderRadius: "8px",
                    border: "none",
                    background: "#F1F5F9",
                    color: "#475569",
                    fontWeight: "600",
                    fontSize: "14px"
                  }}
                >
                  Hủy bỏ
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
