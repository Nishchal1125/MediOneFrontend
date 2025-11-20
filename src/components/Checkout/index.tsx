"use client";
import React, { useEffect, useState } from "react";
import styles from "./scss/checkoutPage.module.scss";
import Image from "next/image";
import {
  deleteFromLocalStorage,
  formatPrice,
  getCookie,
  getImage,
  getLocalStorage,
  setLocalStorage,
  showErrorPopup,
} from "@/factory/DIT";
import { useDataStore } from "@/api/store/store";
import { trackEvent } from "@/factory/webengage/webengage";
import { eventName } from "@/factory/webengage/eventNameConstants";
import { DIT_Config } from "@/config";
import { useLoading } from "@/factory/genericAssets/Loader/loadingContext";
import { GetCartDetailApi, outletListApi } from "@/api/setting";
import Payment from "./payment";
import EmptyCart from "../Cart/EmptyCart";
import CartLoading from "@/factory/skeleton/cart";
import { useRouter } from "next/navigation";

type ProductImage = {
  id: number;
  path: string;
  imageType: string;
  productId: number;
  createdAt: string;
  updatedAt: string;
};

type Product_inventory_stock = {
  total_stock: string;
};

type ProductDetails = {
  id: number;
  product_images: ProductImage[];
  name: string;
  packaging_type: string;
  deliveryTime: number;
  product_inventory_stock: Product_inventory_stock;
};

type CartItem = {
  id: number;
  name: string;
  quantity: number;
  price: number;
  productDetails: ProductDetails;
  item_price: number;
  total_cart_item_price: number;
  smallCartCharges: number;
};

type CartDetails = {
  cartId: number;
  cart_items: CartItem[];
  deliveryCharges: number;
  finalCartTotalAmount: number;
  walletDetails: number;
};

