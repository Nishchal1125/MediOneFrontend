import { APIS } from "./apiURLConstants";
import {
  _get,
  _post,
  _patch,
  _put,
  _delete,
  _downloadPDF,
} from "./factoryApiMethods";

export const LoginApi = async (payload) => {
  return _post(APIS.LOGIN, payload).then((data) => {
    return data;
  });
};

export const OTPVerificationApi = async (payload) => {
  return _post(APIS.VERIFY_OTP, payload).then((data) => {
    return data;
  });
};

export const homeDataApi = async (payload) => {
  return _get(APIS.HOME_DATA, payload).then((data) => {
    return data;
  });
};

export const CatProdApi = async (payload) => {
  return _get(APIS.CATEGORY_PRODUCTS, payload).then((data) => {
    return data;
  });
};

export const getDetailApi = async (payload) => {
  return _get(APIS.CUSTOMER_PROFILE, payload).then((data) => {
    return data;
  });
};

export const getCMSApi = async (payload) => {
  return _get(APIS.CMS, payload).then((data) => {
    return data;
  });
};
export const GetAllCategoryApi = async (payload) => {
  return _get(APIS.ALL_CATEGORY, payload).then((data) => {
    return data;
  });
};
export const GetAllSubCategoryApi = async (payload) => {
  return _get(APIS.ALL_SUB_CATEGORY, payload).then((data) => {
    return data;
  });
};
export const GetAllProductApi = async (payload) => {
  return _get(APIS.ALL_PRODUCT, payload).then((data) => {
    return data;
  });
};
export const GetProductDetailApi = async (payload) => {
  return _get(APIS.PRODUCT_DETAIL, payload).then((data) => {
    return data;
  });
};
export const addRemoveWishlistApi = async (payload) => {
  return _post(APIS.ADD_REMOVE_WISHLIST, payload).then((data) => {
    return data;
  });
};
export const GetWishlistApi = async (payload) => {
  return _get(APIS.WISHLIST, payload).then((data) => {
    return data;
  });
};
export const updateProfileApi = async (payload) => {
  return _put(APIS.UPDATE_PROFILE, payload).then((data) => {
    return data;
  });
};
export const GetAllCustomerAddrApi = async (payload) => {
  return _get(APIS.ALL_CUSTOMER_ADDRESS, payload).then((data) => {
    return data;
  });
};
export const GetDetailCustomerAddrApi = async (payload) => {
  return _get(APIS.CUSTOMER_ADDRESS_DETAIL, payload).then((data) => {
    return data;
  });
};
export const addEditCustomerAddrApi = async (payload) => {
  return _post(APIS.ADD_EDIT_CUSTOMER_ADDRESS, payload).then((data) => {
    return data;
  });
};
export const deletCustomerAddrApi = async (payload) => {
  return _delete(APIS.DELETE_CUSTOMER_ADDRESS, payload).then((data) => {
    return data;
  });
};
export const AddToCartApi = async (payload) => {
  return _post(APIS.ADD_TO_CART, payload).then((data) => {
    return data;
  });
};
export const GetCartDetailApi = async (payload) => {
  return _get(APIS.CART_DETAIL, payload).then((data) => {
    return data;
  });
};
export const GetAllCouponApi = async (payload) => {
  return _get(APIS.ALL_COUPON, payload).then((data) => {
    return data;
  });
};
export const SearchProductApi = async (payload) => {
  return _get(APIS.SEARCH_PRODUCT, payload).then((data) => {
    return data;
  });
};
export const SelectAddressApi = async (payload) => {
  return _post(APIS.SELECT_ADDRESS, payload).then((data) => {
    return data;
  });
};
export const CreateOrderApi = async (payload) => {
  return _post(APIS.CREATE_ORDER, payload).then((data) => {
    return data;
  });
};
export const ApplyCouponApi = async (payload) => {
  return _post(APIS.APPLY_COUPON, payload).then((data) => {
    return data;
  });
};
export const getAllOrdersApi = async (payload) => {
  return _get(APIS.ALL_ORDERS, payload).then((data) => {
    return data;
  });
};
export const GetOrderDetailApi = async (payload) => {
  return _get(APIS.ORDER_DETAIL, payload).then((data) => {
    return data;
  });
};
export const GetAllStateApi = async () => {
  return _get(APIS.ALL_STATE).then((data) => {
    return data;
  });
};
export const GetAllCityApi = async (payload) => {
  return _get(APIS.ALL_CITY, payload).then((data) => {
    return data;
  });
};
export const GetAllRegionApi = async (payload) => {
  return _get(APIS.ALL_REGION, payload).then((data) => {
    return data;
  });
};
export const GetAllAreaApi = async (payload) => {
  return _get(APIS.ALL_AREA, payload).then((data) => {
    return data;
  });
};
export const GetAllSubAreaApi = async (payload) => {
  return _get(APIS.ALL_SUB_AREA, payload).then((data) => {
    return data;
  });
};
export const saveSearchHistoryApi = async (payload) => {
  return _patch(APIS.SAVE_SEARCH_HISTORY, payload).then((data) => {
    return data;
  });
};
export const contactUsApi = async (payload) => {
  return _post(APIS.CONTACT_US, payload).then((data) => {
    return data;
  });
};
export const newProductRequestApi = async (payload) => {
  return _post(APIS.NEW_PRODUCT_REQUEST, payload).then((data) => {
    return data;
  });
};
export const deviceFCMTokenApi = async (payload) => {
  return _put(APIS.DEVICE, payload).then((data) => {
    return data;
  });
};
export const customerNotificationsApi = async (payload) => {
  return _get(APIS.CUSTOMER_NOTIFICATIONS, payload).then((data) => {
    return data;
  });
};
export const unreadCountCustomerNotificationsApi = async () => {
  return _get(APIS.UNREAD_NOTIFICATIONS).then((data) => {
    return data;
  });
};
export const verifyRazorPayPaymentApi = async (payload) => {
  return _post(APIS.VERIFY_RAZORPAY, payload).then((data) => {
    return data;
  });
};
export const deleteCustomerAccountApi = async (payload) => {
  return _delete(APIS.DELETE_CUSTOMER_ACCOUNT, payload).then((data) => {
    return data;
  });
};
export const invoiceApi = async (payload) => {
  return _downloadPDF(APIS.INVOICE, payload).then((data) => {
    return data;
  });
};
export const supportTicketListApi = async (payload) => {
  return _get(APIS.SUPPORT_TICKETS, payload).then((data) => {
    return data;
  });
};
export const supportTicketConverstationListApi = async (payload) => {
  return _get(APIS.SUPPORT_TICKET_CONVERSATION_LIST, payload).then((data) => {
    return data;
  });
};
export const supportTicketApi = async (payload) => {
  return _post(APIS.SUPPORT_TICKET, payload).then((data) => {
    return data;
  });
};
export const supportTicketConverstationApi = async (payload) => {
  return _post(APIS.SUPPORT_TICKET_CONVERSATION, payload).then((data) => {
    return data;
  });
};
export const getSlotsApi = async () => {
  return _get(APIS.DELIVERY_SLOTS).then((data) => {
    return data;
  });
};
export const storageCredentialsApi = async (payload) => {
  return _get(APIS.STORAGE_CREDENTIALS, payload).then((data) => {
    return data;
  });
};
export const OrderDeliverQRApi = async (payload) => {
  return _post(APIS.ORDER_QR_CODE, payload).then((data) => {
    return data;
  });
};
export const OrderDeliverpaymentApi = async (payload) => {
  return _post(APIS.ORDER_PAYMENT, payload).then((data) => {
    return data;
  });
};
export const rechargeWalletApi = async (payload) => {
  return _post(APIS.RECHARGE_WALLET, payload).then((data) => {
    return data;
  });
};
export const walletHistoryApi = async (payload) => {
  return _get(APIS.WALLET_HISTORY, payload).then((data) => {
    return data;
  });
};
export const walletApi = async (payload) => {
  return _get(APIS.WALLET, payload).then((data) => {
    return data;
  });
};
export const quickDeliveryConfigurationApi = async (payload) => {
  return _get(APIS.QUICK_DELIVERY_CONFIG, payload).then((data) => {
    return data;
  });
};
export const cartItemsCounterApi = async (payload) => {
  return _get(APIS.CART_ITEMS_COUNTER, payload).then((data) => {
    return data;
  });
};
export const checkPanCornerApi = async (payload) => {
  return _get(APIS.CHECK_PAN_CORNER, payload).then((data) => {
    return data;
  });
};
export const clearCartAferSelectAddressApi = async (payload) => {
  return _post(APIS.CLEAR_CART, payload).then((data) => {
    return data;
  });
};

