// src/components/ContHistoryModal.jsx
import React from "react";
import { Modal, Button, Table } from "react-bootstrap";

/**
 * ContHistoryModal
 * - props:
 *    - show: boolean
 *    - onHide: fn
 *    - cont: object | null
 *
 * Dữ liệu tĩnh demo (sampleHistory). Nếu cần, đổi để fetch từ backend.
 */

const sampleHistory = {
  // key = cont.id (string or number)
  1: [
    { model: "Model-A", qty: 12, attempt: 1 },
    { model: "Model-B", qty: 5, attempt: 2 },
    { model: "Model-A", qty: 3, attempt: 3 },
  ],
  2: [
    { model: "Widget-X", qty: 20, attempt: 1 },
    { model: "Widget-Y", qty: 7, attempt: 2 },
  ],
  42: [{ model: "Thing-Prime", qty: 1, attempt: 1 }],
};

const ContHistoryModal = ({ show, onHide, cont }) => {
  const contId = cont ? String(cont.id) : null;
  const rows = contId && sampleHistory[contId] ? sampleHistory[contId] : [];

  return (
    <Modal show={show} onHide={onHide} size="lg" centered>
      <Modal.Header closeButton>
        <Modal.Title>
          Lịch sử lên cont {cont ? `${cont.name} (id: ${cont.id})` : ""}
        </Modal.Title>
      </Modal.Header>

      <Modal.Body>
        {cont ? (
          rows.length ? (
            <>
              <div style={{ marginBottom: 10, color: "#444" }}>
                Hiển thị <strong>{rows.length}</strong> bản ghi lịch sử cho cont{" "}
                <strong>{cont.name}</strong>.
              </div>

              <Table bordered hover responsive size="sm">
                <thead>
                  <tr style={{ background: "#f7f7f7" }}>
                    <th style={{ width: 60 }}>STT</th>
                    <th>Model</th>
                    <th style={{ width: 120 }}>Số lượng</th>
                    <th style={{ width: 160 }}>Lần lên cont thứ</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r, idx) => (
                    <tr key={`${contId}-${idx}`}>
                      <td>{idx + 1}</td>
                      <td>{r.model}</td>
                      <td>{r.qty}</td>
                      <td>lần #{r.attempt}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>

              <div style={{ marginTop: 8, color: "#666" }}>
                Ghi chú: dữ liệu tĩnh (demo). Nếu cần lấy từ backend, thay sampleHistory bằng API call.
              </div>
            </>
          ) : (
            <div style={{ padding: 12, textAlign: "center", color: "#555" }}>
              Chưa có lịch sử cho cont này.
            </div>
          )
        ) : (
          <div style={{ padding: 12, textAlign: "center", color: "#666" }}>
            Chưa chọn cont để xem lịch sử.
          </div>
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
