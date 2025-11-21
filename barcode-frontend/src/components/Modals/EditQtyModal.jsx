import React, { useState } from "react";
import { Modal, Button, Form } from "react-bootstrap";
import { toast } from "react-toastify";

const EditQtyModal = ({ show, onHide, item = null, onSave = () => {} }) => {
  // khởi tạo 1 lần khi component mount; vì parent truyền key=item.id, component sẽ remount khi item thay đổi
  const [value, setValue] = useState(() => (item ? String(item.qty ?? "") : ""));

  const handleSave = () => {
    const n = parseInt(value, 10);
    if (isNaN(n) || n < 0) {
      toast.error("Số lượng không hợp lệ");
      return;
    }
    onSave(n);
  };

  return (
    <Modal show={show} onHide={onHide} centered>
      <Modal.Header closeButton>
        <Modal.Title>Chỉnh số lượng</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {item ? (
          <>
            <p>
              Mã: <strong>{item.code}</strong>
            </p>
            <Form.Group>
              <Form.Label>Số lượng</Form.Label>
              <Form.Control type="number" min="0" value={value} onChange={(e) => setValue(e.target.value)} />
            </Form.Group>
          </>
        ) : (
          <p>Không có mục để chỉnh.</p>
        )}
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onHide}>
          Hủy
        </Button>
        <Button variant="primary" onClick={handleSave}>
          Lưu
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default EditQtyModal;
