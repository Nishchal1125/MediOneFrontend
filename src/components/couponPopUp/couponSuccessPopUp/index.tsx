"use client";

import Lottie from "lottie-react";
import styles from "./../scss/couponSuccessPopUp.module.scss";
import successAnim from "../lottie/coupon_success.json";
import confettiAnim from "../lottie/confetti_on_transparent_background.json";
import Modal from "@/factory/genericAssets/Modal/modal";

const CouponSuccessPopUp = (props) => {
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
              animationData={confettiAnim}
              loop={false}
              autoplay={true}
              className={styles["confetti"]}
            />

            <Lottie
              animationData={successAnim}
              loop={false}
              autoplay={true}
              className={styles["success"]}
            />
          </div>

          <div className={styles["middle"]}>
            <p className={styles["apply"]}>
              “{props?.selectCouponData?.coupon_code}” applied
            </p>
            <p className={styles["apply"]}></p>
            <p className={styles["msg"]}>
              You&apos;re saving ₹{props?.selectCouponData?.max_discount_amount}{" "}
              with this coupon
            </p>
          </div>

          <p className={styles["thanks"]}>Woohoo! Thanks</p>
        </div>
      </Modal>
    </>
  );
};

export default CouponSuccessPopUp;
