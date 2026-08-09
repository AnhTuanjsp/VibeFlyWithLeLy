"use client";

import { useState, useRef, useEffect } from "react";
import { MessageSquare, Search, Send, User, ChevronDown, CheckCircle, Mail, Phone, LifeBuoy, AlertCircle, Loader2 } from "lucide-react";

// FAQ Data
const FAQS = [
  {
    category: "bookings",
    question: "Làm thế nào để đặt vé máy bay mà không cần tạo tài khoản?",
    answer: "Bay Cùng Lê Ly cho phép bạn tìm kiếm và đặt vé trực tiếp mà không cần đăng ký tài khoản. Bạn chỉ cần chọn hành trình, nhập thông tin liên hệ và hành khách, sau đó tiến hành thanh toán. Mã đặt chỗ (PNR) sẽ hiển thị ở cuối quy trình và gửi qua email của bạn để tra cứu."
  },
  {
    category: "bookings",
    question: "Tôi có thể đổi hoặc sửa thông tin hành khách sau khi đặt vé không?",
    answer: "Theo quy định hàng không, tên hành khách viết hoa không dấu phải khớp chính xác với giấy tờ tùy thân. Nếu phát hiện sai sót, vui lòng liên hệ Hotline 1900 1234 càng sớm càng tốt để được hỗ trợ điều chỉnh trước giờ bay."
  },
  {
    category: "payments",
    question: "Phương thức thanh toán bằng QR Code hoạt động như thế nào?",
    answer: "Sau khi bấm đặt vé, hệ thống hiển thị mã QR thanh toán ngân hàng. Quý khách dùng ứng dụng Mobile Banking quét mã QR để chuyển khoản với nội dung là Mã PNR. Giao dịch sẽ được kiểm duyệt tự động trong vài phút."
  },
  {
    category: "baggage",
    question: "Quy định về hành lý xách tay và hành lý ký gửi thế nào?",
    answer: "Mỗi hãng có quy định khác nhau. Thông thường, Vietnam Airlines miễn phí 10-12kg xách tay và 23kg ký gửi. Vietjet Air miễn phí 7kg xách tay (hành lý ký gửi phải mua thêm chặng). Chi tiết cụ thể được hiển thị rõ ràng tại trang xem Chi Tiết Chuyến Bay."
  },
  {
    category: "refunds",
    question: "Làm sao để hủy vé hoặc yêu cầu hoàn tiền?",
    answer: "Để hủy vé, bạn hãy truy cập mục 'Tra cứu vé', nhập mã PNR + SĐT. Nếu vé chưa được thanh toán (PENDING), bạn có thể tự hủy. Nếu vé đã xác nhận (CONFIRMED), vui lòng gọi 1900 1234 để nhân viên tư vấn hỗ trợ kiểm tra điều kiện hoàn của từng hãng."
  }
];

const BOT_RESPONSES: Record<string, string> = {
  "hello": "Xin chào! Mình là trợ lý ảo Lê Ly. Mình có thể giúp gì cho bạn hôm nay?",
  "hi": "Xin chào! Mình là trợ lý ảo Lê Ly. Mình có thể giúp gì cho bạn hôm nay?",
  "vé": "Để tra cứu thông tin vé, bạn có thể vào trang 'Tra cứu vé' ở menu trên, nhập mã đặt chỗ (PNR) và số điện thoại liên hệ nhé.",
  "pnr": "Mã đặt chỗ PNR gồm 6 ký tự viết hoa (Ví dụ: LY8899). Bạn có thể tìm thấy mã này trong email xác nhận đặt chỗ.",
  "thanh toán": "Chúng tôi hỗ trợ chuyển khoản ngân hàng qua mã QR. Sau khi thanh toán, hệ thống sẽ tự động duyệt vé sau 3-5 phút.",
  "hủy": "Vé ở trạng thái Chờ thanh toán có thể tự hủy tại trang chi tiết vé. Vé đã xuất (CONFIRMED) vui lòng gọi Hotline 1900 1234 để làm thủ tục hoàn/hủy theo quy định hãng.",
  "nhân viên": "Để kết nối trực tiếp với nhân viên hỗ trợ, bạn vui lòng để lại thông tin trong biểu mẫu gửi yêu cầu hỗ trợ bên cạnh, hoặc gọi trực tiếp Hotline 1900 1234 nhé!",
  "hotline": "Hotline hỗ trợ 24/7 của chúng tôi là: 1900 1234. Cước phí cuộc gọi là 1.000đ/phút."
};

