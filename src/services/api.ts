import axios from "axios";

const api = axios.create({
  baseURL: "https://job-portal-api-xxxx.onrender.com",
  headers: {
    "Content-Type": "application/json",
  },
});

export default api;