export const genrateInvoicePdfApi = async (id: string) => {
  return _downloadPDF(APIS.INVOICE_PDF(id), null).then((data) => {
    return data;
  });
};

export const reOrderApi = async (payload) => {
  return _post(APIS.REORDER, payload).then((data) => {
    return data;
  });
};

export const userNotifyApi = async (payload) => {
  return _post(APIS.NOTIFY, payload).then((data) => {
    return data;
  });
};

export const outletListApi = async () => {
  return _get(APIS.OUTLETS).then((data) => {
    return data;
  });
};

export const postOutletRequest = async (payload) => {
  return _post(APIS.CUSTOMER_OUTLET, payload).then((data) => {
    return data;
  });
};

export const getOutletDetailApi = async (id) => {
  return _get(APIS.GET_OUTLET_DETAIL(id)).then((data) => {
    return data;
  });
};

export const getAllBrand = async () => {
  return _get(APIS.ALL_BRAND).then((data) => {
    return data;
  });
};

export const setOutletDetailApi = async (id, payload) => {
  return _patch(APIS.SET_OUTLET_DETAIL(id), payload).then((data) => {
    return data;
  });
};

export const addOutletOwnerDetailApi = async (payload) => {
  return _put(APIS.ADD_OUTLET_OWNER_DETAIL, payload).then((data) => {
    return data;
  });
};

