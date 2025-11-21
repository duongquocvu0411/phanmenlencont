// src/components/ContHistoryModal.jsx
import React, { useEffect, useState, useRef } from "react";
import { Modal, Button, Table, Spinner } from "react-bootstrap";
import { toast } from "react-toastify";
import { getContHistory } from "../../api/loadCont.api";


/**
 * ContHistoryModal
 * props:
 *  - show: boolean
 *  - onHide: fn
 *  - cont: object | null
 *
 * Behavior:
 *  - fetch history when shown and when cont changes
 *  - supports simple pagination (prev/next), page size select
 *  - shows loading / error states and allows refresh
 */

const PAGE_SIZES = [10, 20, 50];

const ContHistoryModal = ({ show, onHide, cont }) => {
  const contId = cont ? String(cont.id) : null;

  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState({ page: 1, limit: 20, total: 0 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // control variables
  const mountedRef = useRef(false);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // reset when cont changes or modal hidden
  useEffect(() => {
    if (!show) {
      setRows([]);
      setMeta({ page: 1, limit: 20, total: 0 });
      setError(null);
      setLoading(false);
      return;
    }
    // when shown and cont exists -> fetch
    fetchPage(1, meta.limit);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [show, cont]);

  const fetchPage = async (page = 1, limit = meta.limit) => {
    if (!contId) return;
    setLoading(true);
    setError(null);
    try {
      const resp = await getContHistory(contId, {
        page,
        limit,
        sortBy: "createdAt",
        order: "DESC",
      });
      // getContHistory returns { data, meta }
      const { data, meta: m } = resp;
      if (!mountedRef.current) return;
      setRows(Array.isArray(data) ? data : []);
      setMeta(m || { page, limit, total: Array.isArray(data) ? data.length : 0 });
    } catch (err) {
      console.error("load history failed", err);
      if (!mountedRef.current) return;
      setError(err);
      toast.error(err?.message || "Lấy lịch sử thất bại");
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  };

  const handlePrev = () => {
    if (meta.page > 1) fetchPage(meta.page - 1, meta.limit);
  };
  const handleNext = () => {
    const last = Math.ceil((meta.total || 0) / meta.limit) || 1;
    if (meta.page < last) fetchPage(meta.page + 1, meta.limit);
  };
  const handlePageSize = (e) => {
    const newLimit = Number(e.target.value) || 20;
    fetchPage(1, newLimit);
  };
  const handleRefresh = () => {
    fetchPage(meta.page || 1, meta.limit || 20);
  };

  return (
    <Modal show={show} onHide={onHide} size="lg" centered>
      <Modal.Header closeButton>
        <Modal.Title>
          Lịch sử lên cont {cont ? `${cont.name} (id: ${cont.id})` : ""}
        </Modal.Title>
      </Modal.Header>

      <Modal.Body>
        {!cont ? (
          <div style={{ padding: 12, textAlign: "center", color: "#666" }}>
            Chưa chọn cont để xem lịch sử.
          </div>
        ) : (
          <>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <div style={{ color: "#444" }}>
                Hiển thị <strong>{rows.length}</strong> bản ghi — Tổng <strong>{meta.total}</strong>
              </div>

              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <label style={{ fontSize: 13, color: "#666" }}>
                  Số / trang{" "}
                  <select value={meta.limit} onChange={handlePageSize} style={{ marginLeft: 6 }}>
                    {PAGE_SIZES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </label>

                <Button variant="outline-secondary" size="sm" onClick={handlePrev} disabled={meta.page <= 1 || loading}>
                  Prev
                </Button>
                <Button variant="outline-secondary" size="sm" onClick={handleNext} disabled={loading || (meta.page * meta.limit >= meta.total)}>
                  Next
                </Button>

                <Button variant="outline-primary" size="sm" onClick={handleRefresh} disabled={loading}>
                  {loading ? <><Spinner animation="border" size="sm" /> Đang tải</> : "Làm mới"}
                </Button>
              </div>
            </div>

            {loading ? (
              <div style={{ textAlign: "center", padding: 20 }}>
                <Spinner animation="border" />
              </div>
            ) : error ? (
              <div style={{ padding: 12, textAlign: "center", color: "crimson" }}>
                Lấy lịch sử thất bại: {error?.message || "Lỗi"}
              </div>
            ) : rows.length === 0 ? (
              <div style={{ padding: 12, textAlign: "center", color: "#555" }}>
                Chưa có lịch sử cho cont này.
              </div>
            ) : (
              <>
                <Table bordered hover responsive size="sm">
                  <thead>
                    <tr style={{ background: "#f7f7f7" }}>
                      <th style={{ width: 60 }}>STT</th>
                      <th>Model</th>
                      <th style={{ width: 120 }}>Số lượng</th>
                      <th style={{ width: 160 }}>Lần lên cont thứ</th>
                      <th style={{ width: 180 }}>Thời gian</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r, idx) => (
                      <tr key={r.id || `${idx}`}>
                        <td>{(meta.page - 1) * meta.limit + idx + 1}</td>
                        <td style={{ wordBreak: "break-all" }}>{r.model}</td>
                        <td style={{ textAlign: "center" }}>{r.quantity ?? r.qty}</td>
                        <td style={{ textAlign: "center" }}>{r.times ?? r.attempt}</td>
                        <td style={{ textAlign: "center" }}>{new Date(r.createdAt).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 8, color: "#666" }}>
                  <div>
                    Trang <strong>{meta.page}</strong> / <strong>{Math.max(1, Math.ceil((meta.total || 0) / meta.limit || 1))}</strong>
                  </div>
                  <div> Tổng: <strong>{meta.total}</strong> bản ghi</div>
                </div>
              </>
            )}
          </>
        )}
      </Modal.Body>

      <Modal.Footer>
        <Button variant="secondary" onClick={onHide}>
          Đóng
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default ContHistoryModal;