export default function Support() {
  // FAQ state
  const [faqCategory, setFaqCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  // Ticket Form state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [ticketSubmitLoading, setTicketSubmitLoading] = useState(false);
  const [ticketSuccessId, setTicketSuccessId] = useState("");
  const [ticketError, setTicketError] = useState("");

  // Chat Widget state
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<any[]>([
    { sender: "bot", text: "Xin chào! Tôi là Trợ lý ảo Lê Ly. Tôi có thể giúp gì cho bạn? (Nhập 'nhân viên' để liên hệ tổng đài viên)." }
  ]);
  const [chatInput, setChatInput] = useState("");
  const chatBottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chatBottomRef.current) {
      chatBottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [chatMessages, chatOpen]);

  const handleTicketSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTicketError("");
    setTicketSubmitLoading(true);

    try {
      const token = localStorage.getItem("token");
      const headers: any = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch("http://localhost:3001/api/v1/support/tickets", {
        method: "POST",
        headers,
        body: JSON.stringify({ name, email, phone, subject, message }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Gửi yêu cầu hỗ trợ thất bại");

      setTicketSuccessId(data.id);
      setName("");
      setEmail("");
      setPhone("");
      setSubject("");
      setMessage("");
    } catch (e: any) {
      setTicketError(e.message);
    } finally {
      setTicketSubmitLoading(false);
    }
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userText = chatInput.trim();
    const newMessages = [...chatMessages, { sender: "user", text: userText }];
    setChatMessages(newMessages);
    setChatInput("");

    // Simulate bot thinking and reply
    setTimeout(() => {
      const lowerText = userText.toLowerCase();
      let botReply = "Xin lỗi, câu hỏi này nằm ngoài phạm vi hỗ trợ tự động của tôi. Quý khách vui lòng gọi Hotline 1900 1234 hoặc gửi ticket hỗ trợ để gặp trực tiếp nhân viên.";
      
      // Smart check keyword
      for (const key in BOT_RESPONSES) {
        if (lowerText.includes(key)) {
          botReply = BOT_RESPONSES[key];
          break;
        }
      }

      setChatMessages(prev => [...prev, { sender: "bot", text: botReply }]);
    }, 800);
  };

  // Filter FAQs
  const filteredFaqs = FAQS.filter(faq => {
    const matchesCategory = faqCategory === "all" || faq.category === faqCategory;
    const matchesSearch = faq.question.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="container" style={{ margin: "20px auto", maxWidth: "1200px" }}>
      <div style={{ textAlign: "center", marginBottom: "var(--space-2xl)" }}>
        <h1 style={{
          fontSize: "42px",
          fontWeight: "900",
          color: "var(--color-primary)",
          letterSpacing: "-0.04em",
          marginBottom: "var(--space-xs)"
        }}>
          Trung Tâm Trợ Giúp & Hỗ Trợ
        </h1>
        <p style={{ color: "#64748B", margin: 0, fontSize: "16px" }}>Giải đáp thắc mắc của bạn 24/7 và kết nối ngay với bộ phận CSKH</p>
      </div>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
        gap: "var(--space-2xl)",
        alignItems: "start"
      }}>
        {/* FAQ Section */}
        <div>
          <h2 style={{
            fontSize: "24px",
            fontWeight: "800",
            color: "var(--color-primary)",
            marginBottom: "var(--space-md)",
            display: "flex",
            alignItems: "center",
            gap: "10px"
          }}>
            <LifeBuoy size={24} style={{ color: "var(--color-cta)" }} /> Câu Hỏi Thường Gặp
          </h2>

          <div style={{ position: "relative", marginBottom: "var(--space-md)" }}>
            <Search size={18} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "#94A3B8" }} />
            <input
              type="text"
              placeholder="Tìm kiếm câu hỏi..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input"
              style={{
                width: "100%",
                paddingLeft: "40px",
                boxSizing: "border-box"
              }}
            />
          </div>

          <div style={{
            display: "flex",
            gap: "8px",
            flexWrap: "wrap",
            marginBottom: "var(--space-md)"
          }}>
            {[
              { id: "all", label: "Tất cả" },
              { id: "bookings", label: "Đặt vé" },
              { id: "payments", label: "Thanh toán" },
              { id: "baggage", label: "Hành lý" },
              { id: "refunds", label: "Hoàn/Hủy" }
            ].map(cat => (
              <button
                key={cat.id}
                onClick={() => setFaqCategory(cat.id)}
                className="cursor-pointer"
                style={{
                  padding: "6px 12px",
                  borderRadius: "20px",
                  fontSize: "13px",
                  fontWeight: "600",
                  border: faqCategory === cat.id ? "1px solid var(--color-primary)" : "1px solid #E2E8F0",
                  background: faqCategory === cat.id ? "var(--color-primary)" : "white",
                  color: faqCategory === cat.id ? "white" : "#475569",
                  transition: "all 0.15s"
                }}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {filteredFaqs.map((faq, idx) => (
              <div
                key={idx}
                style={{
                  border: "1px solid #E2E8F0",
                  borderRadius: "8px",
                  background: "white",
                  overflow: "hidden",
                  boxShadow: "var(--shadow-sm)"
                }}
              >
                <button
                  onClick={() => setExpandedFaq(expandedFaq === idx ? null : idx)}
                  className="cursor-pointer"
                  style={{
                    width: "100%",
                    padding: "16px",
                    background: "none",
                    border: "none",
                    textAlign: "left",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    fontWeight: "700",
                    color: "var(--color-primary)",
                    fontSize: "15px"
                  }}
                >
                  <span>{faq.question}</span>
                  <ChevronDown size={18} style={{ transform: expandedFaq === idx ? "rotate(180deg)" : "rotate(0)", transition: "transform 0.2s" }} />
                </button>
                {expandedFaq === idx && (
                  <div style={{
                    padding: "0 16px 16px 16px",
                    color: "#475569",
                    fontSize: "14px",
                    lineHeight: "1.6",
                    borderTop: "1px solid #F1F5F9"
                  }}>
                    {faq.answer}
                  </div>
                )}
              </div>
            ))}
            {filteredFaqs.length === 0 && (
              <p style={{ textAlign: "center", color: "#94A3B8", margin: "20px 0" }}>Không tìm thấy câu hỏi phù hợp.</p>
            )}
          </div>
        </div>

        {/* Support Ticket Form */}
        <div style={{
          background: "white",
          border: "1px solid #E2E8F0",
          borderRadius: "16px",
          padding: "var(--space-xl)",
          boxShadow: "var(--shadow-lg)"
        }}>
          <h2 style={{
            fontSize: "24px",
            fontWeight: "800",
            color: "var(--color-primary)",
            marginBottom: "var(--space-md)",
            display: "flex",
            alignItems: "center",
            gap: "10px"
          }}>
            <Mail size={24} style={{ color: "var(--color-cta)" }} /> Gửi Yêu Cầu Hỗ Trợ
          </h2>
          <p style={{ color: "#64748B", fontSize: "14px", marginTop: 0, marginBottom: "var(--space-lg)" }}>
            Nhập thông tin chi tiết, đội ngũ hỗ trợ viên sẽ liên hệ lại qua email hoặc số điện thoại của bạn trong vòng 30 phút.
          </p>

          {ticketSuccessId ? (
            <div style={{
              background: "#ECFDF5",
              border: "1px solid #A7F3D0",
              color: "#065F46",
              borderRadius: "12px",
              padding: "24px",
              textAlign: "center"
            }}>
              <CheckCircle size={40} style={{ color: "#10B981", marginBottom: "12px" }} />
              <h3 style={{ margin: "0 0 8px 0", fontSize: "18px", fontWeight: 700 }}>Gửi yêu cầu thành công!</h3>
              <p style={{ fontSize: "14px", margin: "0 0 16px 0", color: "#047857" }}>
                Mã số hỗ trợ của bạn là: <strong>{ticketSuccessId}</strong>. Bạn có thể sử dụng mã này để hỏi đáp với tư vấn viên.
              </p>
              <button
                onClick={() => setTicketSuccessId("")}
                className="cursor-pointer"
                style={{
                  background: "#10B981",
                  color: "white",
                  border: "none",
                  padding: "8px 16px",
                  borderRadius: "8px",
                  fontWeight: "600",
                  fontSize: "14px"
                }}
              >
                Gửi thêm yêu cầu
              </button>
            </div>
          ) : (
            <form onSubmit={handleTicketSubmit} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {ticketError && (
                <div style={{
                  background: "#FEF2F2",
                  border: "1px solid #FEE2E2",
                  color: "#EF4444",
                  padding: "10px",
                  borderRadius: "8px",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  fontSize: "13px"
                }}>
                  <AlertCircle size={16} />
                  <span>{ticketError}</span>
                </div>
              )}

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                <div>
                  <label style={{ display: "block", fontSize: "13px", fontWeight: "600", marginBottom: "4px", color: "var(--color-primary)" }}>Họ Tên</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Nguyễn Văn A"
                    className="input"
                    style={{ width: "100%", boxSizing: "border-box" }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "13px", fontWeight: "600", marginBottom: "4px", color: "var(--color-primary)" }}>Số Điện Thoại</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0901234567"
                    className="input"
                    style={{ width: "100%", boxSizing: "border-box" }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: "block", fontSize: "13px", fontWeight: "600", marginBottom: "4px", color: "var(--color-primary)" }}>Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tuan.nguyen@gmail.com"
                  className="input"
                  style={{ width: "100%", boxSizing: "border-box" }}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: "13px", fontWeight: "600", marginBottom: "4px", color: "var(--color-primary)" }}>Tiêu đề hỗ trợ</label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Hỗ trợ thanh toán QR Code lỗi / Hoàn vé..."
                  className="input"
                  style={{ width: "100%", boxSizing: "border-box" }}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: "13px", fontWeight: "600", marginBottom: "4px", color: "var(--color-primary)" }}>Nội dung chi tiết</label>
                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Vui lòng nhập rõ sự cố và cung cấp mã PNR (nếu có)..."
                  className="input"
                  style={{ width: "100%", boxSizing: "border-box", fontFamily: "inherit" }}
                />
              </div>

              <button
                type="submit"
                disabled={ticketSubmitLoading}
                className="btn btn-primary cursor-pointer"
                style={{
                  border: "none",
                  width: "100%",
                  marginTop: "6px"
                }}
              >
                {ticketSubmitLoading ? <Loader2 size={18} className="animate-spin" /> : "Gửi ticket hỗ trợ"}
              </button>
            </form>
          )}

          {/* Hotline info Banner */}
          <div style={{
            marginTop: "var(--space-lg)",
            padding: "var(--space-md)",
            background: "var(--color-background)",
            borderRadius: "8px",
            display: "flex",
            alignItems: "center",
            gap: "12px",
            border: "1px solid #BFDBFE"
          }}>
            <Phone style={{ color: "var(--color-primary)" }} size={24} />
            <div>
              <div style={{ fontSize: "12px", color: "#64748B" }}>TỔNG ĐÀI HỖ TRỢ KHÁCH HÀNG 24/7:</div>
              <div style={{ fontSize: "18px", fontWeight: "800", color: "var(--color-cta)" }}>1900 1234</div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Live Chat Widget */}
      <div style={{ position: "fixed", bottom: "30px", right: "30px", zIndex: 1000 }}>
        {/* Toggle Button */}
        {!chatOpen && (
          <button
            onClick={() => setChatOpen(true)}
            className="cursor-pointer"
            style={{
              width: "60px",
              height: "60px",
              borderRadius: "50%",
              background: "var(--color-primary)",
              color: "white",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 4px 12px rgba(30, 58, 138, 0.3)",
              border: "none",
              transition: "transform 0.2s"
            }}
            onMouseEnter={(e) => e.currentTarget.style.transform = "scale(1.05)"}
            onMouseLeave={(e) => e.currentTarget.style.transform = "scale(1)"}
          >
            <MessageSquare size={26} />
          </button>
        )}

        {/* Chat Drawer Window */}
        {chatOpen && (
          <div style={{
            width: "350px",
            height: "450px",
            background: "white",
            borderRadius: "16px",
            boxShadow: "var(--shadow-xl)",
            border: "1px solid #E2E8F0",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
            animation: "slideUpChat 0.2s ease"
          }}>
            {/* Header */}
            <div style={{
              background: "var(--color-primary)",
              color: "white",
              padding: "16px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center"
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#10B981" }}></div>
                <span style={{ fontWeight: 700, fontSize: "15px" }}>Trợ lý ảo Lê Ly</span>
              </div>
              <button
                onClick={() => setChatOpen(false)}
                className="cursor-pointer"
                style={{ background: "none", border: "none", color: "white", fontWeight: 700, fontSize: "16px" }}
              >
                &times;
              </button>
            </div>

            {/* Messages Area */}
            <div style={{ flex: 1, padding: "16px", overflowY: "auto", display: "flex", flexDirection: "column", gap: "12px", background: "#F8FAFC" }}>
              {chatMessages.map((msg, idx) => (
                <div
                  key={idx}
                  style={{
                    display: "flex",
                    justifyContent: msg.sender === "user" ? "flex-end" : "flex-start",
                    alignItems: "start",
                    gap: "8px"
                  }}
                >
                  {msg.sender === "bot" && (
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
                      L
                    </div>
                  )}
                  <div style={{
                    maxWidth: "75%",
                    padding: "10px 14px",
                    borderRadius: msg.sender === "user" ? "12px 12px 0 12px" : "12px 12px 12px 0",
                    background: msg.sender === "user" ? "var(--color-primary)" : "white",
                    color: msg.sender === "user" ? "white" : "#1E293B",
                    fontSize: "13px",
                    boxShadow: "var(--shadow-sm)",
                    lineHeight: "1.4",
                    border: msg.sender === "user" ? "none" : "1px solid #E2E8F0"
                  }}>
                    {msg.text}
                  </div>
                </div>
              ))}
              <div ref={chatBottomRef}></div>
            </div>

            {/* Input area */}
            <form onSubmit={handleSendMessage} style={{
              display: "flex",
              borderTop: "1px solid #E2E8F0",
              padding: "8px 12px",
              alignItems: "center",
              background: "white"
            }}>
              <input
                type="text"
                placeholder="Nhập tin nhắn..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                style={{
                  flex: 1,
                  border: "none",
                  outline: "none",
                  fontSize: "14px",
                  padding: "8px 0"
                }}
              />
              <button
                type="submit"
                className="cursor-pointer"
                style={{
                  background: "none",
                  border: "none",
                  color: "var(--color-primary)",
                  padding: "6px"
                }}
              >
                <Send size={18} />
              </button>
            </form>
          </div>
        )}
      </div>

      <style jsx global>{`
        @keyframes slideUpChat {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