export const GetAllCityByStateIdApi = async (id) => {
  return _get(APIS.GET_CITY_BY_STATE(id)).then((data) => {
    return data;
  });
};

export const deleteOutletUserApi = async () => {
  return _delete(APIS.DELETE_OUTLET_USER).then((data) => {
    return data;
  });
};

export const verifyPanApi = async (payload) => {
  return _post(APIS.VERIFY_PAN, payload).then((data) => {
    return data;
  });
};

export const verifyGSTApi = async (payload) => {
  return _post(APIS.VERIFY_GST, payload).then((data) => {
    return data;
  });
};

export const verifyFssaiApi = async (payload) => {
  return _post(APIS.VERIFY_FSSAI, payload).then((data) => {
    return data;
  });
};

export const getRecommendedProductsApi = async (payload) => {
  return _get(APIS.RECOMMENDED_PRODUCTS, payload).then((data) => {
    return data;
  });
};

export const getWarehouseId = async (payload) => {
  return _get(APIS.WAREHOUSE_ID, payload).then((data) => {
    return data;
  });
};

export const getTradeCreditStatus = async () => {
  return _get(APIS.TRADE_CREDIT).then((data) => {
    return data;
  });
};

export const getPaymentMethodsApi = async (id) => {
  return _get(APIS.PAYMENT_METHODS(id)).then((data) => {
    return data;
  });
};

export const genrateCNPdfApi = async (id: string) => {
  return _downloadPDF(APIS.CN_PDF(id), { CreditNoteId: id }).then((data) => {
    return data;
  });
};

export const uploadAttachments = async (id, payload) => {
  return _put(APIS.CUSTOMER_ATTACHMENTS(id), payload).then((data) => {
    return data;
  });
};

export const customerOrgb2b = async (payload) => {
  return _put(APIS.CUSTOMER_ORG_B2B, payload).then((data) => {
    return data;
  });
};

export const customerOrgb2c = async (payload) => {
  return _put(APIS.CUSTOMER_ORG_B2C, payload).then((data) => {
    return data;
  });
};

export const customerOrgDetails = async (payload) => {
  return _put(APIS.CUSTOMER_ORG_DETAIL, payload).then((data) => {
    return data;
  });
}

export const getOrgDetails = async (id) => {
  return _get(APIS.GET_CUSTOMER_ORG_DETAIL(id)).then((data) => {
    return data;
  });
};

export const deleteOutlet = async (id) => {
  return _delete(APIS.DELETE_OUTLET(id)).then((data) => {
    return data;
  });
};

export const settingMetaData = async () => {
  return _get(APIS.SETTING_METADATA).then((data) => {
    return data;
  });
};

export const settingMetaDataFindbyName = async (payload) => {
  return _get(APIS.SETTING_METADATA_FIND_BY_NAME, payload).then((data) => {
    return data;
  });
};

export const suggestSearchApi = async (payload) => {
  return _get(APIS.SUGGEST_SEARCH_PRODUCT, payload).then((data) => {
     return data;
  });
};

export const collectionApiData = async (payload) => {
  return _get(APIS.COLLECTION_API, payload).then((data) => {
    return data;
  });
};

export const widgetCollection = async (payload) => {
  return _post(APIS.WIDGET_COLLECTION, payload).then((data) => {
    return data;
  });
};

export const widgetCollectionSubCatProductApi = async (payload) => {
  return _post(APIS.WIDGET_COLLECTION_SUBCATEGORY_PRODUCT, payload).then((data) => {
    return data;
  });
};

export const getAfterOrderPaymentMethods = async (orgId) => {
  return _get(APIS.AFTER_ORDER_PAYMENT_METHODS(orgId)).then((data) => {
    return data;
  });
}

export const getWalletPaymentMethodsApi = async (orgId) => {
  return _get(APIS.WALLET_PAYMENT_METHODS(orgId)).then((data) => {
    return data;
  });
};
