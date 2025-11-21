// src/components/Modals/ClearCacheConfirmModal.jsx
import React from "react";
import { Modal, Button } from "react-bootstrap";

/**
 * ClearCacheConfirmModal
 * props:
 *  - show: boolean
 *  - onHide: fn
 *  - onConfirm: fn   // gọi khi người dùng xác nhận
 *  - cont: object|null
 */
const ClearCacheConfirmModal = ({ show, onHide, onConfirm, cont }) => {
  const contLabel = cont ? `${cont.name} (id: ${cont.id})` : "cont hiện tại";

  return (
    <Modal show={show} onHide={onHide} centered>
      <Modal.Header closeButton>
        <Modal.Title>Xác nhận xóa bộ nhớ đệm</Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <p>
          Bạn sắp xóa <strong>bộ nhớ đệm (localStorage)</strong> cho <strong>{contLabel}</strong>.
        </p>
        <p style={{ color: "#8a2b2b" }}>
          <strong>Lưu ý:</strong> Hành động này <u>không thể hoàn tác</u>. Tất cả dữ liệu quét chưa được gửi lên server (mục trong bảng quét) sẽ bị xóa.
        </p>
        <p style={{ color: "#333" }}>
          Nếu bạn chỉ muốn giữ lại dữ liệu, hãy chọn &quot;Hủy&quot; và gửi lên server trước khi xóa.
        </p>
      </Modal.Body>

      <Modal.Footer>
        <Button variant="secondary" onClick={onHide}>
          Hủy
        </Button>
        <Button
          variant="danger"
          onClick={() => {
   
            if (typeof onConfirm === "function") onConfirm();
          }}
        >
          Xóa vĩnh viễn
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default ClearCacheConfirmModal;
