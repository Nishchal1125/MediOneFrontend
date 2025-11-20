"use client";

import styles from "../scss/orderSummary.module.scss";

const Row = ({ label, value, isTotal = false }) => {
  return (
    <div className={styles["right-content"]}>
      <p className={styles["left-content"]}>{label}</p>
      <p
        className={`${styles["test2"]} ${isTotal ? styles["total"] : ""} ${
          value === "FREE" ? styles["free"] : ""
        } ${value === "Paid" || value === "paid" ? styles["free"] : ""}`}
      >
        {value}
      </p>
    </div>
  );
};

export default Row;
