// fakeApi.js

export async function getProductByBarcode(barcode) {
  // Fake database
  const fakeDB = {
    "8938505974195": {
      name: "Nước suối Lavie 500ml",
      price: 6000
    },
    "8934567890123": {
      name: "Bánh Oreo Mini",
      price: 10000
    },
    "111111": {
      name: "Sản phẩm test",
      price: 9999
    }
  };

  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(fakeDB[barcode] || { name: "Không tìm thấy sản phẩm", price: 0 });
    }, 500);
  });
}
