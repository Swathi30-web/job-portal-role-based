import axios from "axios";

const api = axios.create({
  baseURL: "https://job-portal-role-based-3.onrender.com",
  headers: {
    "Content-Type": "application/json",
  },
});

export default api;