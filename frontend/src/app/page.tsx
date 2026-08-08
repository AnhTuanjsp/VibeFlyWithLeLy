"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { 
  Calendar, 
  MapPin, 
  Users, 
  ArrowLeftRight, 
  Search, 
  Plane,
  ChevronDown,
  Info
} from "lucide-react";

/* Stitch Screen ID: d7237c7d78f44befa4f60afb17c818c1 */

const AIRPORTS = [
  { code: "HAN", name: "Sân bay Quốc tế Nội Bài", city: "Hà Nội" },
  { code: "SGN", name: "Sân bay Quốc tế Tân Sơn Nhất", city: "TP. Hồ Chí Minh" },
  { code: "DAD", name: "Sân bay Quốc tế Đà Nẵng", city: "Đà Nẵng" },
  { code: "CXR", name: "Sân bay Quốc tế Cam Ranh", city: "Nha Trang" },
  { code: "PQC", name: "Sân bay Quốc tế Phú Quốc", city: "Phú Quốc" },
];

export default function Home() {
  const router = useRouter();
  
  // Trip type & Cabin class
  const [isRoundTrip, setIsRoundTrip] = useState(true);
  const [cabinClass, setCabinClass] = useState("economy");

  // Airports selection
  const [fromAirport, setFromAirport] = useState(AIRPORTS[0]); // HAN
  const [toAirport, setToAirport] = useState(AIRPORTS[1]); // SGN
  const [showFromDropdown, setShowFromDropdown] = useState(false);
  const [showToDropdown, setShowToDropdown] = useState(false);
  const [fromSearch, setFromSearch] = useState("");
  const [toSearch, setToSearch] = useState("");

  // Dates (Default to next month to avoid expired dates in tests)
  const [departureDate, setDepartureDate] = useState("2026-09-01");
  const [returnDate, setReturnDate] = useState("2026-09-08");

  // Passengers
  const [showPassengerDropdown, setShowPassengerDropdown] = useState(false);
  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);
  const [infants, setInfants] = useState(0);

  // Refs for closing dropdowns on click outside
  const fromRef = useRef<HTMLDivElement>(null);
  const toRef = useRef<HTMLDivElement>(null);
  const passengerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (fromRef.current && !fromRef.current.contains(event.target as Node)) {
        setShowFromDropdown(false);
      }
      if (toRef.current && !toRef.current.contains(event.target as Node)) {
        setShowToDropdown(false);
      }
      if (passengerRef.current && !passengerRef.current.contains(event.target as Node)) {
        setShowPassengerDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSwapAirports = () => {
    const temp = fromAirport;
    setFromAirport(toAirport);
    setToAirport(temp);
  };

  const filteredFromAirports = AIRPORTS.filter(
    (a) =>
      a.city.toLowerCase().includes(fromSearch.toLowerCase()) ||
      a.code.toLowerCase().includes(fromSearch.toLowerCase()) ||
      a.name.toLowerCase().includes(fromSearch.toLowerCase())
  );

  const filteredToAirports = AIRPORTS.filter(
    (a) =>
      a.city.toLowerCase().includes(toSearch.toLowerCase()) ||
      a.code.toLowerCase().includes(toSearch.toLowerCase()) ||
      a.name.toLowerCase().includes(toSearch.toLowerCase())
  );

  const totalPassengers = adults + children + infants;
  const isDateError = isRoundTrip && returnDate < departureDate;
  const isSameAirportError = fromAirport.code === toAirport.code;
  const isSearchDisabled = isDateError || isSameAirportError;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSearchDisabled) return;

    const query = new URLSearchParams({
      from: fromAirport.code,
      to: toAirport.code,
      date: departureDate,
      returnDate: isRoundTrip ? returnDate : "",
      adults: adults.toString(),
      children: children.toString(),
      infants: infants.toString(),
      cabinClass,
    });

    router.push(`/flights?${query.toString()}`);
  };

  return (
    <div className="container" style={{ padding: "var(--space-md) 0 var(--space-3xl) 0" }}>
      {/* Hero Section */}
      <section style={{
        textAlign: "center",
        marginBottom: "var(--space-2xl)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "var(--space-sm)"
      }}>
        <h1 style={{
          fontSize: "clamp(2.5rem, 5vw, 4.5rem)",
          fontWeight: 900,
          color: "var(--color-primary)",
          letterSpacing: "-0.04em",
          lineHeight: "1.1",
          maxWidth: "800px"
        }}>
          Tìm chuyến nhanh,<br />Bay Cùng Lê Ly!
        </h1>
        <p style={{
          fontSize: "18px",
          color: "var(--color-text-muted)",
          maxWidth: "500px",
          fontWeight: 500
        }}>
          Hệ thống đặt vé máy bay nội địa nhanh chóng, không rào cản đăng nhập, thanh toán linh hoạt.
        </p>
      </section>

      {/* Flight Search Card */}
      <div className="card" style={{
        maxWidth: "900px",
        margin: "0 auto",
        background: "var(--color-white)",
        border: "1px solid var(--color-border-light)"
      }}>
        <form onSubmit={handleSearch}>
          {/* Header options: Trip Type & Cabin Class */}
          <div style={{
            display: "flex",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "var(--space-md)",
            borderBottom: "1px solid var(--color-border-light)",
            paddingBottom: "var(--space-md)",
            marginBottom: "var(--space-lg)"
          }}>
            {/* Outbound/Inbound Options */}
            <div style={{ display: "flex", gap: "var(--space-sm)" }}>
              <button
                type="button"
                className={`btn cursor-pointer ${isRoundTrip ? "btn-primary" : "btn-secondary"}`}
                onClick={() => setIsRoundTrip(true)}
                style={{ padding: "8px 16px", borderRadius: "var(--radius-full)", fontSize: "14px" }}
              >
                Khứ hồi
              </button>
              <button
                type="button"
                className={`btn cursor-pointer ${!isRoundTrip ? "btn-primary" : "btn-secondary"}`}
                onClick={() => setIsRoundTrip(false)}
                style={{ padding: "8px 16px", borderRadius: "var(--radius-full)", fontSize: "14px" }}
              >
                Một chiều
              </button>
            </div>

            {/* Cabin Class Selection */}
            <div style={{ display: "flex", alignItems: "center", gap: "var(--space-sm)" }}>
              <span style={{ fontSize: "14px", fontWeight: 600, color: "var(--color-text-muted)" }}>Hạng vé:</span>
              <select
                value={cabinClass}
                onChange={(e) => setCabinClass(e.target.value)}
                className="input cursor-pointer"
                style={{ width: "160px", padding: "6px 12px", fontSize: "14px" }}
              >
                <option value="economy">Phổ thông (Economy)</option>
                <option value="business">Thương gia (Business)</option>
              </select>
            </div>
          </div>

          {/* Airport Search Rows */}
          <div style={{
            display: "grid",
            gridTemplateColumns: "1fr auto 1fr",
            alignItems: "center",
            gap: "var(--space-sm)",
            marginBottom: "var(--space-lg)",
            position: "relative"
          }}>
            {/* From Airport */}
            <div ref={fromRef} style={{ position: "relative" }}>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Điểm đi</label>
                <div 
                  className="input cursor-pointer"
                  onClick={() => setShowFromDropdown(!showFromDropdown)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "var(--space-sm)",
                    fontWeight: 600,
                    fontSize: "18px",
                    borderColor: showFromDropdown ? "var(--color-primary)" : "var(--color-border)"
                  }}
                >
                  <MapPin size={20} color="var(--color-primary)" />
                  <div style={{ textAlign: "left" }}>
                    <div>{fromAirport.city} ({fromAirport.code})</div>
                    <div style={{ fontSize: "11px", fontWeight: 400, color: "var(--color-text-muted)", textOverflow: "ellipsis", overflow: "hidden", whiteSpace: "nowrap", width: "220px" }}>
                      {fromAirport.name}
                    </div>
                  </div>
                </div>
              </div>

              {showFromDropdown && (
                <div style={{
                  position: "absolute",
                  top: "100%",
                  left: 0,
                  right: 0,
                  background: "var(--color-white)",
                  borderRadius: "var(--radius-md)",
                  boxShadow: "var(--shadow-lg)",
                  border: "1px solid var(--color-border-light)",
                  zIndex: 10,
                  marginTop: "4px",
                  padding: "var(--space-sm)"
                }}>
                  <input
                    type="text"
                    className="input"
                    placeholder="Tìm kiếm thành phố hoặc sân bay..."
                    value={fromSearch}
                    onChange={(e) => setFromSearch(e.target.value)}
                    onClick={(e) => e.stopPropagation()}
                    style={{ marginBottom: "var(--space-sm)", fontSize: "14px", padding: "8px 12px" }}
                    autoFocus
                  />
                  <div style={{ maxHeight: "200px", overflowY: "auto" }}>
                    {filteredFromAirports.map((a) => (
                      <div
                        key={a.code}
                        className="cursor-pointer"
                        onClick={() => {
                          setFromAirport(a);
                          setShowFromDropdown(false);
                          setFromSearch("");
                        }}
                        style={{
                          padding: "10px",
                          borderRadius: "var(--radius-sm)",
                          display: "flex",
                          justifyContent: "space-between",
                          background: fromAirport.code === a.code ? "var(--color-background)" : "transparent",
                          transition: "background var(--transition-fast)"
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.background = "var(--color-background)")}
                        onMouseLeave={(e) => (e.currentTarget.style.background = fromAirport.code === a.code ? "var(--color-background)" : "transparent")}
                      >
                        <div>
                          <strong style={{ color: "var(--color-primary)" }}>{a.city} ({a.code})</strong>
                          <div style={{ fontSize: "12px", color: "var(--color-text-muted)" }}>{a.name}</div>
                        </div>
                      </div>
                    ))}
                    {filteredFromAirports.length === 0 && (
                      <div style={{ padding: "10px", textAlign: "center", color: "var(--color-text-muted)", fontSize: "14px" }}>
                        Không tìm thấy sân bay phù hợp
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Swap Button */}
            <button
              type="button"
              className="btn btn-secondary cursor-pointer"
              onClick={handleSwapAirports}
              style={{
                borderRadius: "var(--radius-full)",
                width: "42px",
                height: "42px",
                padding: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                marginTop: "20px"
              }}
              title="Đổi chiều điểm đi/đến"
            >
              <ArrowLeftRight size={18} />
            </button>

            {/* To Airport */}
            <div ref={toRef} style={{ position: "relative" }}>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Điểm đến</label>
                <div 
                  className="input cursor-pointer"
                  onClick={() => setShowToDropdown(!showToDropdown)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "var(--space-sm)",
                    fontWeight: 600,
                    fontSize: "18px",
                    borderColor: showToDropdown ? "var(--color-primary)" : "var(--color-border)"
                  }}
                >
                  <MapPin size={20} color="var(--color-primary)" />
                  <div style={{ textAlign: "left" }}>
                    <div>{toAirport.city} ({toAirport.code})</div>
                    <div style={{ fontSize: "11px", fontWeight: 400, color: "var(--color-text-muted)", textOverflow: "ellipsis", overflow: "hidden", whiteSpace: "nowrap", width: "220px" }}>
                      {toAirport.name}
                    </div>
                  </div>
                </div>
              </div>

              {showToDropdown && (
                <div style={{
                  position: "absolute",
                  top: "100%",
                  left: 0,
                  right: 0,
                  background: "var(--color-white)",
                  borderRadius: "var(--radius-md)",
                  boxShadow: "var(--shadow-lg)",
                  border: "1px solid var(--color-border-light)",
                  zIndex: 10,
                  marginTop: "4px",
                  padding: "var(--space-sm)"
                }}>
                  <input
                    type="text"
                    className="input"
                    placeholder="Tìm kiếm thành phố hoặc sân bay..."
                    value={toSearch}
                    onChange={(e) => setToSearch(e.target.value)}
                    onClick={(e) => e.stopPropagation()}
                    style={{ marginBottom: "var(--space-sm)", fontSize: "14px", padding: "8px 12px" }}
                    autoFocus
                  />
                  <div style={{ maxHeight: "200px", overflowY: "auto" }}>
                    {filteredToAirports.map((a) => (
                      <div
                        key={a.code}
                        className="cursor-pointer"
                        onClick={() => {
                          setToAirport(a);
                          setShowToDropdown(false);
                          setToSearch("");
                        }}
                        style={{
                          padding: "10px",
                          borderRadius: "var(--radius-sm)",
                          display: "flex",
                          justifyContent: "space-between",
                          background: toAirport.code === a.code ? "var(--color-background)" : "transparent",
                          transition: "background var(--transition-fast)"
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.background = "var(--color-background)")}
                        onMouseLeave={(e) => (e.currentTarget.style.background = toAirport.code === a.code ? "var(--color-background)" : "transparent")}
                      >
                        <div>
                          <strong style={{ color: "var(--color-primary)" }}>{a.city} ({a.code})</strong>
                          <div style={{ fontSize: "12px", color: "var(--color-text-muted)" }}>{a.name}</div>
                        </div>
                      </div>
                    ))}
                    {filteredToAirports.length === 0 && (
                      <div style={{ padding: "10px", textAlign: "center", color: "var(--color-text-muted)", fontSize: "14px" }}>
                        Không tìm thấy sân bay phù hợp
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Dates & Passengers Row */}
          <div style={{
            display: "grid",
            gridTemplateColumns: isRoundTrip ? "1fr 1fr 1.2fr" : "1.5fr 1fr",
            gap: "var(--space-md)",
            marginBottom: "var(--space-xl)"
          }}>
            {/* Departure Date */}
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Ngày đi</label>
              <div style={{ position: "relative" }}>
                <input
                  type="date"
                  className="input cursor-pointer"
                  value={departureDate}
                  min="2026-08-09"
                  onChange={(e) => setDepartureDate(e.target.value)}
                  style={{ paddingLeft: "42px" }}
                />
                <Calendar 
                  size={18} 
                  color="var(--color-primary)" 
                  style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }}
                />
              </div>
            </div>

            {/* Return Date (only if Round Trip) */}
            {isRoundTrip && (
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Ngày về</label>
                <div style={{ position: "relative" }}>
                  <input
                    type="date"
                    className="input cursor-pointer"
                    value={returnDate}
                    min={departureDate}
                    onChange={(e) => setReturnDate(e.target.value)}
                    style={{
                      paddingLeft: "42px",
                      borderColor: isDateError ? "var(--color-error)" : "var(--color-border)"
                    }}
                  />
                  <Calendar 
                    size={18} 
                    color="var(--color-primary)" 
                    style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }}
                  />
                </div>
              </div>
            )}

            {/* Passengers Select */}
            <div ref={passengerRef} style={{ position: "relative" }}>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Hành khách</label>
                <div
                  className="input cursor-pointer"
                  onClick={() => setShowPassengerDropdown(!showPassengerDropdown)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    paddingLeft: "42px",
                    fontWeight: 600,
                    borderColor: showPassengerDropdown ? "var(--color-primary)" : "var(--color-border)"
                  }}
                >
                  <Users 
                    size={18} 
                    color="var(--color-primary)" 
                    style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }}
                  />
                  <span>
                    {totalPassengers} khách ({adults} NL{children > 0 && `, ${children} TE`}{infants > 0 && `, ${infants} EB`})
                  </span>
                  <ChevronDown size={16} color="var(--color-text-muted)" />
                </div>
              </div>

              {showPassengerDropdown && (
                <div style={{
                  position: "absolute",
                  top: "100%",
                  left: 0,
                  right: 0,
                  background: "var(--color-white)",
                  borderRadius: "var(--radius-md)",
                  boxShadow: "var(--shadow-lg)",
                  border: "1px solid var(--color-border-light)",
                  zIndex: 10,
                  marginTop: "4px",
                  padding: "var(--space-md)",
                  display: "flex",
                  flexDirection: "column",
                  gap: "var(--space-md)"
                }}>
                  {/* Adults */}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <strong style={{ fontSize: "14px", display: "block" }}>Người lớn</strong>
                      <span style={{ fontSize: "12px", color: "var(--color-text-muted)" }}>Từ 12 tuổi trở lên</span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "var(--space-md)" }}>
                      <button
                        type="button"
                        className="btn cursor-pointer"
                        onClick={() => setAdults(Math.max(1, adults - 1))}
                        disabled={adults <= 1}
                        style={{ width: "32px", height: "32px", padding: 0, borderRadius: "var(--radius-full)", background: "var(--color-background)", color: "var(--color-primary)" }}
                      >
                        -
                      </button>
                      <span style={{ fontWeight: 700, minWidth: "16px", textAlign: "center" }}>{adults}</span>
                      <button
                        type="button"
                        className="btn cursor-pointer"
                        onClick={() => setAdults(adults + 1)}
                        style={{ width: "32px", height: "32px", padding: 0, borderRadius: "var(--radius-full)", background: "var(--color-background)", color: "var(--color-primary)" }}
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* Children */}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <strong style={{ fontSize: "14px", display: "block" }}>Trẻ em</strong>
                      <span style={{ fontSize: "12px", color: "var(--color-text-muted)" }}>Từ 2 đến dưới 12 tuổi</span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "var(--space-md)" }}>
                      <button
                        type="button"
                        className="btn cursor-pointer"
                        onClick={() => setChildren(Math.max(0, children - 1))}
                        disabled={children <= 0}
                        style={{ width: "32px", height: "32px", padding: 0, borderRadius: "var(--radius-full)", background: "var(--color-background)", color: "var(--color-primary)" }}
                      >
                        -
                      </button>
                      <span style={{ fontWeight: 700, minWidth: "16px", textAlign: "center" }}>{children}</span>
                      <button
                        type="button"
                        className="btn cursor-pointer"
                        onClick={() => setChildren(children + 1)}
                        style={{ width: "32px", height: "32px", padding: 0, borderRadius: "var(--radius-full)", background: "var(--color-background)", color: "var(--color-primary)" }}
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* Infants */}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <strong style={{ fontSize: "14px", display: "block" }}>Em bé</strong>
                      <span style={{ fontSize: "12px", color: "var(--color-text-muted)" }}>Dưới 2 tuổi (ngồi lòng)</span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "var(--space-md)" }}>
                      <button
                        type="button"
                        className="btn cursor-pointer"
                        onClick={() => setInfants(Math.max(0, infants - 1))}
                        disabled={infants <= 0}
                        style={{ width: "32px", height: "32px", padding: 0, borderRadius: "var(--radius-full)", background: "var(--color-background)", color: "var(--color-primary)" }}
                      >
                        -
                      </button>
                      <span style={{ fontWeight: 700, minWidth: "16px", textAlign: "center" }}>{infants}</span>
                      <button
                        type="button"
                        className="btn cursor-pointer"
                        onClick={() => setInfants(Math.min(adults, infants + 1))} // Infants cannot exceed adults
                        disabled={infants >= adults}
                        style={{ width: "32px", height: "32px", padding: 0, borderRadius: "var(--radius-full)", background: "var(--color-background)", color: "var(--color-primary)" }}
                      >
                        +
                      </button>
                    </div>
                  </div>
                  
                  {infants >= adults && (
                    <div style={{ display: "flex", gap: "6px", alignItems: "center", color: "var(--color-pending)", fontSize: "11px", fontWeight: 500 }}>
                      <Info size={14} /> Số em bé không thể vượt quá số người lớn.
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Validation Warnings */}
          {isSameAirportError && (
            <div style={{
              display: "flex",
              alignItems: "center",
              gap: "var(--space-sm)",
              padding: "12px",
              borderRadius: "var(--radius-md)",
              background: "rgba(239, 68, 68, 0.08)",
              color: "var(--color-error)",
              fontSize: "14px",
              fontWeight: 500,
              marginBottom: "var(--space-md)"
            }}>
              <Info size={16} />
              <span>Điểm đến không được trùng với Điểm đi. Vui lòng chọn lại.</span>
            </div>
          )}

          {isDateError && (
            <div style={{
              display: "flex",
              alignItems: "center",
              gap: "var(--space-sm)",
              padding: "12px",
              borderRadius: "var(--radius-md)",
              background: "rgba(239, 68, 68, 0.08)",
              color: "var(--color-error)",
              fontSize: "14px",
              fontWeight: 500,
              marginBottom: "var(--space-md)"
            }}>
              <Info size={16} />
              <span>Ngày về phải bằng hoặc sau ngày đi. Vui lòng điều chỉnh lại lịch trình.</span>
            </div>
          )}

          {/* Search CTA */}
          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <button
              type="submit"
              className="btn btn-primary cursor-pointer"
              disabled={isSearchDisabled}
              style={{
                fontSize: "18px",
                padding: "14px 32px",
                display: "flex",
                alignItems: "center",
                gap: "var(--space-sm)"
              }}
            >
              <Search size={20} /> Tìm kiếm chuyến bay
            </button>
          </div>
        </form>
      </div>

      {/* Promos / Features Section */}
      <section style={{
        marginTop: "var(--space-3xl)",
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
        gap: "var(--space-xl)"
      }}>
        <div className="card" style={{ display: "flex", flexDirection: "column", gap: "var(--space-sm)" }}>
          <div style={{ fontSize: "28px" }}>⚡</div>
          <h3 style={{ fontSize: "18px", fontWeight: 700, color: "var(--color-primary)" }}>Tra cứu & Đặt vé siêu nhanh</h3>
          <p style={{ fontSize: "14px", color: "var(--color-text-muted)" }}>
            Bỏ qua các bước đăng ký rườm rà. Bạn có thể tìm thấy chặng bay thích hợp và hoàn tất mua vé chỉ trong 3 phút.
          </p>
        </div>
        
        <div className="card" style={{ display: "flex", flexDirection: "column", gap: "var(--space-sm)" }}>
          <div style={{ fontSize: "28px" }}>🔍</div>
          <h3 style={{ fontSize: "18px", fontWeight: 700, color: "var(--color-primary)" }}>Quản lý vé bằng mã PNR</h3>
          <p style={{ fontSize: "14px", color: "var(--color-text-muted)" }}>
            Dùng mã PNR và số điện thoại để tra cứu hành trình, in vé, hoặc kiểm tra trạng thái thanh toán bất kỳ lúc nào.
          </p>
        </div>

        <div className="card" style={{ display: "flex", flexDirection: "column", gap: "var(--space-sm)" }}>
          <div style={{ fontSize: "28px" }}>💳</div>
          <h3 style={{ fontSize: "18px", fontWeight: 700, color: "var(--color-primary)" }}>Thanh toán QR linh hoạt</h3>
          <p style={{ fontSize: "14px", color: "var(--color-text-muted)" }}>
            Hỗ trợ quét mã QR ngân hàng tiện lợi. Hệ thống tự động xác nhận đơn hàng sau khi giao dịch thành công.
          </p>
        </div>
      </section>
    </div>
  );
}
