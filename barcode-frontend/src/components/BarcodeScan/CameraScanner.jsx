// src/components/BarcodeScan/CameraScanner.jsx
import React, { useEffect, useRef } from "react";
import { BrowserMultiFormatReader } from "@zxing/browser";
import { toast } from "react-toastify";

/**
 * CameraScanner (robust)
 *
 * Props:
 * - onDetected(code: string) => void
 * - enabled: boolean (default true)
 * - debounceMs: minimum ms between two emits (default 200)
 *
 * Behavior:
 * - Deduplicate by code + time: emit when code changed OR enough time passed since last same code.
 * - Short global pause after an emit to avoid ZXing spamming callbacks for same frame.
 * - Ensure only one reader instance is active; proper cancel/reset and stop tracks on cleanup.
 * - Avoid effect race by using refs for mutable state.
 */

const DEFAULT_DEBOUNCE_MS = 200;
const SHORT_PAUSE_MS = 500; // short pause after emit to avoid immediate repeats
const SAME_CODE_REPEAT_THRESHOLD = 2000; // allow re-emit same code after 2s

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

  useEffect(() => {
    mountedRef.current = true;

    // cleanup any previous reader and create fresh one
    const createReader = () => {
      if (readerRef.current) {
        try {
          if (typeof readerRef.current._cancelDecode === "function") {
            readerRef.current._cancelDecode();
          }
        } catch (e) {
          console.log(e)
        }
        try {
          readerRef.current.reset();
        } catch (e) {
          console.log(e)
        }
        readerRef.current = null;
      }
      readerRef.current = new BrowserMultiFormatReader();
    };

    createReader();
    // let started = false;

    const start = async () => {
      if (!enabled) return;
      const reader = readerRef.current;
      if (!reader) return;
      const video = videoRef.current;
      if (!video) return;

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

            // global lock
            if (now < globalLockRef.current) return;

            // same-code guard
            if (lastCodeRef.current === code) {
              if (now - lastEmitAtRef.current < SAME_CODE_REPEAT_THRESHOLD) return;
            }

            // general debounce
            if (now - lastEmitAtRef.current < debounceMs) return;

            // accept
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
        // started = true;
      } catch (err) {
        console.error("Could not start camera:", err);
        if (mountedRef.current) {
          toast.error("Không thể bật camera. Kiểm tra quyền/HTTPS và thiết bị.");
        }
      }
    };

    start();

    return () => {
      mountedRef.current = false;

      try {
        if (readerRef.current && typeof readerRef.current._cancelDecode === "function") {
          try {
            readerRef.current._cancelDecode();
          } catch (e) {
            console.log(e)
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
              console.log(e)
            }
          });
          try {
            video.srcObject = null;
          } catch (e) {
            console.log(e);
          }
        }
      } catch (e) {
        console.warn("Error stopping tracks", e);
      }
    };
  }, [enabled, debounceMs]);

  return (
    <div style={{ maxWidth: 420 }}>
      <video
        ref={videoRef}
        playsInline
        autoPlay
        muted
        style={{ width: "100%", borderRadius: 8, background: "#000" }}
      />
    </div>
  );
};

export default CameraScanner;
