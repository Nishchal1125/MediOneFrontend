"use client";

import styles from "./scss/orderSuccess.module.scss";
import CheckoutPage from "../Checkout";

const OrderSuccessPage = () => {
  return (
    <>
      <div className={styles["topContainer"]}>
        <div className={styles["heading"]}>
          Congratulations! Your order has been placed successfully.
        </div>
        <p className={styles["msg"]}>Order Id: #TFR87347863269</p>
      </div>
      <CheckoutPage />
    </>
  );
};

export default OrderSuccessPage;
