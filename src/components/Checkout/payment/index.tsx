import React, { useEffect, useState } from "react";
import styles from "./scss/payment.module.scss";
import Image from "next/image";
import { getImage, getLocalStorage, showErrorPopup } from "@/factory/DIT";
import { useDataStore } from "@/api/store/store";
import { trackEvent } from "@/factory/webengage/webengage";
import { eventName } from "@/factory/webengage/eventNameConstants";
import CouponPopUpModel from "@/components/CouponsAppliedPopUP";
import PaymentMethodPopup from "@/components/PaymentMethodPopUp";
import { GetAllCouponApi, getSlotsApi } from "@/api/setting";
import { useLoading } from "@/factory/genericAssets/Loader/loadingContext";
import { useToast } from "@/factory/genericAssets/Toast";
import { DIT_Config } from "@/config";
import OrderSuccessPopUp from "@/components/orderSuccessPopUp";
import UnifiedCartSummary from "@/components/common/unifiedCartSummary";

const Payment = (props) => {
  const showToast = useToast();
  const [show, setShow] = useState(false);
  const { setLoading } = useLoading();
  const OrderDelivery = useDataStore((store) => store?.OrderDeliveryType);
  const [showDropdown, setShowDropdown] = useState(false);
  const [paymentPopupShow, setPaymentPopupShow] = useState(false);
  const [getSlots, setGetSlots] = useState(null);
  const [couponData, setCouponData] = useState(null);
  const latLong = useDataStore((store) => store.latLong);
  const [couponCount, setCouponCount] = useState(null);
  const [orderSuccessPop, setOrderSuccessPop] = useState(false);
  const [selectedCoupon, setSelectedCoupon] = useState<string | number | null>(
    null
  );
  const [selectedSlot, setSelectedSlot] = useState("");
  const [slotId, setSlotId] = useState(null);
  const [orderId, setOrderId] = useState(null);
  const preferdSlot = getLocalStorage(DIT_Config.PREFERRED_DELIVERY_SLOT);

  useEffect(() => {
    setLoading(true);
    getSlotsApi()
      .then((res) => {
        if (res?.status_code === 1) {
          setGetSlots(res?.data);
        } else showErrorPopup(res?.message || "Something Went Wrong");
      })
      .catch(() => {
        setLoading(false);
        showErrorPopup("Something Went Wrong");
      })
      .finally(() => {
        setLoading(false);
      });
  }, [OrderDelivery, preferdSlot]);

  const payload = {
    status: 1,
    order_type: OrderDelivery,
    lat: latLong?.lat,
    long: latLong?.lng,
  };
  useEffect(() => {
    setLoading(true);
    GetAllCouponApi(payload)
      .then((res) => {
        if (res?.status_code === 1) {
          setCouponData(res?.data);
          setCouponCount(res?.count);
        } else {
          showErrorPopup();
          setCouponData(null);
        }
      })
      .catch(() => {
        setCouponData(null);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [OrderDelivery]);

  const hanldePaymentPopUP = () => {
    setPaymentPopupShow(!paymentPopupShow);
  };

  const handleShow = () => {
    if (couponData && couponData?.length > 0) {
      trackEvent(eventName.view_coupon_clicked, {
        "Available Coupons": couponData,
      });
      setShow(!show);
    }
  };
  useEffect(() => {
    if (getSlots?.length > 0 && preferdSlot) {
      const matchedSlot = getSlots.find((slot) => slot?.id == preferdSlot);
      if (matchedSlot) {
        const value = `${matchedSlot?.from_time} - ${matchedSlot?.to_time}`;
        setSelectedSlot(value);
        setSlotId(matchedSlot?.id);
      }
    }
  }, [getSlots]);

  return (
    <div className={styles["checkoutPageRightSideWrapper"]}>
      {OrderDelivery === 1 && (
        <div className={styles["rightSideTopContainer"]}>
          <div className={styles["rightTopContent"]}>
            <div className={styles["content"]}>
              <div className={styles["imageContent"]}>
                <Image
                  src={getImage("/checkout/deliverySlot.svg")}
                  quality={100}
                  alt="deliverySlot"
                  className={styles["img"]}
                  width={22}
                  height={16}
                />
                <p className={styles["deliverySlot"]}>Delivery Slot</p>
              </div>
            </div>
          </div>

          <div className={styles["selectWrapper"]}>
            <div
              className={styles["custom-select"]}
              onClick={() => setShowDropdown(!showDropdown)}
            >
              <p className={styles["selectedSlot"]}>
                {selectedSlot || "Select slot"}
              </p>
            </div>

            {showDropdown && (
              <div className={styles["customeDropDown"]}>
                <div className={styles["content"]}>
                  <div
                    className={styles["timing"]}
                    onClick={() => {
                      setSelectedSlot("Select slot");
                      setSlotId(null);
                      setShowDropdown(false);
                    }}
                  >
                    <p className={styles["time"]}>Select slot</p>
                  </div>
                  {getSlots &&
                    getSlots.length > 0 &&
                    getSlots.map((item, i) => {
                      const value = `${item?.from_time} - ${item?.to_time}`;
                      return (
                        <div
                          key={i}
                          className={styles["timing"]}
                          onClick={() => {
                            // trackEvent(eventName.slotSelected, {
                            //   Slot: `${item?.from_time}-${item?.to_time}`,
                            // });
                            setSelectedSlot(value);
                            setShowDropdown(false);
                            setSlotId(item?.id);
                          }}
                        >
                          <p className={styles["time"]}>{value}</p>
                        </div>
                      );
                    })}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {couponData && couponData.length > 0 ? (
        <div className={styles["middleCouponContainer"]}>
          <div className={styles["content"]}>
            <div className={styles["couponImgContent"]}>
              <Image
                src={getImage("/checkout/coupons.svg")}
                quality={100}
                alt="coupons"
                className={styles["img"]}
                width={20}
                height={19}
              />
              <p className={styles["coupons"]}>Coupons</p>
            </div>
            <span
              className={styles["view"]}
              onClick={() => {
                handleShow();
              }}
            >
              View All
            </span>
          </div>
          {selectedCoupon && (
            <div className={styles["whenCouponApplied"]}>
              <Image
                src={getImage("/coupon/couponSucces.svg")}
                alt="couponSuccesImage"
                width={24}
                height={24}
              />
              <div className={styles["couponDetails"]}>
                <p className={styles["couponName"]}>
                  {selectedCoupon?.coupon_code} applied
                </p>
                <p className={styles["offer"]}>
                  Saved {`₹${selectedCoupon?.discount_value}`} on this order!
                </p>
              </div>
            </div>
          )}
        </div>
      ) : (
        <></>
      )}

      <UnifiedCartSummary
        cartSummary={{
          deliveryCharges: props?.paymentDetails?.deliveryCharges || 0,
          totalTaxAmount: props?.paymentDetails?.totalTaxAmount || 0,
          finalCartTotalAmount:
            props?.paymentDetails?.finalCartTotalAmount || 0,
          totalMRPAfterDiscountAmount:
            props?.paymentDetails?.totalMRPAfterDiscountAmount || 0,
          smallCartCharges: props?.paymentDetails?.smallCartCharges || 0,
          cartDiscountAlreadyAppliedMessage:
            props?.paymentDetails?.cartDiscountAlreadyAppliedMessage || "",
          couponDiscountAmount: props?.paymentDetails?.couponDiscountAmount,
          cartDiscountAmountResult:
            props?.paymentDetails?.cartDiscountAmountResult,
        }}
        showCheckoutButton={false}
        customButton={
          OrderDelivery === 1 || OrderDelivery === 2 ? (
            <button
              type="button"
              onClick={() => {
                if (!slotId && OrderDelivery === 1) {
                  showToast("Please select slot");
                } else {
                  hanldePaymentPopUP();
                }
              }}
              className={styles["paymentBtn"]}
            >
              Proceed for Payment
            </button>
          ) : null
        }
      />
      {show && (
        <CouponPopUpModel
          setSelectedCoupon={setSelectedCoupon}
          show={show}
          handleShow={handleShow}
          couponDetails={props?.paymentDetails}
          couponData={couponData}
          couponCount={couponCount}
          setCouponId={props?.setCouponId}
        />
      )}
      {paymentPopupShow && (
        <PaymentMethodPopup
          slotId={slotId}
          pageName="checkout"
          show={paymentPopupShow}
          orderSuccessPopup={setOrderSuccessPop}
          handleShow={hanldePaymentPopUP}
          paymentDetails={props?.paymentDetails}
          setOrderId={setOrderId}
        />
      )}
      {orderSuccessPop && orderId ? (
        <OrderSuccessPopUp orderId={orderId} pageName="checkout" />
      ) : (
        <></>
      )}
    </div>
  );
};

export default Payment;
