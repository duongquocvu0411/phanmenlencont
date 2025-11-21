// src/components/ContLoadedListModal.jsx
import React, { useEffect, useMemo, useState } from "react";
import { Modal, Button, Table } from "react-bootstrap";
import { toast } from "react-toastify";

/**
 * ContLoadedListModal (inline edit)
 * - click vào ô "Đã lên" => chuyển thành input, edit ngay
 * - validation: 0 <= loadedQty <= totalQty
 * - remainingQty, status cập nhật tự động
 * - nếu cont.status === "success" => disable edit
 *
 * ESLint-friendly: lazy init + async reset
 */

const sampleLoadedList = {
  1: [
    { id: 1, model: "Model-A", totalQty: 20, loadedQty: 12 },
    { id: 2, model: "Model-B", totalQty: 10, loadedQty: 10 },
  ],
  2: [
    { id: 1, model: "Widget-X", totalQty: 30, loadedQty: 20 },
    { id: 2, model: "Widget-Y", totalQty: 7, loadedQty: 7 },
  ],
  42: [{ id: 1, model: "Thing-Prime", totalQty: 1, loadedQty: 1 }],
};

const deriveStatus = (loaded, total) => {
  if (loaded >= total) return "hoàn thành";
  if (loaded > 0) return "đang lên";
  return "chưa lên";
};

