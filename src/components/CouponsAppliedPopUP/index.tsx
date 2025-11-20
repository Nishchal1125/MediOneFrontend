"use client";
import {
  deleteFromLocalStorage,
  getCookie,
  getImage,
  getLocalStorage,
  setLocalStorage,
  showErrorPopup,
} from "@/factory/DIT";
import Modal from "@/factory/genericAssets/Modal/modal";
import styles from "./scss/couponsaAppliedPopUp.module.scss";
import { useDataStore } from "@/api/store/store";
import React, { useEffect, useState } from "react";
import { ApplyCouponApi, GetCartDetailApi } from "@/api/setting";
import { DIT_Config } from "@/config";
import { trackEvent } from "@/factory/webengage/webengage";
import { eventName } from "@/factory/webengage/eventNameConstants";
import { useLoading } from "@/factory/genericAssets/Loader/loadingContext";
import Image from "next/image";
import CouponSuccessPopUp from "../couponPopUp/couponSuccessPopUp";
import CouponFailedPopUp from "../couponPopUp/couponFailedPopUp";

type CouponData = {
  discount_type: number;
  discount_value: string;
  title: string;
  coupon_code: string;
  max_discount_amount: string;
  description: string;
  id: number;
  coupon: Record<string, any>;
};

type Coupon = {
  coupon: Record<string, any>;
  id: number;
  title: string;
  discount_value: string;
};
type CouponPopUpModelProps = {
  show: boolean;
  handleShow: () => void;
  couponDetails?: Coupon;
  couponData: CouponData[];
  couponCount: number;
  setCouponId: React.Dispatch<React.SetStateAction<number | null>>;
  setSelectedCoupon: React.Dispatch<
    React.SetStateAction<number | string | Record<string, any> | null>
  >;
};

