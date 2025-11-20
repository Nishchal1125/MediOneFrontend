"use client";
/* eslint-disable no-unused-vars */
import React, { useState } from "react";
import styles from "./scss/addToCart.module.scss";
import CartUpdateCounter from "./counter";
import { DIT_Config } from "@/config";
import { getCookie, getLocalStorage, showErrorPopup } from "@/factory/DIT";
import { useDataStore } from "@/api/store/store";
import { AddToCartApi, GetCartDetailApi, userNotifyApi } from "@/api/setting";
import { useLoading } from "@/factory/genericAssets/Loader/loadingContext";
import { useToast } from "@/factory/genericAssets/Toast";
import { trackEvent } from "@/factory/webengage/webengage";
import { eventName } from "@/factory/webengage/eventNameConstants";

interface ProductVariant {
  id: number;
}

interface CartItemsProducts {
  product_varient?: {
    id: number;
  };
}

interface AddToCartProps {
  count: number;
  unit: {
    offer: number | null;
    mrp: string | null;
    base_price: number | null;
    no_tax_mrp: number | null;
    no_tax_price: number | null;
  };
  item: {
    id: number;
    cartItemsProducts?: CartItemsProducts;
    product_varients?: ProductVariant[];
    total_stock: number;
    base_unit?: string;
    unit?: string;
    base_denomination_uom?: string;
    base_denomination?: number;
    base_quantity?: number;
    category_details?: {
      id: number;
      name: string;
    };
    sub_category_details?: {
      id: number;
      name: string;
    };
    product_images?: string[];
  };
  pdpStyles: string;
  handleShow?: () => void;
  cartItemId: number;
  updateCartItemKey: (data: any) => void;
  setPageName: React.Dispatch<React.SetStateAction<string>>;
  onCartUpdate?: () => void;
}

