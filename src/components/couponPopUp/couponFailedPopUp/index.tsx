"use client";

import Lottie from "lottie-react";
import styles from "./../scss/couponSuccessPopUp.module.scss";
import failAnim from "../lottie/coupon_failed.json";
import Modal from "@/factory/genericAssets/Modal/modal";

const CouponFailedPopUp = (props) => {
  return (
    <>
      <Modal
        isOpen={props.show}
        onClose={props.handleShow}
        isCenter={true}
        isCloseActive={true}
        maxWidthClass="modal-content-variable-width"
      >
        <div className={styles["popupWrapper"]}>
          <div className={styles["animWrapper"]}>
            <Lottie
              animationData={failAnim}
              loop={false}
              autoplay={true}
              className={styles["success"]}
            />
          </div>
          <div className={styles["middle"]}>
            <p className={styles["fail"]}>Oops!</p>
            <p className={styles["msg"]}>
              {props.couponFailureMessage || "Invalid Coupon"}
            </p>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default CouponFailedPopUp;
