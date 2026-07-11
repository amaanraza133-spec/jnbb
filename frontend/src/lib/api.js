import axios from "axios";
import { getSessionId } from "./session";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API_BASE = `${BACKEND_URL}/api`;

export const api = axios.create({
  baseURL: API_BASE,
  timeout: 90_000,
});

api.interceptors.request.use((config) => {
  config.headers["X-Session-Id"] = getSessionId();
  const adminPasscode = window.sessionStorage.getItem("olan.admin.passcode");
  if (adminPasscode) {
    config.headers["X-Admin-Passcode"] = adminPasscode;
  }
  return config;
});

export const toAbsoluteUrl = (pathOrUrl) => {
  if (!pathOrUrl) return "";
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  if (pathOrUrl.startsWith("/api/")) {
    return `${BACKEND_URL}${pathOrUrl}`;
  }
  return pathOrUrl;
};

export const CATEGORY_LABELS = {
  hair_color: "Hair Color",
  hairstyle: "Hairstyle",
  nail_polish: "Nail Polish",
  beard: "Beard",
  makeup: "Makeup",
};

export const CATEGORIES = [
  { id: "hair_color", label: "Hair Color" },
  { id: "hairstyle", label: "Hairstyle" },
  { id: "nail_polish", label: "Nail Polish" },
  { id: "beard", label: "Beard" },
  { id: "makeup", label: "Makeup" },
];