const AddToCart: React.FC<AddToCartProps> = ({
  unit,
  count,
  item,
  pdpStyles,
  variantArr,
  setCount,
  handleShow,
  setPageName,
  onCartUpdate,
  updateCheckKey,
  cartItemId,
  updateCartItemKey,
}) => {
  const showToast = useToast();
  const token = getCookie(DIT_Config.TOKEN_NAME);
  const outletId = getCookie(DIT_Config.CUSTOMER_OUTLET_ID);
  const deviceIdData = getCookie(DIT_Config.DEVICE_ID);
  const [disableQtyUpdate, setDisableQtyUpdate] = useState(false);
  const { setLoading } = useLoading();
  const { setCartCount } = useDataStore();
  const [notifyMeLoading, setNotifyMeLoading] = useState(false);
  const priceWithTax = useDataStore((store) => store.priceWithTax);
  const OrderDelivery = useDataStore((store) => store?.OrderDeliveryType);
  const warehouseId = useDataStore((store) => store?.WarehouseId);

  const handleAddToCart = (productId, quantity, item) => {
    if (!productId) return null;
    if (!token) {
      setPageName("Login");
      handleShow();
    } else {
      setDisableQtyUpdate(true);
      setLoading(true);
      handleAddCart(productId, quantity);
    }
  };

  const fetchCartDetails = () => {
    const payload = {
      deviceId: deviceIdData,
      order_type: OrderDelivery,
      // lat: latLong?.lat,
      // long: latLong?.lng,
      warehouseId: warehouseId?.data?.warehouseId,
      ...(getLocalStorage(DIT_Config.COUPON_ID)
        ? { couponId: getLocalStorage(DIT_Config.COUPON_ID) }
        : null),
    };
    GetCartDetailApi(payload)
      .then((res) => {
        setCartCount(res?.data?.cart_items?.length || 0);
        if (onCartUpdate) {
          onCartUpdate();
        }
      })
      .catch(() => {
        showErrorPopup();
      })
      .finally(() => {});
  };

  const notifyMe = async (product_id, item) => {
    if (!product_id) return null;
    if (!outletId) return showToast("Please select an outlet first");
    setLoading(true);
    const payload = {
      productId: product_id,
    };
    try {
      const response = await userNotifyApi(payload);
      if (response?.status_code === 1) {
        setNotifyMeLoading(true);
        trackEvent(eventName.notifyMe, {
          "stock remaining": item?.total_stock,
          "category id": item?.category_details?.id,
          "category name": item?.category_details?.name,
          sub_cat_id: item?.sub_category_details?.id,
          sub_cat_name: item?.sub_category_details?.name,
        });
      }
    } catch (error) {
      setNotifyMeLoading(false);
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddCart = (productId, quantity) => {
    setLoading(true);
    let obj = {
      productId: productId,
      quantity: Number(quantity),
      order_delivery_type: OrderDelivery,
      warehouseId: warehouseId?.data?.warehouseId,
      ...(cartItemId ? { cartItemId: cartItemId } : null),
    };
    AddToCartApi(obj)
      .then((res) => {
        if (res?.status_code === 1) {
          setCount(quantity);
          updateCartItemKey(res?.data?.exist_cart);
          setCartCount(res?.data?.exist_cart?.productCount);
          if (onCartUpdate) {
            onCartUpdate();
          }
          trackEvent(eventName.addToCart, {
            "Product Details": item,
            "Category Name": item?.category_details?.name,
            "Category Id": item?.category_details?.id,
            "Sub Category Name": item?.sub_category_details?.name,
            "Sub Category Id": item?.sub_category_details?.id,
            Quantity: 1,
            Image: item?.product_images,
            "GST Toggle":
              getLocalStorage(DIT_Config.PRICE_WITH_TAX) === "true"
                ? true
                : false,
          });
        }
      })
      .catch((err) => {
        console.log(err);
      })
      .finally(() => {
        setLoading(false);
        setDisableQtyUpdate(false);
      });
  };

  const getUnitString = () => {
    return item?.base_denomination_uom || item?.unit || item?.base_unit || "pc";
  };

  return (
    <>
      <div
        className={
          pdpStyles ? styles[`row-priceSection`] : styles[`priceBtnWrapper`]
        }
      >
        <div
          className={`${item?.total_stock <= 0 ? styles["oos-price"] : ``} ${
            pdpStyles ? styles[`priceContainer`] : styles[`price-section`]
          }`}
        >
          <div className={styles["current-price"]}>
            {!priceWithTax
              ? `₹${(
                  Number(unit?.no_tax_price) * (count > 0 ? count : 1)
                ).toFixed(2)}`
              : `₹${(
                  Number(unit?.base_price) * (count > 0 ? count : 1)
                ).toFixed(2)}`}
          </div>
          {unit?.offer > 0 ? (
            <div className={styles["original-price"]}>
              {!priceWithTax
                ? `₹${(
                    Number(unit?.no_tax_mrp) * (count > 0 ? count : 1)
                  ).toFixed(2)}`
                : `₹${(Number(unit?.mrp) * (count > 0 ? count : 1)).toFixed(
                    2
                  )}`}
            </div>
          ) : (
            <></>
          )}
          {item?.base_denomination > 1 && count < 2 ? (
            <p className={styles["atPerPrice"]}>
              at{" "}
              {`₹${(
                Number(!priceWithTax ? unit?.no_tax_price : unit?.base_price) /
                item?.base_denomination
              ).toFixed(2)}/${getUnitString()}`}
            </p>
          ) : (
            <></>
          )}
          {count > 1 ? (
            <p className={styles["atPerPrice"]}>
              at{" "}
              {`₹${(
                Number(!priceWithTax ? unit?.no_tax_price : unit?.base_price) /
                Math.max(
                  Number(item?.base_denomination || item?.base_quantity || 1),
                  1
                )
              ).toFixed(2)}/${getUnitString()}`}
            </p>
          ) : (
            ""
          )}
        </div>

        <div className={`${styles["add-component"]}`}>
          {item?.total_stock <= 0 ? (
            <>
              {notifyMeLoading ? (
                <div className={styles["oos-addCart-alert"]}>
                  <div>
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                      <path
                        d="M0.332031 5.66745C0.332031 4.55634 0.579253 3.53689 1.0737 2.60911C1.56814 1.68134 2.23203 0.911892 3.06536 0.300781L3.8487 1.36745C3.18203 1.85634 2.65148 2.473 2.25703 3.21745C1.86259 3.96189 1.66536 4.77856 1.66536 5.66745H0.332031ZM12.332 5.66745C12.332 4.77856 12.1348 3.96189 11.7404 3.21745C11.3459 2.473 10.8154 1.85634 10.1487 1.36745L10.932 0.300781C11.7654 0.911892 12.4293 1.68134 12.9237 2.60911C13.4181 3.53689 13.6654 4.55634 13.6654 5.66745H12.332ZM1.66536 11.6674V10.3341H2.9987V5.66745C2.9987 4.74523 3.27648 3.92578 3.83203 3.20911C4.38759 2.49245 5.10981 2.023 5.9987 1.80078V1.33411C5.9987 1.05634 6.09592 0.820226 6.29036 0.625781C6.48481 0.431337 6.72092 0.334115 6.9987 0.334115C7.27648 0.334115 7.51259 0.431337 7.70703 0.625781C7.90148 0.820226 7.9987 1.05634 7.9987 1.33411V1.80078C8.88759 2.023 9.60981 2.49245 10.1654 3.20911C10.7209 3.92578 10.9987 4.74523 10.9987 5.66745V10.3341H12.332V11.6674H1.66536ZM6.9987 13.6674C6.63203 13.6674 6.31814 13.5369 6.05703 13.2758C5.79592 13.0147 5.66536 12.7008 5.66536 12.3341H8.33203C8.33203 12.7008 8.20148 13.0147 7.94036 13.2758C7.67925 13.5369 7.36536 13.6674 6.9987 13.6674ZM4.33203 10.3341H9.66536V5.66745C9.66536 4.93411 9.40425 4.30634 8.88203 3.78411C8.35981 3.26189 7.73203 3.00078 6.9987 3.00078C6.26536 3.00078 5.63759 3.26189 5.11536 3.78411C4.59314 4.30634 4.33203 4.93411 4.33203 5.66745V10.3341Z"
                        fill="#1C6048"
                      />
                    </svg>
                  </div>
                  <div>Alert On!</div>
                </div>
              ) : (
                <div
                  className={styles["oos-addCart"]}
                  onClick={() => notifyMe(item?.id, item)}
                >
                  <div>
                    <svg width="12" height="15" viewBox="0 0 12 15" fill="none">
                      <path
                        d="M0 12.75V11.25H1.5V6C1.5 4.9625 1.8125 4.04063 2.4375 3.23438C3.0625 2.42813 3.875 1.9 4.875 1.65V1.125C4.875 0.8125 4.98438 0.546875 5.20312 0.328125C5.42188 0.109375 5.6875 0 6 0C6.3125 0 6.57813 0.109375 6.79688 0.328125C7.01563 0.546875 7.125 0.8125 7.125 1.125V1.65C8.125 1.9 8.9375 2.42813 9.5625 3.23438C10.1875 4.04063 10.5 4.9625 10.5 6V11.25H12V12.75H0ZM6 15C5.5875 15 5.23438 14.8531 4.94063 14.5594C4.64688 14.2656 4.5 13.9125 4.5 13.5H7.5C7.5 13.9125 7.35313 14.2656 7.05938 14.5594C6.76563 14.8531 6.4125 15 6 15ZM3 11.25H9V6C9 5.175 8.70625 4.46875 8.11875 3.88125C7.53125 3.29375 6.825 3 6 3C5.175 3 4.46875 3.29375 3.88125 3.88125C3.29375 4.46875 3 5.175 3 6V11.25Z"
                        fill="#1C6048"
                      />
                    </svg>
                  </div>
                  <div>Notify Me</div>
                </div>
              )}
            </>
          ) : count > 0 ? (
            <>
              <CartUpdateCounter
                count={count}
                item={item}
                variantArr={variantArr}
                productId={item?.id}
                handleAddCart={handleAddCart}
                disableQtyUpdate={disableQtyUpdate}
                setDisableQtyUpdate={setDisableQtyUpdate}
                updateCheckKey={updateCheckKey}
              />
            </>
          ) : (
            <button
              className={
                disableQtyUpdate
                  ? `${styles["add-btn"]} ${styles["disabledAddBtn"]}`
                  : styles["add-btn"]
              }
              onClick={() => handleAddToCart(item?.id, 1, item)}
            >
              ADD
            </button>
          )}
        </div>
      </div>
    </>
  );
};

export default AddToCart;
