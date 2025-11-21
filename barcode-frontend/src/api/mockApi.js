// src/api/mockApi.js
export const fetchConts = (delay = 600) =>
  new Promise((resolve) => {
    setTimeout(() => {
      // mẫu dữ liệu - bạn có thể mở rộng
      const conts = [
        { id: "1", name: "CONT-A01", status: "success" },
        { id: "2", name: "CONT-B07", status: "closed" },
        { id: "3", name: "CONT-C23", status: "success" },
        { id: "4", name: "CONT-D42", status: "maintenance" },
      ];
      resolve(conts);
    }, delay);
  });

// mock API to fetch a single cont detail
export const fetchContById = (id, delay = 400) =>
  new Promise((resolve) => {
    setTimeout(() => {
      resolve({ id, name: `CONT-${id}`, status: "success" });
    }, delay);
  });
