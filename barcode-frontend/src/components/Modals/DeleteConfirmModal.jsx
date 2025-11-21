import React from "react";
import { Modal, Button } from "react-bootstrap";

/**
 * DeleteConfirmModal
 * Props:
 * - show: boolean
 * - onHide: function
 * - items: array of { id, code, qty } to display
 * - onConfirm: function called when user confirms
 */
const DeleteConfirmModal = ({ show, onHide, items = [], onConfirm = () => {} }) => {
  return (
    <Modal show={show} onHide={onHide} centered>
      <Modal.Header closeButton>
        <Modal.Title>Xác nhận xóa</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <p>
          Bạn chắc chắn muốn xóa <strong>{items.length}</strong> mục?
        </p>
        <ul>
          {items.map((r) => (
            <li key={r.id}>
              {r.code} — Số lượng: {r.qty}
            </li>
          ))}
        </ul>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onHide}>
          Hủy
        </Button>
        <Button
          variant="danger"
          onClick={() => {
            onConfirm();
          }}
        >
          Xóa
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default DeleteConfirmModal;
