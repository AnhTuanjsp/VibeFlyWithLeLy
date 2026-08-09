"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { 
  LayoutDashboard, 
  Ticket, 
  Plane, 
  Mail, 
  MessageSquare, 
  ArrowLeft, 
  LogOut, 
  ShieldAlert,
  Loader2
} from "lucide-react";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [authorized, setAuthorized] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (pathname === "/admin/login") {
      setLoading(false);
      return;
    }

    // Check role is ADMIN
    const token = localStorage.getItem("token");
    const userStr = localStorage.getItem("user");

    if (!token || !userStr) {
      router.push("/admin/login");
      return;
    }

    try {
      const user = JSON.parse(userStr);
      if (user.role !== "ADMIN") {
        router.push("/login");
        return;
      }
      setAuthorized(true);
    } catch (e) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      router.push("/admin/login");
    } finally {
      setLoading(false);
    }
  }, [router, pathname]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.dispatchEvent(new Event("auth-state-change"));
    router.push("/admin/login");
  };

  const navItems = [
    { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/bookings", label: "Quản lý Đặt Vé", icon: Ticket },
    { href: "/admin/flights", label: "Quản lý Lịch Bay", icon: Plane },
    { href: "/admin/emails", label: "Nhật ký Email", icon: Mail },
    { href: "/admin/tickets", label: "Hỗ trợ Khách hàng", icon: MessageSquare },
  ];

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh" }}>
        <Loader2 size={36} className="animate-spin" style={{ color: "var(--color-primary)" }} />
      </div>
    );
  }

  // If on admin login page, don't show sidebar layout
  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  if (!authorized) {
    return null;
  }

  return (
    <div style={{ display: "flex", minHeight: "calc(100vh - 150px)", background: "#f8fafc" }}>
      {/* Sidebar Navigation */}
      <aside style={{
        width: "260px",
        background: "#0F172A", // Dark theme slate-900
        color: "#94A3B8",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        borderRight: "1px solid #1E293B",
        padding: "var(--space-md) 0"
      }}>
        <div>
          {/* Admin Header Title */}
          <div style={{
            padding: "0 var(--space-md) var(--space-md) var(--space-md)",
            borderBottom: "1px solid #1E293B",
            marginBottom: "var(--space-md)",
            display: "flex",
            alignItems: "center",
            gap: "10px"
          }}>
            <ShieldAlert style={{ color: "var(--color-cta)" }} size={24} />
            <div>
              <div style={{ color: "white", fontWeight: "800", fontSize: "15px" }}>BAY CÙNG LÊ LY</div>
              <div style={{ fontSize: "11px", color: "#64748B", fontWeight: "600" }}>Hệ thống Quản trị v1.0</div>
            </div>
          </div>

          {/* Links list */}
          <nav style={{ display: "flex", flexDirection: "column", gap: "4px", padding: "0 8px" }}>
            {navItems.map(item => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  className="cursor-pointer"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    padding: "12px 16px",
                    borderRadius: "8px",
                    color: isActive ? "white" : "#94A3B8",
                    background: isActive ? "#1E293B" : "transparent",
                    textDecoration: "none",
                    fontWeight: isActive ? "700" : "500",
                    fontSize: "14px",
                    transition: "all 0.2s"
                  }}
                  onMouseEnter={(e) => {
                    if (!isActive) e.currentTarget.style.background = "#1e293b50";
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) e.currentTarget.style.background = "transparent";
                  }}
                >
                  <Icon size={18} style={{ color: isActive ? "var(--color-cta)" : "#64748B" }} />
                  <span>{item.label}</span>
                </a>
              );
            })}
          </nav>
        </div>

        {/* Footer Sidebar Actions */}
        <div style={{ padding: "0 8px", display: "flex", flexDirection: "column", gap: "4px" }}>
          <a
            href="/"
            className="cursor-pointer"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              padding: "12px 16px",
              borderRadius: "8px",
              color: "#94A3B8",
              background: "transparent",
              textDecoration: "none",
              fontWeight: "500",
              fontSize: "14px",
              transition: "all 0.2s"
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = "#1e293b50"}
            onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
          >
            <ArrowLeft size={18} />
            <span>Xem Client View</span>
          </a>
          <button
            onClick={handleLogout}
            className="cursor-pointer"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              padding: "12px 16px",
              borderRadius: "8px",
              color: "#FCA5A5",
              background: "transparent",
              border: "none",
              textAlign: "left",
              fontWeight: "600",
              fontSize: "14px",
              width: "100%",
              transition: "all 0.2s"
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = "#450A0A50"}
            onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
          >
            <LogOut size={18} />
            <span>Đăng xuất Admin</span>
          </button>
        </div>
      </aside>

      {/* Admin Content Area */}
      <main style={{ flex: 1, padding: "var(--space-xl)", overflowY: "auto" }}>
        {children}
      </main>
    </div>
  );
}
