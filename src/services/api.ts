import axios from "axios";

const api = axios.create({
  baseURL: "https://job-portal-role-based-2.onrender.com",
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 15000,
});

export default api;