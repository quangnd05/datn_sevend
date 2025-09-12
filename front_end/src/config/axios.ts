import axios from "axios";

export const BASE_URL = "https://sevend-8kz7.onrender.com";

const API = axios.create({
  baseURL: BASE_URL,
  withCredentials: true, // nếu dùng cookie / JWT
});

export default API;