const CouponPopUpModel: React.FC<CouponPopUpModelProps> = (props) => {
  const OrderDelivery = useDataStore((store) => store?.OrderDeliveryType);
  const latLong = useDataStore((store) => store.latLong);
  const [couponChecker, setCouponChecker] = useState<boolean>(false);
  const deviceId = getCookie(DIT_Config.DEVICE_ID);
  const { setLoading } = useLoading();
  const [couponInput, setCouponInput] = useState<string>("");
  const [couponFailureMessage, setCouponFailureMessage] = useState("");
  const [couponSuccs, setCouponSuccs] = useState<boolean | string>(false);
  const [couponSuccessShow, setCouponSuccesShow] = useState<boolean>(false);
  const [couponFailure, setCouponFailure] = useState<boolean>(false);
  const [appliedcouponId, setAppliedCouponId] = useState<number | null>(null);
  // const warehouseId = getLocalStorage(DIT_Config.WAREHOUSE_ID);
  const warehouseId = useDataStore((store) => store?.WarehouseId);

  const params = {
    deviceId: deviceId,
    order_type: OrderDelivery,
    // lat: latLong?.lat,
    // long: latLong?.lng,
    warehouseId: warehouseId?.data?.warehouseId,
    ...(getLocalStorage(DIT_Config.COUPON_ID)
      ? { couponId: getLocalStorage(DIT_Config.COUPON_ID) }
      : null),
  };

  const item = props?.couponData?.find((obj) => obj.id === appliedcouponId);

  useEffect(() => {
    props?.setSelectedCoupon(item ?? "");
  }, [item]);

  const ApplyCoupon = (
    couponId: number | string,
    couponCode: string,
    item: Coupon
  ) => {
    setLoading(true);
    if (couponChecker && couponId) {
      setLoading(false);
      showErrorPopup("Coupon is already applied");
      return null;
    } else {
      setCouponSuccs(false);
    }
    ApplyCouponApi({
      id: couponId,
      order_delivery_type: OrderDelivery,
      lat: latLong?.lat,
      long: latLong?.lng,
    })
      .then((res: any) => {
        if (res?.status_code === 1) {
          if (couponId === "") {
            setCouponInput("");
            props?.setSelectedCoupon("");
            setCouponChecker(false);
          } else {
            setCouponSuccesShow(true);
            setCouponChecker(true);
          }
          if (res?.data?.couponId)
            setLocalStorage(DIT_Config.COUPON_ID, res?.data?.couponId);
          else deleteFromLocalStorage(DIT_Config.COUPON_ID);
          trackEvent(eventName.couponCodeApplied, {
            "Cart Value Before Discount": "",
            "Cart Value After Discount": "",
            "Coupon Code": couponCode,
            "Coupon Name": item?.title,
            "Coupon Amount": item?.discount_value,
          });
          props?.setCouponId(Number(couponId));
          setAppliedCouponId(Number(couponId));
        } else {
          trackEvent(eventName.couponCodeFailed, {
            "Coupon Code": couponCode,
          });
          setCouponFailureMessage(res?.message);
          setCouponChecker(false);
          deleteFromLocalStorage(DIT_Config.COUPON_ID);
          setCouponFailure(true);
        }
      })
      .catch(() => {
        showErrorPopup();
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const applyCouponHandler = (couponCode: string) => {
    if (couponChecker) {
      showErrorPopup("Coupon is already applied");
      return null;
    }
    if (!couponCode || couponCode.trim() === "") {
      setCouponSuccs(false);
      return null;
    }
    ApplyCouponApi({
      coupon_code: couponCode,
      order_delivery_type: OrderDelivery,
      lat: latLong?.lat,
      long: latLong?.lng,
    }).then((res: any) => {
      if (res?.status_code === 1) {
        setCouponSuccs(true);
        setCouponChecker(true);
        props?.setCouponId(res?.data?.couponId);
        setAppliedCouponId(res?.data?.couponId);
        if (res?.data?.couponId)
          setLocalStorage(DIT_Config.COUPON_ID, res?.data?.couponId);
        setCouponInput("");
        setCouponSuccesShow(true);
        trackEvent(eventName.manuallyEnteredCoupon, {
          "Cart Value Before Discount": "",
          "Cart Value After Discount": "",
          "Coupon Code": couponCode,
          "Coupon Name": "",
          "Coupon Amount": "",
          "Discount Amount": "",
        });
        GetCartDetailApi(params).then((res) => {
          if (res?.status_code === 1 && !res?.data?.coupon) {
            deleteFromLocalStorage(DIT_Config.COUPON_ID);
          }
        });
      } else {
        trackEvent(eventName.couponCodeFailed, {
          "Coupon Code": couponCode,
        });
        setCouponSuccs("error");
        setCouponChecker(false);
        setCouponFailure(true);
        // showErrorPopup(res?.message);
      }
    });
  };

  const removeCouponHandler = () => {
    setCouponInput("");
    setCouponSuccs(false);
    deleteFromLocalStorage(DIT_Config.COUPON_ID);
    if (typeof props.setSelectedCoupon === "function")
      props?.setSelectedCoupon("");
    setCouponChecker(false);
    ApplyCoupon("", "", null);
  };

  const [copied, setCopied] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const copyToClipboard = (couponCode: string, id: number) => {
    navigator.clipboard.writeText(couponCode).then(() => {
      setCopied(true);
      setCopiedId(id);
      setTimeout(() => {
        setCopiedId(null);
        setCopied(false);
      }, 2000);
    });
  };

  const handleCouponSuccesPopUP = () => {
    setCouponSuccesShow(!couponSuccessShow);
  };
  const handleCouponFailedPopUP = () => {
    setCouponFailure(!couponFailure);
  };

  return (
    <>
      <Modal
        isOpen={props.show}
        onClose={props.handleShow}
        isCenter={true}
        isCloseActive={true}
        maxWidthClass="modal-content-coupon-width"
      >
        {props?.couponData && props?.couponData.length > 0 ? (
          <div className={styles["couponWrapper"]}>
            <div className={styles["couponTopContainer"]}>
              <div className={styles["availableCouponsContainer"]}>
                <p className={styles["available"]}>Available Coupons</p>
              </div>
              <div className={styles["loginContainer"]}>
                <p className={styles["login"]}>
                  Apply a coupon to save more on your order.
                </p>
              </div>

              <div className={styles["applyCouponManually"]}>
                <input
                  name="coupon"
                  className={styles["input"]}
                  value={couponInput}
                  disabled={
                    couponSuccs && couponSuccs !== "error" ? true : false
                  }
                  onChange={(e) => {
                    setCouponInput(e.target.value);
                    setCouponSuccs(false);
                  }}
                  placeholder="Type coupon code here"
                />
                {!couponSuccs || couponSuccs === "error" ? (
                  <button
                    className={styles["applyBtn"]}
                    type="button"
                    disabled={couponInput ? false : true}
                    onClick={() => {
                      applyCouponHandler(couponInput);
                    }}
                  >
                    Apply
                  </button>
                ) : (
                  <button
                    type="button"
                    className={styles["applyBtn"]}
                    onClick={() => removeCouponHandler()}
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
            <div className={styles["couponList"]}>
              {props?.couponData.length > 0 &&
                props?.couponData
                  ?.slice(0, props?.couponCount)
                  .map((item, i) => {
                    return (
                      <div key={i} className={styles["couponCard"]}>
                        <div className={styles["couponImageContent"]}>
                          <Image
                            src={getImage("/coupon/CouponBg.svg")}
                            alt="coupon"
                            width={50}
                            height={300}
                          />
                          <span className={styles["offer"]}>
                            {" "}
                            {item?.discount_type === 2 && "₹"}
                            {parseFloat(item?.discount_value)}
                            {item?.discount_type === 1 && "%"} OFF
                          </span>
                        </div>
                        <div className={styles["rightSideCard"]}>
                          <div className={styles["couponName"]}>
                            <div className={styles["couponNameApplyBtn"]}>
                              <div className={styles["offerCouponcode"]}>
                                <p className={styles["coupon"]}>
                                  {item?.title}
                                </p>
                                <p className={styles["couponCode"]}>
                                  Coupon Code:{" "}
                                  <span className={styles["coupontext"]}>
                                    {" "}
                                    {item?.coupon_code}
                                  </span>
                                  <button
                                    onClick={() =>
                                      copyToClipboard(
                                        item?.coupon_code,
                                        item?.id
                                      )
                                    }
                                    className={styles["copiedBtn"]}
                                    title="Copy Code"
                                  >
                                    <Image
                                      alt="CopyImage"
                                      src={getImage("/coupon/couponCopy.svg")}
                                      width={17}
                                      height={20}
                                    />
                                  </button>
                                  {copied && copiedId === item?.id && (
                                    <span className={styles["copied"]}>
                                      Copied!
                                    </span>
                                  )}
                                </p>
                              </div>
                            </div>
                            <div>
                              <small className={styles["saveUpTo"]}>
                                Save upto {item?.max_discount_amount} on this
                                order!
                              </small>
                            </div>
                            <small className={styles["description"]}>
                              {item?.description}
                            </small>
                          </div>
                          <div
                            onClick={() => {
                              if (
                                props.couponDetails?.coupon?.id === item?.id
                              ) {
                                ApplyCoupon("", item?.coupon_code, item);
                              } else {
                                ApplyCoupon(item?.id, item?.coupon_code, item);
                                // setCouponInput(item?.coupon_code);
                              }
                            }}
                            className={styles["applyImage"]}
                          >
                            <p className={styles["applyRemove"]}>
                              {" "}
                              {props.couponDetails?.coupon?.id === item?.id
                                ? "Remove"
                                : "Apply"}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
            </div>
          </div>
        ) : (
          <></>
        )}
      </Modal>

      {couponSuccessShow && (
        <CouponSuccessPopUp
          show={couponSuccessShow}
          handleShow={handleCouponSuccesPopUP}
          selectCouponData={item}
        />
      )}

      {couponFailure && (
        <CouponFailedPopUp
          show={couponFailure}
          handleShow={handleCouponFailedPopUP}
          couponFailureMessage={couponFailureMessage}
        />
      )}
    </>
  );
};

export default CouponPopUpModel;
// ...existing code...
