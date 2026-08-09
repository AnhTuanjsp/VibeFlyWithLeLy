"use client";

import { useEffect, useState } from "react";
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  Loader2, 
  AlertCircle,
  ArrowRight,
  Calendar,
  DollarSign
} from "lucide-react";

const AIRPORTS = [
  { code: "HAN", city: "Hà Nội" },
  { code: "SGN", city: "TP. Hồ Chí Minh" },
  { code: "DAD", city: "Đà Nẵng" },
  { code: "CXR", city: "Nha Trang" },
  { code: "PQC", city: "Phú Quốc" },
];

const AIRLINES = [
  { code: "VN", name: "Vietnam Airlines" },
  { code: "VJ", name: "Vietjet Air" },
  { code: "QH", name: "Bamboo Airways" },
];

export default function AdminFlights() {
  const [flights, setFlights] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  
  // Search & Pagination
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [limit] = useState(15);

  // Form modal state
  const [showModal, setShowModal] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [editingId, setEditingId] = useState("");

  // Form Fields state
  const [flightNumber, setFlightNumber] = useState("");
  const [airlineCode, setAirlineCode] = useState("VN");
  const [departureAirportCode, setDepartureAirportCode] = useState("HAN");
  const [arrivalAirportCode, setArrivalAirportCode] = useState("SGN");
  const [departureTime, setDepartureTime] = useState("2026-09-01T08:00");
  const [arrivalTime, setArrivalTime] = useState("2026-09-01T10:15");
  const [priceBase, setPriceBase] = useState(1200000);
  const [priceTax, setPriceTax] = useState(350000);
  const [seatsAvailable, setSeatsAvailable] = useState(120);
  const [aircraftType, setAircraftType] = useState("Airbus A321");

  const fetchFlights = async () => {
    const token = localStorage.getItem("token");
    setLoading(true);
    try {
      const url = new URL("http://localhost:3001/api/v1/admin/flights");
      url.searchParams.append("page", page.toString());
      url.searchParams.append("limit", limit.toString());
      if (search) url.searchParams.append("q", search);

      const res = await fetch(url.toString(), {
        headers: { "Authorization": `Bearer ${token}` }
      });

      if (!res.ok) throw new Error("Không thể tải danh sách chuyến bay");
      const data = await res.json();
      setFlights(data.flights);
      setTotal(data.total);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFlights();
  }, [page]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchFlights();
  };

  const handleOpenCreateModal = () => {
    setModalMode("create");
    setEditingId("");
    setFlightNumber("");
    setAirlineCode("VN");
    setDepartureAirportCode("HAN");
    setArrivalAirportCode("SGN");
    setDepartureTime("2026-09-01T08:00");
    setArrivalTime("2026-09-01T10:15");
    setPriceBase(1200000);
    setPriceTax(350000);
    setSeatsAvailable(120);
    setAircraftType("Airbus A321");
    setShowModal(true);
  };

  const handleOpenEditModal = (flight: any) => {
    setModalMode("edit");
    setEditingId(flight.id);
    setFlightNumber(flight.flightNumber);
    setAirlineCode(flight.airlineCode);
    setDepartureAirportCode(flight.departureAirportCode);
    setArrivalAirportCode(flight.arrivalAirportCode);
    
    // Format date string to fit datetime-local inputs
    const depDate = new Date(flight.departureTime);
    const arrDate = new Date(flight.arrivalTime);
    
    const pad = (num: number) => num.toString().padStart(2, '0');
    const formatToInputDate = (d: Date) => {
      return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
    };

    setDepartureTime(formatToInputDate(depDate));
    setArrivalTime(formatToInputDate(arrDate));
    setPriceBase(flight.priceBase);
    setPriceTax(flight.priceTax);
    setSeatsAvailable(flight.seatsAvailable);
    setAircraftType(flight.aircraftType);
    setShowModal(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);
    setError("");

    const token = localStorage.getItem("token");
    const payload = {
      flightNumber,
      airlineCode,
      departureAirportCode,
      arrivalAirportCode,
      departureTime: new Date(departureTime).toISOString(),
      arrivalTime: new Date(arrivalTime).toISOString(),
      priceBase,
      priceTax,
      seatsAvailable,
      aircraftType
    };

    try {
      let res;
      if (modalMode === "create") {
        res = await fetch("http://localhost:3001/api/v1/admin/flights", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch(`http://localhost:3001/api/v1/admin/flights/${editingId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify(payload),
        });
      }

      if (!res.ok) throw new Error("Thao tác thất bại");
      
      setShowModal(false);
      fetchFlights();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteFlight = async (id: string) => {
    if (!confirm("Bạn có chắc chắn muốn xóa chuyến bay này?")) return;
    const token = localStorage.getItem("token");

    try {
      const res = await fetch(`http://localhost:3001/api/v1/admin/flights/${id}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (!res.ok) throw new Error("Xóa chuyến bay thất bại");
      fetchFlights();
    } catch (e: any) {
      setError(e.message);
    }
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div>
      {/* Title */}
      <div style={{ marginBottom: "var(--space-lg)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h1 style={{
            fontSize: "36px",
            fontWeight: "900",
            color: "#0F172A",
            letterSpacing: "-0.04em",
            marginBottom: "var(--space-xs)"
          }}>
            Quản Lý Chuyến Bay
          </h1>
          <p style={{ color: "#64748B", margin: 0 }}>Thêm mới, chỉnh sửa thông tin lịch bay và cấu hình giá vé chặng nội địa</p>
        </div>
        <button
          onClick={handleOpenCreateModal}
          className="btn btn-primary cursor-pointer"
          style={{
            border: "none",
            display: "flex",
            alignItems: "center",
            gap: "6px"
          }}
        >
          <Plus size={18} />
          <span>Thêm Chuyến Bay</span>
        </button>
      </div>

      {/* Filter panel */}
      <div style={{
        background: "white",
        borderRadius: "12px",
        border: "1px solid #E2E8F0",
        padding: "16px",
        marginBottom: "var(--space-lg)"
      }}>
        <form onSubmit={handleSearchSubmit} style={{ display: "flex", gap: "8px" }}>
          <div style={{ position: "relative", flex: 1 }}>
            <Search size={18} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "#94A3B8" }} />
            <input
              type="text"
              placeholder="Tìm chuyến bay theo số hiệu, điểm xuất phát hoặc loại tàu bay..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input"
              style={{ width: "100%", paddingLeft: "40px", boxSizing: "border-box" }}
            />
          </div>
          <button type="submit" className="btn btn-primary cursor-pointer" style={{ border: "none" }}>
            Lọc kết quả
          </button>
        </form>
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
          marginBottom: "var(--space-md)"
        }}>
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* Flights Table */}
      <div style={{
        background: "white",
        borderRadius: "16px",
        border: "1px solid #E2E8F0",
        boxShadow: "var(--shadow-sm)",
        overflow: "hidden"
      }}>
        {loading ? (
          <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "300px" }}>
            <Loader2 size={36} className="animate-spin" style={{ color: "var(--color-primary)" }} />
          </div>
        ) : (
          <>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
                <thead>
                  <tr style={{ borderBottom: "2px solid #F1F5F9", color: "#475569", fontSize: "13px", fontWeight: 700, background: "#F8FAFC" }}>
                    <th style={{ padding: "16px" }}>SỐ HIỆU</th>
                    <th style={{ padding: "16px" }}>HÃNG BAY</th>
                    <th style={{ padding: "16px" }}>HÀNH TRÌNH</th>
                    <th style={{ padding: "16px" }}>THỜI GIAN KHỞI HÀNH</th>
                    <th style={{ padding: "16px" }}>GIÁ CƠ BẢN</th>
                    <th style={{ padding: "16px" }}>SỨC CHỨA CÒN</th>
                    <th style={{ padding: "16px", textAlign: "center" }}>THAO TÁC</th>
                  </tr>
                </thead>
                <tbody>
                  {flights.map((f: any) => (
                    <tr key={f.id} style={{ borderBottom: "1px solid #F1F5F9", fontSize: "14px", color: "#334155" }} className="table-row">
                      <td style={{ padding: "16px", fontWeight: "800", color: "var(--color-primary)" }}>{f.flightNumber}</td>
                      <td style={{ padding: "16px" }}>{f.airline?.name || f.airlineCode}</td>
                      <td style={{ padding: "16px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "6px", fontWeight: 600 }}>
                          <span>{f.departureAirportCode}</span>
                          <ArrowRight size={12} style={{ color: "#64748B" }} />
                          <span>{f.arrivalAirportCode}</span>
                        </div>
                      </td>
                      <td style={{ padding: "16px" }}>
                        <div>{new Date(f.departureTime).toLocaleString("vi-VN")}</div>
                        <div style={{ fontSize: "12px", color: "#64748B" }}>Tới: {new Date(f.arrivalTime).toLocaleTimeString("vi-VN")}</div>
                      </td>
                      <td style={{ padding: "16px", fontWeight: 700, color: "var(--color-cta)" }}>
                        {f.priceBase.toLocaleString("vi-VN")} VND
                      </td>
                      <td style={{ padding: "16px" }}>
                        <span style={{ fontWeight: 600 }}>{f.seatsAvailable} ghế</span>
                        <div style={{ fontSize: "11px", color: "#64748B" }}>{f.aircraftType}</div>
                      </td>
                      <td style={{ padding: "16px", textAlign: "center" }}>
                        <div style={{ display: "flex", gap: "8px", justifyContent: "center" }}>
                          <button
                            onClick={() => handleOpenEditModal(f)}
                            className="cursor-pointer"
                            style={{
                              background: "none",
                              border: "1px solid #E2E8F0",
                              borderRadius: "6px",
                              padding: "6px",
                              color: "var(--color-primary)"
                            }}
                          >
                            <Edit2 size={14} />
                          </button>
                          <button
                            onClick={() => handleDeleteFlight(f.id)}
                            className="cursor-pointer"
                            style={{
                              background: "none",
                              border: "1px solid #E2E8F0",
                              borderRadius: "6px",
                              padding: "6px",
                              color: "#EF4444"
                            }}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div style={{ display: "flex", justifyContent: "center", gap: "8px", padding: "16px", borderTop: "1px solid #F1F5F9" }}>
                <button
                  disabled={page === 1}
                  onClick={() => setPage(prev => prev - 1)}
                  className="cursor-pointer"
                  style={{ padding: "6px 12px", borderRadius: "6px", border: "1px solid #E2E8F0", background: "white", fontWeight: 600 }}
                >
                  Trước
                </button>
                <span style={{ display: "flex", alignItems: "center", fontSize: "14px", color: "#475569" }}>
                  Trang {page} / {totalPages}
                </span>
                <button
                  disabled={page === totalPages}
                  onClick={() => setPage(prev => prev + 1)}
                  className="cursor-pointer"
                  style={{ padding: "6px 12px", borderRadius: "6px", border: "1px solid #E2E8F0", background: "white", fontWeight: 600 }}
                >
                  Sau
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Create / Edit Modal Form */}
      {showModal && (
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
            maxWidth: "600px",
            boxShadow: "var(--shadow-xl)",
            position: "relative"
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid #E2E8F0", paddingBottom: "12px", marginBottom: "16px" }}>
              <h3 style={{ margin: 0, fontSize: "18px", fontWeight: "700", color: "#1E293B" }}>
                {modalMode === "create" ? "Thêm Chuyến Bay Mới" : "Chỉnh Sửa Chuyến Bay"}
              </h3>
              <button onClick={() => setShowModal(false)} className="cursor-pointer" style={{ background: "none", border: "none", fontSize: "20px", color: "#64748B" }}>
                &times;
              </button>
            </div>

            <form onSubmit={handleFormSubmit} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                <div>
                  <label style={{ display: "block", fontSize: "13px", fontWeight: "600", marginBottom: "4px" }}>Số hiệu chuyến bay</label>
                  <input
                    type="text"
                    required
                    placeholder="VN216"
                    value={flightNumber}
                    onChange={(e) => setFlightNumber(e.target.value)}
                    className="input"
                    style={{ width: "100%", boxSizing: "border-box" }}
                  />
                </div>
                
                <div>
                  <label style={{ display: "block", fontSize: "13px", fontWeight: "600", marginBottom: "4px" }}>Hãng hàng không</label>
                  <select
                    value={airlineCode}
                    onChange={(e) => setAirlineCode(e.target.value)}
                    className="input"
                    style={{ width: "100%", boxSizing: "border-box" }}
                  >
                    {AIRLINES.map(a => <option key={a.code} value={a.code}>{a.name}</option>)}
                  </select>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                <div>
                  <label style={{ display: "block", fontSize: "13px", fontWeight: "600", marginBottom: "4px" }}>Sân bay Đi (Từ)</label>
                  <select
                    value={departureAirportCode}
                    onChange={(e) => setDepartureAirportCode(e.target.value)}
                    className="input"
                    style={{ width: "100%", boxSizing: "border-box" }}
                  >
                    {AIRPORTS.map(a => <option key={a.code} value={a.code}>{a.code} - {a.city}</option>)}
                  </select>
                </div>
                
                <div>
                  <label style={{ display: "block", fontSize: "13px", fontWeight: "600", marginBottom: "4px" }}>Sân bay Đến (Tới)</label>
                  <select
                    value={arrivalAirportCode}
                    onChange={(e) => setArrivalAirportCode(e.target.value)}
                    className="input"
                    style={{ width: "100%", boxSizing: "border-box" }}
                  >
                    {AIRPORTS.map(a => <option key={a.code} value={a.code}>{a.code} - {a.city}</option>)}
                  </select>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                <div>
                  <label style={{ display: "block", fontSize: "13px", fontWeight: "600", marginBottom: "4px" }}>Thời gian khởi hành</label>
                  <input
                    type="datetime-local"
                    required
                    value={departureTime}
                    onChange={(e) => setDepartureTime(e.target.value)}
                    className="input"
                    style={{ width: "100%", boxSizing: "border-box" }}
                  />
                </div>
                
                <div>
                  <label style={{ display: "block", fontSize: "13px", fontWeight: "600", marginBottom: "4px" }}>Thời gian đến</label>
                  <input
                    type="datetime-local"
                    required
                    value={arrivalTime}
                    onChange={(e) => setArrivalTime(e.target.value)}
                    className="input"
                    style={{ width: "100%", boxSizing: "border-box" }}
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                <div>
                  <label style={{ display: "block", fontSize: "13px", fontWeight: "600", marginBottom: "4px" }}>Giá vé cơ bản (VND)</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={priceBase}
                    onChange={(e) => setPriceBase(Number(e.target.value))}
                    className="input"
                    style={{ width: "100%", boxSizing: "border-box" }}
                  />
                </div>
                
                <div>
                  <label style={{ display: "block", fontSize: "13px", fontWeight: "600", marginBottom: "4px" }}>Thuế & Phí (VND)</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={priceTax}
                    onChange={(e) => setPriceTax(Number(e.target.value))}
                    className="input"
                    style={{ width: "100%", boxSizing: "border-box" }}
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                <div>
                  <label style={{ display: "block", fontSize: "13px", fontWeight: "600", marginBottom: "4px" }}>Số ghế trống có sẵn</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={seatsAvailable}
                    onChange={(e) => setSeatsAvailable(Number(e.target.value))}
                    className="input"
                    style={{ width: "100%", boxSizing: "border-box" }}
                  />
                </div>
                
                <div>
                  <label style={{ display: "block", fontSize: "13px", fontWeight: "600", marginBottom: "4px" }}>Loại tàu bay</label>
                  <input
                    type="text"
                    required
                    value={aircraftType}
                    onChange={(e) => setAircraftType(e.target.value)}
                    placeholder="Airbus A321 / Boeing 787"
                    className="input"
                    style={{ width: "100%", boxSizing: "border-box" }}
                  />
                </div>
              </div>

              <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end", marginTop: "12px" }}>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="btn btn-secondary cursor-pointer"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  disabled={formLoading}
                  className="btn btn-primary cursor-pointer"
                  style={{
                    border: "none",
                    display: "flex",
                    alignItems: "center",
                    gap: "6px"
                  }}
                >
                  {formLoading ? <Loader2 size={16} className="animate-spin" /> : "Xác nhận lưu"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style jsx global>{`
        .table-row:hover {
          background-color: #F8FAFC;
        }
      `}</style>
    </div>
  );
}
