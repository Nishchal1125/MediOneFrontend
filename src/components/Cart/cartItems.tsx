"use client";
import Image from "next/image";
import styles from "./scss/cartItems.module.scss";
import {
  __isMobile,
  deleteFromLocalStorage,
  formatPrice,
  getCookie,
  getImage,
  getLocalStorage,
  setLocalStorage,
  showErrorPopup,
} from "@/factory/DIT";
import {
  AddToCartApi,
  clearCartAferSelectAddressApi,
  GetCartDetailApi,
  getRecommendedProductsApi,
  outletListApi,
} from "@/api/setting";
import { useEffect, useState } from "react";
import { DIT_Config } from "@/config";
import { useDataStore } from "@/api/store/store";
import { useLoading } from "@/factory/genericAssets/Loader/loadingContext";
import { trackEvent } from "@/factory/webengage/webengage";
import { eventName } from "@/factory/webengage/eventNameConstants";
import Modal from "@/factory/genericAssets/Modal/modal";
import ClearCartPopUp from "./ClearCartPopup";
import SimilarProducts from "./SimilarProducts";
import EmptyCart from "./EmptyCart";
import CartUpdateCounter from "../common/addToCart/counter";
import CartLoading from "@/factory/skeleton/cart";
import UnifiedCartSummary from "../common/unifiedCartSummary";
import { useRouter } from "next/navigation";
import { useToast } from "@/factory/genericAssets/Toast";

