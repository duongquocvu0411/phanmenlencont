import React, { useMemo, useState, useEffect } from "react";
import { Button } from "react-bootstrap";
import { toast } from "react-toastify";
import DeleteConfirmModal from "../Modals/DeleteConfirmModal";
import EditQtyModal from "../Modals/EditQtyModal";


/** 
 * ScanResultTable (updated)
 * Props:
 * - items: Array<{ id, code, qty, status }>
 * - onChange: function(updatedItems)  // gọi khi items thay đổi (delete / edit)
 *
 * Component now uses DeleteConfirmModal and EditQtyModal for modals.
 */

const ScanResultTable = ({ items = [], onChange = () => {} }) => {
  const [selected, setSelected] = useState(new Set());
  const [selectAllChecked, setSelectAllChecked] = useState(false);

  // Delete modal
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteTargetIds, setDeleteTargetIds] = useState([]);

  // Edit modal
  const [showEditModal, setShowEditModal] = useState(false);
  const [editTarget, setEditTarget] = useState(null);

  // sync selection when items change
  useEffect(() => {
    if (!items || items.length === 0) {
      setSelected(new Set());
      setSelectAllChecked(false);
      return;
    }
    const ids = new Set(items.map((it) => it.id));
    const newSel = new Set([...selected].filter((id) => ids.has(id)));
    setSelected(newSel);
    setSelectAllChecked(newSel.size === items.length && items.length > 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items]);

  const toggleSelect = (id) => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelected(next);
    setSelectAllChecked(next.size === items.length && items.length > 0);
  };

  const toggleSelectAll = () => {
    if (selectAllChecked) {
      setSelected(new Set());
      setSelectAllChecked(false);
    } else {
      const allIds = items.map((it) => it.id);
      setSelected(new Set(allIds));
      setSelectAllChecked(true);
    }
  };

  const rows = useMemo(() => items || [], [items]);

  // Delete flow
  const confirmDeleteSelected = () => {
    if (selected.size === 0) {
      toast.info("Chưa chọn mục nào để xóa");
      return;
    }
    setDeleteTargetIds([...selected]);
    setShowDeleteModal(true);
  };

  const confirmDeleteSingle = (id) => {
    setDeleteTargetIds([id]);
    setShowDeleteModal(true);
  };

  const doDelete = () => {
    const idsToDelete = new Set(deleteTargetIds);
    const updated = rows.filter((r) => !idsToDelete.has(r.id));
    onChange(updated);
    setSelected(new Set());
    setSelectAllChecked(false);
    setShowDeleteModal(false);
    toast.success("Xóa thành công");
  };

  // Edit flow
  const openEditModal = (item) => {
    setEditTarget(item);
    setShowEditModal(true);
  };

  const doEditSave = (newQty) => {
    if (!editTarget) return;
    const updated = rows.map((r) => (r.id === editTarget.id ? { ...r, qty: newQty } : r));
    onChange(updated);
    setShowEditModal(false);
    setEditTarget(null);
    toast.success("Cập nhật số lượng thành công");
  };

  const anySelected = selected.size > 0;

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
        <div>
          <input type="checkbox" checked={selectAllChecked} onChange={toggleSelectAll} />{" "}
          <span style={{ marginLeft: 8 }}>Chọn tất cả</span>
        </div>

        <div style={{ display: "flex", gap: 8 }}>
          <Button variant="danger" size="sm" onClick={confirmDeleteSelected} disabled={!anySelected}>
            Xóa đã chọn
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setSelected(new Set());
              setSelectAllChecked(false);
            }}
            disabled={!anySelected}
          >
            Bỏ chọn
          </Button>
        </div>
      </div>

      <table border="1" cellPadding="8" style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead style={{ background: "#333", color: "white" }}>
          <tr>
            <th style={{ width: 40 }}></th>
            <th style={{ width: 50 }}>STT</th>
            <th>Model (Barcode)</th>
            <th style={{ width: 120 }}>Số lượng</th>
            <th style={{ width: 120 }}>Trạng thái</th>
            <th style={{ width: 160 }}>Hành động</th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={6} style={{ textAlign: "center", padding: 20 }}>
                Chưa có mã nào
              </td>
            </tr>
          ) : (
            rows.map((item, idx) => {
              const isSelected = selected.has(item.id);
              return (
                <tr key={item.id}>
                  <td style={{ textAlign: "center" }}>
                    <input type="checkbox" checked={isSelected} onChange={() => toggleSelect(item.id)} />
                  </td>
                  <td>{idx + 1}</td>
                  <td style={{ wordBreak: "break-all" }}>{item.code}</td>
                  <td style={{ textAlign: "center" }}>{item.qty}</td>
                  <td style={{ textAlign: "center", fontWeight: 600, color: item.status === "success" ? "green" : "red" }}>
                    {item.status === "success" ? "Thành công" : "Lỗi"}
                  </td>
                  <td style={{ textAlign: "center" }}>
                    <Button variant="outline-primary" size="sm" onClick={() => openEditModal(item)} style={{ marginRight: 8 }}>
                      Sửa
                    </Button>
                    <Button variant="outline-danger" size="sm" onClick={() => confirmDeleteSingle(item.id)}>
                      Xóa
                    </Button>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>

      {/* Delete modal component */}
      <DeleteConfirmModal
        show={showDeleteModal}
        onHide={() => setShowDeleteModal(false)}
        items={rows.filter((r) => deleteTargetIds.includes(r.id))}
        onConfirm={doDelete}
      />

      {/* Edit modal component */}
      <EditQtyModal
        key={editTarget ? editTarget.id : "no-item"}
        show={showEditModal}
        onHide={() => setShowEditModal(false)}
        item={editTarget}
        onSave={doEditSave}
        />

    </div>
  );
};

export default ScanResultTable;
