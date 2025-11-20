import FingerprintJS from "@fingerprintjs/fingerprintjs";
import { UAParser } from "ua-parser-js";
import { showErrorModal } from "./genericAssets/ErrorModal";
import { DIT_Config } from "@/config";

export const BASE_API_URL = process.env.NEXT_PUBLIC_API_URL;
export const panVerifyKey = process.env.NEXT_PUBLIC_PAN_VERIFY_KEY;
export const webUrl = process.env.NEXT_PUBLIC_WEB_URL;
export const RAZORPAY_ID = process.env.NEXT_PUBLIC_RAZORPAY_ID;
export const MAP_API_KEY = process.env.NEXT_PUBLIC_MAP_API_KEY;
export const INVOICE_URL = process.env.NEXT_INVOICE_URL;

export const __isMobile = (): boolean => {
  if (typeof window === "undefined" || typeof navigator === "undefined") {
    return false;
  }
  const isSmallScreen = window.innerWidth <= 1024;
  const userAgent = navigator.userAgent.toLowerCase();
  const isUserAgentMobile =
    /android|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(userAgent);
  return isSmallScreen || isUserAgentMobile;
};

export const isFromApp = (): string | null | undefined => {
  if (typeof window === "undefined") return;
  const url = new URL(window.location.href);
  const searchParams = new URLSearchParams(url.search);
  return searchParams.get("fromApp");
};

export function showErrorPopup(message = "", showTitle = false) {
  showErrorModal(message, showTitle);
}

export const getCookie = (name: string): string | null => {
  if (typeof document === "undefined") return null;
  const cookies = document.cookie.split("; ");
  for (let cookie of cookies) {
    const [key, value] = cookie.split("=");
    if (key === name) {
      return decodeURIComponent(value);
    }
  }
  return null;
};

interface CookieOptions {
  days?: number;
  path?: string;
  domain?: string;
  secure?: boolean;
}

export const setCookie = (
  key: string,
  value: string,
  options: CookieOptions = {}
): void => {
  if (typeof document === "undefined") return;
  let cookieString = `${encodeURIComponent(key)}=${encodeURIComponent(value)}`;
  if (options.days) {
    const date = new Date();
    date.setTime(date.getTime() + options.days * 24 * 60 * 60 * 1000);
    cookieString += `; expires=${date.toUTCString()}`;
  }
  if (options.path) cookieString += `; path=${options.path}`;
  if (options.domain) cookieString += `; domain=${options.domain}`;
  if (options.secure) cookieString += `; Secure`;
  document.cookie = cookieString;
};

export const removeCookie = (name: string, path = "/"): void => {
  if (typeof document === "undefined") return;
  try {
    document.cookie = `${name}=; Max-Age=0; path=${path};`;
  } catch (error) {
    console.error("Error removing cookie:", error);
  }
};

export const setLocalStorage = (key: string, value: any): void => {
  if (typeof window === "undefined") return;
  try {
    const data = typeof value === "object" ? JSON.stringify(value) : value;
    localStorage.setItem(key, data);
  } catch (error) {
    console.error("Error setting data to localStorage:", error);
  }
};

export const getLocalStorage = (key: string): any => {
  if (typeof window === "undefined") return null;
  try {
    const data = localStorage.getItem(key);
    if (data === null) return null;
    return data.startsWith("{") || data.startsWith("[") ? JSON.parse(data) : data;
  } catch (error) {
    console.error("Error getting data from localStorage:", error);
    return null;
  }
};

export const deleteFromLocalStorage = (key: string): void => {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(key);
  } catch (error) {
    console.error("Error deleting key from localStorage:", error);
  }
};

export const setSessionStorage = (key: string, value: any): void => {
  try {
    const data = typeof value === "object" ? JSON.stringify(value) : value;
    sessionStorage.setItem(key, data);
  } catch (error) {
    console.error("Error setting data to sessionStorage:", error);
  }
};

export const getSessionStorage = (key: string): any => {
  try {
    const data = sessionStorage.getItem(key);
    if (data === null) return null;
    return data.startsWith("{") || data.startsWith("[") ? JSON.parse(data) : data;
  } catch (error) {
    console.error("Error getting data from sessionStorage:", error);
    return null;
  }
};

export const deleteFromSessionStorage = (key: string): void => {
  try {
    sessionStorage.removeItem(key);
  } catch (error) {
    console.error("Error deleting key from sessionStorage:", error);
  }
};

export const getDeviceInfo = (userAgent: string) => {
  const parser = new UAParser();
  parser.setUA(userAgent);
  const os = parser.getOS();
  return os;
};

