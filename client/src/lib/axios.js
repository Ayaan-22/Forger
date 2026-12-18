import axios from "axios";

const apiBaseUrl = import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? "http://localhost:5001" : "");

export const backendUrl = apiBaseUrl.replace(/\/$/, "");

export const axiosInstance = axios.create({
  baseURL: `${backendUrl}/api`,
  withCredentials: true,
  timeout: 75_000,
});

axiosInstance.interceptors.response.use(undefined, async (error) => {
  const config = error.config;
  const retryableMethod = ["get", "head", "options"].includes(config?.method?.toLowerCase());
  const retryableStatus = !error.response || [502, 503, 504].includes(error.response.status);
  config.__retryCount ??= 0;

  if (!retryableMethod || !retryableStatus || config.__retryCount >= 3) throw error;
  config.__retryCount += 1;
  const delay = Math.min(1000 * 2 ** (config.__retryCount - 1), 4000);
  await new Promise((resolve) => setTimeout(resolve, delay));
  return axiosInstance(config);
});
