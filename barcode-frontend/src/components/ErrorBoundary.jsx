import React from "react";
import { toast } from "react-toastify";


export default class ErrorBoundary extends React.Component {
constructor(props) {
super(props);
this.state = { hasError: false, error: null };
}


static getDerivedStateFromError(error) {
return { hasError: true, error };
}


componentDidCatch(error, info) {
console.error("ErrorBoundary caught:", error, info);
toast.error("Đã xảy ra lỗi nội bộ. Mở console để xem chi tiết.");
}


render() {
if (this.state.hasError) {
return (
<div style={{ padding: 20 }}>
<h3>Đã xảy ra lỗi — vui lòng thử tải lại trang</h3>
<pre style={{ whiteSpace: "pre-wrap" }}>{String(this.state.error)}</pre>
<button onClick={() => window.location.reload()}>Tải lại</button>
</div>
);
}
return this.props.children;
}
}