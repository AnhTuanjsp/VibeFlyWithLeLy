"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { 
  Users, 
  Phone, 
  Mail, 
  ArrowRight, 
  Plane,
  AlertCircle,
  ChevronLeft,
  Info
} from "lucide-react";

/* Stitch Screen ID: e12f3b7d78f44befa4f60afb17c818c3 */

interface PassengerInput {
  title: string;
  fullName: string;
  dob: string;
  idNumber: string;
}

// Helper to remove Vietnamese tones and convert to UPPERCASE
const removeVietnameseTones = (str: string): string => {
  let result = str;
  result = result.normalize("NFD").replace(/[\u0300-\u036f]/g, ""); // Remove accents
  result = result.replace(/[đĐ]/g, (match) => (match === "đ" ? "d" : "D")); // Handle letter d/D
  return result.toUpperCase();
};

function PassengerContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  // Params
  const outboundId = searchParams.get("outboundId") || "";
  const outboundNum = searchParams.get("outboundNum") || "";
  const outboundPrice = parseFloat(searchParams.get("outboundPrice") || "0");
  const inboundId = searchParams.get("inboundId") || "";
  const inboundNum = searchParams.get("inboundNum") || "";
  const inboundPrice = parseFloat(searchParams.get("inboundPrice") || "0");

  const from = searchParams.get("from") || "";
  const to = searchParams.get("to") || "";
  const date = searchParams.get("date") || "";
  const returnDate = searchParams.get("returnDate") || "";
  
  const adultsCount = parseInt(searchParams.get("adults") || "1");
  const childrenCount = parseInt(searchParams.get("children") || "0");
  const infantsCount = parseInt(searchParams.get("infants") || "0");
  const cabinClass = searchParams.get("cabinClass") || "economy";

  const totalPassengers = adultsCount + childrenCount + infantsCount;
  const totalFlightPricePerPax = outboundPrice + inboundPrice;

  // Passenger & Contact Forms State
  const [adults, setAdults] = useState<PassengerInput[]>([]);
  const [children, setChildren] = useState<PassengerInput[]>([]);
  const [infants, setInfants] = useState<PassengerInput[]>([]);

  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactEmail, setContactEmail] = useState("");

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [warningMessage, setWarningMessage] = useState<string | null>(null);

  // Initialize form structures or restore from sessionStorage
  useEffect(() => {
    const savedData = sessionStorage.getItem("vibefly_booking_form");
    if (savedData) {
      try {
        const parsed = JSON.parse(savedData);
        setAdults(parsed.adults || []);
        setChildren(parsed.children || []);
        setInfants(parsed.infants || []);
        setContactName(parsed.contactName || "");
        setContactPhone(parsed.contactPhone || "");
        setContactEmail(parsed.contactEmail || "");
        return;
      } catch (e) {
        console.error("Failed to parse sessionStorage", e);
      }
    }

    // Default initialization
    setAdults(Array.from({ length: adultsCount }, () => ({ title: "MR", fullName: "", dob: "", idNumber: "" })));
    setChildren(Array.from({ length: childrenCount }, () => ({ title: "MSTR", fullName: "", dob: "", idNumber: "" })));
    setInfants(Array.from({ length: infantsCount }, () => ({ title: "MSTR", fullName: "", dob: "", idNumber: "" })));
  }, [adultsCount, childrenCount, infantsCount]);

  // Persist form to sessionStorage on edit
  useEffect(() => {
    if (adults.length > 0) {
      const dataToSave = {
        adults,
        children,
        infants,
        contactName,
        contactPhone,
        contactEmail
      };
      sessionStorage.setItem("vibefly_booking_form", JSON.stringify(dataToSave));
    }
  }, [adults, children, infants, contactName, contactPhone, contactEmail]);

  const handleNameChange = (
    type: "adult" | "child" | "infant",
    index: number,
    value: string
  ) => {
    const uppercaseNoTone = removeVietnameseTones(value);
    
    // Check if input contained Vietnamese diacritics to alert user
    if (value !== uppercaseNoTone && /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđĐ]/.test(value)) {
      setWarningMessage("Hệ thống tự động chuyển tên sang Viết Hoa Không Dấu theo đúng quy định bay.");
      setTimeout(() => setWarningMessage(null), 4000);
    }

    if (type === "adult") {
      const list = [...adults];
      list[index].fullName = uppercaseNoTone;
      setAdults(list);
    } else if (type === "child") {
      const list = [...children];
      list[index].fullName = uppercaseNoTone;
      setChildren(list);
    } else if (type === "infant") {
      const list = [...infants];
      list[index].fullName = uppercaseNoTone;
      setInfants(list);
    }
  };

  const handleFieldChange = (
    type: "adult" | "child" | "infant",
    index: number,
    field: keyof PassengerInput,
    value: string
  ) => {
    if (type === "adult") {
      const list = [...adults];
      list[index] = { ...list[index], [field]: value };
      setAdults(list);
    } else if (type === "child") {
      const list = [...children];
      list[index] = { ...list[index], [field]: value };
      setChildren(list);
    } else if (type === "infant") {
      const list = [...infants];
      list[index] = { ...list[index], [field]: value };
      setInfants(list);
    }
  };

  const validateForm = () => {
    const errs: Record<string, string> = {};

    // Validate Adults
    adults.forEach((a, i) => {
      if (!a.fullName.trim()) errs[`adult-${i}-name`] = "Họ tên không được để trống";
    });

    // Validate Children
    children.forEach((c, i) => {
      if (!c.fullName.trim()) errs[`child-${i}-name`] = "Họ tên không được để trống";
      if (!c.dob) errs[`child-${i}-dob`] = "Ngày sinh của trẻ em là bắt buộc";
    });

    // Validate Infants
    infants.forEach((inf, i) => {
      if (!inf.fullName.trim()) errs[`infant-${i}-name`] = "Họ tên không được để trống";
      if (!inf.dob) errs[`infant-${i}-dob`] = "Ngày sinh của em bé là bắt buộc";
    });

    // Contact Validation
    if (!contactName.trim()) errs["contact-name"] = "Họ tên người liên hệ không được để trống";
    
    // VN Phone: starts with 03, 05, 07, 08, 09 followed by 8 digits
    const phoneRegex = /^(0[35789])[0-9]{8}$/;
    if (!contactPhone) {
      errs["contact-phone"] = "Số điện thoại là bắt buộc";
    } else if (!phoneRegex.test(contactPhone)) {
      errs["contact-phone"] = "Số điện thoại Việt Nam không hợp lệ (ví dụ: 0912345678)";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!contactEmail) {
      errs["contact-email"] = "Email là bắt buộc";
    } else if (!emailRegex.test(contactEmail)) {
      errs["contact-email"] = "Địa chỉ email không hợp lệ";
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) {
      // Scroll to first error
      const firstErrorKey = Object.keys(errors)[0];
      const element = document.getElementsByName(firstErrorKey)[0];
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      return;
    }

    // Save final details in sessionStorage
    const bookingDetails = {
      outboundId,
      outboundNum,
      inboundId,
      inboundNum,
      outboundPrice,
      inboundPrice,
      from,
      to,
      date,
      returnDate,
      adultsCount,
      childrenCount,
      infantsCount,
      cabinClass,
      adults,
      children,
      infants,
      contactName,
      contactPhone,
      contactEmail
    };
    sessionStorage.setItem("vibefly_booking_details", JSON.stringify(bookingDetails));

    // Redirect to checkout
    router.push("/booking/checkout");
  };

  return (
    <div className="container" style={{ maxWidth: "850px", paddingBottom: "var(--space-3xl)" }}>
      {/* Back button */}
      <button 
        type="button" 
        onClick={() => router.back()} 
        className="btn btn-text cursor-pointer"
        style={{ display: "flex", alignItems: "center", gap: "4px", padding: "8px 0", marginBottom: "var(--space-md)" }}
      >
        <ChevronLeft size={16} /> Quay lại danh sách chuyến bay
      </button>

      <h1 style={{
        fontSize: "28px",
        fontWeight: "900",
        color: "var(--color-primary)",
        letterSpacing: "-0.02em",
        marginBottom: "var(--space-md)"
      }}>
        Thông tin hành khách & liên hệ
      </h1>

      {/* Warning Toast */}
      {warningMessage && (
        <div style={{
          background: "rgba(249, 115, 22, 0.1)",
          color: "var(--color-cta)",
          padding: "12px 16px",
          borderRadius: "var(--radius-md)",
          border: "1px solid rgba(249, 115, 22, 0.2)",
          fontSize: "14px",
          fontWeight: 500,
          display: "flex",
          alignItems: "center",
          gap: "8px",
          marginBottom: "var(--space-md)",
          animation: "modalFadeIn 200ms ease"
        }}>
          <Info size={16} />
          <span>{warningMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "var(--space-lg)" }}>
        {/* Contact Information */}
        <section className="card" style={{ background: "var(--color-white)" }}>
          <h2 style={{ fontSize: "18px", fontWeight: "800", color: "var(--color-primary)", borderBottom: "1px solid var(--color-border-light)", paddingBottom: "var(--space-sm)", marginBottom: "var(--space-md)" }}>
            📞 Thông tin liên hệ nhận vé
          </h2>
          
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-md)" }}>
            <div className="form-group" style={{ gridColumn: "span 2" }}>
              <label className="form-label">Họ và Tên người đặt</label>
              <input
                type="text"
                name="contact-name"
                className={`input ${errors["contact-name"] ? "input-error" : ""}`}
                placeholder="Ví dụ: NGUYEN VAN ANH"
                value={contactName}
                onChange={(e) => setContactName(removeVietnameseTones(e.target.value))}
              />
              {errors["contact-name"] && <span className="error-text">{errors["contact-name"]}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">Số điện thoại liên hệ</label>
              <div style={{ position: "relative" }}>
                <input
                  type="text"
                  name="contact-phone"
                  className={`input ${errors["contact-phone"] ? "input-error" : ""}`}
                  placeholder="Ví dụ: 0987654321"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value.replace(/[^0-9]/g, ""))}
                  style={{ paddingLeft: "42px" }}
                />
                <Phone size={16} style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", color: "var(--color-text-muted)" }} />
              </div>
              {errors["contact-phone"] && <span className="error-text">{errors["contact-phone"]}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">Email nhận vé điện tử (E-ticket)</label>
              <div style={{ position: "relative" }}>
                <input
                  type="text"
                  name="contact-email"
                  className={`input ${errors["contact-email"] ? "input-error" : ""}`}
                  placeholder="Ví dụ: contact@gmail.com"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  style={{ paddingLeft: "42px" }}
                />
                <Mail size={16} style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", color: "var(--color-text-muted)" }} />
              </div>
              {errors["contact-email"] && <span className="error-text">{errors["contact-email"]}</span>}
            </div>
          </div>
        </section>

        {/* Dynamic Passenger Forms */}
        {adults.map((adult, index) => (
          <section key={`adult-${index}`} className="card" style={{ background: "var(--color-white)" }}>
            <h2 style={{ fontSize: "16px", fontWeight: "800", color: "var(--color-primary)", borderBottom: "1px solid var(--color-border-light)", paddingBottom: "var(--space-sm)", marginBottom: "var(--space-md)" }}>
              👤 Hành khách {index + 1} (Người lớn)
            </h2>
            
            <div style={{ display: "grid", gridTemplateColumns: "100px 1fr 1fr", gap: "var(--space-md)" }}>
              <div className="form-group">
                <label className="form-label">Danh xưng</label>
                <select
                  value={adult.title}
                  onChange={(e) => handleFieldChange("adult", index, "title", e.target.value)}
                  className="input cursor-pointer"
                >
                  <option value="MR">Ông (Mr)</option>
                  <option value="MRS">Bà (Mrs)</option>
                  <option value="MS">Cô (Ms)</option>
                </select>
              </div>

              <div className="form-group" style={{ gridColumn: "span 2" }}>
                <label className="form-label">Họ và Tên (Viết hoa không dấu)</label>
                <input
                  type="text"
                  name={`adult-${index}-name`}
                  className={`input ${errors[`adult-${index}-name`] ? "input-error" : ""}`}
                  placeholder="Ví dụ: NGUYEN VAN ANH"
                  value={adult.fullName}
                  onChange={(e) => handleNameChange("adult", index, e.target.value)}
                />
                {errors[`adult-${index}-name`] && <span className="error-text">{errors[`adult-${index}-name`]}</span>}
              </div>

              <div className="form-group" style={{ gridColumn: "span 3", margin: 0 }}>
                <label className="form-label">Số CCCD / Hộ chiếu (Không bắt buộc)</label>
                <input
                  type="text"
                  placeholder="Ví dụ: 037123456789"
                  className="input"
                  value={adult.idNumber}
                  onChange={(e) => handleFieldChange("adult", index, "idNumber", e.target.value.replace(/[^a-zA-Z0-9]/g, ""))}
                />
              </div>
            </div>
          </section>
        ))}

        {children.map((child, index) => (
          <section key={`child-${index}`} className="card" style={{ background: "var(--color-white)" }}>
            <h2 style={{ fontSize: "16px", fontWeight: "800", color: "var(--color-primary)", borderBottom: "1px solid var(--color-border-light)", paddingBottom: "var(--space-sm)", marginBottom: "var(--space-md)" }}>
              👶 Hành khách {adults.length + index + 1} (Trẻ em từ 2 - 11 tuổi)
            </h2>
            
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-md)" }}>
              <div className="form-group" style={{ gridColumn: "span 2" }}>
                <label className="form-label">Họ và Tên (Viết hoa không dấu)</label>
                <input
                  type="text"
                  name={`child-${index}-name`}
                  className={`input ${errors[`child-${index}-name`] ? "input-error" : ""}`}
                  placeholder="Ví dụ: NGUYEN PHUONG NAM"
                  value={child.fullName}
                  onChange={(e) => handleNameChange("child", index, e.target.value)}
                />
                {errors[`child-${index}-name`] && <span className="error-text">{errors[`child-${index}-name`]}</span>}
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Ngày sinh (Bắt buộc để tính tuổi bay)</label>
                <input
                  type="date"
                  name={`child-${index}-dob`}
                  className={`input ${errors[`child-${index}-dob`] ? "input-error" : ""}`}
                  value={child.dob}
                  max="2024-08-09"
                  min="2014-08-09"
                  onChange={(e) => handleFieldChange("child", index, "dob", e.target.value)}
                />
                {errors[`child-${index}-dob`] && <span className="error-text">{errors[`child-${index}-dob`]}</span>}
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Số hộ chiếu / giấy khai sinh (Không bắt buộc)</label>
                <input
                  type="text"
                  placeholder="Ví dụ: 1234567"
                  className="input"
                  value={child.idNumber}
                  onChange={(e) => handleFieldChange("child", index, "idNumber", e.target.value.replace(/[^a-zA-Z0-9]/g, ""))}
                />
              </div>
            </div>
          </section>
        ))}

        {infants.map((inf, index) => (
          <section key={`infant-${index}`} className="card" style={{ background: "var(--color-white)" }}>
            <h2 style={{ fontSize: "16px", fontWeight: "800", color: "var(--color-primary)", borderBottom: "1px solid var(--color-border-light)", paddingBottom: "var(--space-sm)", marginBottom: "var(--space-md)" }}>
              👶 Hành khách {adults.length + children.length + index + 1} (Em bé dưới 2 tuổi)
            </h2>
            
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-md)" }}>
              <div className="form-group" style={{ gridColumn: "span 2" }}>
                <label className="form-label">Họ và Tên (Viết hoa không dấu)</label>
                <input
                  type="text"
                  name={`infant-${index}-name`}
                  className={`input ${errors[`infant-${index}-name`] ? "input-error" : ""}`}
                  placeholder="Ví dụ: NGUYEN GIA BAO"
                  value={inf.fullName}
                  onChange={(e) => handleNameChange("infant", index, e.target.value)}
                />
                {errors[`infant-${index}-name`] && <span className="error-text">{errors[`infant-${index}-name`]}</span>}
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Ngày sinh (Bắt buộc để tính tuổi bay)</label>
                <input
                  type="date"
                  name={`infant-${index}-dob`}
                  className={`input ${errors[`infant-${index}-dob`] ? "input-error" : ""}`}
                  value={inf.dob}
                  max="2026-08-09"
                  min="2024-08-10"
                  onChange={(e) => handleFieldChange("infant", index, "dob", e.target.value)}
                />
                {errors[`infant-${index}-dob`] && <span className="error-text">{errors[`infant-${index}-dob`]}</span>}
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Số hộ chiếu / giấy khai sinh (Không bắt buộc)</label>
                <input
                  type="text"
                  placeholder="Ví dụ: 1234567"
                  className="input"
                  value={inf.idNumber}
                  onChange={(e) => handleFieldChange("infant", index, "idNumber", e.target.value.replace(/[^a-zA-Z0-9]/g, ""))}
                />
              </div>
            </div>
          </section>
        ))}

        {/* Pricing Summary & Submit */}
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          background: "var(--color-primary)",
          color: "white",
          padding: "var(--space-md) var(--space-lg)",
          borderRadius: "var(--radius-lg)",
          boxShadow: "var(--shadow-md)"
        }}>
          <div>
            <div style={{ fontSize: "14px", opacity: 0.9 }}>Tổng tiền vé ({totalPassengers} khách):</div>
            <strong style={{ fontSize: "22px", color: "var(--color-cta)" }}>
              {(totalFlightPricePerPax * totalPassengers).toLocaleString()} VNĐ
            </strong>
          </div>

          <button
            type="submit"
            className="btn btn-primary cursor-pointer"
            style={{
              padding: "12px 28px",
              fontSize: "16px",
              display: "flex",
              alignItems: "center",
              gap: "var(--space-sm)"
            }}
          >
            Tiếp tục thanh toán <ArrowRight size={18} />
          </button>
        </div>
      </form>
    </div>
  );
}

export default function PassengerPage() {
  return (
    <Suspense fallback={
      <div className="container" style={{ textAlign: "center", padding: "100px 0" }}>
        <Plane size={36} style={{ animation: "spin 1.5s linear infinite", margin: "0 auto 12px auto" }} />
        <p>Đang tải form nhập thông tin...</p>
      </div>
    }>
      <PassengerContent />
    </Suspense>
  );
}
