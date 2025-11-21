// src/components/BarcodeScan/CameraScanner.jsx
import React, { useEffect, useRef, useState } from "react";
import { BrowserMultiFormatReader } from "@zxing/browser";
import { toast } from "react-toastify";

const DEFAULT_DEBOUNCE_MS = 200;
const SHORT_PAUSE_MS = 500;
const SAME_CODE_REPEAT_THRESHOLD = 2000;

const CameraScanner = ({ onDetected, enabled = true, debounceMs = DEFAULT_DEBOUNCE_MS }) => {
  const videoRef = useRef(null);
  const readerRef = useRef(null);
  const mountedRef = useRef(false);

  const lastEmitAtRef = useRef(0);
  const lastCodeRef = useRef(null);
  const globalLockRef = useRef(0);

  const onDetectedRef = useRef(onDetected);
  useEffect(() => {
    onDetectedRef.current = onDetected;
  }, [onDetected]);

  // track & torch
  const videoTrackRef = useRef(null);
  const [torchAvailable, setTorchAvailable] = useState(false);
  const [torchOn, setTorchOn] = useState(false);

  // toast dedupe helper: tránh hiện cùng 1 message nhiều lần trong thời gian ngắn
  const lastToastRef = useRef({ msg: null, at: 0 });
  const showErrorToast = (msg, minIntervalMs = 2000) => {
    const now = Date.now();
    if (lastToastRef.current.msg === msg && now - lastToastRef.current.at < minIntervalMs) {
      return;
    }
    lastToastRef.current = { msg, at: now };
    toast.error(msg);
  };

  useEffect(() => {
    mountedRef.current = true;

    const createReader = () => {
      if (readerRef.current) {
        try {
          if (typeof readerRef.current._cancelDecode === "function") {
            readerRef.current._cancelDecode();
          }
        } catch (e) {
          console.log(e);
        }
        try {
          readerRef.current.reset();
        } catch (e) {
          console.log(e);
        }
        readerRef.current = null;
      }
      readerRef.current = new BrowserMultiFormatReader();
    };

    createReader();

    const start = async () => {
      if (!enabled) return;
      const reader = readerRef.current;
      const video = videoRef.current;
      if (!reader || !video) return;

      try {
        video.setAttribute("playsinline", "true");
        video.setAttribute("webkit-playsinline", "true");
        video.muted = true;

        const callback = (result, err) => {
          try {
            if (!mountedRef.current) return;
            if (err) return;
            if (!result) return;

            const codeRaw = result.getText();
            if (!codeRaw) return;
            const code = String(codeRaw).trim();
            const now = Date.now();

            if (now < globalLockRef.current) return;

            if (lastCodeRef.current === code) {
              if (now - lastEmitAtRef.current < SAME_CODE_REPEAT_THRESHOLD) return;
            }

            if (now - lastEmitAtRef.current < debounceMs) return;

            lastCodeRef.current = code;
            lastEmitAtRef.current = now;
            globalLockRef.current = now + SHORT_PAUSE_MS;

            try {
              const h = onDetectedRef.current;
              if (typeof h === "function") h(code);
            } catch (handlerErr) {
              console.error("onDetected handler error:", handlerErr);
            }
          } catch (cbErr) {
            console.error("Camera callback error:", cbErr);
          }
        };

        const cancelDecode = await reader.decodeFromVideoDevice(undefined, video, callback);
        readerRef.current._cancelDecode = typeof cancelDecode === "function" ? cancelDecode : null;

        // get video track for torch management
        try {
          const stream = video.srcObject;
          if (stream) {
            const tracks = stream.getVideoTracks();
            if (tracks && tracks.length > 0) {
              videoTrackRef.current = tracks[0];

              try {
                const caps = videoTrackRef.current.getCapabilities ? videoTrackRef.current.getCapabilities() : {};
                const hasTorch = !!caps && !!caps.torch;
                setTorchAvailable(hasTorch);
              } catch (e) {
                console.warn("Could not read track capabilities:", e);
                setTorchAvailable(false);
              }
            }
          }
        } catch (e) {
          console.warn("Could not obtain video track for torch:", e);
        }

      } catch (err) {
        console.error("Could not start camera:", err);
        if (mountedRef.current) {
          showErrorToast("Không thể bật camera. Kiểm tra quyền/HTTPS và thiết bị.");
        }
      }
    };

    start();

    return () => {
      mountedRef.current = false;

      // đảm bảo tắt torch nếu vẫn bật
      try {
        if (videoTrackRef.current && torchOn) {
          try {
            videoTrackRef.current.applyConstraints && videoTrackRef.current.applyConstraints({ advanced: [{ torch: false }] });
          } catch (e) {
            console.warn("Error disabling torch on cleanup", e);
          }
        }
      } catch (e) {
       console.log(e);
      }

      try {
        if (readerRef.current && typeof readerRef.current._cancelDecode === "function") {
          try {
            readerRef.current._cancelDecode();
          } catch (e) {
            console.log(e);
          }
        }
      } catch (e) {
        console.warn("Error cancelling decode:", e);
      }

      try {
        if (readerRef.current) readerRef.current.reset();
      } catch (e) {
        console.warn("Error resetting reader:", e);
      } finally {
        readerRef.current = null;
      }

      try {
        const video = videoRef.current;
        if (video && video.srcObject) {
          const tracks = video.srcObject.getTracks();
          tracks.forEach((t) => {
            try {
              t.stop();
            } catch (e) {
              console.log(e);
            }
          });
          try {
            video.srcObject = null;
          } catch (e) {
            console.log(e);
          }
          videoTrackRef.current = null;
          setTorchAvailable(false);
          setTorchOn(false);
        }
      } catch (e) {
        console.warn("Error stopping tracks", e);
      }
    };
  }, [enabled, debounceMs]); // eslint-disable-line react-hooks/exhaustive-deps

  // Toggle torch function
  const toggleTorch = async (value) => {
    const track = videoTrackRef.current;
    if (!track) {
      showErrorToast("Không tìm thấy camera để bật đèn.");
      return;
    }
    // check support again
    try {
      const caps = track.getCapabilities ? track.getCapabilities() : {};
      if (!caps || !caps.torch) {
        setTorchAvailable(false);
        toast.info("Thiết bị không hỗ trợ đèn pin qua web.");
        return;
      }
    } catch (e) {
      console.warn("Could not get capabilities:", e);
      toast.info("Không thể kiểm tra hỗ trợ đèn pin.");
      return;
    }

    try {
      await track.applyConstraints({ advanced: [{ torch: !!value }] });
      setTorchOn(!!value);
    } catch (e) {
      console.error("applyConstraints torch error:", e);
      showErrorToast("Không thể bật/tắt đèn pin trên thiết bị này.");
      // đôi lúc browser yêu cầu stop/start để áp dụng -> cập nhật state
      setTorchOn(false);
    }
  };

  const handleToggleClick = () => {
    toggleTorch(!torchOn);
  };

  return (
    <div style={{ maxWidth: 420, position: "relative" }}>
      <video
        ref={videoRef}
        playsInline
        autoPlay
        muted
        style={{ width: "100%", borderRadius: 8, background: "#000" }}
      />
      {torchAvailable && (
        <button
          onClick={handleToggleClick}
          style={{
            position: "absolute",
            right: 12,
            bottom: 12,
            zIndex: 10,
            padding: "8px 12px",
            borderRadius: 8,
            border: "none",
            background: torchOn ? "#ffb86b" : "#222",
            color: torchOn ? "#000" : "#fff",
            boxShadow: "0 6px 18px rgba(0,0,0,0.25)",
            cursor: "pointer",
            fontWeight: 600,
          }}
          aria-pressed={torchOn}
          aria-label={torchOn ? "Tắt đèn pin" : "Bật đèn pin"}
          type="button"
        >
          {torchOn ? "Đèn: ON" : "Đèn: OFF"}
        </button>
      )}
    </div>
  );
};

export default CameraScanner;
