import { ToastContainer } from "react-toastify"
import BarcodeScanner from "./components/BarcodeScanner"

import ErrorBoundary from "./components/ErrorBoundary"



function App() {


  return (
    <>
   
     <h1>Quét barcode v1</h1>
 <ErrorBoundary>
<BarcodeScanner />
<ToastContainer position="top-right" />
</ErrorBoundary>
    </>
  )
}

export default App
