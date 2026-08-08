import type { Metadata } from "next";
import "./globals.css";

/* Stitch Project ID: 6139132077804554844 */

export const metadata: Metadata = {
  title: "Bay Cùng Lê Ly | Đặt Vé Máy Bay Trực Tuyến Nhanh Chóng",
  description: "Nền tảng tìm kiếm, so sánh và đặt vé máy bay trực tuyến giá tốt nhất tại Việt Nam. Không cần tài khoản, xuất vé tức thì với mã PNR tiện lợi.",
  keywords: "đặt vé máy bay, vé máy bay giá rẻ, tìm chuyến bay, tra cứu vé máy bay, pnr, bay cùng lê ly",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body className="min-h-screen flex flex-col">
        {/* Navigation Bar */}
        <header style={{
          background: 'var(--color-primary)',
          color: 'var(--color-white)',
          padding: 'var(--space-md) 0',
          position: 'sticky',
          top: 0,
          zIndex: 100,
          boxShadow: 'var(--shadow-md)'
        }}>
          <div className="container" style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <a href="/" style={{
              fontSize: '24px',
              fontWeight: '800',
              letterSpacing: '-0.03em',
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-sm)',
              color: 'var(--color-white)',
              cursor: 'pointer'
            }}>
              <span>✈️</span> Bay Cùng Lê Ly
            </a>
            
            <nav style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-lg)'
            }}>
              <a href="/" className="cursor-pointer" style={{ fontWeight: 500, opacity: 0.9 }}>Tìm chuyến bay</a>
              <a href="/ticket-lookup" className="cursor-pointer" style={{ fontWeight: 500, opacity: 0.9 }}>Tra cứu vé</a>
              <div style={{
                background: 'var(--color-cta)',
                padding: '6px 16px',
                borderRadius: 'var(--radius-full)',
                fontWeight: '700',
                fontSize: '14px',
                boxShadow: 'var(--shadow-sm)'
              }}>
                Hotline: 1900 1234
              </div>
            </nav>
          </div>
        </header>

        {/* Main Content */}
        <main style={{ flex: 1, padding: 'var(--space-xl) 0' }}>
          {children}
        </main>

        {/* Footer */}
        <footer style={{
          background: 'var(--color-text-dark)',
          color: 'var(--color-white)',
          padding: 'var(--space-2xl) 0',
          borderTop: '1px solid var(--color-border)',
          fontSize: '14px'
        }}>
          <div className="container" style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: 'var(--space-xl)'
          }}>
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: '800', marginBottom: 'var(--space-md)' }}>✈️ Bay Cùng Lê Ly</h3>
              <p style={{ color: '#94A3B8', lineHeight: '1.6' }}>
                Hệ thống đặt vé máy bay trực tuyến thông minh, nhanh chóng và tin cậy nhất dành cho người Việt.
              </p>
            </div>
            <div>
              <h4 style={{ fontWeight: '700', marginBottom: 'var(--space-md)', color: 'var(--color-cta)' }}>Chức năng chính</h4>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)', color: '#94A3B8' }}>
                <li><a href="/" className="cursor-pointer">Tìm kiếm chuyến bay</a></li>
                <li><a href="/ticket-lookup" className="cursor-pointer">Tra cứu thông tin vé</a></li>
                <li><a href="/support" className="cursor-pointer">FAQ & Trung tâm hỗ trợ</a></li>
              </ul>
            </div>
            <div>
              <h4 style={{ fontWeight: '700', marginBottom: 'var(--space-md)', color: 'var(--color-cta)' }}>Liên hệ</h4>
              <p style={{ color: '#94A3B8', marginBottom: 'var(--space-sm)' }}>📍 Tầng 10, Tòa nhà Lương Yên, Hai Bà Trưng, Hà Nội</p>
              <p style={{ color: '#94A3B8', marginBottom: 'var(--space-sm)' }}>📞 Điện thoại: 1900 1234 - 0987 654 321</p>
              <p style={{ color: '#94A3B8' }}>✉️ Email: hotro@baycunglely.vn</p>
            </div>
          </div>
          <div style={{
            textAlign: 'center',
            marginTop: 'var(--space-2xl)',
            paddingTop: 'var(--space-md)',
            borderTop: '1px solid #334155',
            color: '#64748B'
          }}>
            © {new Date().getFullYear()} Bay Cùng Lê Ly. Bảo lưu mọi quyền. Nền tảng phát triển cho MVP Phase 1.
          </div>
        </footer>
      </body>
    </html>
  );
}
