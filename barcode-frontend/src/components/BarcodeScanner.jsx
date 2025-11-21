// src/components/BarcodeScanner.jsx
import React, { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";

import CameraScanner from "./BarcodeScan/CameraScanner";
import ImageScanner from "./BarcodeScan/ImageScanner";
import ScanResultTable from "./BarcodeScan/ScanResultTable";
import ContSelector from "./ContSelector";
import { fetchConts } from "../api/mockApi"; // <-- dùng để revalidate (nếu cần)
import ContHistoryModal from "./Modals/ContHistoryModal";
import ContLoadedListModal from "./Modals/ContLoadedListModal";
import { updateContStatus } from "../api/cont.api";
import { loadCont } from "../api/loadCont.api";
import { checkCont } from "../api/cont.api";
import ClearCacheConfirmModal from "./Modals/ClearCacheConfirmModal";

/**
 * BarcodeScanner (updated & robust)
 */

const STORAGE_KEY_BASE = "barcode_scanner_pending_items_v1";
const SELECTED_CONT_KEY = "barcode_selected_cont_v1";
// App-level minimum interval between accepting the same code (ms)
// Keep in sync with camera's SAME_CODE_REPEAT_THRESHOLD
const minInterval = 2000;

const BarcodeScanner = () => {
  const [selectedCont, setSelectedCont] = useState(null);
  const [showSelector, setShowSelector] = useState(true);
  const [items, setItems] = useState([]);
  const [isSending, setIsSending] = useState(false);
  const [cameraEnabled, setCameraEnabled] = useState(true);
  const [showHistory, setShowHistory] = useState(false);
  const [showLoadedList, setShowLoadedList] = useState(false);
  const [showClearCacheModal, setShowClearCacheModal] = useState(false);

  const lastAcceptedRef = useRef(null);
  const lastAcceptedAtRef = useRef(0);

  const storageKey = selectedCont ? `${STORAGE_KEY_BASE}_${selectedCont.id}` : null;

  const isContFinalized = selectedCont && String(selectedCont.status).toLowerCase() === "success";

  // Load saved selected cont on mount
  useEffect(() => {
    let mounted = true;

    const loadSaved = async () => {
      try {
        const raw = localStorage.getItem(SELECTED_CONT_KEY);
        if (!raw) {
          if (mounted) setShowSelector(true);
          return;
        }

        const saved = JSON.parse(raw);
        if (!saved || !saved.id) {
          if (mounted) setShowSelector(true);
          return;
        }

        if (mounted) {
          setSelectedCont(saved);
          setShowSelector(false);
        }

        // optional: revalidate with server
        try {
          const serverList = await fetchConts();
          if (!mounted) return;
          const found = Array.isArray(serverList) ? serverList.find((c) => String(c.id) === String(saved.id)) : null;
          if (found) {
            setSelectedCont(found);
          } else {
            toast.info(`Cont lưu trước đó (${saved.name || saved.id}) không còn trong danh sách server.`);
          }
        } catch (err) {
          console.warn("Revalidate cont failed", err);
        }
      } catch (err) {
        console.error("load saved cont", err);
        if (mounted) setShowSelector(true);
      }
    };

    loadSaved();
    return () => {
      mounted = false;
    };
  }, []);

  // load items per cont
  useEffect(() => {
    if (!selectedCont) {
      setItems([]);
      return;
    }
    try {
      const raw = localStorage.getItem(`${STORAGE_KEY_BASE}_${selectedCont.id}`);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length) {
          setItems(parsed);
          toast.info(`Khôi phục ${parsed.length} mục cho cont ${selectedCont.name}`);
        } else {
          setItems([]);
        }
      } else {
        setItems([]);
      }
    } catch (err) {
      console.error("load items", err);
      setItems([]);
    }
  }, [selectedCont]);

  // persist items
  useEffect(() => {
    if (!storageKey) return;
    try {
      if (items && items.length > 0) localStorage.setItem(storageKey, JSON.stringify(items));
      else localStorage.removeItem(storageKey);
    } catch (err) {
      console.error("save items", err);
    }
  }, [items, storageKey]);

  // beforeunload warn
  useEffect(() => {
    const handler = (e) => {
      if (items && items.length > 0) {
        e.preventDefault();
        e.returnValue = "Có dữ liệu chưa gửi cho cont hiện tại. Bạn có chắc muốn rời trang?";
        return e.returnValue;
      }
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [items]);

  const makeId = () => Date.now() + Math.random();

  const addBarcode = (code) => {
    setItems((prev) => {
      const existing = prev.find((x) => x.code === code);
      if (existing) return prev.map((it) => (it.code === code ? { ...it, qty: it.qty + 1 } : it));
      return [...prev, { id: makeId(), code, qty: 1, status: "success" }];
    });
  };

  // acceptCode with app-level dedupe + normalization
  const acceptCode = useCallback((rawCode) => {
    if (!rawCode) return;
    const code = String(rawCode).trim();
    const now = Date.now();

    // app-level dedupe: if same code and too soon -> ignore
    if (lastAcceptedRef.current === code && now - lastAcceptedAtRef.current < minInterval) {
      // ignored duplicate
      // console.debug("acceptCode: duplicate ignored", code, now - lastAcceptedAtRef.current);
      return;
    }

    lastAcceptedRef.current = code;
    lastAcceptedAtRef.current = now;

    addBarcode(code);
    toast.success(`Quét thành công: ${code}`, { autoClose: 900 });
  }, []);

  // handleDetected stable callback (passed to CameraScanner)
  const handleDetected = useCallback((rawCode) => {
    // normalize
    if (!rawCode) return;
    const code = String(rawCode).trim();

    if (!selectedCont) {
      toast.warn("Chưa chọn cont — vui lòng chọn cont trước khi quét");
      setShowSelector(true);
      return;
    }

    if (isContFinalized) {
      toast.warn(`Cont ${selectedCont.name} đã kết thúc (status: ${selectedCont.status}). Chỉ cho phép đổi cont.`);
      return;
    }

    // If different code -> accept immediately
    const now = Date.now();
    if (lastAcceptedRef.current !== code) {
      acceptCode(code);
      return;
    }

    // if same code, allow only after app-level minInterval
    if (now - lastAcceptedAtRef.current >= minInterval) {
      acceptCode(code);
      return;
    }

    // else ignore duplicate
    // console.debug("handleDetected: duplicate ignored", code, now - lastAcceptedAtRef.current);
  }, [selectedCont, isContFinalized, acceptCode]);

  const handleImageScan = (code) => {
    if (!selectedCont) {
      toast.warn("Chưa chọn cont — vui lòng chọn cont trước khi quét");
      setShowSelector(true);
      return;
    }

    if (isContFinalized) {
      toast.warn(`Cont ${selectedCont.name} đã kết thúc (status: ${selectedCont.status}). Chỉ cho phép đổi cont.`);
      return;
    }

    if (code && typeof code === "string") acceptCode(code);
  };

  // finishAndSend
  const finishAndSend = async () => {
  if (!selectedCont) {
    toast.warn("Chưa chọn cont");
    setShowSelector(true);
    return;
  }
  if (isContFinalized) {
    toast.warn(`Cont ${selectedCont.name} đã kết thúc. Không thể kết thúc lại.`);
    return;
  }
  if (!window.confirm(`Bạn chắc chắn muốn KẾT THÚC cont ${selectedCont.name} ?`)) return;

  setIsSending(true);
  try {
    // Gọi API cập nhật status -> "Success"
    await updateContStatus(selectedCont.id, "Success");

    // nếu thành công -> xóa storage, clear items và bỏ chọn cont
    try {
      if (storageKey) localStorage.removeItem(storageKey);
    } catch (err) {
      console.error("remove storage", err);
    }

    setItems([]);
    toast.success(`Đã kết thúc lên cont ${selectedCont.name}.`);

    // cập nhật UI: bỏ chọn cont và remove saved cont
    setSelectedCont(null);
    try {
      localStorage.removeItem(SELECTED_CONT_KEY);
    } catch (err) {
      console.error("remove selected cont", err);
    }
    setShowSelector(true);
  } catch (err) {
    console.error("finishAndSend failed", err);
    // nếu backend trả lỗi, thông báo và giữ data để người dùng thử lại
    const msg = err?.message || (err?.payload?.message) || "Cập nhật status thất bại";
    toast.error(`Kết thúc cont thất bại: ${msg}`);
  } finally {
    setIsSending(false);
  }
};


  const handleChangeCont = () => {
    if (!selectedCont) {
      setShowSelector(true);
      return;
    }
    if (!isContFinalized && items.length > 0) {
      if (!window.confirm(`Có ${items.length} mục chưa gửi cho cont hiện tại (${selectedCont.name}). Chuyển cont sẽ giữ dữ liệu hiện tại (đã lưu tạm). Bạn muốn tiếp tục?`)) return;
    }
    setShowSelector(true);
  };

 const sendBarcodes = async () => {
if (!selectedCont) {
toast.warn("Chưa chọn cont");
setShowSelector(true);
return;
}
if (isContFinalized) {
toast.warn(`Cont ${selectedCont.name} đã kết thúc. Không thể gửi dữ liệu cho cont này.`);
return;
}
if (!items.length) {
toast.info("Không có dữ liệu để gửi.");
return;
}


setIsSending(true);
try {
// transform items -> API expects { name, quantity }
const payloadItems = items.map((it) => ({ name: it.code, quantity: Number(it.qty) || 1 }));


const resp = await loadCont(selectedCont.id, payloadItems);


// resp expected like: { success: true, data: [...] }
if (resp && resp.success) {
// Optionally: you can inspect resp.data for updated loaded/remaining info
setItems([]);
if (storageKey) localStorage.removeItem(storageKey);
toast.success("Gửi thành công");


// If server returns updated cont info you may want to update selectedCont
// e.g. resp.data[0]?.contId or loaded/remaining fields. Here we attempt to update
try {
const updatedItem = Array.isArray(resp.data) && resp.data.length ? resp.data[0] : null;
if (updatedItem && updatedItem.contId && String(updatedItem.contId) === String(selectedCont.id)) {
// merge basic fields into selectedCont
setSelectedCont((prev) => ({ ...prev, ...{ loaded: updatedItem.loaded ?? prev.loaded, status: prev.status } }));
}
} catch (err) {
console.log(err);
}
} else {
const msg = (resp && resp.message) || "Gửi thất bại";
toast.error(msg);
}
} catch (err) {
console.error("sendBarcodes failed", err);
const msg = err?.message || "Gửi thất bại. Dữ liệu vẫn được lưu tạm.";
toast.error(msg);
} finally {
setIsSending(false);
}
};

  const resetList = () => {
    if (isContFinalized) {
      toast.warn(`Cont ${selectedCont.name} đã kết thúc. Không thể reset.`);
      return;
    }
    setItems([]);
    if (storageKey) localStorage.removeItem(storageKey);
    toast.info("Đã reset danh sách cho cont hiện tại");
  };

  const handleSelectCont = (cont) => {
    setSelectedCont(cont);
    try {
      localStorage.setItem(SELECTED_CONT_KEY, JSON.stringify(cont));
    } catch (err) {
      console.error("save selected cont", err);
    }
    setShowSelector(false);
  };

  const tableOnChange = (updated) => {
    if (isContFinalized) {
      toast.warn(`Cont ${selectedCont.name} đã kết thúc. Không thể thay đổi danh sách.`);
      return;
    }
    setItems(updated);
  };

// open modal (khi ấn nút)
const handleOpenClearCache = () => {
  if (!selectedCont) {
    toast.warn("Chưa chọn cont để xóa bộ nhớ đệm.");
    setShowSelector(true);
    return;
  }

  // nếu cont đã finalized, vẫn cho phép xóa cache nhưng cảnh báo
  setShowClearCacheModal(true);
};

// confirm clear cache
const handleConfirmClearCache = () => {
  try {
    if (storageKey) {
      localStorage.removeItem(storageKey);
    }
    // optionally remove selected cont saved? we keep cont selected but remove pending items
    setItems([]);
    toast.success("Đã xóa bộ nhớ đệm cho cont hiện tại.");
  } catch (err) {
    console.error("clear cache failed", err);
    toast.error("Xóa bộ nhớ đệm thất bại");
  } finally {
    setShowClearCacheModal(false);
  }
};

  return (
    <div style={{ padding: 20, maxWidth: 1024, margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h2>Quét Barcode {selectedCont ? `- Cont: ${selectedCont.name}` : ""}</h2>
        <div>
          {selectedCont ? (
            <>
              <small style={{ marginRight: 12 }}>
                id: {selectedCont.id} — status: {selectedCont.status}
              </small>
              <button onClick={handleChangeCont} style={{ marginRight: 8 }}>
                Đổi cont
              </button>
              <button
                onClick={() => {
                  if (!window.confirm("Bỏ chọn cont hiện tại?")) return;
                  setSelectedCont(null);
                  localStorage.removeItem(SELECTED_CONT_KEY);
                  setShowSelector(true);
                }}
                style={{ marginRight: 8 }}
              >
                Bỏ chọn cont
              </button>
              <button onClick={finishAndSend} disabled={isContFinalized} style={{ marginRight: 8 }}>
                Kết thúc lên cont
              </button>
              <button onClick={() => setShowHistory(true)} style={{ marginLeft: 8 }}>
                Xem lịch sử lên cont
              </button>

              <button onClick={() => setShowLoadedList(true)} style={{ marginLeft: 8 }}>
                Danh sách đã lên
              </button>
              <button onClick={handleOpenClearCache} style={{ marginRight: 8, background: "#dc3545", color: "#fff", border: "none", padding: "8px 12px", borderRadius: 4 }}>
                Xóa bộ nhớ đệm
              </button>
            </>
          ) : (
            <button onClick={() => setShowSelector(true)}>Chọn cont</button>
          )}
        </div>
      </div>

      <ContSelector show={showSelector} onHide={() => setShowSelector(false)} onSelect={handleSelectCont} />
      <ContHistoryModal show={showHistory} onHide={() => setShowHistory(false)} cont={selectedCont} />
      <ContLoadedListModal show={showLoadedList} onHide={() => setShowLoadedList(false)} cont={selectedCont} />

      {isContFinalized && (
        <div style={{ marginTop: 12, padding: 12, background: "#fff3cd", border: "1px solid #ffeeba", borderRadius: 6 }}>
          <strong>Cont này đã kết thúc (status: {selectedCont.status}).</strong> Tất cả thao tác quét/upload/gửi/reset/kết thúc bị khóa. Vui lòng đổi cont để tiếp tục.
        </div>
      )}

      <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginTop: 12 }}>
        <div style={{ flex: "1 1 320px", minWidth: 280 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h4>Camera</h4>
            <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <input
                type="checkbox"
                checked={cameraEnabled && !isContFinalized}
                onChange={(e) => setCameraEnabled(e.target.checked)}
                disabled={isContFinalized}
              />
              Bật camera
            </label>
          </div>

          {cameraEnabled && !isContFinalized ? (
            <CameraScanner onDetected={handleDetected} enabled={cameraEnabled && !isContFinalized} debounceMs={250} />
          ) : (
            <div style={{ padding: 12, border: "1px dashed #ccc", borderRadius: 8, background: isContFinalized ? "#f8f9fa" : undefined }}>
              {isContFinalized ? "Quét tắt — cont đã kết thúc" : "Camera đã tắt"}
            </div>
          )}

          <div style={{ marginTop: 12 }}>
            <h4>Upload ảnh</h4>
            {isContFinalized ? (
              <div style={{ padding: 10, color: "#666" }}>Upload bị vô hiệu hóa vì cont đã kết thúc</div>
            ) : (
              <ImageScanner
                  onScan={handleImageScan}             // existing handler to add the code into items
                  selectedCont={selectedCont}
                  items={items}
                  checkCont={checkCont}
                  onCheckResult={(data) => {
                    // data: array of check results, trả về từ server
                    console.log("Check result from image scan:", data);
                    // bạn có thể show modal chi tiết, highlight hàng trong ScanResultTable, hoặc auto-chỉnh qty...
                  }}
                />
            )}
          </div>

          <div style={{ marginTop: 12 }}>
            <button
              onClick={sendBarcodes}
              disabled={isSending || !items.length || isContFinalized}
              style={{ padding: "10px 16px", marginRight: 8 }}
            >
              {isSending ? "Đang gửi..." : "Gửi lên backend"}
            </button>

            <button onClick={resetList} disabled={isContFinalized} style={{ padding: "10px 16px", background: "#f44336", color: "white", border: "none" }}>
              Reset danh sách
            </button>
          </div>
        </div>

        <div style={{ flex: "1 1 360px", minWidth: 320 }}>
          <h4>Kết quả quét</h4>
          <ScanResultTable items={items} onChange={tableOnChange} />
        </div>
      </div>

      <div style={{ marginTop: 18 }}>
        <small>Note: Dữ liệu quét được lưu riêng cho từng cont. Bạn có thể đổi cont bằng nút &quot;Đổi cont&quot; hoặc kết thúc lên cont bằng &quot;Kết thúc lên cont&quot;.</small>
      </div>
      <ClearCacheConfirmModal
        show={showClearCacheModal}
        onHide={() => setShowClearCacheModal(false)}
        cont={selectedCont}
        onConfirm={handleConfirmClearCache}
      />

    </div>
  );
};

export default BarcodeScanner;
