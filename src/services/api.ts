import axios from "axios";

const api = axios.create({
  baseURL: "https://job-portal-role-based.onrender.com",
});

export default api;