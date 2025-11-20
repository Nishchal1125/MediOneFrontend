export interface SaveAsAddress {
  name: string;
  imgSelect: string;
  img: string;
  id: number;
}

export interface PaymentMethods {
  PAY_NOW: number;
  PAY_LATER: number;
  POD: number;
  WALLET: number;
}

export interface DITConfig {
  TOKEN_NAME: string;
  API_TOKEN: string;
  FCM_TOKEN: string;
  DEVICE_ID: string;
  VERIFY_TOKEN: string;
  CUSTOMER_ORG_ID: string;
  CUSTOMER_TYPE_ID: string;
  CUSTOMER_OUTLET_ID: string;
  CUSTOMER_OUTLET_NAME: string;
  CUSTOMER_ORG_NAME: string;
  REFRESH_TOKEN_NAME: string;
  ORDER_DELIVERY_TYPE: string,
  LAT: string;
  LONG: string;
  LAST_OUTLET_SELECTED: string;
  OUTLET_ADDRESS_SELECTED: string;
  OUTLET_NAME: string;
  STANDARD: string;
  QUICK_DELIVERY: string;
  QUICK_DEL_OFF: string;
  SCHEDULED: string;
  PRICE_WITH_TAX: string;
  TRADE_CREDIT_NOT_AVAILABLE: string;
  NON_SERVICABLE_MESSAGE: string;
  COUNTRY_CODE: string;
  MOBILE: string;
  VERIFY: string;
  COUPON_ID: string;
  PREFERRED_DELIVERY_SLOT: string;
  CATEGORY_NAME: string;
  SUB_CATEGORY_NAME: string;
  B2C: string;
  B2B: string;
  IS_B2B: string;
  NEW: string;
  EDIT: string;
  USER_TYPE: string;
  WAREHOUSE_ID: string;
  PAGE_NAME: string;
  ACCOUNT_MANAGER_ID: string;
  ORG_DETAIL_REQUIRED: string;
  BANNER: string;
  CATEGORY: string;
  COLLECTION: string;
  SAVE_AS_ADDRESS: SaveAsAddress[];
  PAYMENT_METHODS_ID: PaymentMethods;
  ORDER_TYPE: {
    STANDARD: number;
    QUICK_DELIVERY: number;
  };
}

export const DIT_Config: DITConfig = {
  TOKEN_NAME: "DITToken",
  API_TOKEN: "Authorization",
  FCM_TOKEN: "DITFCM",
  DEVICE_ID: "DITDeviceId",
  VERIFY_TOKEN: "verify",
  CUSTOMER_ORG_ID: "customerOrgId",
  CUSTOMER_ORG_NAME: "customerOrgName",
  CUSTOMER_TYPE_ID: "customerTypeId",
  CUSTOMER_OUTLET_ID: "outletId",
  CUSTOMER_OUTLET_NAME: "outletName",
  REFRESH_TOKEN_NAME: "DITWebRefreshToken",
  ORDER_DELIVERY_TYPE: "order_delivery_type",
  LAT: "CooLat",
  LONG: "CooLng",
  LAST_OUTLET_SELECTED: "lastOutletSelected",
  OUTLET_ADDRESS_SELECTED: "outletAddressSelect",
  OUTLET_NAME: "setOutletName",
  STANDARD: "Standard",
  QUICK_DELIVERY: "Quick Delivery",
  QUICK_DEL_OFF: "quickDeliveryOff",
  SCHEDULED: "Scheduled",
  PRICE_WITH_TAX: "pricesWithTax",
  NON_SERVICABLE_MESSAGE:
    "we are not offering services to this location. please change your location to continue.",
  COUNTRY_CODE: "code",
  TRADE_CREDIT_NOT_AVAILABLE: "tradecredit not available for this customer",
  MOBILE: "mobile",
  VERIFY: "verify",
  COUPON_ID: "couponId",
  PREFERRED_DELIVERY_SLOT: "preferedDeliverySlotId",
  CATEGORY_NAME: "CategoryName",
  SUB_CATEGORY_NAME: "SubCategoryName",
  B2C: "individual",
  B2B: "business",
  IS_B2B: "isb2b",
  NEW: "new",
  EDIT: "edit",
  WAREHOUSE_ID: "warehouseId",
  PAGE_NAME: "pageName",
  USER_TYPE: "userType",
  ACCOUNT_MANAGER_ID: "accountManagerId",
  ORG_DETAIL_REQUIRED: "businessDetailsRequired",
  BANNER: "banner",
  CATEGORY: "category",
  COLLECTION: "collection",
  SAVE_AS_ADDRESS: [
    { name: "Restaurant", imgSelect: "homeActive", img: "home", id: 1 },
    { name: "Store", imgSelect: "officeActice", img: "office", id: 2 },
    { name: "other", imgSelect: "otherActive", img: "other", id: 3 },
    { name: "Individual", imgSelect: "officeActice", img: "office", id: 4 },
  ],

  PAYMENT_METHODS_ID: {
    PAY_NOW: 7,
    PAY_LATER: 8,
    POD: 9,
    WALLET: 10,
  },

  ORDER_TYPE: {
    STANDARD: 1,
    QUICK_DELIVERY: 2,
  },
};
