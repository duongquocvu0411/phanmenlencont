// src/components/ContSelector.jsx
import React, { useEffect, useMemo, useState } from "react";
import { Modal, Button, ListGroup, Spinner, Form, Row, Col, InputGroup, Pagination } from "react-bootstrap";
import { toast } from "react-toastify";
import { fetchConts } from "../api/mockApi";

/**
 * ContSelector with:
 * - search by id/name/status
 * - filter by status (All / open / closed / success / maintenance)
 * - client-side pagination (20 items per page) using react-bootstrap Pagination
 *
 * Props:
 * - show: boolean
 * - onHide: fn
 * - onSelect: fn(cont)
 */

const PAGE_SIZE = 20;

const statusOptions = [
  { value: "all", label: "Tất cả" },
  { value: "open", label: "Open" },
  { value: "closed", label: "Closed" },
  { value: "success", label: "Success" },
  { value: "maintenance", label: "Maintenance" },
];

const ContSelector = ({ show, onHide, onSelect }) => {
  const [loading, setLoading] = useState(false);
  const [conts, setConts] = useState([]);
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (!show) return;
    let mounted = true;

    const load = async () => {
      if (!mounted) return;
      setLoading(true);
      try {
        const data = await fetchConts();
        if (!mounted) return;
        setConts(data || []);
        setSelectedId(null);
        setQuery("");
        setStatusFilter("all");
        setPage(1);
      } catch (err) {
        console.error("fetchConts error", err);
        if (mounted) toast.error("Lấy danh sách cont thất bại");
      } finally {
        if (mounted) setLoading(false);
      }
    };

    load();
    return () => {
      mounted = false;
    };
  }, [show]);

  // filtered list
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return conts.filter((c) => {
      const matchesStatus = statusFilter === "all" ? true : String(c.status).toLowerCase() === statusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;
      return String(c.id).toLowerCase().includes(q) || c.name.toLowerCase().includes(q) || c.status.toLowerCase().includes(q);
    });
  }, [conts, query, statusFilter]);

  // pagination
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  useEffect(() => {
    // reset to page 1 when filters change
    setPage(1);
  }, [query, statusFilter, show]);

  const startIndex = (page - 1) * PAGE_SIZE;
  const pageItems = filtered.slice(startIndex, startIndex + PAGE_SIZE);

  const handleConfirm = () => {
    const cont = conts.find((c) => String(c.id) === String(selectedId));
    if (!cont) {
      toast.info("Chọn 1 cont trước khi tiếp tục");
      return;
    }
    onSelect(cont);
    onHide();
  };

  const jumpToPage = (p) => {
    const np = Math.max(1, Math.min(totalPages, p));
    setPage(np);
  };

  // build page numbers for Pagination (compact with ellipses)
  const pageElements = useMemo(() => {
    const items = [];
    const maxButtons = 7;
    if (totalPages <= maxButtons) {
      for (let i = 1; i <= totalPages; i++) items.push(i);
      return items;
    }
    const left = Math.max(2, page - 2);
    const right = Math.min(totalPages - 1, page + 2);
    items.push(1);
    if (left > 2) items.push("left-ellipsis");
    for (let i = left; i <= right; i++) items.push(i);
    if (right < totalPages - 1) items.push("right-ellipsis");
    items.push(totalPages);
    return items;
  }, [totalPages, page]);

  return (
    <Modal show={show} onHide={onHide} size="lg" centered backdrop="static" keyboard={false}>
      <Modal.Header closeButton>
        <Modal.Title>Chọn container (cont) để quét</Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <Row className="mb-2" style={{ gap: 8 }}>
          <Col xs={12} md={6}>
            <InputGroup>
              <Form.Control placeholder="Tìm kiếm id / name / status..." value={query} onChange={(e) => setQuery(e.target.value)} />
              <Button variant="outline-secondary" onClick={() => setQuery("")}>
                Xóa
              </Button>
            </InputGroup>
          </Col>

          <Col xs={12} md={3}>
            <Form.Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              {statusOptions.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </Form.Select>
          </Col>

          <Col xs={12} md={3} style={{ textAlign: "right" }}>
            <div style={{ fontSize: 13, color: "#555" }}>
              Tổng: <strong>{total}</strong> — Trang{" "}
              <strong>
                {total === 0 ? 0 : page}/{totalPages}
              </strong>
            </div>
          </Col>
        </Row>

        {loading ? (
          <div style={{ textAlign: "center", padding: 40 }}>
            <Spinner animation="border" />
          </div>
        ) : (
          <>
            <ListGroup>
              {pageItems.map((c) => (
                <ListGroup.Item
                  key={c.id}
                  action
                  active={String(selectedId) === String(c.id)}
                  onClick={() => setSelectedId(String(c.id))}
                  style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}
                >
                  <div>
                    <div style={{ fontWeight: 600 }}>{c.name}</div>
                    <div style={{ fontSize: 12, color: "#666" }}>
                      id: {c.id} — status: {c.status}
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div>
                      <small style={{ color: c.status === "success" ? "green" : c.status === "closed" ? "red" : "#666" }}>
                        {c.status}
                      </small>
                    </div>
                  </div>
                </ListGroup.Item>
              ))}

              {pageItems.length === 0 && <div style={{ padding: 12 }}>Không tìm thấy cont</div>}
            </ListGroup>

            {/* Pagination (react-bootstrap) */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 12 }}>
              <div>
                <Pagination size="sm">
                  <Pagination.Prev onClick={() => jumpToPage(page - 1)} disabled={page <= 1} />
                  {pageElements.map((p, idx) => {
                    if (p === "left-ellipsis" || p === "right-ellipsis") {
                      return <Pagination.Ellipsis key={`e-${idx}`} disabled />;
                    }
                    return (
                      <Pagination.Item key={`p-${p}`} active={p === page} onClick={() => jumpToPage(p)}>
                        {p}
                      </Pagination.Item>
                    );
                  })}
                  <Pagination.Next onClick={() => jumpToPage(page + 1)} disabled={page >= totalPages} />
                </Pagination>
              </div>

              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <Form.Control
                  size="sm"
                  style={{ width: 80 }}
                  value={page}
                  onChange={(e) => {
                    const v = Number(e.target.value || 1);
                    if (!Number.isNaN(v)) jumpToPage(v);
                  }}
                />
                <div style={{ fontSize: 13, color: "#555" }}>
                  / <strong>{totalPages}</strong>
                </div>
              </div>
            </div>
          </>
        )}
      </Modal.Body>

      <Modal.Footer>
        <Button variant="secondary" onClick={onHide}>
          Hủy
        </Button>
        <Button variant="primary" onClick={handleConfirm} disabled={!selectedId}>
          Chọn cont
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default ContSelector;