const generateFallbackDeviceId = (): string => {
  const randomId = Math.random().toString(36).substring(2, 15);
  const timestamp = Date.now().toString(36);
  return `fallback-${randomId}-${timestamp}`;
};

export const getDeviceId = async (): Promise<string> => {
  const fallbackId = generateFallbackDeviceId();
  if (typeof window !== "undefined") {
    try {
      const fp = await FingerprintJS.load();
      const result = await fp.get();
      return result.visitorId || fallbackId;
    } catch (error) {
      console.error("Error getting device ID:", error);
      return fallbackId;
    }
  }
  return fallbackId;
};

export const convertName = (name?: string): string | undefined => {
  let newName = name
    ?.toLowerCase()
    ?.replaceAll(/[\s~`!@#$%^&*()_+\-={[}\]|\\:;"'<,>.?/]+/g, "-");
  return newName;
};

export const getImage = (path?: string): string => {
  if (!path) return "";
  return `/assets/images/${path.replace(/^\/+/, "")}`;
};

export const formatIndianNumber = (amount?: number | null): string | null => {
  if (!amount) return null;
  if (amount >= 1e7) {
    return (amount / 1e7).toFixed(2).replace(/\.00$/, "") + " Cr";
  } else if (amount >= 1e5) {
    return (amount / 1e5).toFixed(2).replace(/\.00$/, "") + " L";
  } else if (amount >= 1e3) {
    return (amount / 1e3).toFixed(2).replace(/\.00$/, "") + " K";
  } else {
    return amount.toString();
  }
};

export const convertPaiseToRupees = (paise: string | number): string => {
  const parsed = parseInt(paise as string, 10);
  if (isNaN(parsed)) return "₹0.00";
  const rupees = parsed / 100;
  return `₹${rupees.toFixed(2)}`;
};

export const renderOrderStatus = (order_status: number): string => {
  if (order_status === 0) return "New";
  else if (order_status === 1) return "Out For Delivery";
  else if (order_status === 2) return "Delivered";
  else if (order_status === 3) return "Cancelled";
  else if (order_status === 4) return "Assigned";
  else if (order_status === 5) return "Pick Pack";
  else if (order_status === 6) return "Invoiced";
  else if (order_status === 7) return "Closed";
  else if (order_status === 8) return "Partially Delivered";
  else if (order_status === 9) return "Returned";
  return "";
};

export const renderOrderDeliveryType = (order_delivery_type: number): string => {
  if (order_delivery_type === 1) return DIT_Config.STANDARD;
  else if (order_delivery_type === 2) return DIT_Config.QUICK_DELIVERY;
  else if (order_delivery_type === 3) return DIT_Config.SCHEDULED;
  return "";
};

export const formatPrice = (price: number): string => {
  if (Number.isInteger(price)) {
    return price.toFixed(2);
  }
  return price.toString();
};

export const formatTax = (tax: string | number): string => {
  const num = parseFloat(tax as string);
  if (isNaN(num)) return tax as string;
  return Number.isInteger(num) ? num.toString() : num.toString();
};

export const validateImage = (file?: File | null): File | null => {
  if (!file) return null;

  const validTypes = ["image/jpeg", "image/png", "application/pdf"];
  const maxSize = 50 * 1024 * 1024;

  if (!validTypes.includes(file.type)) {
    console.error("Invalid file type");
    return null;
  }

  if (file.size > maxSize) {
    console.error("File size exceeds 50MB");
    return null;
  }

  return file;
};

export const convertTimeStringToDate = (timeString?: string | null): Date | null => {
  if (!timeString || typeof timeString !== "string") return null;
  const [hours, minutes, seconds] = timeString.split(":").map(Number);
  if (
    isNaN(hours) ||
    isNaN(minutes) ||
    isNaN(seconds) ||
    hours < 0 || hours > 23 ||
    minutes < 0 || minutes > 59 ||
    seconds < 0 || seconds > 59
  ) {
    return null;
  }
  const d = new Date();
  d.setHours(hours, minutes, seconds, 0);
  return d;
};

export const extractTime = (inputDate: string | Date): string | null => {
  let date: Date;

  if (typeof inputDate === "string") {
    const parsedDate = new Date(inputDate);
    if (isNaN(parsedDate.getTime())) {
      console.warn("Invalid date string:", inputDate);
      return null;
    }
    date = parsedDate;
  } else if (inputDate instanceof Date) {
    if (isNaN(inputDate.getTime())) {
      console.warn("Invalid Date object");
      return null;
    }
    date = inputDate;
  } else {
    console.warn("Invalid input type, expected Date or string");
    return null;
  }

  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const seconds = String(date.getSeconds()).padStart(2, "0");

  return `${hours}:${minutes}:${seconds}`;
};