const ContLoadedListModal = ({ show, onHide, cont }) => {
  const contId = cont ? String(cont.id) : null;

  const initialRows = useMemo(() => {
    if (!contId || !sampleLoadedList[contId]) return [];
    return sampleLoadedList[contId].map((r) => {
      const total = Number(r.totalQty || 0);
      const loaded = Number(r.loadedQty || 0);
      return {
        id: Number(r.id),
        model: r.model,
        totalQty: total,
        loadedQty: loaded,
        remainingQty: Math.max(0, total - loaded),
        status: deriveStatus(loaded, total),
        error: null,
      };
    });
  }, [contId]);

  // lazy init rows to avoid sync setState inside effect
  const [rows, setRows] = useState(() => initialRows);

  // editing state: which row.id is being edited and current edit value (string)
  const [editingId, setEditingId] = useState(null);
  const [editingValue, setEditingValue] = useState("");

  // reset rows when cont or show changes (async to avoid eslint warning)
  useEffect(() => {
    let t = null;
    t = setTimeout(() => {
      setRows(initialRows);
      setEditingId(null);
      setEditingValue("");
    }, 0);
    return () => clearTimeout(t);
  }, [initialRows, show]);

  const contIsFinalized = cont && String(cont.status || "").toLowerCase() === "success";

  const startEdit = (row) => {
    if (contIsFinalized) return;
    setEditingId(row.id);
    setEditingValue(String(row.loadedQty));
    // focus handled by browser if you want to programmatically focus, add ref per input
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditingValue("");
  };

  const commitEdit = (rowIdx) => {
    const cur = rows[rowIdx];
    if (!cur) return;

    // parse
    if (editingValue === "") {
      // invalid: empty
      setRows((prev) => {
        const cp = prev.map((r) => ({ ...r }));
        cp[rowIdx].error = "Không được để trống";
        return cp;
      });
      return;
    }

    const v = Number(editingValue);

    if (Number.isNaN(v) || !Number.isFinite(v)) {
      setRows((prev) => {
        const cp = prev.map((r) => ({ ...r }));
        cp[rowIdx].error = "Giá trị không hợp lệ";
        return cp;
      });
      return;
    }

    if (v < 0) {
      setRows((prev) => {
        const cp = prev.map((r) => ({ ...r }));
        cp[rowIdx].error = "Không được nhập số âm";
        return cp;
      });
      return;
    }

    if (v > cur.totalQty) {
      setRows((prev) => {
        const cp = prev.map((r) => ({ ...r }));
        cp[rowIdx].error = `Không được lớn hơn tổng (${cur.totalQty})`;
        return cp;
      });
      return;
    }

    // valid -> apply
    setRows((prev) => {
      const cp = prev.map((r) => ({ ...r }));
      cp[rowIdx].loadedQty = v;
      cp[rowIdx].remainingQty = cp[rowIdx].totalQty - v;
      cp[rowIdx].status = deriveStatus(v, cp[rowIdx].totalQty);
      cp[rowIdx].error = null;
      return cp;
    });

    // mock save per-row (you can replace with API call)
    toast.success(`Đã cập nhật dòng id=${cur.id} (mock)`);

    // exit edit mode
    setEditingId(null);
    setEditingValue("");
  };

  // If user presses Enter in input, commit; Escape cancels
  const handleInputKey = (e, rowIdx) => {
    if (e.key === "Enter") {
      commitEdit(rowIdx);
    } else if (e.key === "Escape") {
      cancelEdit();
    }
  };

  return (
    <Modal show={show} onHide={onHide} size="lg" centered backdrop="static" keyboard={!contIsFinalized}>
      <Modal.Header closeButton={!contIsFinalized}>
        <Modal.Title>Danh sách đã lên cont {cont ? `${cont.name} (id: ${cont.id})` : ""}</Modal.Title>
      </Modal.Header>

      <Modal.Body>
        {!cont ? (
          <div style={{ padding: 12, textAlign: "center", color: "#666" }}>Chưa chọn cont để xem danh sách đã lên.</div>
        ) : !rows.length ? (
          <div style={{ padding: 12, textAlign: "center", color: "#666" }}>Chưa có dữ liệu đã lên cho cont này.</div>
        ) : (
          <>
            <div style={{ marginBottom: 10, color: "#444" }}>
              Hiển thị <strong>{rows.length}</strong> bản ghi đã lên cho cont <strong>{cont.name}</strong>.
            </div>

            <Table bordered hover responsive size="sm">
              <thead>
                <tr style={{ background: "#f7f7f7" }}>
                  <th style={{ width: 60 }}>STT</th>
                  <th style={{ width: 80 }}>ID</th>
                  <th>Model</th>
                  <th style={{ width: 120 }}>Số lượng</th>
                  <th style={{ width: 160 }}>Đã lên</th>
                  <th style={{ width: 140 }}>Còn lại</th>
                  <th style={{ width: 120 }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r, idx) => (
                  <tr key={r.id}>
                    <td>{idx + 1}</td>
                    <td style={{ fontFamily: "monospace" }}>{r.id}</td>
                    <td>{r.model}</td>
                    <td>{r.totalQty}</td>

                    <td>
                      {contIsFinalized ? (
                        r.loadedQty
                      ) : editingId === r.id ? (
                        <div style={{ display: "flex", flexDirection: "column" }}>
                          <input
                            type="number"
                            value={editingValue}
                            min={0}
                            max={r.totalQty}
                            onChange={(e) => setEditingValue(e.target.value)}
                            onKeyDown={(e) => handleInputKey(e, idx)}
                            onBlur={() => commitEdit(idx)}
                            autoFocus
                            style={{ width: 120, padding: "4px 8px" }}
                          />
                          {r.error && <div style={{ color: "red", fontSize: 12 }}>{r.error}</div>}
                          <small style={{ color: "#666" }}>Enter để lưu • Esc để hủy</small>
                        </div>
                      ) : (
                        <div
                          onClick={() => startEdit(r)}
                          style={{ cursor: contIsFinalized ? "not-allowed" : "pointer", userSelect: "none", width: 120 }}
                          title={contIsFinalized ? "Cont đã hoàn thành — không thể sửa" : "Nhấn để chỉnh sửa"}
                        >
                          <span style={{ display: "inline-block", padding: "4px 8px", minWidth: 60 }}>{r.loadedQty}</span>
                        </div>
                      )}
                    </td>

                    <td>{r.remainingQty}</td>

                    <td style={{ fontWeight: 600, color: r.status === "hoàn thành" ? "green" : r.status === "đang lên" ? "#c78b00" : "#666" }}>
                      {r.status}
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>

            <div style={{ marginTop: 8, color: "#666" }}>
              Ghi chú: chỉnh trực tiếp trong ô &quot;Đã lên&quot; — nhập giá trị hợp lệ (0 ≤ đã lên ≤ tổng). Thao tác demo; thay bằng API khi cần.
            </div>
          </>
        )}
      </Modal.Body>

      <Modal.Footer>
        <Button variant="secondary" onClick={() => { cancelEdit(); onHide(); }}>
          Đóng
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default ContLoadedListModal;