const CartItems = () => {
  const [cartDetails, setCartDetails] = useState<any[]>([]);
  const [cartSummary, setCartSummary] = useState({
    deliveryCharges: 0,
    totalTaxAmount: 0,
    finalCartTotalAmount: 0,
    totalMRPAfterDiscountAmount: 0,
    smallCartCharges: 0,
    cartDiscountAlreadyAppliedMessage: "",
  });
  const [clearCartShow, setClearCartShow] = useState(false);
  const [loadingCart, setLoadingCart] = useState(true);
  const [disableQtyUpdate, setDisableQtyUpdate] = useState(false);
  const deviceId = getCookie(DIT_Config.DEVICE_ID);
  const OrderDelivery = useDataStore((store) => store?.OrderDeliveryType);
  const { setCartCount } = useDataStore();
  const { setLoading } = useLoading();
  const isMobile = __isMobile();
  const showToast = useToast();
  const [status, setStatus] = useState(null);
  const warehouseId = useDataStore((store) => store?.WarehouseId);
  const Id = getCookie(DIT_Config.CUSTOMER_OUTLET_ID);
  const businessDetailsRequired = getLocalStorage(
    DIT_Config.ORG_DETAIL_REQUIRED
  );
  const quickDeliveryConfig = useDataStore(
    (store) => store?.quickDeliveryConfiguration
  );
  const [similarProducts, setSimilarProducts] = useState([]);
  const [productIds, setProductIds] = useState([]);
  const [cartProductIds, setCartProductIds] = useState([]);
  const [isProductExist, setIsProductExists] = useState(false);
  const [isCartProductExists, setIsCartProductExists] = useState(1);
  const [cartData, setCartData] = useState();

  useEffect(() => {
    if (deviceId && warehouseId?.data?.warehouseId) {
      fetchCartDetails(true);
    }
  }, [deviceId, OrderDelivery, warehouseId]);

  useEffect(() => {
    if (deviceId && warehouseId?.data?.warehouseId) {
      fetchSimilarProducts();
    }
  }, [
    deviceId,
    warehouseId,
    isProductExist,
    isCartProductExists,
    OrderDelivery,
  ]);

  const payload = {
    deviceId: deviceId,
    order_type: OrderDelivery,
    warehouseId: warehouseId?.data?.warehouseId,
    ...(getLocalStorage(DIT_Config.COUPON_ID)
      ? { couponId: getLocalStorage(DIT_Config.COUPON_ID) }
      : null),
  };

  const fetchSimilarProducts = () => {
    getRecommendedProductsApi(payload)
      .then((res) => {
        setSimilarProducts(res?.data);
        setProductIds(res?.data.map((item) => item.id));
      })
      .catch(() => {
        showErrorPopup();
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const cartChangeDetect = (id) => {
    const isExist = productIds?.includes(id);
    setIsProductExists((prev) => (isExist ? !prev : prev));
  };

  const changeDetectOnDeleteCart = (products) => {
    setIsCartProductExists(1);
    const hasCommon = products?.some((id) => productIds?.includes(id));

    if (hasCommon) {
      setIsCartProductExists(2);
    }
  };

  const getDeliveryDateText = (deliveryTime: number) => {
    if (deliveryTime === 0) {
      if (OrderDelivery === 2) return "Quick Delivery";
      else return "Delivery Tomorrow";
    } else return `Delivery in ${deliveryTime} days`;
  };

  const fetchCartDetails = (isInitial = false) => {
    if (isInitial) setLoadingCart(true);
    setLoading(true);
    GetCartDetailApi(payload)
      .then((res) => {
        if (res?.status_code === 1) {
          outletlist();
          setCartDetails(res?.data?.cart_items || []);
          setCartData(res?.data);
          setCartProductIds(res?.data?.cart_items?.map((id) => id.productId));
          setCartSummary({
            deliveryCharges: res?.data?.deliveryCharges || 0,
            totalTaxAmount: res?.data?.totalTaxAmount || 0,
            finalCartTotalAmount: res?.data?.finalCartTotalAmount || 0,
            totalMRPAfterDiscountAmount:
              res?.data?.totalMRPAfterDiscountAmount || 0,
            smallCartCharges: res?.data?.smallCartCharges || 0,
            cartDiscountAlreadyAppliedMessage:
              res?.data?.cartDiscountAlreadyAppliedMessage || "",
          });
          const cartItem = res?.data?.cart_items;
          const inStockItemCount = cartItem.filter(
            (item) => item?.inStock === true
          );
          setCartCount(inStockItemCount?.length || 0);
          trackEvent(eventName.cartViewed, {
            "Product Details": res?.data?.cart_items,
            "Standard Items": res?.data?.cart_items
              ?.map((item) => item.productDetails?.name)
              .filter(Boolean)
              .join(", "),
            "Scheduled Items": res?.data?.cart_items?.map((item) =>
              item.productDetails?.deliveryTime > 0
                ? item.productDetails?.name
                : null
            ),
            "Total Item Qty": res?.data?.cart_items.length,
            "Small Cart Fee": res?.data?.smallCartCharges,
            "Total Amount": res?.data?.finalCartTotalAmount,
            "Shipping Charges": res?.data?.deliveryCharges,
            "Total Tax": res?.data?.totalTaxAmount,
            "Sub Total": res?.data?.totalMRPAfterDiscountAmount,
            "OOS Product Details": res?.data?.cart_items
              .filter((item) => !item.inStock)
              .map((item) => item.productDetails),
          });
        }
      })
      .catch(() => {
        showErrorPopup();
      })
      .finally(() => {
        if (isInitial) {
          setLoadingCart(false);
        }
        setLoading(false);
        setDisableQtyUpdate(false);
      });
  };

  const outletlist = () => {
    outletListApi()
      .then((res) => {
        if (res?.status_code === 1) {
          setLocalStorage(DIT_Config.IS_B2B, res?.data?.isb2b);
          setLocalStorage(
            DIT_Config.ORG_DETAIL_REQUIRED,
            res?.data?.businessDetailsRequired
          );
          const found = res?.data?.customerOutletUserMappers.find(
            (item) => item?.outlet?.id === Number(Id)
          );
          if (found) {
            setStatus(found?.outlet?.profileSetupStatus);
          }
        }
      })
      .catch(() => showErrorPopup())
      .finally(() => setLoading(false));
  };

  const handleAddCart = (productId, quantity, test, cartItemId) => {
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
          fetchCartDetails();
          cartChangeDetect(productId);
        }
      })
      .catch(() => {
        showErrorPopup();
      });
  };

  const clearCart = (cartData) => {
    const cartDetails = cartData?.cart_items;
    changeDetectOnDeleteCart(cartProductIds);
    setLoading(true);
    const payloadClear = {
      deviceId: deviceId,
      order_delivery_type: OrderDelivery,
      warehouseId: warehouseId?.data?.warehouseId,
      ...(getLocalStorage(DIT_Config.COUPON_ID)
        ? { couponId: getLocalStorage(DIT_Config.COUPON_ID) }
        : null),
    };
    clearCartAferSelectAddressApi(payloadClear)
      .then((res) => {
        if (res?.status_code === 1) {
          trackEvent(eventName.completeCartCleared, {
            "Product Id": cartDetails
              ?.map((item) => item?.productDetails?.id)
              .filter(Boolean)
              .join(", "),
            "Product Details": cartDetails?.map((item) => item?.productDetails),
            "Category Name": cartDetails
              ?.map(
                (item) =>
                  item?.productDetails?.sub_category_details?.category_details
                    ?.name
              )
              .filter(Boolean)
              .join(", "),
            "Category Id": cartDetails
              ?.map((item) => item?.productDetails?.category_id)
              .filter(Boolean)
              .join(", "),
            "Sub Category Name": cartDetails
              ?.map((item) => item?.productDetails?.sub_category_details?.name)
              .filter(Boolean)
              .join(", "),
            "Sub Category Id": cartDetails
              ?.map((item) => item?.productDetails?.sub_category_details?.id)
              .filter(Boolean)
              .join(", "),
            "Total Quantity": cartDetails.length,
            "OOS Product Details": cartDetails
              .filter((item) => !item.inStock)
              .map((item) => item.productDetails),
          });
          fetchCartDetails();
          deleteFromLocalStorage(DIT_Config.COUPON_ID);
        }
      })
      .catch(() => {
        showErrorPopup();
      });
  };

  const deleteCartItem = async (itemData) => {
    if (!itemData) return null;
    setLoading(true);

    try {
      await AddToCartApi({
        productId: itemData?.productId,
        quantity: 0,
        order_delivery_type: OrderDelivery,
        ...(itemData?.id ? { cartItemId: itemData?.id } : null),
        warehouseId: warehouseId?.data?.warehouseId,
      });
      fetchCartDetails();
      cartChangeDetect(itemData?.productId);
      setCartDetails((prev) =>
        prev.filter(
          (item) =>
            !(
              item.productId === itemData.productId &&
              item.varientId === itemData.varientId
            )
        )
      );
      setCartCount(Number((prev) => Math.max(prev - 1, 0)));
      // trackEvent(eventName.removeFromCart, {
      //   // "Product Id": itemData?.productId || "",
      //   // "Product Name": itemData?.productDetails?.name || "",
      //   // "Category Name":
      //   //   itemData?.productDetails?.sub_category_details?.category_details
      //   //     ?.name || "",
      //   // "Category Id":
      //   //   itemData?.productDetails?.sub_category_details?.category_details
      //   //     ?.id || "",
      //   // "Sub Category Name":
      //   //   itemData?.productDetails?.sub_category_details?.name || "",
      //   // "Sub Category Id": itemData?.productDetails?.sub_category_id || "",
      //   // // Quantity: count ? count : 1,
      //   // Brand: itemData?.brand_details?.name || "",
      //   // "Manufacturer/Seller Information":
      //   //   itemData?.manufacturer_details?.name || "",
      //   // "Retail Price": itemData?.productDetails?.base_mrp || "",
      //   // Discount: itemData?.unit?.offer || 0,
      //   // Price: itemData?.productDetails?.base_price || "",
      //   // Currency: itemData?.currency || "INR",
      //   // Size: itemData?.size || "",
      //   // Color: itemData?.color || "",
      //   // Image: itemData?.product_images?.[0]?.path || "",
      //   // "std items": itemData
      //   //   ?.map((item) => item.productDetails?.name)
      //   //   .filter(Boolean)
      //   //   .join(", "),
      // });
    } catch {
      showErrorPopup();
    }
  };

  const inStockItems = cartDetails.filter((item) => item.inStock !== false);
  const outOfStockItems = cartDetails.filter((item) => item.inStock === false);

  const groupedCartItems = inStockItems.reduce((acc, item) => {
    const deliveryTime = item?.productDetails?.deliveryTime ?? 0;
    if (!acc[deliveryTime]) acc[deliveryTime] = [];
    acc[deliveryTime].push(item);
    return acc;
  }, {} as Record<number, any[]>);

  const sortedDeliveryTimes = Object.keys(groupedCartItems)
    .map(Number)
    .sort((a, b) => a - b);

  const totalItems = cartDetails.length;
  const cartTitle = `Cart (${totalItems} item${totalItems > 1 ? "s" : ""})`;

  const handleCartClose = () => setClearCartShow(!setClearCartShow);

  const isCheckoutDisabled = cartSummary?.finalCartTotalAmount <= 0;

  const { push } = useRouter();
  const isb2b = getLocalStorage(DIT_Config.IS_B2B);

  const handleCheckout = () => {
    if (
      quickDeliveryConfig?.data?.quickDeliveryOFFMessage &&
      OrderDelivery === 2
    )
      showToast("Quick Delivery is off");
    else {
      if (isb2b === "null") {
        push("/onboard?from=1");
      } else {
        if (isb2b === "false") {
          if (status === 1) push("/checkout");
          else push("/onboard?addType=4");
        } else if (isb2b === "true") {
          if (businessDetailsRequired === "true") {
            push("/onboard?addType=1");
          } else {
            if (status <= 1) {
              push("/onboard?addType=2");
            } else if (status === 2) {
              push("/onboard?addType=3");
            } else if (status === 3) push("/checkout");
            else showErrorPopup("Invalid profile setup status.");
          }
        } else {
          showErrorPopup("Unknown customer type.");
        }
      }
    }
  };

  if (loadingCart) {
    return <CartLoading />;
  }

  return (
    <div className="position-relative px-3">
      <div className="container-fluid my-2">
        <div className="row">
          {cartDetails?.length > 0 && (
            <div className="col-lg-8 col-md-12 col-sm-12">
              <div className={styles["cartHeader"]}>
                <div className={styles["cartHeading"]}>
                  <p className={styles["cartTitle"]}>{cartTitle}</p>
                </div>
                <div
                  onClick={() => setClearCartShow(true)}
                  className={styles["removeAllContainer"]}
                >
                  <div className="clearCartImgWrapper">
                    <Image
                      src={getImage("/cart/delete.svg")}
                      alt="Delete Icon"
                      width={16}
                      height={16}
                      className={styles["clearCartImg"]}
                    />
                  </div>
                  <div className="clearCartTextContainer">
                    <p className={styles["removeAll"]}>Clear Cart</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="row">
          {cartDetails?.length > 0 ? (
            <>
              <div className="col-lg-8 col-md-12 col-sm-12 mb-3 px-0">
                <div className={styles["deliveryContainers"]}>
                  {outOfStockItems.length > 0 && (
                    <div
                      className={`${styles["deliveryContainer"]} ${styles["outOfStockContainer"]}`}
                    >
                      <div className={styles["deliveryHeading"]}>
                        <p
                          className={`${styles["deliveryTommorrowText"]} ${styles["outOfStockHeading"]}`}
                        >
                          Currently Unavailable
                        </p>
                      </div>

                      {outOfStockItems?.map((item) => (
                        <div
                          key={item?.productId + "-" + item?.varientId}
                          className={`${styles["cartItem"]} ${styles["outOfStockItem"]}`}
                        >
                          <div className={styles["imageContainer"]}>
                            {item?.productDetails?.product_images[0]?.path ? (
                              <div className={styles["productImageWrapper"]}>
                                <Image
                                  src={
                                    item?.productDetails?.product_images[0]
                                      ?.path
                                  }
                                  alt="Product Img"
                                  width={67}
                                  height={56}
                                />
                              </div>
                            ) : (
                              <div className={styles["productImageWrapper"]}>
                                <Image
                                  src={getImage("/productCard/no-image.svg")}
                                  alt="Product Img"
                                  width={67}
                                  height={56}
                                />
                              </div>
                            )}
                          </div>

                          <div className={styles["itemDetailsContainer"]}>
                            {item?.productDetails?.name && (
                              <p
                                className={`${styles["productName"]} ${styles["outOfStockproductName"]}`}
                              >
                                {item?.productDetails?.name}
                              </p>
                            )}

                            {item?.productDetails?.packaging_type && (
                              <div className={styles["productContainer"]}>
                                <p
                                  className={`${styles["productQuantity"]} ${styles["outOfStockProductQuantity"]}`}
                                >
                                  1 {item?.productDetails?.packaging_type}
                                </p>
                              </div>
                            )}
                          </div>

                          <div className={styles["outOfStockActions"]}>
                            {/* <button className={styles["viewSimilarBtn"]}>
                              View Similar
                            </button> */}
                            <div
                              onClick={() => deleteCartItem(item)}
                              className={styles["deleteIconWrapper"]}
                            >
                              <Image
                                src={getImage("/cart/delete.svg")}
                                alt="Delete Icon"
                                width={16}
                                height={16}
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {sortedDeliveryTimes?.map((deliveryTime) => {
                    const items = groupedCartItems[deliveryTime];
                    return (
                      <div
                        key={deliveryTime}
                        className={styles["deliveryContainer"]}
                      >
                        <div className={styles["deliveryHeading"]}>
                          <p className={styles["deliveryTommorrowText"]}>
                            {getDeliveryDateText(deliveryTime)}
                          </p>
                          <p className={styles["totalItemsText"]}>
                            ({items?.length}{" "}
                            {items?.length > 1 ? "items" : "item"})
                          </p>
                        </div>

                        {items?.map((item) => (
                          <div
                            key={item?.productId + "-" + item?.varientId}
                            className={styles["cartItem"]}
                          >
                            <div className={styles["imageContainer"]}>
                              <div
                                onClick={() => deleteCartItem(item)}
                                className={styles["deleteIconWrapper"]}
                              >
                                <Image
                                  src={getImage("/cart/delete.svg")}
                                  alt="Delete Icon"
                                  width={16}
                                  height={16}
                                />
                              </div>
                              {item?.productDetails?.product_images[0]?.path ? (
                                <div className={styles["productImageWrapper"]}>
                                  <Image
                                    src={
                                      item?.productDetails?.product_images[0]
                                        ?.path
                                    }
                                    alt="Product Img"
                                    width={67}
                                    height={56}
                                  />
                                </div>
                              ) : (
                                <div className={styles["productImageWrapper"]}>
                                  <Image
                                    src={getImage("/productCard/no-image.svg")}
                                    alt="Product Img"
                                    width={67}
                                    height={56}
                                  />
                                </div>
                              )}
                            </div>

                            <div className={styles["itemDetailsContainer"]}>
                              <div className={styles["topRow"]}>
                                {item?.productDetails?.name && (
                                  <p className={styles["productName"]}>
                                    {item?.productDetails?.name}
                                  </p>
                                )}
                                <div className={styles["quantityControls"]}>
                                  <CartUpdateCounter
                                    count={item?.quantity}
                                    item={item}
                                    variantArr={item?.productDetails?.variants}
                                    productId={item?.productId}
                                    handleAddCart={handleAddCart}
                                    disableQtyUpdate={disableQtyUpdate}
                                    setDisableQtyUpdate={setDisableQtyUpdate}
                                  />
                                </div>
                              </div>

                              <div className={styles["bottomRow"]}>
                                {item?.quantity &&
                                  item?.productDetails
                                    ?.packaging_type && (
                                    <div className={styles["productContainer"]}>
                                      <div
                                        className={
                                          styles["productInfoIconContainer"]
                                        }
                                      >
                                        <p
                                          className={styles["productQuantity"]}
                                        >
                                          {`₹${formatPrice(item?.item_price)}/${
                                            item?.productDetails
                                              ?.packaging_type
                                          }`}
                                        </p>

                                        {Number(item?.tax) > 0 ? (
                                          <div
                                            className={
                                              styles["infoIconWrapper"]
                                            }
                                          >
                                            <Image
                                              src={getImage("cart/info.svg")}
                                              alt="info icon"
                                              width={12}
                                              height={12}
                                            />
                                            <div className={styles["tooltip"]}>
                                              <div
                                                className={
                                                  styles["tooltopContent"]
                                                }
                                              >
                                                {`₹${
                                                  item?.item_price_excluding_tax
                                                } + ₹${item?.item_gst} (${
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
                                                  styles["tooltipArrow"]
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
                                          <p className={styles["inclGSTText"]}>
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
                                  <div className={styles["priceContainer"]}>
                                    <p className={styles["price"]}>
                                      ₹
                                      {formatPrice(item?.total_cart_item_price)}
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

                {isMobile && (
                  <div className={styles["checkoutContainerMobile"]}>
                    {isCheckoutDisabled ? (
                      <button
                        className={`${styles["checkoutBtnMobile"]} ${styles["checkoutBtnDisabled"]}`}
                        type="button"
                        disabled
                      >
                        Checkout
                      </button>
                    ) : (
                      // <Link href={"/checkout"}>
                      <button
                        className={styles["checkoutBtnMobile"]}
                        type="button"
                        onClick={handleCheckout}
                      >
                        Checkout
                      </button>
                      // </Link>
                    )}
                  </div>
                )}
              </div>
              <div className="col-lg-4 px-0 ps-lg-4 mt-3 mt-lg-0">
                <UnifiedCartSummary
                  cartSummary={cartSummary}
                  handleCheckout={handleCheckout}
                />
              </div>
            </>
          ) : (
            <div className="col-12">
              <EmptyCart />
            </div>
          )}
        </div>

        <div className="row">
          <div className="col-12">
            <SimilarProducts
              onCartUpdate={fetchCartDetails}
              similarProducts={similarProducts}
            />
          </div>
        </div>
      </div>

      {clearCartShow && (
        <Modal
          isOpen={clearCartShow}
          onClose={handleCartClose}
          isCloseActive={true}
          maxWidthClass="modal-content-variable-width"
          isCenter={false}
        >
          <ClearCartPopUp
            onClose={handleCartClose}
            clearCart={clearCart}
            cartData={cartData}
          />
        </Modal>
      )}
    </div>
  );
};

export default CartItems;
