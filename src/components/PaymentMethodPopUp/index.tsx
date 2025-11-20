"use client";

import {
  convertPaiseToRupees,
  deleteFromLocalStorage,
  getCookie,
  getImage,
  getLocalStorage,
  showErrorPopup,
} from "@/factory/DIT";
import Modal from "@/factory/genericAssets/Modal/modal";
import Image from "next/image";
import styles from "./scss/paymentMethodPopUp.module.scss";
import { useEffect, useState } from "react";
import {
  CreateOrderApi,
  getAfterOrderPaymentMethods,
  GetCartDetailApi,
  getPaymentMethodsApi,
  OrderDeliverpaymentApi,
  outletListApi,
  unreadCountCustomerNotificationsApi,
  verifyRazorPayPaymentApi,
  walletHistoryApi,
} from "@/api/setting";
import { useLoading } from "@/factory/genericAssets/Loader/loadingContext";
import { DIT_Config } from "@/config";
import { useDataStore } from "@/api/store/store";
import { eventName } from "@/factory/webengage/eventNameConstants";
import { trackEvent } from "@/factory/webengage/webengage";
import { useRouter } from "next/navigation";
import { useToast } from "@/factory/genericAssets/Toast";

type PaymentDetails = {
  finalCartTotalAmount: string;
  orderId: string | string[];
  cart_items: any[];
  walletDetails: string;
  smallCartCharges: string;
  deliveryCharges: string;
  totalTaxAmount: string;
  coupon: {
    coupon_code: string;
    discount_value: string;
    title: string;
  };
};

type PaymentPopUpProps = {
  show: boolean;
  handleShow: () => void;
  paymentDetails: PaymentDetails;
  slotId: Number;
  pageName: string;
  orderSuccessPopup: (show: boolean) => void;
  setOrderId: React.Dispatch<React.SetStateAction<string>>;
};

