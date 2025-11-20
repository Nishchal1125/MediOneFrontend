import { useDataStore } from "@/api/store/store";
import { getCookie, getLocalStorage } from "../DIT";
import { DIT_Config } from "@/config";

declare global {
  interface Window {
    webengage?: {
      track?: (eventName: string, _payload?: Record<string, any>) => void;
      user?: {
        login?: (userId: string | number) => void;
        logout?: () => void;
        setAttribute?: (attributes: Record<string, any>) => void;
      };
    };
  }
}

const isClient: boolean = typeof window !== "undefined";
const isWebEngageEnabled: boolean =
  process.env.NEXT_PUBLIC_WEBENGAGE_ENABLED === "true";

const isWebengageAvailable = (): boolean =>
  isWebEngageEnabled && isClient && typeof window.webengage !== "undefined";

const getDefaultEventData = (): Record<string, any> | undefined => {
  if (!isWebengageAvailable()) return;
  const store = useDataStore.getState();
  return {
    "Delivery Type":
      store?.OrderDeliveryType === 1 ? "Standard" : "Quick Delivery",
    "Mobile No": Number(getCookie(DIT_Config.MOBILE)) || null,
    "Warehouse Id": Number(getLocalStorage(DIT_Config.WAREHOUSE_ID)) || null,
    "Org Id": Number(getCookie(DIT_Config.CUSTOMER_ORG_ID)) || null,
    "Org Name": getCookie(DIT_Config.CUSTOMER_ORG_NAME) || null,
    "Outlet Id": Number(getCookie(DIT_Config.CUSTOMER_OUTLET_ID)) || null,
    "Outlet Name": getCookie(DIT_Config.CUSTOMER_OUTLET_NAME) || null,
    "Cart Items Number": store?.CartCounter || null,
  };
};

export const trackEvent = (
  eventName: string,
  payload: Record<string, any> = {}
): void => {
  if (!isWebengageAvailable()) return;
  const finalPayload = {
    ...getDefaultEventData(),
    ...payload,
  };

  if (isWebengageAvailable()) {
    window.webengage?.track?.(eventName, finalPayload);
  } else if (isClient) {
    window.webengage?.track?.(eventName, finalPayload);
  }
};

export const setUserLogin = (userId: string | number): void => {
  if (!isWebengageAvailable()) return;
  if (isWebengageAvailable()) {
    window.webengage?.user?.login?.(userId);
  } else if (isClient) {
    window.webengage?.user?.login?.(userId);
  }
};

export const logoutWebengage = (): void => {
  if (!isWebengageAvailable()) return;
  if (isWebengageAvailable()) {
    window.webengage?.user?.logout?.();
  } else if (isClient) {
    window.webengage?.user?.logout?.();
  }
};

export const setUserAttributes = (
  attributes: Record<string, any>
): void => {
  if (!isWebengageAvailable()) return;
  if (isWebengageAvailable()) {
    window.webengage?.user?.setAttribute?.(attributes);
  } else if (isClient) {
    window.webengage?.user?.setAttribute?.(attributes);
  }
};

export const setCustomAttributeOnlyKeyValue = (
  key: string,
  value: string | number | boolean
): void => {
  if (!isWebengageAvailable()) return;
  const obj: Record<string, any> = {};
  obj[key] = value;
  setUserAttributes(obj);
};
