"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { User, LogOut, FileText, LifeBuoy, ShieldAlert, ChevronDown, Menu, X } from "lucide-react";

export default function ClientHeader() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Check auth details from localStorage
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        localStorage.removeItem("user");
        localStorage.removeItem("token");
      }
    }

    // Handle clicks outside of dropdown
    const handleOutsideClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);

    // Listen for custom login events to update navbar state
    const handleAuthChange = () => {
      const updatedUser = localStorage.getItem("user");
      setUser(updatedUser ? JSON.parse(updatedUser) : null);
    };
    window.addEventListener("auth-state-change", handleAuthChange);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      window.removeEventListener("auth-state-change", handleAuthChange);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    setShowDropdown(false);
    setShowMobileMenu(false);
    
    // Dispatch auth state change
    window.dispatchEvent(new Event("auth-state-change"));
    
    router.push("/");
  };

  return (
    <header style={{
      background: "var(--color-primary)",
      color: "var(--color-white)",
      padding: "var(--space-md) 0",
      position: "sticky",
      top: 0,
      zIndex: 100,
      boxShadow: "var(--shadow-md)"
    }}>
      <div className="container" style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center"
      }}>
        <a href="/" style={{
          fontSize: "24px",
          fontWeight: "800",
          letterSpacing: "-0.03em",
          display: "flex",
          alignItems: "center",
          gap: "var(--space-sm)",
          color: "var(--color-white)",
          cursor: "pointer",
          textDecoration: "none"
        }}>
          <span>✈️</span> Bay Cùng Lê Ly
        </a>
        
        {/* Desktop Navigation */}
        <nav style={{
          display: "none",
          alignItems: "center",
          gap: "var(--space-lg)"
        }} className="desktop-nav">
          <a href="/" style={{ fontWeight: 500, opacity: 0.9, color: "var(--color-white)", textDecoration: "none", transition: "opacity 0.2s" }} className="cursor-pointer hover-opacity">Tìm chuyến bay</a>
          <a href="/ticket-lookup" style={{ fontWeight: 500, opacity: 0.9, color: "var(--color-white)", textDecoration: "none", transition: "opacity 0.2s" }} className="cursor-pointer hover-opacity">Tra cứu vé</a>
          <a href="/support" style={{ fontWeight: 500, opacity: 0.9, color: "var(--color-white)", textDecoration: "none", transition: "opacity 0.2s" }} className="cursor-pointer hover-opacity">Hỗ trợ</a>
          
          {user ? (
            <div ref={dropdownRef} style={{ position: "relative" }}>
              <button 
                onClick={() => setShowDropdown(!showDropdown)}
                className="cursor-pointer"
                style={{
                  background: "rgba(255, 255, 255, 0.1)",
                  border: "1px solid rgba(255, 255, 255, 0.2)",
                  color: "white",
                  padding: "6px 16px",
                  borderRadius: "var(--radius-full)",
                  fontWeight: "600",
                  fontSize: "14px",
                  display: "flex",
                  alignItems: "center",
                  gap: "var(--space-xs)",
                  transition: "all 0.2s ease"
                }}
              >
                <User size={16} />
                <span>{user.name}</span>
                <ChevronDown size={14} style={{ transform: showDropdown ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.2s" }} />
              </button>
              
              {showDropdown && (
                <div style={{
                  position: "absolute",
                  right: 0,
                  top: "100%",
                  marginTop: "8px",
                  background: "white",
                  borderRadius: "8px",
                  boxShadow: "var(--shadow-lg)",
                  padding: "8px 0",
                  minWidth: "200px",
                  display: "flex",
                  flexDirection: "column",
                  zIndex: 101,
                  animation: "fadeIn 0.2s ease"
                }}>
                  <a href="/my-bookings" style={{
                    padding: "10px 16px",
                    color: "var(--color-primary)",
                    textDecoration: "none",
                    fontWeight: 500,
                    display: "flex",
                    alignItems: "center",
                    gap: "var(--space-sm)",
                    fontSize: "14px",
                    cursor: "pointer",
                    transition: "background 0.2s"
                  }} className="dropdown-item">
                    <FileText size={16} /> Quản lý vé
                  </a>
                  <a href="/support" style={{
                    padding: "10px 16px",
                    color: "var(--color-primary)",
                    textDecoration: "none",
                    fontWeight: 500,
                    display: "flex",
                    alignItems: "center",
                    gap: "var(--space-sm)",
                    fontSize: "14px",
                    cursor: "pointer",
                    transition: "background 0.2s"
                  }} className="dropdown-item">
                    <LifeBuoy size={16} /> Hỗ trợ khách hàng
                  </a>
                  {user.role === "ADMIN" && (
                    <a href="/admin/dashboard" style={{
                      padding: "10px 16px",
                      color: "var(--color-cta)",
                      textDecoration: "none",
                      fontWeight: 700,
                      display: "flex",
                      alignItems: "center",
                      gap: "var(--space-sm)",
                      fontSize: "14px",
                      cursor: "pointer",
                      borderTop: "1px solid #f1f5f9",
                      transition: "background 0.2s"
                    }} className="dropdown-item">
                      <ShieldAlert size={16} /> Admin Portal
                    </a>
                  )}
                  <button 
                    onClick={handleLogout}
                    className="cursor-pointer"
                    style={{
                      padding: "10px 16px",
                      color: "#EF4444",
                      background: "none",
                      border: "none",
                      textAlign: "left",
                      fontWeight: 600,
                      display: "flex",
                      alignItems: "center",
                      gap: "var(--space-sm)",
                      fontSize: "14px",
                      width: "100%",
                      borderTop: "1px solid #f1f5f9",
                      transition: "background 0.2s"
                    }}
                  >
                    <LogOut size={16} /> Đăng xuất
                  </button>
                </div>
              )}
            </div>
          ) : (
            <a 
              href="/login" 
              className="cursor-pointer"
              style={{
                background: "var(--color-cta)",
                color: "white",
                padding: "8px 20px",
                borderRadius: "var(--radius-full)",
                fontWeight: "700",
                fontSize: "14px",
                textDecoration: "none",
                boxShadow: "var(--shadow-sm)",
                transition: "all 0.2s ease"
              }}
            >
              Đăng nhập
            </a>
          )}
        </nav>

        {/* Mobile Toggle */}
        <button 
          onClick={() => setShowMobileMenu(!showMobileMenu)}
          className="cursor-pointer mobile-toggle"
          style={{
            background: "none",
            border: "none",
            color: "white",
            display: "block"
          }}
        >
          {showMobileMenu ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu */}
      {showMobileMenu && (
        <div style={{
          background: "var(--color-primary)",
          borderTop: "1px solid rgba(255, 255, 255, 0.1)",
          padding: "var(--space-md) var(--space-lg)",
          display: "flex",
          flexDirection: "column",
          gap: "var(--space-md)",
          zIndex: 99,
          position: "absolute",
          top: "100%",
          left: 0,
          right: 0,
          boxShadow: "var(--shadow-lg)",
          animation: "slideDown 0.2s ease"
        }} className="mobile-menu">
          <a href="/" onClick={() => setShowMobileMenu(false)} style={{ color: "white", textDecoration: "none", fontWeight: 500 }} className="cursor-pointer">Tìm chuyến bay</a>
          <a href="/ticket-lookup" onClick={() => setShowMobileMenu(false)} style={{ color: "white", textDecoration: "none", fontWeight: 500 }} className="cursor-pointer">Tra cứu vé</a>
          <a href="/support" onClick={() => setShowMobileMenu(false)} style={{ color: "white", textDecoration: "none", fontWeight: 500 }} className="cursor-pointer">Hỗ trợ</a>
          
          {user ? (
            <>
              <a href="/my-bookings" onClick={() => setShowMobileMenu(false)} style={{ color: "white", textDecoration: "none", fontWeight: 500, display: "flex", alignItems: "center", gap: "8px" }} className="cursor-pointer">
                <FileText size={18} /> Quản lý vé
              </a>
              {user.role === "ADMIN" && (
                <a href="/admin/dashboard" onClick={() => setShowMobileMenu(false)} style={{ color: "var(--color-cta)", textDecoration: "none", fontWeight: 700, display: "flex", alignItems: "center", gap: "8px" }} className="cursor-pointer">
                  <ShieldAlert size={18} /> Admin Portal
                </a>
              )}
              <button 
                onClick={handleLogout}
                className="cursor-pointer"
                style={{
                  color: "#FECACA",
                  background: "none",
                  border: "none",
                  textAlign: "left",
                  fontWeight: 600,
                  fontSize: "16px",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: 0
                }}
              >
                <LogOut size={18} /> Đăng xuất
              </button>
            </>
          ) : (
            <a 
              href="/login"
              onClick={() => setShowMobileMenu(false)}
              className="cursor-pointer"
              style={{
                background: "var(--color-cta)",
                color: "white",
                padding: "10px",
                borderRadius: "8px",
                fontWeight: "700",
                textAlign: "center",
                textDecoration: "none"
              }}
            >
              Đăng nhập
            </a>
          )}
        </div>
      )}

      {/* Global CSS Inject to support CSS targets */}
      <style jsx global>{`
        @media (min-width: 768px) {
          .desktop-nav {
            display: flex !important;
          }
          .mobile-toggle {
            display: none !important;
          }
          .mobile-menu {
            display: none !important;
          }
        }
        .dropdown-item:hover {
          background-color: #f8fafc !important;
        }
        .hover-opacity:hover {
          opacity: 1 !important;
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-5px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </header>
  );
}