const PaymentMethodPopup = (props: PaymentPopUpProps) => {
  const { setLoading } = useLoading();
  const { push } = useRouter();
  const showToast = useToast();
  const token = getCookie(DIT_Config.TOKEN_NAME);
  const deviceId = getCookie(DIT_Config.DEVICE_ID);
  const isAnyPrepaidProduct = props?.paymentDetails?.cart_items?.some(
    (itm) => itm?.productDetails?.isPrepaid
  );
  const customerOrganisationId = getCookie(DIT_Config.CUSTOMER_ORG_ID);
  const [wallet, setWallet] = useState(false);
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [originalPaymentMethods, setOriginalPaymentMethods] = useState([]);
  const [selectedPaymentMethodId, setSelectedPaymentMethodId] = useState(0);
  const [walletDetails, setWalletDetails] = useState(null);
  const OrderDelivery = useDataStore((store) => store?.OrderDeliveryType);
  const quickDeliveryConfig = useDataStore(
    (store) => store?.quickDeliveryConfiguration
  );
  const warehouseId = useDataStore((store) => store?.WarehouseId);
  const { setCartCount, setNotificationCount } = useDataStore();

  const handleWallet = () => setWallet(!wallet);

  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    document.body.appendChild(script);
  }, []);

  useEffect(() => {
    if (!customerOrganisationId) return;
    setLoading(true);
    if (props?.pageName === "orderSummary") {
      getAfterOrderPaymentMethods(customerOrganisationId)
        .then((res) => {
          if (res?.status_code === 1) {
            setPaymentMethods(res?.data);
            setOriginalPaymentMethods(res?.data);
            walletApiMethod();
          }
        })
        .catch(() => {
          showErrorPopup();
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      getPaymentMethodsApi(customerOrganisationId)
        .then((res) => {
          if (res?.status_code === 1) {
            setPaymentMethods(res?.data);
            setOriginalPaymentMethods(res?.data);
            walletApiMethod();
          }
        })
        .catch(() => {
          showErrorPopup();
        })
        .finally(() => {
          setLoading(false);
        });
    }
  }, []);

  useEffect(() => {
    const walletBalance = walletDetails?.wallet?.balance ?? 0;
    const cartAmount = props?.paymentDetails?.finalCartTotalAmount ?? 0;

    if (wallet && walletBalance < cartAmount) {
      if (
        originalPaymentMethods.find(
          (itm) =>
            itm?.paymentMethodId === DIT_Config.PAYMENT_METHODS_ID.PAY_LATER
        )
      ) {
        setPaymentMethods(
          originalPaymentMethods.filter(
            (itm) =>
              itm?.paymentMethodId !== DIT_Config.PAYMENT_METHODS_ID.PAY_LATER
          )
        );
      } else {
        if (props?.pageName === "orderSummary") {
          setPaymentMethods(
            originalPaymentMethods.filter(
              (itm) =>
                itm?.paymentMethodId !== DIT_Config.PAYMENT_METHODS_ID.POD
            )
          );
        } else {
          setPaymentMethods(originalPaymentMethods);
        }
      }
    } else {
      const isPLAvailable = originalPaymentMethods.find(
        (itm) =>
          itm?.paymentMethodId === DIT_Config.PAYMENT_METHODS_ID.PAY_LATER
      );
      if (isPLAvailable) {
        const checkBalance = Number(isPLAvailable.creditBalance);
        if (Number(cartAmount) > checkBalance) {
          setPaymentMethods(
            originalPaymentMethods.filter(
              (itm) =>
                itm?.paymentMethodId !== DIT_Config.PAYMENT_METHODS_ID.PAY_LATER
            )
          );
        } else {
          setPaymentMethods(originalPaymentMethods);
        }
      } else {
        setPaymentMethods(originalPaymentMethods);
      }
    }
  }, [
    wallet,
    walletDetails?.wallet?.balance,
    props?.paymentDetails?.finalCartTotalAmount,
    originalPaymentMethods,
  ]);

  const fetchCartDetails = () => {
    GetCartDetailApi({
      deviceId: deviceId,
      order_type: OrderDelivery,
      warehouseId: warehouseId?.data?.warehouseId,
      ...(getLocalStorage(DIT_Config.COUPON_ID)
        ? { couponId: getLocalStorage(DIT_Config.COUPON_ID) }
        : null),
    })
      .then((res) => {
        setCartCount(res?.data?.cart_items?.length || 0);
      })
      .catch(() => {
        showErrorPopup();
      });
  };

  const fetchNotificationCount = () => {
    unreadCountCustomerNotificationsApi()
      .then((res) => {
        if (res?.status_code === 1) {
          setNotificationCount(res?.data);
        }
      })
      .catch(() => showErrorPopup());
  };

  const RemainingAmount =
    Number(props?.paymentDetails?.finalCartTotalAmount) -
    Number(walletDetails?.wallet?.balance || 0);

  const openPayModal = (options) => {
    var rzp1 = new window.Razorpay(options);
    rzp1.open();
  };

  const walletApiMethod = () => {
    walletHistoryApi({})
      .then((res) => {
        if (res?.status_code === 1) {
          setWalletDetails(res?.data);
        } else setWalletDetails(false);
      })
      .catch(() => {
        showErrorPopup();
      });
  };

  const proceedToRazorPayPayment = () => {
    if (
      quickDeliveryConfig?.data?.quickDeliveryOFFMessage &&
      OrderDelivery === 2
    )
      showToast("Quick Delivery is off");
    else {
      setLoading(true);
      outletListApi()
        .then((res) => {
          if (res?.status_code === 1) {
            proceedForPayment(res?.data);
          }
        })
        .catch(() => {
          showErrorPopup();
          setLoading(false);
        });
    }
  };

  const triggerClickEvent = (res, paymentMode, isWallet, eventName) => {
    trackEvent(eventName, {
      "Order Id": res?.data?.orders?.map((item) => item?.order_id).join(", "),
      "Parent Order Id": res?.data?.parent_order_id,
      "Payment Mode": paymentMode,
      "Product Name": res?.data?.order_item_result
        ?.map((item) => item?.name)
        .join(", "),
      "Category Id": res?.data?.order_item_result
        ?.map((item) => item?.category_id)
        .join(", "),
      "Category Name": res?.data?.order_item_result
        ?.map((item) => item?.category_name)
        .join(", "),
      "Sub Category Id": res?.data?.order_item_result
        ?.map((item) => item?.sub_category_id)
        .join(", "),
      "Sub Category Name": res?.data?.order_item_result
        ?.map((item) => item?.sub_category_name)
        .join(", "),
      "No. Of Products": res?.data?.order_item_result?.length || 0,
      "Total Amount": res?.data?.total_amount || 0,
      "Product Details": res?.data?.order_item_result || [],
      "Coupon Code": props?.paymentDetails?.coupon?.coupon_code || "",
      "Sub Total": props?.paymentDetails?.finalCartTotalAmount || 0,
      "small cart fee": props?.paymentDetails?.smallCartCharges || 0,
      "Shipping Charges": props?.paymentDetails?.deliveryCharges || 0,
      "Tax Charged": props?.paymentDetails?.totalTaxAmount || 0,
      "wallet before balance": props?.paymentDetails?.walletDetails || 0,
      "wallet after balance": isWallet
        ? 0
        : props?.paymentDetails?.walletDetails,
      origin: "checkout",
      payment_gateway_amount: props?.paymentDetails?.finalCartTotalAmount || 0,
      "delivery Slot":
        getLocalStorage(DIT_Config.PREFERRED_DELIVERY_SLOT) || "",
      "coupon amount": props?.paymentDetails?.coupon?.discount_value || 0,
      "coupon name": props?.paymentDetails?.coupon?.title || "",
    });
  };

  const proceedForPayment = (ownerDetails) => {
    if (props?.pageName === "orderSummary") {
      const params = {
        order_id: Number(props.paymentDetails.orderId),
        payMethodId:
          selectedPaymentMethodId !== DIT_Config.PAYMENT_METHODS_ID.WALLET
            ? selectedPaymentMethodId
            : null,
        use_wallet: wallet ? 1 : 0,
      };
      OrderDeliverpaymentApi(params)
        .then((res) => {
          if (res?.status_code === 1) {
            if (ownerDetails === DIT_Config.PAYMENT_METHODS_ID.WALLET) {
              props.handleShow();
              setLoading(false);
              props?.orderSuccessPopup(true);
              setTimeout(() => {
                props?.orderSuccessPopup(false);
                push("/myaccount?tabId=1");
              }, 2000);
            }
            if (
              selectedPaymentMethodId === DIT_Config.PAYMENT_METHODS_ID.PAY_NOW
            ) {
              prepareDataForRazorPay(res?.data, ownerDetails);
            }
          }
        })
        .catch(() => {
          showErrorPopup();
          setLoading(false);
        });
    } else {
      const payload = {
        order_delivery_type: OrderDelivery,
        deviceId: deviceId,
        slotId: props.slotId,
        use_wallet: wallet ? 1 : 0,
        warehouseId: warehouseId?.data?.warehouseId,
        payMethodId:
          selectedPaymentMethodId !== DIT_Config.PAYMENT_METHODS_ID.WALLET
            ? selectedPaymentMethodId
            : null,
        ...(getLocalStorage(DIT_Config.COUPON_ID)
          ? { couponId: Number(getLocalStorage(DIT_Config.COUPON_ID)) }
          : null),
        ...(selectedPaymentMethodId === DIT_Config.PAYMENT_METHODS_ID.POD
          ? { payment_mode: 2 }
          : null),
        ...(selectedPaymentMethodId === DIT_Config.PAYMENT_METHODS_ID.PAY_NOW ||
        (typeof ownerDetails === "number" &&
          ownerDetails === DIT_Config.PAYMENT_METHODS_ID.WALLET)
          ? { payment_mode: 1 }
          : null),
        ...(selectedPaymentMethodId === DIT_Config.PAYMENT_METHODS_ID.PAY_LATER
          ? { payment_mode: 1, payMethodId: selectedPaymentMethodId }
          : null),
      };

      CreateOrderApi(payload)
        .then((res) => {
          if (res?.status_code === 1) {
            props?.setOrderId(res?.data?.parent_order_id);
            if (
              selectedPaymentMethodId ===
                DIT_Config.PAYMENT_METHODS_ID.PAY_NOW &&
              res?.data?.payment_gateway_order?.id
            ) {
              triggerClickEvent(res, "Online", false, eventName.payNow_PTP);
              prepareDataForRazorPay(res?.data, ownerDetails);
            }
            if (
              selectedPaymentMethodId === DIT_Config.PAYMENT_METHODS_ID.POD ||
              selectedPaymentMethodId ===
                DIT_Config.PAYMENT_METHODS_ID.PAY_LATER
            ) {
              triggerClickEvent(res, "POD", false, eventName.place_order_POD);
              deleteFromLocalStorage(DIT_Config.COUPON_ID);
              props.handleShow();
              props?.orderSuccessPopup(true);
              setTimeout(() => {
                props?.orderSuccessPopup(false);
                push("/myaccount?tabId=1");
              }, 2000);
              fetchCartDetails();
            }
            if (ownerDetails === DIT_Config.PAYMENT_METHODS_ID.WALLET) {
              triggerClickEvent(
                res,
                "Online",
                true,
                eventName.payment_initiated_WP
              );
              deleteFromLocalStorage(DIT_Config.COUPON_ID);
              props.handleShow();
              props?.orderSuccessPopup(true);
              setTimeout(() => {
                props?.orderSuccessPopup(false);
                push("/myaccount?tabId=1");
              }, 2000);
              fetchCartDetails();
            }
          } else {
            if (
              res?.status_code === 0 &&
              res?.message?.toLowerCase() ===
                DIT_Config.TRADE_CREDIT_NOT_AVAILABLE
            ) {
              showErrorPopup(res?.message);
            } else {
              showToast(res?.message);
            }
          }
        })
        .catch(() => {
          showErrorPopup();
        })
        .finally(() => setLoading(false));
    }
  };

  const directFullWallet = (mode) => {
    if (
      quickDeliveryConfig?.data?.quickDeliveryOFFMessage &&
      OrderDelivery === 2
    )
      showToast("Quick Delivery is off");
    else {
      setLoading(true);
      proceedForPayment(mode);
    }
  };

  const prepareDataForRazorPay = (orderDetails, ownerDetails) => {
    var options = {
      key: process.env.NEXT_PUBLIC_RAZORPAY_ID,
      amount:
        props?.pageName === "orderSummary"
          ? orderDetails?.data?.amount_due
          : orderDetails?.payment_gateway_order?.amount_due,
      currency:
        props?.pageName === "orderSummary"
          ? orderDetails?.data?.currency
          : orderDetails?.payment_gateway_order?.currency,
      name: "Deliverit Payment",
      description: "Deliverit Transaction",
      image: "/assets/images/logo.svg",
      order_id:
        props?.pageName === "orderSummary"
          ? orderDetails?.data?.id
          : orderDetails?.payment_gateway_order?.id,
      prefill: {
        name: ownerDetails?.name || "",
        email: ownerDetails?.email,
        contact: ownerDetails?.mobile ? `+91 ${ownerDetails?.mobile}` : "",
      },
      handler: function (response) {
        const razorpay_Signature = response?.razorpay_signature;
        const razorpay_OrderId = response?.razorpay_order_id;
        const razorpay_PaymentId = response?.razorpay_payment_id;

        if (razorpay_PaymentId && razorpay_Signature && razorpay_OrderId) {
          verifyRazorPayPaymentApi({
            razorpay_order_id: razorpay_OrderId,
            razorpay_payment_id: razorpay_PaymentId,
            razorpay_signature: razorpay_Signature,
          })
            .then((res) => {
              if (res?.status_code === 1) {
                setLoading(false);
                props.handleShow();
                fetchNotificationCount();
                deleteFromLocalStorage(DIT_Config.COUPON_ID);
                trackEvent(eventName.orderSuccessPopup, {
                  "Payment Mode": "Online",
                  "Order Id":
                    res?.data?.payment_gateway_order?.notes?.orderId || "",
                  "Payment Method": "",
                  "Product Id": "",
                  "Product Name": "",
                  "Category Id": "",
                  "Category Name": "",
                  "Sub Category Id": "",
                  "Sub Category Name": "",
                  "No. Of Products": res?.data?.order_item_result?.length || "",
                  "Total Amount": convertPaiseToRupees(
                    res?.data?.payment_gateway_order?.amount || ""
                  ),
                  "Product Details": res?.data?.order_item_result || "",
                  "Discount Amount": "",
                  "Coupon Code": res?.data?.cartDetails?.couponCode || "",
                  "Sub Total":
                    res?.data?.payment_gateway_order?.amount_due || "",
                  "Shipping Charges": "",
                  "Tax Charged": "",
                });
                props?.orderSuccessPopup(true);
                setTimeout(() => {
                  props?.orderSuccessPopup(false);
                  push("/myaccount?tabId=1");
                }, 2000);
                if (props?.pageName !== "ordersummary") fetchCartDetails();
              }
            })
            .catch(() => {
              showErrorPopup();
              setLoading(false);
            })
            .finally(() => {
              setLoading(false);
            });
        }
      },
      modal: {
        ondismiss: () => {
          showErrorPopup("Payment didn't complete");
          setTimeout(() => {
            if (props?.pageName === "orderSummary") push("/myaccount?tabId=1");
            else push("/checkout");
          }, 1500);
          setLoading(false);
        },
      },
    };
    openPayModal(options);
  };

  const payIcon = (methd) => {
    if (methd.id === DIT_Config.PAYMENT_METHODS_ID.PAY_NOW)
      return "/checkout/payNowCard.svg";
    if (methd.id === DIT_Config.PAYMENT_METHODS_ID.PAY_LATER)
      return "/checkout/payLater.svg";
    if (methd.id === DIT_Config.PAYMENT_METHODS_ID.POD)
      return "/checkout/pod.svg";
  };

  return (
    <>
      <Modal
        isOpen={props.show}
        onClose={props.handleShow}
        isCenter={true}
        isCloseActive={true}
        maxWidthClass="modal-content-Payment-width"
      >
        <div className={styles["paymentPopUpWrapper"]}>
          <div className={styles["paymentTopContainer"]}>
            <div className={styles["headingContent"]}>
              <p className={styles["completePayment"]}>Complete your payment</p>
            </div>
            <div className={styles["amountSection"]}>
              <div className={styles["totalAmount"]}>
                <p className={styles["content"]}>Amount to pay:</p>
              </div>
              <div className={styles["amount"]}>
                <p className={styles["content"]}>
                  {" "}
                  ₹{props.paymentDetails?.finalCartTotalAmount?.toFixed(2)}
                </p>
              </div>
            </div>
            {token && walletDetails?.wallet?.balance > 0 ? (
              <div className={styles["walletContainer"]}>
                <div className={styles["walletoptonBalance"]}>
                  <input
                    type="checkbox"
                    id="useWallet"
                    onClick={handleWallet}
                  />
                  <div className={styles["useWalletOptions"]}>
                    <div>
                      <p className={styles["useWallet"]}>Use Wallet </p>
                    </div>
                    <div>
                      <p className={styles["walletAmount"]}>
                        <span className={styles["balance"]}>Balance:</span> ₹
                        {walletDetails?.wallet?.balance?.toFixed(2)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <></>
            )}
          </div>
          {wallet && walletDetails?.wallet?.balance > 0 && (
            <div className={styles["useWalletTopay"]}>
              <div className={styles["wallet"]}>
                <p className={styles["text"]}>Paying through Wallet</p>
                {walletDetails?.wallet?.balance >
                props.paymentDetails?.finalCartTotalAmount ? (
                  <p className={styles["amount"]}>
                    ₹
                    {Number(
                      props.paymentDetails?.finalCartTotalAmount
                    )?.toFixed(2)}
                  </p>
                ) : (
                  <p className={styles["amount"]}>
                    ₹{walletDetails?.wallet?.balance?.toFixed(2)}
                  </p>
                )}
              </div>
              {walletDetails?.wallet?.balance <
                props?.paymentDetails?.finalCartTotalAmount && (
                <div className={styles["toPay"]}>
                  <p className={styles["text"]}>Remaining Amount</p>
                  <p className={styles["amount"]}>
                    ₹
                    {(
                      Number(props?.paymentDetails?.finalCartTotalAmount) -
                      Number(walletDetails?.wallet?.balance || 0)
                    ).toFixed(2)}
                  </p>
                </div>
              )}
            </div>
          )}
          {wallet &&
          walletDetails?.wallet?.balance >=
            props?.paymentDetails?.finalCartTotalAmount ? (
            <button
              onClick={() => {
                setSelectedPaymentMethodId(
                  DIT_Config.PAYMENT_METHODS_ID.WALLET
                );
                directFullWallet(DIT_Config.PAYMENT_METHODS_ID.WALLET);
              }}
              type="button"
              className={styles["paymentBtn"]}
            >
              Pay and Place Order
            </button>
          ) : (
            <div className={styles["bottomContainer"]}>
              {paymentMethods?.map((method: any) => {
                const payMethd = method?.paymentMethod;
                // if (
                //   props.pageName === "orderSummary" &&
                //   method?.id !== DIT_Config.PAYMENT_METHODS_ID.PAY_NOW
                // )
                //   return null;
                if (
                  isAnyPrepaidProduct &&
                  method?.paymentMethodId ===
                    DIT_Config.PAYMENT_METHODS_ID.POD &&
                  props.pageName === "checkout"
                )
                  return null;
                return (
                  <div
                    onClick={() => {
                      setSelectedPaymentMethodId(method?.paymentMethodId);
                    }}
                    key={method?.paymentMethodId}
                    className={styles["payNowContainer"]}
                  >
                    <div className={styles["radioBtn"]}>
                      <input
                        type="radio"
                        name="payment"
                        value="payNow"
                        checked={
                          selectedPaymentMethodId === method?.paymentMethodId
                        }
                      />
                    </div>

                    <div className={styles["contentWrapper"]}>
                      <div className={styles["payNowContent"]}>
                        <Image
                          src={getImage(payIcon(payMethd))}
                          width={19}
                          height={15}
                          className={styles["img"]}
                          alt="pay now icon"
                        />
                        <p className={styles["payNow"]}>{payMethd.name}</p>
                      </div>
                      <p className={styles["subText"]}>
                        {payMethd.description}
                      </p>
                    </div>

                    <div className={styles["tradeCreditContainer"]}>
                      {payMethd.brandLogo ? (
                        <Image
                          src={payMethd.brandLogo}
                          width={56}
                          height={20}
                          className={styles["paymentIcons"]}
                          alt="payment options"
                        />
                      ) : (
                        <></>
                      )}
                      {method?.paymentMethodId ===
                      DIT_Config.PAYMENT_METHODS_ID.PAY_LATER ? (
                        <p className={styles["balance"]}>
                          Balance :{" "}
                          <span className={styles["amount"]}>
                            ₹{payMethd.creditBalance}
                          </span>
                        </p>
                      ) : (
                        <></>
                      )}
                    </div>
                  </div>
                );
              })}
              <button
                disabled={
                  selectedPaymentMethodId !==
                    DIT_Config.PAYMENT_METHODS_ID.PAY_NOW &&
                  selectedPaymentMethodId !==
                    DIT_Config.PAYMENT_METHODS_ID.PAY_LATER &&
                  selectedPaymentMethodId !== DIT_Config.PAYMENT_METHODS_ID.POD
                }
                type="button"
                className={`${styles["paymentBtn"]} ${
                  selectedPaymentMethodId
                    ? styles["buttonActive"]
                    : styles["buttonDisabled"]
                }`}
                onClick={() => {
                  proceedToRazorPayPayment();
                }}
              >
                {wallet
                  ? `Pay ₹${RemainingAmount.toFixed(2)}`
                  : selectedPaymentMethodId ===
                    DIT_Config.PAYMENT_METHODS_ID.POD
                  ? `Place Order`
                  : `Pay ₹${Number(
                      props?.paymentDetails?.finalCartTotalAmount
                    ).toFixed(2)}`}
              </button>
            </div>
          )}
        </div>
      </Modal>
    </>
  );
};

export default PaymentMethodPopup;