const CheckoutPage = () => {
  const { setLoading } = useLoading();
  const [loadingCart, setLoadingCart] = useState(true);
  const deviceId = getCookie(DIT_Config.DEVICE_ID);
  const { setCurrentLocationString } = useDataStore();
  const OrderDelivery = useDataStore((store) => store?.OrderDeliveryType);
  const token = getCookie(DIT_Config.TOKEN_NAME);
  const [cartDetails, setCartDetails] = useState<CartDetails | null>(null);
  const [totalCart, setTotalCart] = useState(null);
  const [sortedDeliveryTimes, setSortedDeliveryTimes] = useState(null);
  const [cartItems, setCartItems] = useState(null);
  const [groupedCartItems, setGroupedCartItems] = useState(null);
  const selectedOutletName =
    getLocalStorage(DIT_Config.OUTLET_NAME) !== "null"
      ? getLocalStorage(DIT_Config.OUTLET_NAME)
      : null;
  const selectedOutletAddress = getLocalStorage(
    DIT_Config.OUTLET_ADDRESS_SELECTED
  );
  const quickDeliveryConfig = useDataStore(
    (store) => store?.quickDeliveryConfiguration
  );
  const customerOutletId = getCookie(DIT_Config.CUSTOMER_OUTLET_ID);
  const [couponId, setCouponId] = useState(null);
  const [status, setStatus] = useState(0);
  const { push } = useRouter();
  const [initial, setInitial] = useState(true);
  const [isB2B, setIsB2B] = useState("");
  const warehouseId = useDataStore((store) => store?.WarehouseId);

  const params = {
    deviceId: deviceId,
    order_type: OrderDelivery,
    warehouseId: warehouseId?.data?.warehouseId,
  };

  useEffect(() => {
    if (initial) setLoadingCart(true);
    setLoading(true);
    if (token && deviceId && warehouseId?.data?.warehouseId) {
      GetCartDetailApi({ ...params, couponId })
        .then((res) => {
          if (res?.status_code === 1) {
            if (res?.data?.cart_items?.length === 0) {
              setLoading(false);
              push("/cart");
              return;
            }
            outletlist();
            setCartDetails(res?.data);
            if (!res?.data?.coupon)
              deleteFromLocalStorage(DIT_Config.COUPON_ID);
            trackEvent(eventName.checkoutViewed, {
              "Product Details": res?.data?.cart_items,
              // "Product Id": res?.data?.cart_items
              //   ?.map((item) => item?.productDetails?.id)
              //   .join(", "),
              "Category Id": res?.data?.cart_items
                ?.map(
                  (item) =>
                    item?.productDetails?.sub_category_details?.category_id
                )
                .join(", "),
              "Category Name": res?.data?.cart_items
                ?.map(
                  (item) =>
                    item?.productDetails?.sub_category_details?.category_details
                      ?.name
                )
                .join(", "),
              "Sub Category Id": res?.data?.cart_items
                ?.map((item) => item?.productDetails?.sub_category_details?.id)
                .join(", "),
              "Sub Category Name": res?.data?.cart_items
                ?.map(
                  (item) => item?.productDetails?.sub_category_details?.name
                )
                .join(", "),
              "Total No. Of Products": res?.data?.cart_items?.length || 0,
              "Total Amount": res?.data?.finalCartTotalAmount || 0,
              "Tax Charged": res?.data?.totalTaxAmount,
              "Shipping Charges": res?.data?.deliveryCharges,
              "Small Cart Fee": res?.data?.smallCartCharges,
              "Coupon Code": res?.data?.coupon?.coupon_code,
              "Coupon Amount": res?.data?.couponDiscountAmount,
              "Coupon Name": res?.data?.coupon?.title,
              "Sub Total": res?.data?.totalMRPAfterDiscountAmount,
            });
          }
        })
        .catch(() => {
          showErrorPopup();
        })
        .finally(() => {
          if (initial) {
            setLoadingCart(false);
            setInitial(false);
          }
          setLoading(false);
        });
    }
  }, [deviceId, OrderDelivery, warehouseId, couponId, customerOutletId]);

  useEffect(() => {
    if (!cartDetails?.cart_items) return;
    setTotalCart(cartDetails?.cart_items?.length);
    setCartItems(cartDetails?.cart_items);
    const groupedCartItems = cartDetails?.cart_items.reduce((acc, item) => {
      const deliveryTime = item?.productDetails?.deliveryTime ?? 0;
      if (!acc[deliveryTime]) acc[deliveryTime] = [];
      acc[deliveryTime].push(item);
      return acc;
    }, {} as Record<number, any[]>);
    setGroupedCartItems(groupedCartItems);
    const sdt = Object.keys(groupedCartItems)
      .map(Number)
      .sort((a, b) => a - b);
    setSortedDeliveryTimes(sdt);
  }, [cartDetails]);

  const getDeliveryDateText = (deliveryTime: number) => {
    if (deliveryTime === 0) {
      if (OrderDelivery === 2) return "Quick Delivery";
      else return "Delivery Tomorrow";
    } else return `Delivery in ${deliveryTime} days`;
  };

  const outletlist = () => {
    outletListApi()
      .then((res) => {
        if (res?.status_code === 1) {
          setIsB2B(String(res?.data?.isb2b));
          setLocalStorage(DIT_Config.IS_B2B, res?.data?.isb2b);
          setLocalStorage(
            DIT_Config.ORG_DETAIL_REQUIRED,
            res?.data?.businessDetailsRequired
          );
          const found = res?.data?.customerOutletUserMappers.find(
            (item) => item?.outlet?.id === Number(customerOutletId)
          );
          if (found) {
            setStatus(found?.outlet?.profileSetupStatus);
            const addressline = [
              found?.outlet?.shippingAddressLine1,
              found?.outlet?.shippingAddressLine2,
              found?.outlet?.shippingCity?.name,
              found?.outlet?.shippingState?.name,
              found?.outlet?.shippingPincode,
              found?.outlet?.shippingCountry?.name,
            ]
              .filter(Boolean)
              .join(", ");
            setCurrentLocationString(addressline);
            setLocalStorage(DIT_Config.OUTLET_NAME, found?.outlet?.name);
            setLocalStorage(DIT_Config.OUTLET_ADDRESS_SELECTED, addressline);
            setLocalStorage(
              DIT_Config.PREFERRED_DELIVERY_SLOT,
              found?.outlet?.prefferableDeliverySlot?.id
            );
          }
        }
      })
      .catch(() => showErrorPopup())
      .finally(() => setLoading(false));
  };

  if (loadingCart) {
    return <CartLoading />;
  }

  const shouldRedirect =
    isB2B === "null" ||
    (isB2B === "true" && status !== 3) ||
    (isB2B === "false" && status < 1);

  if (shouldRedirect) push("/");

  const shouldRedirectCart = cartDetails?.cart_items?.length === 0;
  if (shouldRedirectCart) push("/cart");

  if (quickDeliveryConfig?.data?.quickDeliveryOFFMessage && OrderDelivery === 2)
    push("/cart");

  return (
    <div className={styles["checkoutMainWrapper"]}>
      {cartDetails?.cart_items?.length > 0 ? (
        <>
          <div className={styles["checkoutPageLeftSideWrapper"]}>
            <div className={styles["topWrapper"]}>
              <div className={styles["addressContainer"]}>
                <div className={styles["content"]}>
                  <div className={styles["imageName"]}>
                    <Image
                      src={getImage("/checkout/location.svg")}
                      quality={100}
                      alt="locaton"
                      width={16}
                      height={19}
                    />
                    <p className={styles["address"]}>Delivery Address</p>
                  </div>
                </div>
                <div className={styles["addressBottomContainer"]}>
                  {selectedOutletAddress ? (
                    <div className={styles["content"]}>
                      {selectedOutletName && (
                        <p className={styles["shortAddress"]}>
                          {selectedOutletName}
                        </p>
                      )}
                      <p className={styles["completeAddress"]}>
                        {selectedOutletAddress}
                      </p>
                    </div>
                  ) : (
                    <></>
                  )}
                </div>
              </div>
            </div>
            {cartItems && cartItems?.length > 0 ? (
              <div className={styles["bottomWrapper"]}>
                <div className={styles["content"]}>
                  <div className={styles["imageName"]}>
                    <Image
                      src={getImage("/checkout/cart.svg")}
                      quality={100}
                      alt="locaton"
                      width={20}
                      height={20}
                    />
                    <p className={styles["address"]}>Cart Items</p>
                  </div>
                  <span className={styles["items"]}>
                    Items:{" "}
                    <span className={styles["countItems"]}>{totalCart}</span>
                  </span>
                </div>
                <div className={styles["bottomContainer"]}>
                  {cartDetails?.cart_items.length > 0 ? (
                    <>
                      <div className={styles["first"]}>
                        <div className={styles["deliveryContainers"]}>
                          {sortedDeliveryTimes?.map((deliveryTime, Di) => {
                            const items = groupedCartItems[deliveryTime];
                            return (
                              <div
                                key={`delivery${Di}`}
                                className={styles["deliveryContainer"]}
                              >
                                <div className={styles["deliveryHeading"]}>
                                  <p
                                    className={styles["deliveryTommorrowText"]}
                                  >
                                    {getDeliveryDateText(deliveryTime)}
                                  </p>
                                </div>

                                {items
                                  ?.filter(
                                    (item) =>
                                      Number(
                                        item?.productDetails
                                          ?.product_inventory_stock?.total_stock
                                      ) > 0
                                  )
                                  .map((item) => (
                                    <div
                                      key={
                                        item?.productId + "-" + item?.varientId
                                      }
                                      className={styles["cartItem"]}
                                    >
                                      <div className={styles["imageContainer"]}>
                                        {item?.productDetails?.product_images[0]
                                          ?.path ? (
                                          <div
                                            className={
                                              styles["productImageWrapper"]
                                            }
                                          >
                                            <Image
                                              src={
                                                item?.productDetails
                                                  ?.product_images[0]?.path
                                              }
                                              alt="Product Img"
                                              width={67}
                                              height={56}
                                            />
                                          </div>
                                        ) : (
                                          <div
                                            className={
                                              styles["productImageWrapper"]
                                            }
                                          >
                                            <Image
                                              src={getImage(
                                                "/productCard/no-image.svg"
                                              )}
                                              alt="Product Img"
                                              width={67}
                                              height={56}
                                            />
                                          </div>
                                        )}
                                      </div>

                                      <div
                                        className={
                                          styles["itemDetailsContainer"]
                                        }
                                      >
                                        <div className={styles["topRow"]}>
                                          {item?.productDetails?.name && (
                                            <p
                                              className={styles["productName"]}
                                            >
                                              {item?.productDetails?.name}
                                            </p>
                                          )}
                                          <p className={styles["topRowQty"]}>
                                            Qty:{item?.quantity}
                                          </p>
                                        </div>

                                        <div className={styles["bottomRow"]}>
                                          {item?.quantity &&
                                            item?.productDetails
                                              ?.packaging_type && (
                                              <div
                                                className={
                                                  styles["productContainer"]
                                                }
                                              >
                                                <div
                                                  className={
                                                    styles[
                                                      "productInfoIconContainer"
                                                    ]
                                                  }
                                                >
                                                  <p
                                                    className={
                                                      styles["productQuantity"]
                                                    }
                                                  >
                                                    {`₹${formatPrice(
                                                      item?.item_price
                                                    )}/${
                                                      item?.productDetails
                                                        ?.packaging_type
                                                    }`}
                                                  </p>
                                                  {Number(item?.tax) > 0 ? (
                                                    <div
                                                      className={
                                                        styles[
                                                          "infoIconWrapper"
                                                        ]
                                                      }
                                                    >
                                                      <Image
                                                        src={getImage(
                                                          "cart/info.svg"
                                                        )}
                                                        alt="info icon"
                                                        width={12}
                                                        height={12}
                                                      />
                                                      <div
                                                        className={
                                                          styles["tooltip"]
                                                        }
                                                      >
                                                        <div
                                                          className={
                                                            styles[
                                                              "tooltopContent"
                                                            ]
                                                          }
                                                        >
                                                          {`₹${
                                                            item?.item_price_excluding_tax
                                                          } + ₹${
                                                            item?.item_gst
                                                          } (${
                                                            item?.tax
                                                              ? `${Math.trunc(
                                                                  item?.tax
                                                                )}% `
                                                              : ``
                                                          }GST) ${
                                                            item?.item_cess &&
                                                            item?.cess &&
                                                            item?.item_cess > 0
                                                              ? ` + ₹${item?.item_cess} (${item?.cess}% Cess)`
                                                              : ``
                                                          }`}
                                                        </div>
                                                        <div
                                                          className={
                                                            styles[
                                                              "tooltipArrow"
                                                            ]
                                                          }
                                                        ></div>
                                                      </div>
                                                    </div>
                                                  ) : (
                                                    <></>
                                                  )}
                                                </div>
                                                {Number(item?.tax) > 0 ? (
                                                  <div className="inclGSTContainer">
                                                    <p
                                                      className={
                                                        styles["inclGSTText"]
                                                      }
                                                    >
                                                      {`(incl. ${Math.trunc(
                                                        item?.tax
                                                      )}% GST${
                                                        item?.cess
                                                          ? ` & ${item?.cess}% Cess`
                                                          : ``
                                                      })`}
                                                    </p>
                                                  </div>
                                                ) : (
                                                  <></>
                                                )}
                                              </div>
                                            )}
                                          {item?.total_cart_item_price && (
                                            <div
                                              className={
                                                styles["priceContainer"]
                                              }
                                            >
                                              <p className={styles["price"]}>
                                                ₹
                                                {formatPrice(
                                                  item?.total_cart_item_price
                                                )}
                                              </p>
                                            </div>
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                  ))}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="col-12">
                      <EmptyCart />
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <></>
            )}
          </div>
          <Payment paymentDetails={cartDetails} setCouponId={setCouponId} />
        </>
      ) : (
        <></>
      )}
    </div>
  );
};

export default CheckoutPage;
