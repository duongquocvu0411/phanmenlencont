import React from "react";
import { BrowserMultiFormatReader } from "@zxing/browser";
import { toast } from "react-toastify";


const ImageScanner = ({ onScan }) => {
const handleUpload = async (e) => {
const file = e.target.files && e.target.files[0];
if (!file) return;


const objectUrl = URL.createObjectURL(file);
const readerZX = new BrowserMultiFormatReader();


try {
const result = await readerZX.decodeFromImageUrl(objectUrl);
if (result) {
const code = result.getText();
onScan && onScan(code, "success");
//toast.success(`Đã quét từ ảnh: ${code}`, { autoClose: 1000 });
} else {
throw new Error("Không đọc được mã");
}
} catch (err) {
console.error("Image decode error:", err);
onScan && onScan("Không đọc được", "error");
toast.error("Không đọc được barcode từ ảnh!");
} finally {
URL.revokeObjectURL(objectUrl);
}


e.target.value = "";
};


return (
<div>
<label style={{ display: "inline-block", marginTop: 12 }}>
<input type="file" accept="image/*" onChange={handleUpload} style={{ display: "inline-block" }} />
</label>
</div>
);
};


export default ImageScanner;