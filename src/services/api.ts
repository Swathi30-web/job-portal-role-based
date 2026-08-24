import axios from "axios";
const api = axios.create({
  baseURL: "http://localhost:4001",   // 3003 → 4000 maathunga
  headers: {
    "Content-Type": "application/json",
  },
});

export default api;