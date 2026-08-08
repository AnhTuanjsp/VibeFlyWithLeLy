"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { 
  Filter, 
  ArrowRight, 
  Clock, 
  ArrowUpDown, 
  Check, 
  Briefcase, 
  ShieldAlert, 
  Plane,
  AlertCircle,
  X,
  Info
} from "lucide-react";

/* Stitch Screen ID: c19f2a78f44befa4f60afb17c818c2a */

interface Flight {
  id: string;
  flightNumber: string;
  airlineName: string;
  airlineCode: string; // VN, VJ, QH
  logoUrl: string;
  departureTime: string;
  arrivalTime: string;
  duration: string; // in hours, e.g. "2h 10m"
  priceBase: number;
  priceTax: number;
  seatsAvailable: number;
  aircraftType: string;
}

// Mock Flight Generator based on Airports
const getMockFlights = (from: string, to: string, dateStr: string): Flight[] => {
  const seed = from.charCodeAt(0) + to.charCodeAt(0);
  const basePrice = 800000 + (seed % 10) * 150000;
  
  return [
    {
      id: `${from}-${to}-VN1`,
      flightNumber: "VN216",
      airlineName: "Vietnam Airlines",
      airlineCode: "VN",
      logoUrl: "✈️",
      departureTime: "06:15",
      arrivalTime: "08:25",
      duration: "2h 10m",
      priceBase: basePrice + 400000,
      priceTax: 350000,
      seatsAvailable: 15,
      aircraftType: "Boeing 787"
    },
    {
      id: `${from}-${to}-VJ1`,
      flightNumber: "VJ128",
      airlineName: "Vietjet Air",
      airlineCode: "VJ",
      logoUrl: "✈️",
      departureTime: "09:30",
      arrivalTime: "11:45",
      duration: "2h 15m",
      priceBase: basePrice - 200000,
      priceTax: 290000,
      seatsAvailable: 42,
      aircraftType: "Airbus A321"
    },
    {
      id: `${from}-${to}-QH1`,
      flightNumber: "QH204",
      airlineName: "Bamboo Airways",
      airlineCode: "QH",
      logoUrl: "✈️",
      departureTime: "14:15",
      arrivalTime: "16:25",
      duration: "2h 10m",
      priceBase: basePrice + 150000,
      priceTax: 320000,
      seatsAvailable: 8,
      aircraftType: "Airbus A320"
    },
    {
      id: `${from}-${to}-VN2`,
      flightNumber: "VN254",
      airlineName: "Vietnam Airlines",
      airlineCode: "VN",
      logoUrl: "✈️",
      departureTime: "18:00",
      arrivalTime: "20:10",
      duration: "2h 10m",
      priceBase: basePrice + 550000,
      priceTax: 350000,
      seatsAvailable: 24,
      aircraftType: "Airbus A350"
    },
    {
      id: `${from}-${to}-VJ2`,
      flightNumber: "VJ152",
      airlineName: "Vietjet Air",
      airlineCode: "VJ",
      logoUrl: "✈️",
      departureTime: "21:45",
      arrivalTime: "23:55",
      duration: "2h 10m",
      priceBase: basePrice - 300000,
      priceTax: 290000,
      seatsAvailable: 31,
      aircraftType: "Airbus A321"
    }
  ];
};

function FlightsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  // Params
  const from = searchParams.get("from") || "HAN";
  const to = searchParams.get("to") || "SGN";
  const date = searchParams.get("date") || "2026-09-01";
  const returnDate = searchParams.get("returnDate") || "";
  const adults = parseInt(searchParams.get("adults") || "1");
  const children = parseInt(searchParams.get("children") || "0");
  const infants = parseInt(searchParams.get("infants") || "0");
  const cabinClass = searchParams.get("cabinClass") || "economy";

  const totalPassengers = adults + children + infants;
  const isRoundTrip = !!returnDate;

  // State
  const [flights, setFlights] = useState<Flight[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOutbound, setSelectedOutbound] = useState<Flight | null>(null);
  const [selectedInbound, setSelectedInbound] = useState<Flight | null>(null);
  const [selectingInbound, setSelectingInbound] = useState(false);
  
  // Modal condition
  const [detailedFlight, setDetailedFlight] = useState<Flight | null>(null);

  // Filters
  const [selectedAirlines, setSelectedAirlines] = useState<string[]>([]);
  const [maxPrice, setMaxPrice] = useState<number>(3000000);
  const [selectedTimes, setSelectedTimes] = useState<string[]>([]); // morning, afternoon, evening
  const [sortBy, setSortBy] = useState<string>("price"); // price, duration, departure

  useEffect(() => {
    const fetchFlights = async () => {
      setLoading(true);
      const queryFrom = selectingInbound ? to : from;
      const queryTo = selectingInbound ? from : to;
      const queryDate = selectingInbound ? returnDate : date;

      try {
        const response = await fetch(
          `http://localhost:3001/api/v1/flights/search?from=${queryFrom}&to=${queryTo}&date=${queryDate}&cabinClass=${cabinClass}`
        );
        if (response.ok) {
          const data = await response.json();
          setFlights(data);
        } else {
          throw new Error("API response was not ok");
        }
      } catch (err) {
        console.warn("Backend not running or error, falling back to mock flights...", err);
        const source = selectingInbound ? getMockFlights(to, from, returnDate) : getMockFlights(from, to, date);
        setFlights(source);
      } finally {
        setLoading(false);
      }
    };

    fetchFlights();
  }, [selectingInbound, from, to, date, returnDate, cabinClass]);

  // Handle airline checkbox
  const handleAirlineToggle = (code: string) => {
    setSelectedAirlines(prev => 
      prev.includes(code) ? prev.filter(c => c !== code) : [...prev, code]
    );
  };

  // Handle time checkbox
  const handleTimeToggle = (timeSlot: string) => {
    setSelectedTimes(prev => 
      prev.includes(timeSlot) ? prev.filter(t => t !== timeSlot) : [...prev, timeSlot]
    );
  };

  // Filter flights
  const filteredFlights = flights.filter(f => {
    const totalPrice = f.priceBase + f.priceTax;
    
    // Airline filter
    if (selectedAirlines.length > 0 && !selectedAirlines.includes(f.airlineCode)) {
      return false;
    }
    
    // Price filter
    if (totalPrice > maxPrice) {
      return false;
    }
    
    // Time filter
    if (selectedTimes.length > 0) {
      const hour = parseInt(f.departureTime.split(":")[0]);
      let slot = "";
      if (hour >= 6 && hour < 12) slot = "morning";
      else if (hour >= 12 && hour < 18) slot = "afternoon";
      else if (hour >= 18 || hour < 6) slot = "evening";
      
      if (!selectedTimes.includes(slot)) {
        return false;
      }
    }
    
    return true;
  });

  // Sort flights
  const sortedFlights = [...filteredFlights].sort((a, b) => {
    if (sortBy === "price") {
      return (a.priceBase + a.priceTax) - (b.priceBase + b.priceTax);
    } else if (sortBy === "duration") {
      const parseDur = (d: string) => {
        const parts = d.split(" ");
        const h = parseInt(parts[0]);
        const m = parseInt(parts[1]);
        return h * 60 + m;
      };
      return parseDur(a.duration) - parseDur(b.duration);
    } else if (sortBy === "departure") {
      return a.departureTime.localeCompare(b.departureTime);
    }
    return 0;
  });

  const handleSelectFlight = (flight: Flight) => {
    if (isRoundTrip && !selectingInbound) {
      setSelectedOutbound(flight);
      setSelectingInbound(true);
    } else if (isRoundTrip && selectingInbound) {
      setSelectedInbound(flight);
      proceedToBooking(selectedOutbound!, flight);
    } else {
      setSelectedOutbound(flight);
      proceedToBooking(flight, null);
    }
  };

  const proceedToBooking = (outbound: Flight, inbound: Flight | null) => {
    const query = new URLSearchParams({
      outboundId: outbound.id,
      outboundNum: outbound.flightNumber,
      outboundPrice: (outbound.priceBase + outbound.priceTax).toString(),
      ...(inbound ? {
        inboundId: inbound.id,
        inboundNum: inbound.flightNumber,
        inboundPrice: (inbound.priceBase + inbound.priceTax).toString(),
      } : {}),
      from,
      to,
      date,
      returnDate,
      adults: adults.toString(),
      children: children.toString(),
      infants: infants.toString(),
      cabinClass,
    });
    router.push(`/booking/passenger?${query.toString()}`);
  };

  return (
    <div className="container">
      {/* Search Details Header */}
      <div style={{
        background: "var(--color-white)",
        borderRadius: "var(--radius-lg)",
        padding: "var(--space-md) var(--space-lg)",
        boxShadow: "var(--shadow-sm)",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "var(--space-md)",
        marginBottom: "var(--space-xl)",
        border: "1px solid var(--color-border-light)"
      }}>
        <div>
          <h2 style={{ fontSize: "20px", fontWeight: "800", color: "var(--color-primary)", display: "flex", alignItems: "center", gap: "var(--space-sm)" }}>
            {selectingInbound ? (
              <>
                <span>Chiều về:</span> {to} <ArrowRight size={16} /> {from}
              </>
            ) : (
              <>
                <span>Chiều đi:</span> {from} <ArrowRight size={16} /> {to}
              </>
            )}
          </h2>
          <p style={{ fontSize: "14px", color: "var(--color-text-muted)", fontWeight: 500, marginTop: "2px" }}>
            📅 {selectingInbound ? returnDate : date} | 👤 {totalPassengers} hành khách | 🎫 Hạng {cabinClass === "economy" ? "Phổ thông" : "Thương gia"}
          </p>
        </div>

        {/* Selected flight recap (for round-trip outbound selection) */}
        {selectedOutbound && (
          <div style={{
            background: "var(--color-background)",
            padding: "10px 16px",
            borderRadius: "var(--radius-md)",
            border: "1px dashed var(--color-secondary)",
            display: "flex",
            alignItems: "center",
            gap: "var(--space-md)",
            fontSize: "14px"
          }}>
            <div>
              <strong>Đã chọn chiều đi:</strong> {selectedOutbound.flightNumber} ({selectedOutbound.departureTime})
            </div>
            <button
              onClick={() => {
                setSelectedOutbound(null);
                setSelectingInbound(false);
                setSelectedInbound(null);
              }}
              style={{
                background: "transparent",
                border: "none",
                color: "var(--color-error)",
                fontWeight: "bold",
                cursor: "pointer"
              }}
            >
              Chọn lại
            </button>
          </div>
        )}
      </div>

      <div style={{
        display: "grid",
        gridTemplateColumns: "280px 1fr",
        gap: "var(--space-lg)",
        alignItems: "start"
      }}>
        {/* Sidebar Filters */}
        <aside className="card" style={{
          background: "var(--color-white)",
          padding: "var(--space-lg)",
          position: "sticky",
          top: "100px",
          display: "flex",
          flexDirection: "column",
          gap: "var(--space-lg)",
          borderRadius: "var(--radius-lg)"
        }}>
          <h3 style={{ fontSize: "16px", fontWeight: "800", color: "var(--color-primary)", display: "flex", alignItems: "center", gap: "var(--space-xs)" }}>
            <Filter size={18} /> Bộ lọc tìm kiếm
          </h3>

          {/* Filter by Airline */}
          <div style={{ borderTop: "1px solid var(--color-border-light)", paddingTop: "var(--space-md)" }}>
            <h4 style={{ fontSize: "14px", fontWeight: "700", marginBottom: "var(--space-sm)" }}>Hãng hàng không</h4>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <label style={{ display: "flex", alignItems: "center", gap: "var(--space-sm)", fontSize: "14px" }} className="cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedAirlines.includes("VN")}
                  onChange={() => handleAirlineToggle("VN")}
                  style={{ width: "16px", height: "16px" }}
                />
                Vietnam Airlines
              </label>
              <label style={{ display: "flex", alignItems: "center", gap: "var(--space-sm)", fontSize: "14px" }} className="cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedAirlines.includes("VJ")}
                  onChange={() => handleAirlineToggle("VJ")}
                  style={{ width: "16px", height: "16px" }}
                />
                Vietjet Air
              </label>
              <label style={{ display: "flex", alignItems: "center", gap: "var(--space-sm)", fontSize: "14px" }} className="cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedAirlines.includes("QH")}
                  onChange={() => handleAirlineToggle("QH")}
                  style={{ width: "16px", height: "16px" }}
                />
                Bamboo Airways
              </label>
            </div>
          </div>

          {/* Filter by Price Range */}
          <div style={{ borderTop: "1px solid var(--color-border-light)", paddingTop: "var(--space-md)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "var(--space-sm)" }}>
              <h4 style={{ fontSize: "14px", fontWeight: "700" }}>Giá tối đa</h4>
              <span style={{ fontSize: "13px", fontWeight: "600", color: "var(--color-cta)" }}>
                {maxPrice.toLocaleString()} VNĐ
              </span>
            </div>
            <input
              type="range"
              min="800000"
              max="4000000"
              step="50000"
              value={maxPrice}
              onChange={(e) => setMaxPrice(parseInt(e.target.value))}
              style={{ width: "100%", accentColor: "var(--color-cta)" }}
            />
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px", color: "var(--color-text-muted)", marginTop: "4px" }}>
              <span>800kđ</span>
              <span>4.0Mđ</span>
            </div>
          </div>

          {/* Filter by Time */}
          <div style={{ borderTop: "1px solid var(--color-border-light)", paddingTop: "var(--space-md)" }}>
            <h4 style={{ fontSize: "14px", fontWeight: "700", marginBottom: "var(--space-sm)" }}>Khung giờ cất cánh</h4>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <label style={{ display: "flex", alignItems: "center", gap: "var(--space-sm)", fontSize: "14px" }} className="cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedTimes.includes("morning")}
                  onChange={() => handleTimeToggle("morning")}
                  style={{ width: "16px", height: "16px" }}
                />
                Sáng (06:00 - 12:00)
              </label>
              <label style={{ display: "flex", alignItems: "center", gap: "var(--space-sm)", fontSize: "14px" }} className="cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedTimes.includes("afternoon")}
                  onChange={() => handleTimeToggle("afternoon")}
                  style={{ width: "16px", height: "16px" }}
                />
                Chiều (12:00 - 18:00)
              </label>
              <label style={{ display: "flex", alignItems: "center", gap: "var(--space-sm)", fontSize: "14px" }} className="cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedTimes.includes("evening")}
                  onChange={() => handleTimeToggle("evening")}
                  style={{ width: "16px", height: "16px" }}
                />
                Tối / Đêm (18:00 - 06:00)
              </label>
            </div>
          </div>
        </aside>

        {/* Flights List Area */}
        <section style={{ display: "flex", flexDirection: "column", gap: "var(--space-md)" }}>
          {/* Sorting Bar */}
          <div style={{
            background: "var(--color-white)",
            borderRadius: "var(--radius-md)",
            padding: "12px 16px",
            boxShadow: "var(--shadow-sm)",
            border: "1px solid var(--color-border-light)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "var(--space-sm)"
          }}>
            <span style={{ fontSize: "14px", color: "var(--color-text-muted)", fontWeight: 500 }}>
              Tìm thấy <strong>{sortedFlights.length}</strong> chuyến bay
            </span>

            <div style={{ display: "flex", alignItems: "center", gap: "var(--space-sm)" }}>
              <span style={{ fontSize: "14px", fontWeight: 600, color: "var(--color-text-muted)", display: "flex", alignItems: "center", gap: "4px" }}>
                <ArrowUpDown size={14} /> Sắp xếp theo:
              </span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="input cursor-pointer"
                style={{ width: "160px", padding: "6px 12px", fontSize: "14px" }}
              >
                <option value="price">Giá vé rẻ nhất</option>
                <option value="departure">Giờ bay sớm nhất</option>
                <option value="duration">Thời gian bay ngắn nhất</option>
              </select>
            </div>
          </div>

          {/* Loading Skeleton */}
          {loading ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-md)" }}>
              {[1, 2, 3].map((n) => (
                <div key={n} className="card" style={{ height: "140px", display: "flex", alignItems: "center", justifyContent: "center", opacity: 0.6 }}>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px" }}>
                    <Plane size={24} style={{ animation: "spin 1.5s linear infinite" }} />
                    <span style={{ fontSize: "14px", fontWeight: 500, color: "var(--color-text-muted)" }}>Đang tìm kiếm chuyến bay...</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <>
              {/* Flight Cards */}
              {sortedFlights.map((flight) => {
                const totalPrice = flight.priceBase + flight.priceTax;
                return (
                  <div key={flight.id} className="card" style={{
                    background: "var(--color-white)",
                    display: "grid",
                    gridTemplateColumns: "1.2fr 1fr 1fr 1fr",
                    alignItems: "center",
                    gap: "var(--space-md)",
                    padding: "var(--space-lg)"
                  }}>
                    {/* Brand Info */}
                    <div style={{ display: "flex", alignItems: "center", gap: "var(--space-md)" }}>
                      <div style={{
                        width: "42px",
                        height: "42px",
                        background: flight.airlineCode === "VN" ? "#1E3A8A" : flight.airlineCode === "VJ" ? "#EF4444" : "#10B981",
                        color: "white",
                        borderRadius: "var(--radius-md)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "20px",
                        fontWeight: "bold"
                      }}>
                        {flight.airlineCode}
                      </div>
                      <div>
                        <strong style={{ display: "block", fontSize: "15px" }}>{flight.airlineName}</strong>
                        <span style={{ fontSize: "12px", color: "var(--color-text-muted)" }}>Số hiệu: {flight.flightNumber}</span>
                      </div>
                    </div>

                    {/* Timeline Info */}
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
                      <span style={{ fontSize: "18px", fontWeight: "800", color: "var(--color-text-dark)" }}>{flight.departureTime}</span>
                      <span style={{ fontSize: "12px", color: "var(--color-text-muted)" }}>Sân bay {from}</span>
                    </div>

                    {/* Duration / Leg */}
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "2px" }}>
                      <span style={{ fontSize: "13px", fontWeight: "600", color: "var(--color-text-muted)" }}>{flight.duration}</span>
                      <div style={{ width: "80px", height: "2px", background: "var(--color-border)", position: "relative" }}>
                        <div style={{
                          position: "absolute",
                          right: "-6px",
                          top: "-4px",
                          fontSize: "10px",
                          transform: "rotate(90deg)"
                        }}>
                          ✈️
                        </div>
                      </div>
                      <span style={{ fontSize: "11px", color: "var(--color-success)", fontWeight: 500 }}>Bay thẳng</span>
                    </div>

                    {/* Pricing & Booking CTA */}
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "6px" }}>
                      <div style={{ textAlign: "right" }}>
                        <span style={{ fontSize: "20px", fontWeight: "900", color: "var(--color-cta)" }}>
                          {totalPrice.toLocaleString()} VNĐ
                        </span>
                        <span style={{ display: "block", fontSize: "11px", color: "var(--color-text-muted)" }}>Đã gồm thuế phí</span>
                      </div>
                      
                      <div style={{ display: "flex", gap: "var(--space-xs)" }}>
                        <button
                          type="button"
                          className="btn btn-text cursor-pointer"
                          onClick={() => setDetailedFlight(flight)}
                          style={{ padding: "6px 12px", fontSize: "12px", fontWeight: 700 }}
                        >
                          Chi tiết
                        </button>
                        <button
                          type="button"
                          className="btn btn-primary cursor-pointer"
                          onClick={() => handleSelectFlight(flight)}
                          style={{ padding: "8px 16px", fontSize: "14px" }}
                        >
                          Chọn chuyến
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Empty State */}
              {sortedFlights.length === 0 && (
                <div className="card" style={{
                  textAlign: "center",
                  padding: "var(--space-3xl) var(--space-md)",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "var(--space-md)"
                }}>
                  <AlertCircle size={48} color="var(--color-border)" />
                  <div>
                    <h3 style={{ fontSize: "18px", fontWeight: "700" }}>Không có chuyến bay phù hợp</h3>
                    <p style={{ fontSize: "14px", color: "var(--color-text-muted)", marginTop: "4px" }}>
                      Vui lòng thay đổi bộ lọc, khoảng giá, hoặc chọn ngày đi khác để xem thêm chuyến bay.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedAirlines([]);
                      setMaxPrice(3000000);
                      setSelectedTimes([]);
                    }}
                    className="btn btn-secondary cursor-pointer"
                    style={{ marginTop: "var(--space-sm)" }}
                  >
                    Xóa tất cả bộ lọc
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </div>

      {/* Flight Detail Drawer / Modal Overlay */}
      {detailedFlight && (
        <div className="modal-overlay" onClick={() => setDetailedFlight(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid var(--color-border-light)", paddingBottom: "var(--space-sm)", marginBottom: "var(--space-md)" }}>
              <h3 style={{ fontSize: "18px", fontWeight: "800", color: "var(--color-primary)" }}>
                Chi tiết chuyến bay {detailedFlight.flightNumber}
              </h3>
              <button 
                onClick={() => setDetailedFlight(null)} 
                className="cursor-pointer"
                style={{ background: "transparent", border: "none", color: "var(--color-text-muted)" }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Details Grid */}
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-md)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", background: "var(--color-background)", padding: "12px", borderRadius: "var(--radius-md)" }}>
                <div>
                  <strong>Hãng hàng không</strong>
                  <div>{detailedFlight.airlineName}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <strong>Loại máy bay</strong>
                  <div>{detailedFlight.aircraftType}</div>
                </div>
              </div>

              <div>
                <h4 style={{ fontWeight: "700", fontSize: "14px", marginBottom: "var(--space-sm)" }}>Hành trình chặng bay</h4>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <span style={{ fontSize: "16px", fontWeight: "800" }}>{detailedFlight.departureTime}</span>
                    <span style={{ display: "block", fontSize: "12px", color: "var(--color-text-muted)" }}>Sân bay đi ({from})</span>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                    <span style={{ fontSize: "12px", color: "var(--color-text-muted)" }}>{detailedFlight.duration}</span>
                    <span style={{ fontSize: "11px", color: "var(--color-success)", fontWeight: 600 }}>Bay thẳng</span>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <span style={{ fontSize: "16px", fontWeight: "800" }}>{detailedFlight.arrivalTime}</span>
                    <span style={{ display: "block", fontSize: "12px", color: "var(--color-text-muted)" }}>Sân bay đến ({to})</span>
                  </div>
                </div>
              </div>

              {/* Fare conditions */}
              <div style={{ borderTop: "1px solid var(--color-border-light)", paddingTop: "var(--space-md)" }}>
                <h4 style={{ fontWeight: "700", fontSize: "14px", marginBottom: "var(--space-sm)" }}>Quy định hành lý & Điều kiện vé</h4>
                
                <div style={{ display: "flex", flexDirection: "column", gap: "10px", fontSize: "13px" }}>
                  <div style={{ display: "flex", gap: "var(--space-sm)" }}>
                    <Briefcase size={16} color="var(--color-success)" style={{ flexShrink: 0 }} />
                    <div>
                      <strong>Hành lý xách tay:</strong> 1 kiện 7kg đã kèm sẵn.
                    </div>
                  </div>
                  
                  <div style={{ display: "flex", gap: "var(--space-sm)" }}>
                    <Briefcase size={16} color="var(--color-success)" style={{ flexShrink: 0 }} />
                    <div>
                      <strong>Hành lý ký gửi:</strong> {detailedFlight.airlineCode === "VJ" ? "Chưa bao gồm (phải mua thêm)" : "Đã kèm 20kg ký gửi."}
                    </div>
                  </div>

                  <div style={{ display: "flex", gap: "var(--space-sm)" }}>
                    <ShieldAlert size={16} color="var(--color-cta)" style={{ flexShrink: 0 }} />
                    <div>
                      <strong>Điều kiện hoàn / đổi vé:</strong> Hỗ trợ đổi ngày bay trước 24 giờ khởi hành (phí thay đổi + chênh lệch giá vé). Không hỗ trợ hoàn vé trừ trường hợp hủy chuyến do hãng bay.
                    </div>
                  </div>
                </div>
              </div>

              {/* Price Breakdown */}
              <div style={{ borderTop: "1px solid var(--color-border-light)", paddingTop: "var(--space-md)", background: "rgba(249, 115, 22, 0.05)", padding: "12px", borderRadius: "var(--radius-md)" }}>
                <h4 style={{ fontWeight: "700", fontSize: "14px", marginBottom: "8px", color: "var(--color-cta)" }}>Bảng chi tiết giá vé</h4>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", marginBottom: "4px" }}>
                  <span>Giá vé gốc (Base Fare):</span>
                  <strong>{detailedFlight.priceBase.toLocaleString()} VNĐ</strong>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", marginBottom: "8px" }}>
                  <span>Thuế & Phí nhà nước:</span>
                  <strong>{detailedFlight.priceTax.toLocaleString()} VNĐ</strong>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "15px", fontWeight: "800", borderTop: "1px solid var(--color-border-light)", paddingTop: "8px" }}>
                  <span>Tổng tiền thanh toán:</span>
                  <span style={{ color: "var(--color-cta)" }}>{(detailedFlight.priceBase + detailedFlight.priceTax).toLocaleString()} VNĐ</span>
                </div>
              </div>
            </div>
            
            <button
              onClick={() => setDetailedFlight(null)}
              className="btn btn-secondary cursor-pointer"
              style={{ width: "100%", marginTop: "var(--space-md)" }}
            >
              Đóng chi tiết
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function FlightsPage() {
  return (
    <Suspense fallback={
      <div className="container" style={{ textAlign: "center", padding: "100px 0" }}>
        <Plane size={36} style={{ animation: "spin 1.5s linear infinite", margin: "0 auto 12px auto" }} />
        <p>Đang tải dữ liệu chuyến bay...</p>
      </div>
    }>
      <FlightsContent />
    </Suspense>
  );
}
