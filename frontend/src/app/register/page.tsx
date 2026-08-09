"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Mail, Lock, User as UserIcon, AlertCircle, Loader2 } from "lucide-react";

export default function Register() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // If already logged in, redirect to home
    const token = localStorage.getItem("token");
    if (token) {
      router.push("/");
    }
  }, [router]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Mật khẩu xác nhận không trùng khớp");
      return;
    }

    if (password.length < 6) {
      setError("Mật khẩu phải chứa ít nhất 6 ký tự");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("http://localhost:3001/api/v1/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, name, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Đăng ký thất bại. Email có thể đã được sử dụng.");
      }

      // Store auth details
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      // Trigger navigation updates
      window.dispatchEvent(new Event("auth-state-change"));
      
      router.push("/");
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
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
          Đăng Ký Tài Khoản
        </h1>
        <p style={{ color: "#64748B", margin: 0 }}>Cùng Lê Ly bắt đầu hành trình bay trọn vẹn</p>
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

      <form onSubmit={handleRegister} style={{ display: "flex", flexDirection: "column", gap: "var(--space-md)" }}>
        <div>
          <label htmlFor="name" style={{ display: "block", fontSize: "14px", fontWeight: "600", marginBottom: "6px", color: "var(--color-primary)" }}>Họ và Tên</label>
          <div style={{ position: "relative" }}>
            <UserIcon size={18} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "#94A3B8" }} />
            <input
              id="name"
              type="text"
              placeholder="Nguyễn Văn A"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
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
          <label htmlFor="email" style={{ display: "block", fontSize: "14px", fontWeight: "600", marginBottom: "6px", color: "var(--color-primary)" }}>Email</label>
          <div style={{ position: "relative" }}>
            <Mail size={18} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "#94A3B8" }} />
            <input
              id="email"
              type="email"
              placeholder="tuan.nguyen@gmail.com"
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
              placeholder="Tối thiểu 6 ký tự"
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

        <div>
          <label htmlFor="confirmPassword" style={{ display: "block", fontSize: "14px", fontWeight: "600", marginBottom: "6px", color: "var(--color-primary)" }}>Xác nhận mật khẩu</label>
          <div style={{ position: "relative" }}>
            <Lock size={18} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "#94A3B8" }} />
            <input
              id="confirmPassword"
              type="password"
              placeholder="Nhập lại mật khẩu"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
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
          {loading ? <Loader2 size={18} className="animate-spin" /> : "Đăng Ký Tài Khoản"}
        </button>
      </form>

      <p style={{
        textAlign: "center",
        marginTop: "var(--space-lg)",
        marginBottom: 0,
        fontSize: "14px",
        color: "#64748B"
      }}>
        Đã có tài khoản?{" "}
        <a href="/login" style={{ color: "var(--color-secondary)", fontWeight: "600", textDecoration: "none" }}>Đăng nhập</a>
      </p>
    </div>
  );
}
